import { fal } from "@fal-ai/client"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { deleteR2Object, putR2Object, uploadVideoToR2 } from "@/lib/r2"
import { changeCredits } from "@/lib/credits"
import { SANTA_VIDEO, buildSantaStillPrompt, buildSantaVideoPrompt, type SantaClip } from "@/lib/santa-camera"

/**
 * Server only: making Santa Camera clips. Each clip is two fal jobs in a row:
 *   1. "still": Sunburst turns the room photo into one night-vision frame of the empty room;
 *   2. "video": MiniMax H3 animates that frame with Santa (8 s, 480p, with sound).
 * input_keys[0] is the room photo; input_keys[1] (the stored night-vision still) appears once step 1 is done, which is
 * how a running clip's step is known. fal_request_id is always the job currently running. The camera text is burned
 * in afterwards by the browser (lib/santa-camera-hud.ts); a finished clip's key ends in "-cctv.mp4" once it has it.
 */

export const SANTA_STILL_MODEL = "openai/gpt-image-2.6/sunburst/edit" as const
export const SANTA_VIDEO_MODEL = "minimax/h3-max-turbo/image-to-video" as const
export const SANTA_TABLE = "santa_camera_generations" as const
/** A finished clip whose key ends like this already has the camera text in it. */
export const SANTA_CAMERA_TEXT_SUFFIX = "-cctv.mp4"

/** A clip still running after this long is failed and refunded, so nobody waits forever on a lost job. */
const GIVE_UP_AFTER_MS = 30 * 60_000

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

type Step = "still" | "video"

function stepOf(row: Pick<SantaRow, "input_keys">): Step {
  return (row.input_keys?.length ?? 0) >= 2 ? "video" : "still"
}

function modelFor(step: Step) {
  return step === "still" ? SANTA_STILL_MODEL : SANTA_VIDEO_MODEL
}

/** fal can't deliver to a local machine; there the GET in /api/santa-camera checks on the clip instead. */
function webhookUrl(id: string) {
  const base = (process.env.NEXT_PUBLIC_APP_URL || "").trim().replace(/\/+$/, "")
  if (!base.startsWith("https://") || base.includes("localhost") || base.includes("127.0.0.1")) return undefined
  return `${base}/api/santa-camera/webhook?id=${id}`
}

async function submit(row: Pick<SantaRow, "id">, step: Step, input: Record<string, unknown>) {
  const hook = webhookUrl(row.id)
  const queued = await fal.queue.submit(modelFor(step), { input, ...(hook ? { webhookUrl: hook } : {}) })
  await supabaseAdmin.from(SANTA_TABLE).update({ fal_request_id: queued.request_id }).eq("id", row.id)
  return queued.request_id
}

/** Step 1. Starts the night-vision still from the room photo (already uploaded to fal). Fails and refunds on error. */
export async function startSantaClip(row: SantaRow, photoFalUrl: string): Promise<SantaRow | null> {
  try {
    const requestId = await submit(row, "still", {
      prompt: buildSantaStillPrompt({ roomName: row.room_label.toLowerCase() }),
      image_urls: [photoFalUrl],
      output_format: "png",
      quality: "medium",
      reasoning_effort: "medium",
      num_images: 1,
      enable_safety_checker: true,
    })
    return { ...row, fal_request_id: requestId }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not start the clip"
    console.error("[santa-camera] still submit failed", row.id, message)
    await failSantaClip(row.id, message)
    return null
  }
}

/** Step 2. Animates the night-vision still with Santa. */
async function startSantaVideo(row: Pick<SantaRow, "id">, stillUrl: string) {
  return submit(row, "video", {
    prompt: buildSantaVideoPrompt(),
    image_url: stillUrl,
    // The same empty room as the last frame: locks the camera, makes sure Santa has left, and lets the video loop.
    end_image_url: stillUrl,
    duration: SANTA_VIDEO.seconds,
    resolution: SANTA_VIDEO.resolution,
    prompt_expansion_mode: "balanced",
    enable_safety_checker: true,
  })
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
  // Clips from the first, GIF-based version can't play as video; they are left out.
  const video = row.result_gif_url?.endsWith(".mp4") ? row.result_gif_url : null
  return {
    id: row.id,
    status: row.status,
    videoUrl: video ? `/api/video-proxy?key=${encodeURIComponent(video)}` : null,
    hasCameraText: Boolean(video?.endsWith(SANTA_CAMERA_TEXT_SUFFIX)),
    photoUrl: row.input_keys?.[0] ? `/api/image-proxy?key=${encodeURIComponent(row.input_keys[0])}` : null,
    roomLabel: row.room_label,
    dateLabel: row.date_label,
    createdAt: row.created_at,
    isRedo: Boolean(row.redo_of),
    canRedo: row.status === "completed" && !row.redo_of && !row.free_redo_used,
    error: row.status === "failed" ? friendlySantaError(row) : null,
  }
}

function mediaUrlFrom(payload: unknown, step: Step): string | null {
  if (typeof payload !== "object" || payload === null) return null
  if (step === "video") {
    const video = (payload as { video?: { url?: unknown } }).video
    return typeof video?.url === "string" ? video.url : null
  }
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

/**
 * A fal job of this clip finished. After the still, stores it and starts the video; after the video, stores the MP4
 * and marks the clip done. Safe to call twice for the same job (webhook and status check can both arrive).
 */
export async function completeSantaStep(id: string, requestId: string, payload: unknown) {
  const { data: row } = await supabaseAdmin
    .from(SANTA_TABLE)
    .select("id, user_id, status, fal_request_id, input_keys, deleted_by_customer_at")
    .eq("id", id)
    .maybeSingle()
  if (!row || row.status !== "processing" || row.fal_request_id !== requestId) return

  // Deleted while it ran: finish it and store nothing.
  if (row.deleted_by_customer_at) {
    await supabaseAdmin.from(SANTA_TABLE).update({ status: "completed" }).eq("id", id).eq("status", "processing")
    return
  }

  const step = stepOf(row)
  const url = mediaUrlFrom(payload, step)
  if (!url) {
    await failSantaClip(id, step === "still" ? "The night-vision step returned no image" : "The video step returned no video")
    return
  }

  if (step === "still") {
    // Claim the hand-over so only one caller starts the video.
    const { data: claimed } = await supabaseAdmin
      .from(SANTA_TABLE)
      .update({ fal_request_id: `next:${requestId}` })
      .eq("id", id)
      .eq("fal_request_id", requestId)
      .select("id")
    if (!claimed?.length) return
    try {
      // Kept with the customer's uploads for 30 days (it is made from their photo), then deleted.
      const response = await fetch(url)
      if (!response.ok) throw new Error(`Could not download the night-vision still (${response.status})`)
      const stillKey = `inputs/${row.user_id}/${Date.now()}-santa-${id.slice(0, 8)}-night.png`
      await putR2Object(stillKey, Buffer.from(await response.arrayBuffer()), response.headers.get("content-type") || "image/png", "private, max-age=31536000")
      await supabaseAdmin
        .from(SANTA_TABLE)
        .update({ input_keys: [...((row.input_keys as string[] | null) ?? []), stillKey] })
        .eq("id", id)
      await startSantaVideo(row, url)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not start the video"
      console.error("[santa-camera] video hand-over failed", id, message)
      await failSantaClip(id, message)
    }
    return
  }

  const response = await fetch(url)
  if (!response.ok) {
    // Leave it running: the next check or webhook retry can still fetch it.
    console.error("[santa-camera] could not download the video", id, response.status)
    return
  }
  const key = await uploadVideoToR2(Buffer.from(await response.arrayBuffer()), `santa-camera-${id.slice(0, 8)}.mp4`, row.user_id)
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
 * Asks fal how a running clip's current job is doing. The webhook normally moves clips along; this covers a missed
 * webhook and local development, where fal can't reach the webhook.
 */
export async function checkSantaClip(row: SantaRow) {
  if (row.status !== "processing" || !row.fal_request_id) return
  const requestId = row.fal_request_id
  // Between the two jobs (the still is being stored and the video started): nothing to ask fal yet.
  if (!requestId.startsWith("next:")) {
    const model = modelFor(stepOf(row))
    try {
      const status = await fal.queue.status(model, { requestId, logs: false })
      if (status.status === "COMPLETED") {
        try {
          const result = await fal.queue.result(model, { requestId })
          await completeSantaStep(row.id, requestId, result.data)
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
  }
  if (Date.now() - Date.parse(row.created_at) > GIVE_UP_AFTER_MS) {
    await failSantaClip(row.id, "Timed out waiting for the result")
  }
}
