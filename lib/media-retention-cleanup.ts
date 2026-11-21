import { supabaseAdmin } from "@/utils/supabase/admin"
import { sendAdminEmails, type AdminEmailRecipient } from "@/lib/admin/email/send"
import { greetingName } from "@/lib/admin/email/render"
import { MEDIA_TABLES, UPLOAD_COLUMNS, deleteCustomerMedia, deleteRowFiles, type MediaTable } from "@/lib/media-deletion"
import { INACTIVE_DAYS, UPLOADS_PREFIX, UPLOAD_DAYS, WARNING_DAYS } from "@/lib/media-retention"
import { deleteR2PrefixOlderThan } from "@/lib/r2"

/**
 * The daily cleanup behind the privacy page's promises (see lib/media-retention):
 *   1. uploads older than 30 days are deleted (a job reported in the last 30 days keeps them until 30 days after
 *      the report);
 *   2. 7 days before their 3 months without a visit are up, customers with results get an email;
 *   3. once the 3 months are up, their results are deleted, but only if every check below agrees they're gone.
 *
 * Nothing is deleted unless MEDIA_CLEANUP=on. Until then it only counts what it would do, and the count is in the
 * admin audit log, so it can be checked before anything is switched on.
 */

const DAY = 86_400_000
const UPLOAD_ROWS_PER_RUN = 300
const WARNINGS_PER_RUN = 100
const EXPIRIES_PER_RUN = 20
/** Anything left in the uploads folder this long (a failed request that never made a row) goes regardless. */
const ORPHAN_UPLOAD_DAYS = UPLOAD_DAYS * 2

export const WARNING_TEMPLATE = "media_expiry_warning"
const ACTOR = "system:media-retention"

const RESULT_COLUMNS: Record<MediaTable, string> = {
  image_restorations: "restored_image_url",
  family_portraits: "composed_image_url",
  add_person_generations: "composed_image_url",
  remove_person_generations: "result_image_url",
  video_generations: "video_url",
  nostalgic_hug_generations: "video_url",
  santa_camera_generations: "result_gif_url",
}

export type RetentionReport = {
  mode: "report" | "delete"
  uploads: { rows: number; files: number; failures: number; orphansDeleted: number }
  warnings: { due: number; sent: number; failed: number; nothingToDelete: number }
  expired: { due: number; deleted: number; rows: number; keptActive: number; rewarn: number }
  stoppedEarly: boolean
  errors: string[]
}

export function retentionMode(): RetentionReport["mode"] {
  return process.env.MEDIA_CLEANUP === "on" ? "delete" : "report"
}

const iso = (ms: number) => new Date(ms).toISOString()
const fileCount = (row: Record<string, unknown>, columns: readonly string[]) =>
  columns.reduce((n, c) => n + (Array.isArray(row[c]) ? (row[c] as unknown[]).length : row[c] ? 1 : 0), 0)

// ---------------------------------------------------------------------------
// 1. Uploads after 30 days
// ---------------------------------------------------------------------------

async function cleanUploads(apply: boolean, deadline: number, report: RetentionReport) {
  const cutoff = iso(Date.now() - UPLOAD_DAYS * DAY)
  // A job someone reported in the last 30 days keeps its uploads, so the report can be looked into.
  const { data: reports, error: reportError } = await supabaseAdmin
    .from("product_feedback")
    .select("generation_id")
    .not("generation_id", "is", null)
    .gte("created_at", cutoff)
  if (reportError) throw new Error(`reports: ${reportError.message}`)
  const reported = new Set((reports ?? []).map((r) => r.generation_id as string))

  for (const table of Object.keys(UPLOAD_COLUMNS) as MediaTable[]) {
    if (Date.now() > deadline) {
      report.stoppedEarly = true
      return
    }
    const columns = UPLOAD_COLUMNS[table]
    const { data, error } = await supabaseAdmin
      .from(table)
      .select(["id", "user_id", ...columns].join(", "))
      .lt("created_at", cutoff)
      .or(columns.map((c) => `${c}.not.is.null`).join(","))
      .order("created_at", { ascending: true })
      .limit(UPLOAD_ROWS_PER_RUN)
    if (error) throw new Error(`${table}: ${error.message}`)
    for (const row of (data ?? []) as unknown as Record<string, unknown>[]) {
      if (reported.has(row.id as string)) continue
      if (Date.now() > deadline) {
        report.stoppedEarly = true
        return
      }
      report.uploads.rows++
      report.uploads.files += fileCount(row, columns)
      if (!apply) continue
      const result = await deleteRowFiles(row, columns, row.user_id as string, table)
      report.uploads.failures += result.failures.length
      if (result.failures.length) report.errors.push(...result.failures.slice(0, 3))
      const { error: updateError } = await supabaseAdmin.from(table).update(result.after).eq("id", row.id as string)
      if (updateError) report.errors.push(`${table}: ${updateError.message}`)
    }
  }

  // Uploads from requests that failed before a row was made have nothing pointing at them; they go after 60 days.
  if (apply && Date.now() < deadline) {
    const swept = await deleteR2PrefixOlderThan(UPLOADS_PREFIX, ORPHAN_UPLOAD_DAYS * DAY)
    report.uploads.orphansDeleted = swept.deleted
    report.errors.push(...swept.errors.slice(0, 3))
  }
}

// ---------------------------------------------------------------------------
// Who still has results
// ---------------------------------------------------------------------------

async function usersWithResults(userIds: string[]): Promise<Set<string>> {
  const found = new Set<string>()
  for (let i = 0; i < userIds.length; i += 100) {
    const chunk = userIds.slice(i, i + 100)
    for (const [table, column] of Object.entries(RESULT_COLUMNS)) {
      const { data, error } = await supabaseAdmin
        .from(table)
        .select("user_id")
        .in("user_id", chunk)
        .is("deleted_by_customer_at", null)
        .not(column, "is", null)
      if (error) throw new Error(`${table}: ${error.message}`)
      for (const row of data ?? []) found.add(row.user_id as string)
    }
  }
  return found
}

// ---------------------------------------------------------------------------
// 2. The warning, 7 days before
// ---------------------------------------------------------------------------

function warningEmail(deleteOn: string) {
  return {
    subject: `Your BringBack photos will be deleted on ${deleteOn}`,
    body: `Hi {{name}},

It's been 3 months since you last visited BringBack. We don't keep photos for accounts that aren't being used, so the photos and videos in your My Media will be deleted on ${deleteOn}.

Want to keep them? Just open My Media before then. Any visit keeps everything for another 3 months, and you can download your photos there:

{{app_url}}/dashboard/my-media

If you'd rather they go, you don't need to do anything.

Warmly,
Harvansh
BringBack`,
  }
}

async function sendWarnings(apply: boolean, deadline: number, report: RetentionReport) {
  const now = Date.now()
  const { data, error } = await supabaseAdmin
    .from("media_retention_profiles")
    .select("user_id, email, name, credits")
    .eq("warned", false)
    .eq("cleared", false)
    .lt("last_active_at", iso(now - (INACTIVE_DAYS - WARNING_DAYS) * DAY))
    .order("last_active_at", { ascending: true })
    .limit(WARNINGS_PER_RUN * 3)
  if (error) throw new Error(`profiles: ${error.message}`)
  const due = data ?? []
  if (due.length === 0 || Date.now() > deadline) return

  const withResults = await usersWithResults(due.map((p) => p.user_id as string))
  const nothing = due.filter((p) => !withResults.has(p.user_id as string))
  const recipients = due.filter((p) => withResults.has(p.user_id as string) && p.email).slice(0, WARNINGS_PER_RUN)
  report.warnings.due = recipients.length
  report.warnings.nothingToDelete = nothing.length
  if (!apply) return

  // No results, nothing to warn about: done with them until their next visit.
  if (nothing.length > 0) {
    await supabaseAdmin.from("user_profiles").update({ media_cleared_at: iso(now) }).in("user_id", nothing.map((p) => p.user_id as string))
  }
  if (recipients.length === 0) return

  // Marked first, so nobody gets it twice. Nothing is ever deleted without a "sent" warning on record, so a failed
  // email only means they're warned again later.
  const { error: markError } = await supabaseAdmin
    .from("user_profiles")
    .update({ media_warning_sent_at: iso(now) })
    .in("user_id", recipients.map((p) => p.user_id as string))
  if (markError) throw new Error(`mark warned: ${markError.message}`)

  const deleteOn = new Date(now + WARNING_DAYS * DAY).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })
  const people: AdminEmailRecipient[] = recipients.map((p) => ({
    userId: p.user_id as string,
    email: p.email as string,
    name: greetingName(p.name as string | null, p.email as string),
    credits: (p.credits as number | null) ?? 0,
  }))
  const outcome = await sendAdminEmails(
    people,
    { ...warningEmail(deleteOn), templateKey: WARNING_TEMPLATE, idempotencyKey: `media-expiry:${iso(now).slice(0, 10)}` },
    ACTOR,
  )
  report.warnings.sent = outcome.sent
  report.warnings.failed = outcome.failed
  report.errors.push(...outcome.errors)
}

// ---------------------------------------------------------------------------
// 3. Deleting results after 3 months away
// ---------------------------------------------------------------------------

/** Every check must agree before anything is deleted. Returns why not, or null when it's safe. */
async function whyKeep(userId: string, lastActiveAt: string): Promise<"active" | "no_warning" | null> {
  const since = iso(Date.now() - INACTIVE_DAYS * DAY)
  const [auth, generations, payments, warning] = await Promise.all([
    supabaseAdmin.auth.admin.getUserById(userId),
    supabaseAdmin.from("admin_generations").select("id", { count: "exact", head: true }).eq("user_id", userId).gte("created_at", since),
    supabaseAdmin.from("payments").select("id", { count: "exact", head: true }).eq("user_id", userId).gte("created_at", since),
    supabaseAdmin
      .from("admin_email_logs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("template_key", WARNING_TEMPLATE)
      .in("status", ["sent", "delivered"])
      .gte("created_at", lastActiveAt)
      .lte("created_at", iso(Date.now() - WARNING_DAYS * DAY)),
  ])
  if (auth.error || generations.error || payments.error || warning.error) throw new Error("could not check an account")
  const lastSignIn = auth.data.user?.last_sign_in_at ? new Date(auth.data.user.last_sign_in_at).getTime() : 0
  // Signed in, made something or paid in the last 3 months: they're using it, whatever the visit date says.
  if (lastSignIn >= Date.now() - INACTIVE_DAYS * DAY || (generations.count ?? 0) > 0 || (payments.count ?? 0) > 0) return "active"
  if ((warning.count ?? 0) === 0) return "no_warning"
  return null
}

async function expireResults(apply: boolean, deadline: number, report: RetentionReport) {
  const now = Date.now()
  const { data, error } = await supabaseAdmin
    .from("media_retention_profiles")
    .select("user_id, last_active_at")
    .eq("warned", true)
    .eq("cleared", false)
    .lt("last_active_at", iso(now - INACTIVE_DAYS * DAY))
    .lt("media_warning_sent_at", iso(now - WARNING_DAYS * DAY))
    .order("last_active_at", { ascending: true })
    .limit(EXPIRIES_PER_RUN)
  if (error) throw new Error(`profiles: ${error.message}`)
  report.expired.due = (data ?? []).length

  for (const profile of data ?? []) {
    if (Date.now() > deadline) {
      report.stoppedEarly = true
      return
    }
    const userId = profile.user_id as string
    const reason = await whyKeep(userId, profile.last_active_at as string)
    if (reason === "active") {
      report.expired.keptActive++
      // They're using it: restart their clock.
      if (apply) await supabaseAdmin.from("user_profiles").update({ last_active_at: iso(now) }).eq("user_id", userId)
      continue
    }
    if (reason === "no_warning") {
      report.expired.rewarn++
      // The warning never went out: forget it, so they're warned again before anything happens.
      if (apply) await supabaseAdmin.from("user_profiles").update({ media_warning_sent_at: null }).eq("user_id", userId)
      continue
    }
    if (!apply) continue

    let rows = 0
    for (const table of Object.keys(MEDIA_TABLES) as MediaTable[]) {
      const result = await deleteCustomerMedia(userId, table, undefined, "inactive")
      rows += result.rows
      if (result.failures.length) report.errors.push(...result.failures.slice(0, 3))
    }
    report.expired.deleted++
    report.expired.rows += rows
    await supabaseAdmin.from("user_profiles").update({ media_cleared_at: iso(Date.now()) }).eq("user_id", userId)
    await supabaseAdmin.from("admin_audit_log").insert({ actor_email: ACTOR, action: "media.expired", target_user_id: userId, details: { rows } })
  }
}

// ---------------------------------------------------------------------------

/** Runs the three steps until the deadline (ms since epoch), then records what happened in the admin audit log. */
export async function runMediaRetention(deadline: number): Promise<RetentionReport> {
  const mode = retentionMode()
  const apply = mode === "delete"
  const report: RetentionReport = {
    mode,
    uploads: { rows: 0, files: 0, failures: 0, orphansDeleted: 0 },
    warnings: { due: 0, sent: 0, failed: 0, nothingToDelete: 0 },
    expired: { due: 0, deleted: 0, rows: 0, keptActive: 0, rewarn: 0 },
    stoppedEarly: false,
    errors: [],
  }
  for (const [name, step] of [
    ["uploads", cleanUploads],
    ["warnings", sendWarnings],
    ["expiry", expireResults],
  ] as const) {
    try {
      await step(apply, deadline, report)
    } catch (err) {
      report.errors.push(`${name}: ${err instanceof Error ? err.message : String(err)}`)
    }
  }
  report.errors = report.errors.slice(0, 10)
  const { error } = await supabaseAdmin.from("admin_audit_log").insert({ actor_email: ACTOR, action: "retention.run", details: report })
  if (error) console.error("[media-retention] audit write failed", error.message)
  return report
}
