import { fal } from "@fal-ai/client"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { deleteVideoFromR2, downloadVideoFromUrl, uploadVideoToR2 } from "@/lib/r2"

fal.config({ credentials: process.env.FAL_KEY })

/** The fal model behind "Animate photo". */
export const VIDEO_MODEL = "fal-ai/kling-video/v2.5-turbo/pro/image-to-video" as const

/** fal's webhook normally finishes a video in about 3 minutes; past this, the status check asks fal itself. */
const ASK_FAL_AFTER_MS = 10 * 60 * 1000
/** One save (download from fal, upload to R2) takes ~15s; a claim older than this is treated as abandoned. */
const SAVE_CLAIM_MS = 2 * 60 * 1000

export type VideoJob = {
  id: string
  user_id: string
  status: string
  video_url: string | null
  fal_video_id: string | null
  created_at: string
  deleted_by_customer_at: string | null
}

export const VIDEO_JOB_COLUMNS = "id, user_id, status, video_url, fal_video_id, created_at, deleted_by_customer_at"

/**
 * Stores a finished fal video in R2 and marks the job completed. Used by the fal webhook and by the status check.
 * Only the job still "generating" under this fal request is updated; a copy that loses a race is removed from R2.
 */
export async function saveFinishedVideo(job: VideoJob, requestId: string, videoUrl: string) {
  // Deleted by the customer while it ran: mark it finished, store nothing.
  if (job.deleted_by_customer_at) {
    await supabaseAdmin
      .from("video_generations")
      .update({ status: "completed", updated_at: new Date().toISOString() })
      .eq("id", job.id)
      .eq("status", "generating")
    return
  }

  const videoBuffer = await downloadVideoFromUrl(videoUrl)
  const r2Key = await uploadVideoToR2(videoBuffer, `video-${job.id}.mp4`, job.user_id)

  const { data } = await supabaseAdmin
    .from("video_generations")
    .update({ status: "completed", video_url: r2Key, updated_at: new Date().toISOString() })
    .eq("id", job.id)
    .eq("fal_video_id", requestId)
    .eq("status", "generating")
    .select("id")

  if (!data?.length) {
    // The webhook and the status check both saved it; keep the first copy only.
    await deleteVideoFromR2(r2Key).catch(() => {})
  }
}

export async function failVideoJob(jobId: string, requestId: string, message: string) {
  await supabaseAdmin
    .from("video_generations")
    .update({ status: "failed", error_message: message, updated_at: new Date().toISOString() })
    .eq("id", jobId)
    .eq("fal_video_id", requestId)
    .eq("status", "generating")
}

function videoUrlFrom(data: unknown) {
  const video = (data as { video?: { url?: unknown } } | null)?.video
  return typeof video?.url === "string" ? video.url : null
}

/**
 * Covers a missed fal webhook: once a job has been generating for 10 minutes, asks fal how it went and finishes
 * the job from fal's answer. Returns true when it changed the job.
 */
export async function checkVideoWithFal(job: VideoJob): Promise<boolean> {
  if (job.status !== "generating" || !job.fal_video_id || job.video_url) return false
  if (Date.now() - Date.parse(job.created_at) < ASK_FAL_AFTER_MS) return false

  const requestId = job.fal_video_id
  const status = await fal.queue.status(VIDEO_MODEL, { requestId, logs: false })
  if (status.status !== "COMPLETED") return false

  // The client checks every 8 seconds and a save takes ~15: claim the job so only one check saves it.
  const now = Date.now()
  const { data: claimed } = await supabaseAdmin
    .from("video_generations")
    .update({ updated_at: new Date(now).toISOString() })
    .eq("id", job.id)
    .eq("status", "generating")
    .lt("updated_at", new Date(now - SAVE_CLAIM_MS).toISOString())
    .select("id")
  if (!claimed?.length) return false

  let videoUrl: string | null
  try {
    videoUrl = videoUrlFrom((await fal.queue.result(VIDEO_MODEL, { requestId })).data)
  } catch (err) {
    const httpStatus = (err as { status?: unknown })?.status
    // A 4xx means the job itself failed at fal; anything else may be the network, so the next check tries again.
    if (typeof httpStatus === "number" && httpStatus >= 400 && httpStatus < 500) {
      await failVideoJob(job.id, requestId, err instanceof Error ? err.message : "Video generation failed at FAL")
      return true
    }
    throw err
  }

  if (!videoUrl) {
    await failVideoJob(job.id, requestId, "Video payload did not contain a video URL")
    return true
  }

  await saveFinishedVideo(job, requestId, videoUrl)
  return true
}
