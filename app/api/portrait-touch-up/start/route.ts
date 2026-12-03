import { NextRequest, NextResponse } from "next/server"
import { fal } from "@fal-ai/client"
import { createClient } from "@/utils/supabase/server"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { getR2ObjectBuffer } from "@/lib/r2"
import { keepUpload } from "@/lib/media-retention"
import { parseHeadBox, type HeadBox } from "@/lib/family-portrait/close-up"
import { beginPortrait, giveTouchUpBack, type PortraitFinishOptions } from "@/lib/family-portrait-jobs"
import { touchUpPrompt, type PromptTarget } from "@/lib/portrait-touch-up/prompt"
import { MAX_TOUCH_UP_PEOPLE, cleanTyped, parseDetails, type LookDetailId } from "@/lib/portrait-touch-up/shared"
import {
  TOUCH_UPS_TABLE,
  canRemake,
  canTouchUp,
  findRoot,
  isOwnStagedUpload,
  loadPortrait,
  logChat,
  storedHeads,
  storedPngSize,
  touchUpsLeft,
} from "@/lib/portrait-touch-up/server"

fal.config({ credentials: process.env.FAL_KEY })

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

type Target = { head: HeadBox; photoKey: string; markedPhotoKey: string | null; details: LookDetailId[]; note: string | null }

/** One stored file to fal storage, for the model to read. */
async function toFal(key: string): Promise<string> {
  const { body, contentType } = await getR2ObjectBuffer(key)
  return fal.storage.upload(new Blob([new Uint8Array(body)], { type: contentType || "image/png" }))
}

/** The plain label of the found head nearest to where the customer marked, for the prompt. */
function labelFor(head: HeadBox, found: ReturnType<typeof storedHeads>): string | null {
  if (!found) return null
  const cx = (head[1] + head[3]) / 2
  const cy = (head[0] + head[2]) / 2
  let best: { who: string; d: number } | null = null
  for (const f of found) {
    const d = Math.hypot((f.head[1] + f.head[3]) / 2 - cx, (f.head[0] + f.head[2]) / 2 - cy)
    if (!best || d < best.d) best = { who: f.who, d }
  }
  return best && best.d < 60 ? best.who : null
}

/**
 * Starts a touch-up of one of the customer's family portraits, using one of their touch-ups.
 *   { portraitId, kind: "face", markedKey, targets: [{ head, photoKey, markedPhotoKey?, details?, note? }] }
 *   { portraitId, kind: "remake" }
 * It renders in the background like any portrait (lib/family-portrait-jobs); the page waits on
 * /api/family-portrait/status with the new portrait's id. A failure on our side gives the touch-up back.
 */
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  if (!process.env.FAL_KEY) return NextResponse.json({ error: "Touch-ups aren't available right now" }, { status: 503 })

  const body = await req.json().catch(() => null)
  const portraitId = body?.portraitId
  const kind = body?.kind
  if (typeof portraitId !== "string" || !UUID.test(portraitId) || (kind !== "face" && kind !== "remake")) {
    return NextResponse.json({ error: "Invalid touch-up" }, { status: 400 })
  }

  const base = await loadPortrait(user.id, portraitId)
  if (!canTouchUp(base)) return NextResponse.json({ error: "This portrait can't be touched up" }, { status: 404 })
  const root = await findRoot(user.id, base)
  const kept = new Set(root.input_keys ?? [])

  // Check everything before a touch-up is used.
  let targets: Target[] = []
  let markedKey: string | null = null
  let size: { width: number; height: number } | null = null
  if (kind === "remake") {
    if (!canRemake(root)) return NextResponse.json({ error: "This portrait can't be remade here. Send it to our team instead." }, { status: 409 })
  } else {
    const raw = Array.isArray(body?.targets) ? body.targets : []
    if (raw.length < 1 || raw.length > MAX_TOUCH_UP_PEOPLE) return NextResponse.json({ error: `Mark 1 to ${MAX_TOUCH_UP_PEOPLE} people` }, { status: 400 })
    for (const t of raw) {
      const head = parseHeadBox(t?.head)
      const photoKey = t?.photoKey
      const ownPhoto = (typeof photoKey === "string" && kept.has(photoKey)) || isOwnStagedUpload(photoKey, user.id)
      const markedPhotoKey = t?.markedPhotoKey ?? null
      if (!head || !ownPhoto || (markedPhotoKey !== null && !isOwnStagedUpload(markedPhotoKey, user.id))) {
        return NextResponse.json({ error: "Each person needs a mark and a photo" }, { status: 400 })
      }
      const note = cleanTyped(t?.note, 100).replace(/["`<>]/g, "") || null
      targets.push({ head, photoKey, markedPhotoKey, details: parseDetails(t?.details), note })
    }
    markedKey = isOwnStagedUpload(body?.markedKey, user.id) ? body.markedKey : null
    if (!markedKey) return NextResponse.json({ error: "The marked portrait is missing" }, { status: 400 })
    const [baseSize, markedSize] = await Promise.all([storedPngSize(base.composed_image_url), storedPngSize(markedKey)])
    if (!baseSize || !markedSize || baseSize.width !== markedSize.width || baseSize.height !== markedSize.height) {
      return NextResponse.json({ error: "The marked portrait didn't upload properly. Please try again." }, { status: 400 })
    }
    size = baseSize
  }

  const { data: claim, error: claimError } = await supabaseAdmin.rpc("claim_portrait_touch_up", {
    p_user_id: user.id,
    p_root_id: root.id,
    p_portrait_id: base.id,
    p_kind: kind,
    p_targets: targets,
  })
  if (claimError || !claim) {
    console.error("[touch-up] claim failed", claimError?.message)
    return NextResponse.json({ error: "Could not start the touch-up. Please try again." }, { status: 500 })
  }
  const claimed = claim as { id?: string; error?: string }
  if (claimed.error === "busy") return NextResponse.json({ error: "A touch-up is already running.", code: "busy" }, { status: 409 })
  if (claimed.error === "none_left") return NextResponse.json({ error: "You've used all your touch-ups.", code: "none_left" }, { status: 402 })
  const attemptId = claimed.id as string

  try {
    const rootOptions = (root.finish_options ?? {}) as Partial<PortraitFinishOptions>
    let input: Record<string, unknown>
    let inputKeys: string[] = []
    let finishOptions: PortraitFinishOptions
    let imageCount: number

    if (kind === "face") {
      // The files this attempt brought (the marked portrait, any new or marked photo) are kept 30 days on its row.
      const keep = async (key: string) => (key.startsWith("temp/") ? (await keepUpload(key, user.id)) ?? key : key)
      const markedStored = await keep(markedKey as string)
      const photos = await Promise.all(targets.map(async (t) => ({ photo: await keep(t.markedPhotoKey ?? t.photoKey), target: t })))
      inputKeys = [markedStored, ...photos.map((p) => p.photo).filter((k) => !kept.has(k))]
      const imageUrls = await Promise.all([markedStored, ...photos.map((p) => p.photo)].map(toFal))
      const found = storedHeads(base.faces)
      const promptTargets: PromptTarget[] = targets.map((t) => ({
        head: t.head,
        who: labelFor(t.head, found),
        details: t.details,
        note: t.note,
        markedInPhoto: !!t.markedPhotoKey,
      }))
      input = {
        prompt: touchUpPrompt(promptTargets),
        image_urls: imageUrls,
        num_images: 1,
        output_format: "png",
        quality: "high",
        reasoning_effort: "high",
        image_size: { width: size!.width, height: size!.height },
      }
      imageCount = imageUrls.length
      finishOptions = {
        themeId: rootOptions.themeId ?? "",
        skinTone: null,
        touchUp: {
          id: attemptId,
          kind: "face",
          heads: targets.map((t) => t.head),
          // Known faces let the marked people be pasted back whole; without them only their heads are.
          faces: found?.length ? found.map((f) => f.head) : null,
          baseKey: base.composed_image_url,
        },
      }
    } else {
      const saved = root.render_input as Record<string, unknown> & { inputKeys: string[] }
      const imageUrls = await Promise.all(saved.inputKeys.map(toFal))
      const { inputKeys: _keys, cast: _cast, ...render } = saved
      input = { ...render, image_urls: imageUrls }
      imageCount = imageUrls.length
      finishOptions = { themeId: rootOptions.themeId ?? "", skinTone: rootOptions.skinTone ?? null, touchUp: { id: attemptId, kind: "remake" } }
    }

    const started = await beginPortrait({
      userId: user.id,
      aspectRatio: root.aspect_ratio ?? "4:3",
      inputImageCount: imageCount,
      inputKeys,
      finishOptions,
      input,
      cost: 0,
      columns: { fixed_from_id: base.id },
    })
    if (!started.ok) {
      await giveTouchUpBack(attemptId)
      return NextResponse.json({ error: "Could not start the touch-up. Your touch-up is back." }, { status: started.status })
    }
    await supabaseAdmin.from(TOUCH_UPS_TABLE).update({ result_portrait_id: started.portrait.id }).eq("id", attemptId)
    await logChat(user.id, root.id, [
      {
        by: "system",
        step: "started",
        data: { attemptId, kind, people: targets.length, details: targets.map((t) => [...t.details, ...(t.note ? [t.note] : [])]) },
      },
    ])
    return NextResponse.json({ attemptId, portrait: started.portrait, touchUpsLeft: await touchUpsLeft(user.id) }, { status: 202 })
  } catch (err) {
    console.error("[touch-up] start failed", attemptId, err)
    await giveTouchUpBack(attemptId)
    return NextResponse.json({ error: "Could not start the touch-up. Your touch-up is back." }, { status: 500 })
  }
}
