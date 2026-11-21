import { NextRequest, NextResponse } from "next/server"
import { fal } from "@fal-ai/client"
import { createClient } from "@/utils/supabase/server"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { getWebhookBaseUrl, validateOwnedTempSantaKey } from "@/lib/restore-helpers"
import { deleteR2Object, getR2ObjectBuffer } from "@/lib/r2"
import { keepUpload } from "@/lib/media-retention"
import { changeCredits } from "@/lib/credits"
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing"
import { isSantaSeasonOpen, santaDateLabel, santaOutputSize, santaRoom, santaSizeFromKey, type SantaImageSize } from "@/lib/santa-camera"
import {
  SANTA_MODEL,
  SANTA_ROW_COLUMNS,
  SANTA_TABLE,
  checkSantaClip,
  failSantaClip,
  jpegSize,
  santaInput,
  toClip,
  type SantaRow,
} from "@/lib/santa-camera-jobs"

const COST = FEATURE_CREDIT_COSTS.santaCamera.credits
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function webhookUrl(req: NextRequest, id: string) {
  const base = getWebhookBaseUrl(req).replace(/\/+$/, "")
  // fal can't deliver to a local machine; there the GET below checks on the clip instead.
  if (!base.startsWith("https://") || base.includes("localhost") || base.includes("127.0.0.1")) return undefined
  return `${base}/api/santa-camera/webhook?id=${id}`
}

/**
 * Reads the room photo from R2, measures it, and hands it to fal. The size sent to the model follows the photo's
 * real shape (from the JPEG itself, then the upload name), so a 16:9 room stays 16:9 for new clips and redos alike.
 */
async function photoForFal(key: string, deleteAfter: boolean): Promise<{ url: string; size: SantaImageSize }> {
  const { body, contentType } = await getR2ObjectBuffer(key)
  const size = santaOutputSize(jpegSize(new Uint8Array(body)) ?? santaSizeFromKey(key))
  const url = await fal.storage.upload(new Blob([body], { type: contentType.startsWith("image/") ? contentType : "image/jpeg" }))
  if (deleteAfter) await deleteR2Object(key).catch(() => {})
  return { url, size }
}

/** Sends a clip to fal and records the request id. On any problem the clip is failed and refunded. */
async function submit(req: NextRequest, row: SantaRow, photo: { url: string; size: SantaImageSize }) {
  try {
    const hook = webhookUrl(req, row.id)
    console.info("[santa-camera] submitting", row.id, `${photo.size.width}x${photo.size.height}`)
    const queued = await fal.queue.submit(SANTA_MODEL, {
      input: santaInput(photo.url, row, photo.size),
      ...(hook ? { webhookUrl: hook } : {}),
    })
    await supabaseAdmin.from(SANTA_TABLE).update({ fal_request_id: queued.request_id }).eq("id", row.id)
    return { ...row, fal_request_id: queued.request_id }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not start the clip"
    console.error("[santa-camera] submit failed", row.id, message)
    await failSantaClip(row.id, message)
    return null
  }
}

/** Start a new clip (10 credits) or the free redo of a finished one. */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    if (!process.env.FAL_KEY) return NextResponse.json({ error: "Generation is not configured" }, { status: 500 })
    if (!isSantaSeasonOpen()) {
      return NextResponse.json({ error: "Santa Camera is closed until next Christmas. Your clips are still in My Media." }, { status: 410 })
    }

    const body = await req.json().catch(() => ({}))

    // The free redo: same photo, same room, no charge. Claimed in one update so it can only happen once.
    if (typeof body?.redoOf === "string") {
      if (!UUID.test(body.redoOf)) return NextResponse.json({ error: "Invalid clip" }, { status: 400 })
      const { data: claimed } = await supabaseAdmin
        .from(SANTA_TABLE)
        .update({ free_redo_used: true })
        .eq("id", body.redoOf)
        .eq("user_id", user.id)
        .eq("status", "completed")
        .is("redo_of", null)
        .eq("free_redo_used", false)
        .is("deleted_by_customer_at", null)
        .select("id, input_keys, room_label, date_label")
      const parent = claimed?.[0]
      if (!parent) return NextResponse.json({ error: "The free redo for this clip has already been used." }, { status: 409 })

      const giveBack = () => supabaseAdmin.from(SANTA_TABLE).update({ free_redo_used: false }).eq("id", parent.id)
      const photoKey = (parent.input_keys as string[] | null)?.[0]
      let photo: { url: string; size: SantaImageSize }
      try {
        if (!photoKey) throw new Error("missing")
        photo = await photoForFal(photoKey, false)
      } catch {
        await giveBack()
        return NextResponse.json({ error: "The room photo for this clip is no longer stored. Please start a new clip." }, { status: 410 })
      }

      const { data: inserted, error: insertError } = await supabaseAdmin
        .from(SANTA_TABLE)
        .insert({
          user_id: user.id,
          status: "processing",
          input_keys: [photoKey],
          room_label: parent.room_label,
          date_label: parent.date_label,
          credits_charged: 0,
          redo_of: parent.id,
        })
        .select(SANTA_ROW_COLUMNS)
        .single()
      if (insertError || !inserted) {
        await giveBack()
        return NextResponse.json({ error: "Could not start the redo. Please try again." }, { status: 500 })
      }

      const started = await submit(req, inserted as SantaRow, photo)
      if (!started) return NextResponse.json({ error: "Could not start the redo. Your free redo is still there." }, { status: 503 })
      return NextResponse.json({ clip: toClip(started), creditsDeducted: 0 })
    }

    // A new clip.
    const photo = typeof body?.photo === "string" ? body.photo : ""
    if (!validateOwnedTempSantaKey(photo, user.id)) return NextResponse.json({ error: "Upload the room photo again." }, { status: 400 })
    const room = santaRoom(body?.room)

    const { data: profile, error: profileError } = await supabase
      .from("user_profiles")
      .select("credits")
      .eq("user_id", user.id)
      .single()
    if (profileError) return NextResponse.json({ error: "Failed to check credits" }, { status: 500 })
    if ((profile?.credits ?? 0) < COST) {
      return NextResponse.json({ error: "Insufficient credits", code: "INSUFFICIENT_CREDITS", requiresPayment: true }, { status: 402 })
    }

    // Kept 30 days (for the free redo and in case something goes wrong), then deleted.
    const keptKey = await keepUpload(photo, user.id)
    let roomPhoto: { url: string; size: SantaImageSize }
    try {
      roomPhoto = await photoForFal(photo, true)
    } catch (err) {
      return NextResponse.json({ error: err instanceof Error ? err.message : "Could not prepare the photo" }, { status: 400 })
    }

    // Charged before the job starts; failSantaClip gives it back if anything goes wrong from here on.
    const balance = await changeCredits(user.id, -COST)
    if (balance === null) return NextResponse.json({ error: "Could not update your credits. Please try again." }, { status: 500 })

    const { data: inserted, error: insertError } = await supabaseAdmin
      .from(SANTA_TABLE)
      .insert({
        user_id: user.id,
        status: "processing",
        input_keys: keptKey ? [keptKey] : [],
        room_label: room.hud,
        date_label: santaDateLabel(),
        credits_charged: COST,
      })
      .select(SANTA_ROW_COLUMNS)
      .single()
    if (insertError || !inserted) {
      await changeCredits(user.id, COST)
      console.error("[santa-camera] insert failed", insertError?.message)
      return NextResponse.json({ error: "Could not start the clip. Your credits were not used." }, { status: 500 })
    }

    const started = await submit(req, inserted as SantaRow, roomPhoto)
    if (!started) {
      return NextResponse.json({ error: "Could not start the clip. Your credits are back.", creditsRemaining: balance + COST }, { status: 503 })
    }
    return NextResponse.json({ clip: toClip(started), creditsRemaining: balance, creditsDeducted: COST })
  } catch (err) {
    console.error("[santa-camera] POST failed", err)
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 })
  }
}

/** One clip (?id=) for polling, or the customer's recent clips. Running clips are checked with fal on the way. */
export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })

  const id = req.nextUrl.searchParams.get("id")
  if (id && !UUID.test(id)) return NextResponse.json({ error: "Invalid clip" }, { status: 400 })

  let query = supabaseAdmin
    .from(SANTA_TABLE)
    .select(SANTA_ROW_COLUMNS)
    .eq("user_id", user.id)
    .is("deleted_by_customer_at", null)
    .order("created_at", { ascending: false })
  query = id ? query.eq("id", id) : query.limit(10)
  const { data: rows, error } = await query
  if (error) return NextResponse.json({ error: "Could not load your clips" }, { status: 500 })

  const running = (rows ?? []).filter((row) => row.status === "processing") as SantaRow[]
  if (running.length) {
    await Promise.all(running.slice(0, 3).map(checkSantaClip))
    const { data: fresh } = await supabaseAdmin
      .from(SANTA_TABLE)
      .select(SANTA_ROW_COLUMNS)
      .in("id", running.map((row) => row.id))
    const byId = new Map((fresh ?? []).map((row) => [row.id, row]))
    rows?.forEach((row, i) => {
      const updated = byId.get(row.id)
      if (updated && rows) rows[i] = updated
    })
  }

  const { data: profile } = await supabase.from("user_profiles").select("credits").eq("user_id", user.id).single()
  const clips = (rows ?? []).map((row) => toClip(row as SantaRow))
  return NextResponse.json(id ? { clip: clips[0] ?? null, credits: profile?.credits ?? null } : { clips, credits: profile?.credits ?? null })
}
