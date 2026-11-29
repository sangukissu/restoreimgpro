/**
 * "Send a photo": a photo or video you fixed or made by hand goes into a customer's My Media, as if the tool had made
 * it. Shared by the admin sheet and the server actions.
 */

export const SENT_PHOTO_TOOLS = ["restore", "family_portrait", "add_person", "remove_person"] as const
export type SentPhotoTool = (typeof SENT_PHOTO_TOOLS)[number]

/** What My Media calls each kind, so you pick what they'll see. */
export const SENT_PHOTO_LABELS: Record<SentPhotoTool, string> = {
  restore: "Restored photo",
  family_portrait: "Family portrait",
  add_person: "Person added",
  remove_person: "Person removed",
}

export const SENT_PHOTO_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }
export const MAX_SENT_PHOTOS = 10
export const MAX_SENT_PHOTO_BYTES = 40 * 1024 * 1024

export function isSentPhotoTool(value: unknown): value is SentPhotoTool {
  return typeof value === "string" && (SENT_PHOTO_TOOLS as readonly string[]).includes(value)
}

/** The tool a report or job was about, if it is one that makes photos. */
export function sentPhotoToolFor(tool: string | null | undefined): SentPhotoTool {
  return isSentPhotoTool(tool) ? tool : "restore"
}

/** Keys the upload step hands out: in the customer's own images folder, so the image proxy lets them see it. */
export function isSentPhotoKey(key: unknown, userId: string): key is string {
  if (typeof key !== "string" || !key.startsWith(`images/${userId}/`)) return false
  return /^images\/[0-9a-f-]{36}\/\d{13}-from-bringback-[0-9a-f]{8}\.(jpg|png|webp)$/.test(key)
}

// Videos: an animation you made by hand. It goes to their own videos folder (the video proxy only plays keys in
// their folder) and into video_generations, so My Media plays, downloads and deletes it like any animation.

export const SENT_VIDEO_TYPES: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm" }
export const MAX_SENT_VIDEO_BYTES = 300 * 1024 * 1024
/** What My Media calls a video you sent: it shows a video under its movement's name. */
export const SENT_VIDEO_LABEL = "Animated photo"

/** Keys the upload step hands out for a video, in the customer's own videos folder. */
export function isSentVideoKey(key: unknown, userId: string): key is string {
  if (typeof key !== "string" || !key.startsWith(`videos/${userId}/`)) return false
  return /^videos\/[0-9a-f-]{36}\/\d{13}-from-bringback-[0-9a-f]{8}\.(mp4|webm)$/.test(key)
}

/** Whether a file the admin picked is a video (else it's checked as a photo). */
export const isVideoType = (type: string) => type.startsWith("video/")
