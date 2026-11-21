import { fal } from "@fal-ai/client"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { deleteR2Object, uploadImageToR2 } from "@/lib/r2"
import { changeCredits } from "@/lib/credits"
import { SANTA_GIF, buildSantaPrompt, type SantaClip, type SantaImageSize } from "@/lib/santa-camera"

/** Server only: starting, finishing and failing Santa Camera clips. */

export const SANTA_MODEL = "openai/gpt-image-2.6/sunburst/edit" as const
export const SANTA_TABLE = "santa_camera_generations" as const

/** A clip still running after this long is failed and refunded, so nobody waits forever on a lost job. */
const GIVE_UP_AFTER_MS = 45 * 60_000

fal.config({ credentials: process.env.FAL_KEY })

export type SantaRow = {
  id: string
  user_id: string
  status: SantaClip["status"]
  fal_request_id: string | null
  result_gif_url: string | null
  input_keys: string[] | null
  room_label: string
  date_label: string
  credits_charged: number
  redo_of: string | null
  free_redo_used: boolean
  error_message: string | null
  deleted_by_customer_at: string | null
  created_at: string
}

export const SANTA_ROW_COLUMNS =
  "id, user_id, status, fal_request_id, result_gif_url, input_keys, room_label, date_label, credits_charged, redo_of, free_redo_used, error_message, deleted_by_customer_at, created_at"

/**
 * Width and height from a JPEG's frame header, without decoding it (sharp can't run on Cloudflare). The browser
 * always uploads a JPEG drawn upright through a canvas, so these are the photo as people see it.
 */
export function jpegSize(bytes: Uint8Array): SantaImageSize | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null
  let i = 2
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) {
      i++
      continue
    }
    const marker = bytes[i + 1]
    if (marker === 0xff || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      i += marker === 0xff ? 1 : 2
      continue
    }
    const length = (bytes[i + 2] << 8) | bytes[i + 3]
    // Start-of-frame markers (C0–CF, except C4 DHT, C8 JPG and CC DAC) hold the size.
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      const height = (bytes[i + 5] << 8) | bytes[i + 6]
      const width = (bytes[i + 7] << 8) | bytes[i + 8]
      return width > 0 && height > 0 ? { width, height } : null
    }
    if (marker === 0xda || length < 2) return null
    i += 2 + length
  }
  return null
}

export function santaInput(falImageUrl: string, row: { room_label: string; date_label: string }, imageSize: SantaImageSize) {
  return {
    prompt: buildSantaPrompt({
      roomName: row.room_label.toLowerCase(),
      roomHud: row.room_label,
      dateLabel: row.date_label,
    }),
    image_urls: [falImageUrl],
    output_format: "gif" as const,
    frame_count: SANTA_GIF.frameCount,
    frame_duration_ms: SANTA_GIF.frameDurationMs,
    // The camera text has to be right on every frame; "medium" plans more carefully than "low".
    quality: "high" as const,
    reasoning_effort: "medium" as const,
    image_size: imageSize,
    num_images: 1,
    enable_safety_checker: true,
  }
}

function isSafetyError(message: string) {
  const lowered = message.toLowerCase()
  return ["content_policy", "safety", "moderation", "no_media_generated"].some((word) => lowered.includes(word))
}

/** What the customer reads when a clip fails. Their credits are always back by then. */
export function friendlySantaError(row: Pick<SantaRow, "error_message" | "credits_charged">) {
  const refund = row.credits_charged > 0 ? ` Your ${row.credits_charged} credits are back.` : " Your free redo is still there."
  if (row.error_message && isSafetyError(row.error_message)) {
    return `Our safety filter stopped this photo. Try another photo of the room.${refund}`
  }
  return `Santa couldn't be added this time.${refund}`
}

export function toClip(row: SantaRow): SantaClip {
  return {
    id: row.id,
    status: row.status,
    gifUrl: row.result_gif_url ? `/api/image-proxy?key=${encodeURIComponent(row.result_gif_url)}` : null,
    photoUrl: row.input_keys?.[0] ? `/api/image-proxy?key=${encodeURIComponent(row.input_keys[0])}` : null,
    roomLabel: row.room_label,
    createdAt: row.created_at,
    isRedo: Boolean(row.redo_of),
    canRedo: row.status === "completed" && !row.redo_of && !row.free_redo_used,
    error: row.status === "failed" ? friendlySantaError(row) : null,
  }
}

function gifUrlFrom(payload: unknown): string | null {
  if (typeof payload !== "object" || payload === null) return null
  const images = (payload as { images?: unknown }).images
  if (Array.isArray(images) && typeof images[0]?.url === "string") return images[0].url
  return null
}

/**
 * Marks a clip failed, once. Gives back what it cost, and if it was the free redo, gives the redo back too.
 * Returns false when the clip had already finished.
 */
export async function failSantaClip(id: string, message: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from(SANTA_TABLE)
    .update({ status: "failed", error_message: message.slice(0, 500) })
    .eq("id", id)
    .eq("status", "processing")
    .select("user_id, credits_charged, redo_of")
  if (error) {
    console.error("[santa-camera] could not mark failed", id, error.message)
    return false
  }
  const row = data?.[0]
  if (!row) return false
  if (row.credits_charged > 0) await changeCredits(row.user_id, row.credits_charged)
  if (row.redo_of) await supabaseAdmin.from(SANTA_TABLE).update({ free_redo_used: false }).eq("id", row.redo_of)
  return true
}

/** Stores the finished GIF in the customer's folder and marks the clip done. Safe to call twice. */
export async function completeSantaClip(id: string, requestId: string, payload: unknown) {
  const { data: row } = await supabaseAdmin
    .from(SANTA_TABLE)
    .select("id, user_id, status, fal_request_id, deleted_by_customer_at")
    .eq("id", id)
    .maybeSingle()
  if (!row || row.status !== "processing" || row.fal_request_id !== requestId) return

  // Deleted while it ran: finish it and store nothing.
  if (row.deleted_by_customer_at) {
    await supabaseAdmin.from(SANTA_TABLE).update({ status: "completed" }).eq("id", id).eq("status", "processing")
    return
  }

  const url = gifUrlFrom(payload)
  if (!url) {
    await failSantaClip(id, "The result had no GIF in it")
    return
  }
  const response = await fetch(url)
  if (!response.ok) {
    // Leave it running: the next check or webhook retry can still fetch it.
    console.error("[santa-camera] could not download the GIF", id, response.status)
    return
  }
  const buffer = Buffer.from(await response.arrayBuffer())
  const key = await uploadImageToR2(buffer, `santa-camera-${id.slice(0, 8)}.gif`, row.user_id, "image/gif")

  const { data: done } = await supabaseAdmin
    .from(SANTA_TABLE)
    .update({ status: "completed", result_gif_url: key, error_message: null })
    .eq("id", id)
    .eq("status", "processing")
    .select("id")
  // Someone else finished it first (webhook and check at the same moment): drop our copy.
  if (!done?.length) await deleteR2Object(key).catch(() => {})
}

/**
 * Asks fal how a running clip is doing. The webhook normally finishes clips; this covers a missed webhook and
 * local development, where fal can't reach the webhook.
 */
export async function checkSantaClip(row: SantaRow) {
  if (row.status !== "processing" || !row.fal_request_id) return
  const requestId = row.fal_request_id
  try {
    const status = await fal.queue.status(SANTA_MODEL, { requestId, logs: false })
    if (status.status === "COMPLETED") {
      try {
        const result = await fal.queue.result(SANTA_MODEL, { requestId })
        await completeSantaClip(row.id, requestId, result.data)
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        const httpStatus = typeof (err as { status?: unknown })?.status === "number" ? (err as { status: number }).status : 0
        // A 4xx means the job itself failed (safety filter, bad input); anything else may just be the network.
        if ((httpStatus >= 400 && httpStatus < 500) || isSafetyError(message)) await failSantaClip(row.id, message)
        else console.warn("[santa-camera] result fetch failed, will retry", row.id, message)
      }
      return
    }
  } catch (err) {
    console.warn("[santa-camera] status check failed", row.id, err instanceof Error ? err.message : err)
  }
  if (Date.now() - Date.parse(row.created_at) > GIVE_UP_AFTER_MS) {
    await failSantaClip(row.id, "Timed out waiting for the result")
  }
}
