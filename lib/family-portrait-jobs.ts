import { fal } from "@fal-ai/client"
import mime from "mime"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { deleteR2Object, getR2ObjectBuffer, uploadImageToR2 } from "@/lib/r2"
import { changeCredits } from "@/lib/credits"
import { getThemeById } from "@/lib/family-portrait/themes"
import { isWarmLight, parseSkinTone, type SkinTone } from "@/lib/family-portrait/colour-balance"
import type { HeadBox } from "@/lib/family-portrait/close-up"

/**
 * Server only: Family portraits made in the background, the way Santa Camera clips are.
 *
 * On Cloudflare Workers a request is cancelled the moment the customer's connection drops. A portrait rendered inside
 * the request (1-2 minutes) was then lost: never saved, never recorded, still billed by fal. Here the request only
 * starts the render and answers at once; fal calls /api/family-portrait/webhook when it is done, and the portrait is
 * saved whether or not the customer is still on the page. The page and My Media ask /api/family-portrait/status,
 * which also covers a webhook that never arrived.
 *
 * Credits are taken when the render starts and given back if it fails (failPortrait), once.
 */

export const FAMILY_PORTRAIT_MODEL = "openai/gpt-image-2.6/sunburst/edit" as const
export const PORTRAIT_TABLE = "family_portraits" as const
export const PORTRAIT_COST = 2

/** A portrait still running after this long is failed and refunded, so nobody waits forever on a lost job. */
const GIVE_UP_AFTER_MS = 30 * 60_000

fal.config({ credentials: process.env.FAL_KEY })

/**
 * A portrait made by a touch-up (lib/portrait-touch-up): which attempt it belongs to, so a failure gives the touch-up
 * back, and for a face touch-up the heads to paste back onto the portrait it was made from.
 */
export type TouchUpFinish = {
  id: string
  kind: "face" | "remake"
  /** The marked heads, 0-1000 boxes of the portrait. */
  heads?: HeadBox[]
  /**
   * Every face found in the portrait, so each marked person is pasted back whole while the other faces stay as they
   * were. Null or missing when they aren't known: then only the marked heads are pasted.
   */
  faces?: HeadBox[] | null
  /** The portrait the heads are pasted onto (an R2 key). */
  baseKey?: string
}

/** What the finishing step needs that only the starting request knew. */
export type PortraitFinishOptions = {
  themeId: string
  /** The skin colour the page measured in the people's photos, for the colour balance; null when it couldn't. */
  skinTone: SkinTone | null
  touchUp?: TouchUpFinish
}

export type PortraitRow = {
  id: string
  user_id: string
  status: "processing" | "completed" | "failed"
  fal_request_id: string | null
  composed_image_url: string | null
  credits_charged: number
  finish_options: PortraitFinishOptions | null
  error_message: string | null
  deleted_by_customer_at: string | null
  created_at: string
}

export const PORTRAIT_ROW_COLUMNS =
  "id, user_id, status, fal_request_id, composed_image_url, credits_charged, finish_options, error_message, deleted_by_customer_at, created_at"

/** What the page and My Media see of one portrait. */
export type PortraitStatus = {
  id: string
  status: PortraitRow["status"]
  imageUrl: string | null
  error: string | null
}

/** fal can't deliver to a local machine; there the status check asks fal instead. */
function webhookUrl(id: string) {
  const base = (process.env.NEXT_PUBLIC_APP_URL || "").trim().replace(/\/+$/, "")
  if (!base.startsWith("https://") || base.includes("localhost") || base.includes("127.0.0.1")) return undefined
  return `${base}/api/family-portrait/webhook?id=${id}`
}

export function isSafetyError(message: string) {
  const lowered = message.toLowerCase()
  return ["content_policy", "safety", "moderation", "no_media_generated"].some((word) => lowered.includes(word))
}

/** What the customer reads when a portrait fails. Their credits are always back by then. */
export function friendlyPortraitError(row: Pick<PortraitRow, "error_message" | "credits_charged">): string {
  const n = row.credits_charged
  const refund = n > 0 ? ` Your ${n} ${n === 1 ? "credit is" : "credits are"} back.` : ""
  const message = row.error_message ?? ""
  // A safety block comes from the photos, so trying again with the same ones won't help.
  if (isSafetyError(message)) return `Our safety filter stopped one of these photos. Try different photos.${refund}`
  if (message.toLowerCase().includes("timed out")) return `Your portrait took too long and was stopped. Please try again.${refund}`
  return `Your portrait couldn't be made this time. Please try again.${refund}`
}

export function toPortraitStatus(row: PortraitRow): PortraitStatus {
  const key = row.composed_image_url
  return {
    id: row.id,
    status: row.status,
    imageUrl: key ? (key.startsWith("http") ? key : `/api/image-proxy?key=${encodeURIComponent(key)}`) : null,
    error: row.status === "failed" ? friendlyPortraitError(row) : null,
  }
}

export type BeginPortraitJob = {
  userId: string
  aspectRatio: string
  inputImageCount: number
  /** The uploads kept for 30 days (lib/media-retention). */
  inputKeys: string[]
  finishOptions: PortraitFinishOptions
  /** The fal input: prompt, image_urls, quality, image_size and the rest. */
  input: Record<string, unknown>
  /** Credits it costs; a touch-up costs none (it uses a touch-up instead). */
  cost?: number
  /** Other columns for the new row: fixed_from_id for a touch-up, render_input for a new portrait. */
  columns?: Record<string, unknown>
}

export type BeginPortraitResult =
  | { ok: true; portrait: PortraitStatus; creditsRemaining: number }
  | { ok: false; status: number; error: string; creditsRemaining?: number }

/**
 * Charges the portrait, saves it as "processing" and sends it to fal's queue. Answers in seconds; the portrait is
 * finished by the webhook (or a status check). Anything that goes wrong here gives the credits back.
 */
export async function beginPortrait(job: BeginPortraitJob): Promise<BeginPortraitResult> {
  const cost = job.cost ?? PORTRAIT_COST
  const balance = cost > 0 ? await changeCredits(job.userId, -cost) : 0
  if (balance === null) return { ok: false, status: 500, error: "Could not update your credits. Please try again." }

  const { data: inserted, error: insertError } = await supabaseAdmin
    .from(PORTRAIT_TABLE)
    .insert({
      user_id: job.userId,
      status: "processing",
      aspect_ratio: job.aspectRatio,
      input_image_count: job.inputImageCount,
      input_keys: job.inputKeys,
      finish_options: job.finishOptions,
      credits_charged: cost,
      ...job.columns,
    })
    .select(PORTRAIT_ROW_COLUMNS)
    .single()
  if (insertError || !inserted) {
    if (cost > 0) await changeCredits(job.userId, cost)
    console.error("[family-portrait] insert failed", insertError?.message)
    return { ok: false, status: 500, error: "Could not start your portrait. Your credits were not used." }
  }
  const row = inserted as PortraitRow

  try {
    const hook = webhookUrl(row.id)
    const queued = await fal.queue.submit(FAMILY_PORTRAIT_MODEL, { input: job.input, ...(hook ? { webhookUrl: hook } : {}) })
    await supabaseAdmin.from(PORTRAIT_TABLE).update({ fal_request_id: queued.request_id }).eq("id", row.id)
    return { ok: true, portrait: toPortraitStatus({ ...row, fal_request_id: queued.request_id }), creditsRemaining: balance }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not start the portrait"
    console.error("[family-portrait] submit failed", row.id, message)
    await failPortrait(row.id, message)
    return { ok: false, status: 503, error: "Could not start your portrait. Your credits are back.", creditsRemaining: balance + cost }
  }
}

/**
 * Marks a portrait failed, once, and gives back what it cost: its credits, or for a touch-up the touch-up. Returns
 * false when it had already finished.
 */
export async function failPortrait(id: string, message: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from(PORTRAIT_TABLE)
    .update({ status: "failed", error_message: message.slice(0, 500) })
    .eq("id", id)
    .eq("status", "processing")
    .select("user_id, credits_charged, finish_options")
  if (error) {
    console.error("[family-portrait] could not mark failed", id, error.message)
    return false
  }
  const row = data?.[0]
  if (!row) return false
  if (row.credits_charged > 0) await changeCredits(row.user_id, row.credits_charged)
  const touchUp = (row.finish_options as PortraitFinishOptions | null)?.touchUp
  if (touchUp?.id) await giveTouchUpBack(touchUp.id)
  return true
}

/** A touch-up that failed on our side doesn't count. */
export async function giveTouchUpBack(attemptId: string) {
  const { error } = await supabaseAdmin.from("portrait_touch_ups").update({ used: false }).eq("id", attemptId)
  if (error) console.error("[touch-up] could not give a touch-up back", attemptId, error.message)
}

/**
 * A face touch-up: GPT redrew the whole picture, but only the marked people are kept, pasted onto the portrait they
 * came from with everyone else's face left as it was (lib/portrait-touch-up/paste-back). Never fails once fal has
 * made the picture: anything that stops the paste keeps GPT's picture as it came (owner, 10 Dec 2026).
 */
async function pasteTouchUp(redrawn: Buffer, touchUp: TouchUpFinish): Promise<{ png: Buffer; note: string }> {
  if (!touchUp.baseKey || !touchUp.heads?.length) return { png: redrawn, note: "as_is; no portrait to paste onto" }
  try {
    const { pasteBack } = await import("@/lib/portrait-touch-up/paste-back")
    const { body: base } = await getR2ObjectBuffer(touchUp.baseKey)
    const result = pasteBack(new Uint8Array(base), new Uint8Array(redrawn), touchUp.heads, touchUp.faces ?? null)
    if (!result.png) return { png: redrawn, note: `as_is; ${result.reason}` }
    return { png: Buffer.from(result.png), note: `${result.mode}; seam ${result.checks.seam.toFixed(1)}, outside ${result.checks.outside.toFixed(1)}` }
  } catch (err) {
    return { png: redrawn, note: `as_is; paste failed: ${err instanceof Error ? err.message : String(err)}` }
  }
}

/**
 * GPT warms skin toward red: bring it back to the skin colour the page measured in their photos, unless the scene's
 * own light is warm (lib/family-portrait/colour-balance). Any trouble keeps the portrait as it came.
 */
async function balanceColours(image: Buffer, contentType: string, options: PortraitFinishOptions | null): Promise<Buffer> {
  const photosSkin = parseSkinTone(options?.skinTone)
  if (!options || !photosSkin || !contentType.includes("png")) return image
  const theme = getThemeById(options.themeId)
  if ((theme.look !== "phone" && theme.look !== "pro") || isWarmLight(theme.lighting)) return image
  try {
    // Loaded here, so a problem loading the PNG library only skips the balance, never the portrait.
    const { balancePortrait } = await import("@/lib/family-portrait/balance-portrait")
    const balanced = balancePortrait(new Uint8Array(image), photosSkin)
    if (!balanced) return image
    console.log("[family-portrait] colour balanced, gains", balanced.gains.map((g) => g.toFixed(3)).join(" "))
    return Buffer.from(balanced.png)
  } catch (balanceError) {
    console.warn("[family-portrait] colour balance skipped:", balanceError)
    return image
  }
}

function imageUrlFrom(payload: unknown): string | null {
  if (typeof payload !== "object" || payload === null) return null
  const images = (payload as { images?: unknown }).images
  if (Array.isArray(images) && typeof images[0]?.url === "string") return images[0].url
  return null
}

/**
 * fal finished this portrait: stores the image and marks it done. Safe to call twice (the webhook and a status check
 * can arrive together): only the caller that moves the row out of "processing" keeps its copy. Throws when the image
 * can't be fetched, so the webhook answers 500 and fal sends it again.
 */
export async function finishPortrait(id: string, requestId: string, payload: unknown) {
  const { data } = await supabaseAdmin.from(PORTRAIT_TABLE).select(PORTRAIT_ROW_COLUMNS).eq("id", id).maybeSingle()
  const row = data as PortraitRow | null
  if (!row || row.status !== "processing" || row.fal_request_id !== requestId) return

  // Deleted while it ran: finish it and store nothing.
  if (row.deleted_by_customer_at) {
    await supabaseAdmin.from(PORTRAIT_TABLE).update({ status: "completed" }).eq("id", id).eq("status", "processing")
    return
  }

  const url = imageUrlFrom(payload)
  if (!url) {
    await failPortrait(id, "No image returned from generation service")
    return
  }

  const response = await fetch(url)
  if (!response.ok) throw new Error(`Failed to download the portrait: ${response.status}`)
  let contentType = response.headers.get("content-type") || "image/png"
  const downloaded = Buffer.from(await response.arrayBuffer())
  const touchUp = row.finish_options?.touchUp
  let image: Buffer
  if (touchUp?.kind === "face") {
    const pasted = await pasteTouchUp(downloaded, touchUp)
    console.log("[touch-up] finished", id, pasted.note)
    image = pasted.png
    // Pasted pictures are PNGs; GPT's own picture keeps its type.
    if (!pasted.note.startsWith("as_is")) contentType = "image/png"
  } else {
    image = await balanceColours(downloaded, contentType, row.finish_options)
  }

  const extension = mime.getExtension(contentType) || "png"
  const key = await uploadImageToR2(image, `family-portrait-${id.slice(0, 8)}.${extension}`, row.user_id, contentType)
  const { data: done } = await supabaseAdmin
    .from(PORTRAIT_TABLE)
    .update({ status: "completed", composed_image_url: key, error_message: null })
    .eq("id", id)
    .eq("status", "processing")
    .select("id")
  // Someone else finished it first: drop our copy.
  if (!done?.length) await deleteR2Object(key).catch(() => {})
}

/**
 * Asks fal how a running portrait is doing. The webhook normally finishes portraits; this covers a missed webhook and
 * local development, where fal can't reach the webhook.
 */
export async function checkPortrait(row: PortraitRow) {
  if (row.status !== "processing") return
  const requestId = row.fal_request_id
  if (requestId) {
    try {
      const status = await fal.queue.status(FAMILY_PORTRAIT_MODEL, { requestId, logs: false })
      if (status.status === "COMPLETED") {
        try {
          const result = await fal.queue.result(FAMILY_PORTRAIT_MODEL, { requestId })
          await finishPortrait(row.id, requestId, result.data)
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err)
          const httpStatus = typeof (err as { status?: unknown })?.status === "number" ? (err as { status: number }).status : 0
          // A 4xx means the job itself failed (safety filter, bad input); anything else may just be the network.
          if ((httpStatus >= 400 && httpStatus < 500) || isSafetyError(message)) await failPortrait(row.id, message)
          else console.warn("[family-portrait] result fetch failed, will retry", row.id, message)
        }
        return
      }
    } catch (err) {
      console.warn("[family-portrait] status check failed", row.id, err instanceof Error ? err.message : err)
    }
  }
  if (Date.now() - Date.parse(row.created_at) > GIVE_UP_AFTER_MS) {
    await failPortrait(row.id, "Timed out waiting for the result")
  }
}
