import { copyR2Object } from "@/lib/r2"
import { supabaseAdmin } from "@/utils/supabase/admin"

/**
 * How long things are kept (see the privacy page):
 *   - uploads: 30 days, so a problem with a result can be looked into, then deleted;
 *   - results: while the customer uses their account. After 3 months without a visit they get an email, and a week
 *     later their results are deleted. Every visit to the dashboard restarts the clock.
 */
export const UPLOAD_DAYS = 30
export const INACTIVE_DAYS = 90
export const WARNING_DAYS = 7

/** Where uploads are kept for their 30 days: the customer's own private folder. */
export const UPLOADS_PREFIX = "inputs/"

/**
 * Moves a customer's upload from the short-lived staging area (cleared within a day) into their private uploads
 * folder, where it is kept for 30 days. Returns the new key, or null when it isn't one of their staged uploads or
 * the copy failed: a job never fails because of this.
 */
export async function keepUpload(key: unknown, userId: string): Promise<string | null> {
  if (typeof key !== "string" || !key.startsWith("temp/") || !key.includes(`/${userId}/`) || key.includes("..")) return null
  const name = (key.split("/").pop() ?? "upload").replace(/[^\w.-]/g, "_").slice(-80) || "upload"
  const destination = `${UPLOADS_PREFIX}${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${name}`
  try {
    return await copyR2Object(key, destination)
  } catch (err) {
    console.warn("[media-retention] could not keep an upload", err)
    return null
  }
}

/**
 * A visit to the dashboard: restarts the 3-month clock on their results. Written at most twice a day per person, so
 * it costs nothing on ordinary page loads.
 */
export async function noteVisit(userId: string) {
  const now = Date.now()
  const { error } = await supabaseAdmin
    .from("user_profiles")
    .update({ last_active_at: new Date(now).toISOString() })
    .eq("user_id", userId)
    .lt("last_active_at", new Date(now - 12 * 3_600_000).toISOString())
  if (error) console.warn("[media-retention] could not note a visit", error.message)
}
