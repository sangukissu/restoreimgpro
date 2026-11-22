import { NextResponse } from "next/server"
import { deleteR2PrefixOlderThan } from "@/lib/r2"
import { isAuthorizedCronRequest } from "@/lib/cron-auth"
import { REVIEW_COPY_DAYS } from "@/lib/product-feedback"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { runMediaRetention } from "@/lib/media-retention-cleanup"

// Cron jobs must never be cached or statically rendered.
export const dynamic = "force-dynamic"
// R2 list + batch delete can take a while on large buckets; allow up to 60s.
export const maxDuration = 60

// Temp staging prefixes that hold one-shot uploads (presigned-upload-url writes
// under these). They are safe to sweep once older than the retention window.
const TEMP_PREFIXES = ["temp/family-portraits/", "temp/restorations/", "temp/add-person/", "temp/remove-person/", "temp/santa-camera/"]

// Keep temp objects for this long before deleting, so in-flight uploads and
// retries have a comfortable window. Temp files are consumed within seconds of
// upload (the ones a job uses are copied to the customer's uploads folder,
// see lib/media-retention), so 6h is a generous safety margin.
const RETENTION_MS = 6 * 60 * 60 * 1000

/**
 * Sweep stale temp staging objects from R2, then run the media retention steps
 * (lib/media-retention-cleanup: uploads after 30 days, inactive accounts).
 *
 * Called once a day by Vercel Cron (see vercel.json). The 6h retention is
 * enforced inside this handler regardless of how often the cron actually fires,
 * so a missed/delayed run never deletes objects too early.
 */
export async function GET(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const startedAt = new Date().toISOString()
  const totals = { scanned: 0, deleted: 0, skipped: 0, errors: [] as string[] }

  for (const prefix of TEMP_PREFIXES) {
    try {
      const result = await deleteR2PrefixOlderThan(prefix, RETENTION_MS)
      totals.scanned += result.scanned
      totals.deleted += result.deleted
      totals.skipped += result.skipped
      totals.errors.push(...result.errors)
    } catch (err) {
      totals.errors.push(
        `Sweep failed for prefix "${prefix}": ${
          err instanceof Error ? err.message : String(err)
        }`
      )
    }
  }

  // Results people shared for review are promised to be gone after this window.
  try {
    const result = await deleteR2PrefixOlderThan("feedback-review/", REVIEW_COPY_DAYS * 86_400_000)
    totals.scanned += result.scanned
    totals.deleted += result.deleted
    totals.skipped += result.skipped
    totals.errors.push(...result.errors)
    const { error } = await supabaseAdmin
      .from("product_feedback")
      .update({ review_key: null, review_expires_at: null })
      .lt("review_expires_at", new Date().toISOString())
    if (error) totals.errors.push(`Review copy cleanup failed: ${error.message}`)
  } catch (err) {
    totals.errors.push(`Review copy sweep failed: ${err instanceof Error ? err.message : String(err)}`)
  }

  if (totals.errors.length > 0) {
    console.warn("[cleanup-temp] completed with errors:", totals.errors)
  }

  // Whatever time is left, up to 50s from the start, goes to the retention steps; they pick up next day if cut short.
  let retention: unknown = null
  try {
    retention = await runMediaRetention(Date.parse(startedAt) + 50_000)
  } catch (err) {
    retention = { error: err instanceof Error ? err.message : String(err) }
  }

  return NextResponse.json({
    ok: true,
    startedAt,
    finishedAt: new Date().toISOString(),
    retentionHours: RETENTION_MS / (60 * 60 * 1000),
    prefixes: TEMP_PREFIXES,
    ...totals,
    retention,
  })
}
