import { cache } from "react"
import { supabaseAdmin } from "@/utils/supabase/admin"
import type {
  ActivityEvent,
  AdminUserSummary,
  AuditRow,
  CheckoutRow,
  EmailLogRow,
  GenerationRow,
  LifecycleStage,
  Overview,
  PaymentRow,
} from "./types"

export const PAGE_SIZE = 25

/** A checkout opened longer ago than this without completing counts as abandoned. */
export const ABANDONED_AFTER_MS = 30 * 60 * 1000

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const PAYMENT_COLUMNS = "id, user_id, dodo_payment_id, amount_cents, credits_purchased, status, payment_plan_id, created_at"
const CHECKOUT_COLUMNS =
  "id, user_id, session_id, plan_id, price_cents, country_code, created_at, completed_at, failed_at, reminder_sent_at, exit_reason, exit_note, feedback_at"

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

/** Whether 20261022_admin_panel.sql has been applied. */
export const isAdminSchemaReady = cache(async () => {
  const { error } = await supabaseAdmin.from("admin_audit_log").select("id", { head: true, count: "exact" }).limit(1)
  return !isMissingRelation(error)
})

export const getOverview = cache(async (): Promise<Overview> => {
  const { data, error } = await supabaseAdmin.rpc("admin_overview")
  if (error) fail("admin_overview", error)
  return data as Overview
})

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export const USER_SORTS = ["created_at", "last_sign_in_at", "credits", "revenue_cents", "generations", "last_emailed_at"] as const
export type UserSort = (typeof USER_SORTS)[number]

/** Strip characters that would break a PostgREST or() filter. */
function cleanSearch(q: string) {
  return q.replace(/[,()"*\\%]/g, " ").trim()
}

export async function listUsers(opts: {
  q?: string
  stage?: LifecycleStage
  page: number
  sort: UserSort
  asc: boolean
}): Promise<Paged<AdminUserSummary>> {
  const { from, to } = pageRange(opts.page)
  let query = supabaseAdmin.from("admin_user_summary").select("*", { count: "exact" })
  if (opts.stage) query = query.eq("stage", opts.stage)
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

/** id → summary for the handful of users shown on one page of payments/activity/etc. */
export async function usersById(ids: (string | null | undefined)[]) {
  const unique = [...new Set(ids.filter((id): id is string => !!id))]
  const map = new Map<string, AdminUserSummary>()
  if (unique.length === 0) return map
  const { data, error } = await supabaseAdmin.from("admin_user_summary").select("*").in("id", unique)
  if (error) fail("admin_user_summary", error)
  for (const row of (data ?? []) as AdminUserSummary[]) map.set(row.id, row)
  return map
}

export type ProductFeedbackRow = {
  id: string
  user_id: string
  kind: "result" | "help"
  tool: string | null
  verdict: "like" | "dislike" | null
  reason: string | null
  note: string | null
  page_path: string | null
  review_key: string | null
  created_at: string
}

export async function getProductFeedback() {
  const { data, error } = await supabaseAdmin
    .from("product_feedback")
    .select("id, user_id, kind, tool, verdict, reason, note, page_path, review_key, created_at")
    .order("created_at", { ascending: false })
    .limit(5000)
  if (error) fail("product_feedback", error)
  return (data ?? []) as ProductFeedbackRow[]
}

export async function getUserDetail(userId: string) {
  const [summary, auth, payments, checkouts, generations, emails, audit] = await Promise.all([
    supabaseAdmin.from("admin_user_summary").select("*").eq("id", userId).maybeSingle(),
    supabaseAdmin.auth.admin.getUserById(userId),
    supabaseAdmin.from("payments").select(PAYMENT_COLUMNS).eq("user_id", userId).order("created_at", { ascending: false }),
    supabaseAdmin.from("checkout_attempts").select(CHECKOUT_COLUMNS).eq("user_id", userId).order("created_at", { ascending: false }),
    supabaseAdmin.from("admin_generations").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(100),
    supabaseAdmin.from("admin_email_logs").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(50),
    supabaseAdmin.from("admin_audit_log").select("*").eq("target_user_id", userId).order("created_at", { ascending: false }).limit(50),
  ])
  if (summary.error) fail("admin_user_summary", summary.error)
  if (!summary.data) return null

  return {
    summary: summary.data as AdminUserSummary,
    auth: auth.data?.user ?? null,
    payments: (payments.data ?? []) as PaymentRow[],
    checkouts: (checkouts.data ?? []) as CheckoutRow[],
    generations: (generations.data ?? []) as GenerationRow[],
    emails: (emails.data ?? []) as EmailLogRow[],
    audit: (audit.data ?? []) as AuditRow[],
  }
}

// ---------------------------------------------------------------------------
// Activity, payments, checkouts, generations
// ---------------------------------------------------------------------------

export async function listActivity(page: number): Promise<Paged<ActivityEvent>> {
  const { from, to } = pageRange(page)
  const { data, error, count } = await supabaseAdmin
    .from("admin_activity")
    .select("*", { count: "exact" })
    .order("at", { ascending: false })
    .order("key", { ascending: true })
    .range(from, to)
  if (error) fail("admin_activity", error)
  return paged(data as ActivityEvent[], count, page)
}

export const PAYMENT_FILTERS = ["", "completed", "pending", "failed"] as const

export async function listPayments(status: string, page: number): Promise<Paged<PaymentRow>> {
  const { from, to } = pageRange(page)
  let query = supabaseAdmin.from("payments").select(PAYMENT_COLUMNS, { count: "exact" })
  if (status) query = query.eq("status", status)
  const { data, error, count } = await query.order("created_at", { ascending: false }).range(from, to)
  if (error) fail("payments", error)
  return paged(data as PaymentRow[], count, page)
}

export async function countPayments(status: string) {
  let query = supabaseAdmin.from("payments").select("id", { count: "exact", head: true })
  if (status) query = query.eq("status", status)
  const { error, count } = await query
  if (error) fail("payments", error)
  return count ?? 0
}

export const CHECKOUT_FILTERS = ["", "abandoned", "completed", "failed", "open"] as const

function checkoutQuery<Q extends { is: (c: string, v: null) => Q; not: (c: string, op: string, v: null) => Q; lt: (c: string, v: string) => Q; gte: (c: string, v: string) => Q }>(
  query: Q,
  status: string,
  now: number
) {
  const cutoff = new Date(now - ABANDONED_AFTER_MS).toISOString()
  switch (status) {
    case "abandoned":
      return query.is("completed_at", null).is("failed_at", null).lt("created_at", cutoff)
    case "open":
      return query.is("completed_at", null).is("failed_at", null).gte("created_at", cutoff)
    case "completed":
      return query.not("completed_at", "is", null)
    case "failed":
      return query.not("failed_at", "is", null)
    default:
      return query
  }
}

export async function listCheckouts(status: string, page: number, now: number): Promise<Paged<CheckoutRow>> {
  const { from, to } = pageRange(page)
  const { data, error, count } = await checkoutQuery(
    supabaseAdmin.from("checkout_attempts").select(CHECKOUT_COLUMNS, { count: "exact" }),
    status,
    now
  )
    .order("created_at", { ascending: false })
    .range(from, to)
  if (error) fail("checkout_attempts", error)
  return paged(data as CheckoutRow[], count, page)
}

export async function countCheckouts(status: string, now: number) {
  const { error, count } = await checkoutQuery(
    supabaseAdmin.from("checkout_attempts").select("id", { count: "exact", head: true }),
    status,
    now
  )
  if (error) fail("checkout_attempts", error)
  return count ?? 0
}

export function checkoutState(c: CheckoutRow, now: number) {
  if (c.completed_at) return "completed"
  if (c.failed_at) return "failed"
  return now - new Date(c.created_at).getTime() > ABANDONED_AFTER_MS ? "abandoned" : "open"
}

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

export async function countGenerations(state: string, tool: string) {
  let query = supabaseAdmin.from("admin_generations").select("id", { count: "exact", head: true })
  if (state) query = query.eq("state", state)
  if (tool) query = query.eq("tool", tool)
  const { error, count } = await query
  if (error) fail("admin_generations", error)
  return count ?? 0
}

// ---------------------------------------------------------------------------
// Email + audit logs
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

export async function listAuditLog(page: number): Promise<Paged<AuditRow>> {
  const { from, to } = pageRange(page)
  const { data, error, count } = await supabaseAdmin
    .from("admin_audit_log")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to)
  if (error) fail("admin_audit_log", error)
  return paged(data as AuditRow[], count, page)
}
