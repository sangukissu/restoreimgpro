/**
 * "Send a photo": a photo you fixed by hand goes into a customer's My Media, as if the tool had made it. Shared by
 * the admin sheet and the server actions.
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
