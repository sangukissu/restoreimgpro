import { cache } from "react"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { JOB_SOURCES, jobCost, jobFacts } from "./media"
import type {
  AdminThread,
  AdminTouchUp,
  AnnouncementRow,
  AdminUserSummary,
  AuditRow,
  CheckoutRow,
  DeletionRow,
  EmailLogRow,
  FeedbackRow,
  FeedbackStats,
  FocusDetail,
  GenerationRow,
  JobDetail,
  NotificationLogRow,
  Overview,
  PaymentRow,
  QueueRow,
  WebhookRow,
} from "./types"
import { deletedLabel, type RetentionRun } from "./types"
import { groupQuery, type GroupKey } from "./segments"

export const PAGE_SIZE = 25

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const PAYMENT_COLUMNS = "id, user_id, dodo_payment_id, amount_cents, credits_purchased, status, payment_plan_id, created_at"

/** One clock reading per request, so every row on a page agrees on "now". */
export const getRequestNow = cache(() => Date.now())

export function isUuid(value: string) {
  return UUID.test(value)
}

/** Postgres "relation does not exist" or PostgREST "not in schema cache": the migration hasn't run. */
export function isMissingRelation(error: { code?: string; message?: string } | null | undefined) {
  if (!error) return false
  return (
    error.code === "42P01" ||
    error.code === "42883" ||
    error.code === "PGRST202" ||
    error.code === "PGRST205" ||
    /does not exist|schema cache/i.test(error.message ?? "")
  )
}

function fail(context: string, error: { message: string }): never {
  throw new Error(`${context}: ${error.message}`)
}

export function pageRange(page: number, pageSize = PAGE_SIZE) {
  const from = (page - 1) * pageSize
  return { from, to: from + pageSize - 1 }
}

export type Paged<T> = { rows: T[]; total: number; page: number; totalPages: number }

function paged<T>(rows: T[] | null, count: number | null, page: number, pageSize = PAGE_SIZE): Paged<T> {
  const total = count ?? 0
  return { rows: rows ?? [], total, page, totalPages: Math.max(1, Math.ceil(total / pageSize)) }
}

/** Whether 20261109_admin_workspace.sql has been run. */
export const isAdminSchemaReady = cache(async () => {
  const { error } = await supabaseAdmin.from("admin_queue").select("ref", { head: true, count: "exact" }).limit(1)
  return !isMissingRelation(error)
})

export const getOverview = cache(async (): Promise<Overview> => {
  const { data, error } = await supabaseAdmin.rpc("admin_overview")
  if (error) fail("admin_overview", error)
  return data as Overview
})

// ---------------------------------------------------------------------------
// Today
// ---------------------------------------------------------------------------

/**
 * The media cleanup's latest nightly report (lib/media-retention-cleanup writes one to the audit log after every
 * run), so the Today page shows whether it ran and what it counted, without digging through the log.
 */
export async function getLatestRetentionRun(): Promise<RetentionRun | null> {
  const { data, error } = await supabaseAdmin
    .from("admin_audit_log")
    .select("created_at, details")
    .eq("actor_email", "system:media-retention")
    .eq("action", "retention.run")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) fail("admin_audit_log", error)
  return data ? { at: data.created_at as string, report: (data.details ?? {}) as RetentionRun["report"] } : null
}

export async function countQueue() {
  const { count, error } = await supabaseAdmin.from("admin_queue").select("ref", { head: true, count: "exact" })
  if (error) fail("admin_queue", error)
  return count ?? 0
}

export async function listQueue(page: number): Promise<Paged<QueueRow>> {
  const { from, to } = pageRange(page)
  const { data, error, count } = await supabaseAdmin
    .from("admin_queue")
    .select("*", { count: "exact" })
    .order("at", { ascending: false })
    .order("ref", { ascending: true })
    .range(from, to)
  if (error) fail("admin_queue", error)
  return paged(data as QueueRow[], count, page)
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export const USER_SORTS = ["last_activity_at", "created_at", "last_paid_at", "revenue_cents", "generations", "credits", "last_emailed_at"] as const
export type UserSort = (typeof USER_SORTS)[number]

/** Strip characters that would break a PostgREST or() filter. */
function cleanSearch(q: string) {
  return q.replace(/[,()"*\\%]/g, " ").trim()
}

export async function listUsers(opts: {
  q?: string
  group: GroupKey
  page: number
  sort: UserSort
  asc: boolean
}): Promise<Paged<AdminUserSummary>> {
  const { from, to } = pageRange(opts.page)
  let query = groupQuery(opts.group, { count: true })
  const search = cleanSearch(opts.q ?? "")
  if (search) {
    query = isUuid(search) ? query.eq("id", search) : query.or(`email.ilike.*${search}*,name.ilike.*${search}*`)
  }
  const { data, error, count } = await query
    .order(opts.sort, { ascending: opts.asc, nullsFirst: false })
    .order("id", { ascending: true })
    .range(from, to)
  if (error) fail("admin_user_summary", error)
  return paged(data as AdminUserSummary[], count, opts.page)
}

/** id to summary for the handful of users shown on one page of a list. */
export async function usersById(ids: (string | null | undefined)[]) {
  const unique = [...new Set(ids.filter((id): id is string => !!id))]
  const map = new Map<string, AdminUserSummary>()
  if (unique.length === 0) return map
  const { data, error } = await supabaseAdmin.from("admin_user_summary").select("*").in("id", unique)
  if (error) fail("admin_user_summary", error)
  for (const row of (data ?? []) as AdminUserSummary[]) map.set(row.id, row)
  return map
}

export type UserProfileDates = {
  winback_email_1_sent_at: string | null
  winback_email_2_sent_at: string | null
  first_result_email_sent_at: string | null
}

export async function getUserDetail(userId: string) {
  const [summary, auth, profile, payments, checkouts, generations, emails, audit, feedback, notifications, replies, touchUps] = await Promise.all([
    supabaseAdmin.from("admin_user_summary").select("*").eq("id", userId).maybeSingle(),
    supabaseAdmin.auth.admin.getUserById(userId),
    supabaseAdmin
      .from("user_profiles")
      .select("winback_email_1_sent_at, winback_email_2_sent_at, first_result_email_sent_at")
      .eq("user_id", userId)
      .maybeSingle(),
    supabaseAdmin.from("payments").select(PAYMENT_COLUMNS).eq("user_id", userId).order("created_at", { ascending: false }),
    supabaseAdmin.from("admin_checkouts").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    supabaseAdmin.from("admin_generations").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(200),
    supabaseAdmin.from("admin_email_logs").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(100),
    supabaseAdmin.from("admin_audit_log").select("*").eq("target_user_id", userId).order("created_at", { ascending: false }).limit(100),
    supabaseAdmin.from("admin_feedback").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    supabaseAdmin
      .from("notifications")
      .select("id, kind, title, credits_added, created_at, read_at")
      .eq("user_id", userId)
      .neq("kind", "announcement")
      .order("created_at", { ascending: false })
      .limit(100),
    supabaseAdmin
      .from("notification_replies")
      .select("id, notification_id, body, created_at")
      .eq("user_id", userId)
      .eq("author", "customer")
      .order("created_at", { ascending: false })
      .limit(100),
    // Touch-ups (lib/portrait-touch-up) are family portraits paid for with a free touch-up, not credits.
    supabaseAdmin.from("family_portraits").select("id").eq("user_id", userId).not("fixed_from_id", "is", null).limit(200),
  ])
  if (summary.error) fail("admin_user_summary", summary.error)
  if (!summary.data) return null

  return {
    summary: summary.data as AdminUserSummary,
    auth: auth.data?.user ?? null,
    profile: (profile.data ?? null) as UserProfileDates | null,
    payments: (payments.data ?? []) as PaymentRow[],
    checkouts: (checkouts.data ?? []) as CheckoutRow[],
    generations: (generations.data ?? []) as GenerationRow[],
    emails: (emails.data ?? []) as EmailLogRow[],
    audit: (audit.data ?? []) as AuditRow[],
    feedback: (feedback.data ?? []) as FeedbackRow[],
    notifications: (notifications.data ?? []) as NotificationLogRow[],
    customerReplies: (replies.data ?? []) as { id: string; notification_id: string; body: string; created_at: string }[],
    touchUpIds: ((touchUps.data ?? []) as { id: string }[]).map((r) => r.id),
  }
}

export type UserDetail = NonNullable<Awaited<ReturnType<typeof getUserDetail>>>

// ---------------------------------------------------------------------------
// The item a user page was opened on
// ---------------------------------------------------------------------------

async function isHandled(ref: string) {
  const { data } = await supabaseAdmin.from("admin_handled").select("ref").eq("ref", ref).maybeSingle()
  return !!data
}

export async function getJob(tool: string, id: string, userId: string): Promise<{ job: JobDetail; row: Record<string, unknown> } | null> {
  const source = JOB_SOURCES[tool]
  if (!source || !isUuid(id)) return null
  const [generation, record] = await Promise.all([
    supabaseAdmin.from("admin_generations").select("*").eq("tool", tool).eq("id", id).eq("user_id", userId).maybeSingle(),
    supabaseAdmin.from(source.table).select(["id", "status", ...source.columns].join(", ")).eq("id", id).eq("user_id", userId).maybeSingle(),
  ])
  if (generation.error) fail("admin_generations", generation.error)
  if (record.error) fail(source.table, record.error)
  if (!generation.data || !record.data) return null
  const g = generation.data as GenerationRow
  const row = record.data as unknown as Record<string, unknown>
  const { facts, credit } = jobFacts(tool, row)
  const deleted = g.deleted_by_customer_at
    ? [{ label: deletedLabel(g) ?? "Deleted", value: `${new Date(g.deleted_by_customer_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}, with its files` }]
    : []
  return {
    row,
    job: {
      tool,
      id,
      status: g.status,
      state: g.state,
      created_at: g.created_at,
      updated_at: g.updated_at,
      error_message: g.error_message,
      cost: jobCost(tool),
      facts: [...deleted, ...facts],
      credit,
    },
  }
}

/** The touch-up chat and attempts behind a family portrait (by the portrait the customer first made). */
export async function getTouchUp(userId: string, rootId: string): Promise<AdminTouchUp | null> {
  if (!isUuid(rootId)) return null
  const [chat, attempts, left] = await Promise.all([
    supabaseAdmin.from("portrait_touch_up_chats").select("events, status").eq("user_id", userId).eq("root_id", rootId).maybeSingle(),
    supabaseAdmin
      .from("portrait_touch_ups")
      .select("id, kind, verdict, used, targets, result_portrait_id, created_at")
      .eq("user_id", userId)
      .eq("root_id", rootId)
      .order("created_at", { ascending: true }),
    supabaseAdmin.rpc("touch_ups_left", { p_user_id: userId }),
  ])
  // Before the touch-up tables exist (or with nothing to show) there's no panel.
  if (chat.error || attempts.error) return null
  if (!chat.data && !attempts.data?.length) return null
  const resultIds = (attempts.data ?? []).map((a) => a.result_portrait_id).filter((id): id is string => !!id)
  const statuses = new Map<string, string>()
  if (resultIds.length) {
    const { data } = await supabaseAdmin.from("family_portraits").select("id, status").in("id", resultIds)
    for (const row of data ?? []) statuses.set(row.id, row.status)
  }
  return {
    left: typeof left.data === "number" ? left.data : 0,
    status: chat.data?.status === "sent_to_team" ? "sent_to_team" : "open",
    events: (chat.data?.events ?? []) as AdminTouchUp["events"],
    attempts: (attempts.data ?? []).map((a) => ({
      id: a.id,
      kind: a.kind,
      status: a.result_portrait_id ? statuses.get(a.result_portrait_id) ?? "unknown" : a.used ? "starting" : "failed",
      verdict: a.verdict,
      used: a.used,
      people: Array.isArray(a.targets) ? a.targets.length : 0,
      resultId: a.result_portrait_id,
      created_at: a.created_at,
    })),
  }
}

export async function getFocus(ref: string | undefined, userId: string): Promise<FocusDetail | null> {
  if (!ref) return null
  const [kind, first, second] = ref.split(":")

  if (kind === "job" && first && second) {
    const found = await getJob(first, second, userId)
    return found ? { kind: "job", ref, handled: await isHandled(ref), job: found.job } : null
  }
  if (!first || !isUuid(first)) return null

  if (kind === "payment") {
    const [{ data, error }, webhooks, handled] = await Promise.all([
      supabaseAdmin.from("payments").select(PAYMENT_COLUMNS).eq("id", first).eq("user_id", userId).maybeSingle(),
      supabaseAdmin.from("webhook_events").select("id, event_type, processed, created_at").eq("payment_id", first).order("created_at", { ascending: false }),
      isHandled(ref),
    ])
    if (error) fail("payments", error)
    return data ? { kind: "payment", ref, handled, payment: data as PaymentRow, webhooks: (webhooks.data ?? []) as WebhookRow[] } : null
  }
  if (kind === "checkout") {
    const [{ data, error }, handled] = await Promise.all([
      supabaseAdmin.from("admin_checkouts").select("*").eq("id", first).eq("user_id", userId).maybeSingle(),
      isHandled(ref),
    ])
    if (error) fail("admin_checkouts", error)
    return data ? { kind: "checkout", ref, handled, checkout: data as CheckoutRow } : null
  }
  if (kind === "reply") {
    const thread = await getThread(first, userId)
    return thread ? { kind: "reply", ref, handled: await isHandled(ref), thread } : null
  }
  if (kind === "feedback") {
    const { data, error } = await supabaseAdmin.from("admin_feedback").select("*").eq("id", first).eq("user_id", userId).maybeSingle()
    if (error) fail("admin_feedback", error)
    if (!data) return null
    const feedback = data as FeedbackRow
    const [linked, touchUp] = await Promise.all([
      feedback.tool && feedback.generation_id ? getJob(feedback.tool, feedback.generation_id, userId) : null,
      feedback.tool === "family_portrait" && feedback.generation_id ? getTouchUp(userId, feedback.generation_id) : null,
    ])
    return { kind: "feedback", ref, handled: !!feedback.handled_at, feedback, job: linked?.job ?? null, touchUp }
  }
  return null
}

/** Announcements, newest first, each with how many recipients have opened it. */
export async function listAnnouncements(): Promise<AnnouncementRow[]> {
  const { data, error } = await supabaseAdmin
    .from("announcements")
    .select("id, title, body, segment, show_card, recipients, sent_by, created_at")
    .order("created_at", { ascending: false })
    .limit(50)
  if (error) fail("announcements", error)
  const rows = data ?? []
  const seen = await Promise.all(
    rows.map((a) => supabaseAdmin.from("notifications").select("id", { count: "exact", head: true }).eq("announcement_id", a.id).not("read_at", "is", null))
  )
  return rows.map((a, i) => ({ ...a, seen: seen[i].count ?? 0 })) as AnnouncementRow[]
}

/** The conversation a customer reply belongs to, checked against the customer. */
async function getThread(replyId: string, userId: string): Promise<AdminThread | null> {
  const { data: reply } = await supabaseAdmin.from("notification_replies").select("notification_id").eq("id", replyId).eq("user_id", userId).maybeSingle()
  if (!reply) return null
  const [{ data: notification }, { data: replies }] = await Promise.all([
    supabaseAdmin
      .from("notifications")
      .select("id, kind, title, body, credits_added, report, created_at, read_at, sent_by")
      .eq("id", reply.notification_id)
      .eq("user_id", userId)
      .maybeSingle(),
    supabaseAdmin
      .from("notification_replies")
      .select("id, author, body, created_at, sent_by")
      .eq("notification_id", reply.notification_id)
      .order("created_at", { ascending: true }),
  ])
  if (!notification) return null
  return { notification: notification as AdminThread["notification"], replies: (replies ?? []) as AdminThread["replies"] }
}

// ---------------------------------------------------------------------------
// Payments and checkouts
// ---------------------------------------------------------------------------

export const PAYMENT_FILTERS = ["", "completed", "pending", "failed"] as const

export async function listPayments(status: string, page: number): Promise<Paged<PaymentRow>> {
  const { from, to } = pageRange(page)
  let query = supabaseAdmin.from("payments").select(PAYMENT_COLUMNS, { count: "exact" })
  if (status) query = query.eq("status", status)
  const { data, error, count } = await query.order("created_at", { ascending: false }).range(from, to)
  if (error) fail("payments", error)
  return paged(data as PaymentRow[], count, page)
}

export const CHECKOUT_FILTERS = ["", "abandoned", "open", "failed", "completed", "recovered"] as const

export async function listCheckouts(state: string, page: number): Promise<Paged<CheckoutRow>> {
  const { from, to } = pageRange(page)
  let query = supabaseAdmin.from("admin_checkouts").select("*", { count: "exact" })
  if (state) query = query.eq("state", state)
  const { data, error, count } = await query.order("created_at", { ascending: false }).range(from, to)
  if (error) fail("admin_checkouts", error)
  return paged(data as CheckoutRow[], count, page)
}

// ---------------------------------------------------------------------------
// Generations
// ---------------------------------------------------------------------------

export const GENERATION_FILTERS = ["", "failed", "stuck", "in_progress", "completed"] as const

export async function listGenerations(opts: { state: string; tool: string; page: number }): Promise<Paged<GenerationRow>> {
  const { from, to } = pageRange(opts.page)
  let query = supabaseAdmin.from("admin_generations").select("*", { count: "exact" })
  if (opts.state) query = query.eq("state", opts.state)
  if (opts.tool) query = query.eq("tool", opts.tool)
  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: true })
    .range(from, to)
  if (error) fail("admin_generations", error)
  return paged(data as GenerationRow[], count, opts.page)
}

// ---------------------------------------------------------------------------
// Feedback
// ---------------------------------------------------------------------------

export const FEEDBACK_FILTERS = ["open", "done", "reports", "help", "likes"] as const

export async function listFeedback(filter: string, page: number): Promise<Paged<FeedbackRow>> {
  const { from, to } = pageRange(page)
  let query = supabaseAdmin.from("admin_feedback").select("*", { count: "exact" })
  const needsReply = "kind.eq.help,and(kind.eq.result,verdict.eq.dislike)"
  switch (filter) {
    case "done":
      query = query.or(needsReply).not("handled_at", "is", null)
      break
    case "reports":
      query = query.eq("kind", "result").eq("verdict", "dislike")
      break
    case "help":
      query = query.eq("kind", "help")
      break
    case "likes":
      query = query.eq("kind", "result").eq("verdict", "like")
      break
    default:
      query = query.or(needsReply).is("handled_at", null)
  }
  const { data, error, count } = await query.order("created_at", { ascending: false }).range(from, to)
  if (error) fail("admin_feedback", error)
  return paged(data as FeedbackRow[], count, page)
}

export async function getFeedbackStats(): Promise<FeedbackStats> {
  const { data, error } = await supabaseAdmin.rpc("admin_feedback_stats")
  if (error) fail("admin_feedback_stats", error)
  return data as FeedbackStats
}

// ---------------------------------------------------------------------------
// Email and audit logs
// ---------------------------------------------------------------------------

export async function listEmailLogs(page: number): Promise<Paged<EmailLogRow>> {
  const { from, to } = pageRange(page)
  const { data, error, count } = await supabaseAdmin
    .from("admin_email_logs")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to)
  if (error) fail("admin_email_logs", error)
  return paged(data as EmailLogRow[], count, page)
}

export const AUDIT_FILTERS = ["", "credits", "email", "photos", "retention", "account", "case"] as const

export async function listAuditLog(filter: string, page: number): Promise<Paged<AuditRow>> {
  const { from, to } = pageRange(page)
  let query = supabaseAdmin.from("admin_audit_log").select("*", { count: "exact" })
  if (filter === "photos") query = query.like("action", "photo%")
  else if (filter === "retention") query = query.or("action.like.retention.*,action.eq.media.expired")
  else if (filter) query = query.like("action", `${filter}.%`)
  const { data, error, count } = await query.order("created_at", { ascending: false }).range(from, to)
  if (error) fail("admin_audit_log", error)
  return paged(data as AuditRow[], count, page)
}

export async function listDeletions(page: number): Promise<Paged<DeletionRow>> {
  const { from, to } = pageRange(page)
  const { data, error, count } = await supabaseAdmin
    .from("deletion_audit_log")
    .select("id, user_id, email_at_deletion, status, error_message, created_at, completed_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to)
  if (error) fail("deletion_audit_log", error)
  return paged(data as DeletionRow[], count, page)
}

// ---------------------------------------------------------------------------
// Search across everything
// ---------------------------------------------------------------------------

export type SearchHit = { key: string; title: string; sub: string; href: string }

export async function searchEverything(raw: string): Promise<SearchHit[]> {
  const q = cleanSearch(raw)
  if (!q) return []
  const hits: SearchHit[] = []

  if (isUuid(q)) {
    const [user, jobs, payment, checkout, feedback] = await Promise.all([
      supabaseAdmin.from("admin_user_summary").select("id, email").eq("id", q).maybeSingle(),
      supabaseAdmin.from("admin_generations").select("id, user_id, tool, state").eq("id", q),
      supabaseAdmin.from("payments").select("id, user_id, status").eq("id", q).maybeSingle(),
      supabaseAdmin.from("checkout_attempts").select("id, user_id, plan_id").eq("id", q).maybeSingle(),
      supabaseAdmin.from("product_feedback").select("id, user_id, kind").eq("id", q).maybeSingle(),
    ])
    if (user.data) hits.push({ key: `u${user.data.id}`, title: user.data.email || user.data.id, sub: "User", href: `/admin/users/${user.data.id}` })
    for (const j of jobs.data ?? []) {
      hits.push({ key: `j${j.id}`, title: `Job ${j.tool}`, sub: j.state, href: `/admin/users/${j.user_id}?focus=job:${j.tool}:${j.id}` })
    }
    if (payment.data) hits.push({ key: `p${payment.data.id}`, title: "Payment", sub: payment.data.status, href: `/admin/users/${payment.data.user_id}?focus=payment:${payment.data.id}` })
    if (checkout.data) hits.push({ key: `c${checkout.data.id}`, title: "Checkout", sub: checkout.data.plan_id ?? "", href: `/admin/users/${checkout.data.user_id}?focus=checkout:${checkout.data.id}` })
    if (feedback.data) hits.push({ key: `f${feedback.data.id}`, title: feedback.data.kind === "help" ? "Help message" : "Feedback", sub: "", href: `/admin/users/${feedback.data.user_id}?focus=feedback:${feedback.data.id}` })
    return hits
  }

  const [payments, users] = await Promise.all([
    supabaseAdmin.from("payments").select("id, user_id, status, dodo_payment_id").eq("dodo_payment_id", q),
    supabaseAdmin.from("admin_user_summary").select("id, email, name, credits").or(`email.ilike.*${q}*,name.ilike.*${q}*`).order("created_at", { ascending: false }).limit(25),
  ])
  for (const p of payments.data ?? []) {
    hits.push({ key: `p${p.id}`, title: "Payment", sub: `${p.dodo_payment_id} · ${p.status}`, href: `/admin/users/${p.user_id}?focus=payment:${p.id}` })
  }
  for (const u of users.data ?? []) {
    hits.push({ key: `u${u.id}`, title: u.email || u.id, sub: `${u.name || "No name"} · ${u.credits} credits`, href: `/admin/users/${u.id}` })
  }
  return hits
}
