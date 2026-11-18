import { supabaseAdmin } from "@/utils/supabase/admin"
import { FEEDBACK_REASONS, FEEDBACK_TOOL_LABELS, HELP_TOPICS, feedbackOptionLabel, isFeedbackTool } from "@/lib/product-feedback"
import { TOOL_LABELS } from "@/lib/admin/types"
import {
  MAX_REPLIES_PER_DAY,
  MAX_REPLY_LENGTH,
  TOOL_PATHS,
  canReply,
  isSafeInternalPath,
  type CustomerNotification,
  type NotificationKind,
  type NotificationList,
  type NotificationReply,
  type ReportSnapshot,
} from "./shared"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const LIST_LIMIT = 50

type Row = {
  id: string
  user_id: string
  kind: NotificationKind
  title: string
  body: string
  credits_added: number | null
  report: ReportSnapshot | null
  action_label: string | null
  action_href: string | null
  image_path: string | null
  show_card: boolean
  created_at: string
  last_activity_at: string
  read_at: string | null
  card_dismissed_at: string | null
}

const COLUMNS = "id, user_id, kind, title, body, credits_added, report, action_label, action_href, image_path, show_card, created_at, last_activity_at, read_at, card_dismissed_at"

function toCustomer(row: Row): CustomerNotification {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    body: row.body,
    creditsAdded: row.credits_added,
    report: row.report,
    actionLabel: row.action_label,
    actionHref: row.action_href,
    imagePath: row.image_path,
    createdAt: row.created_at,
    lastActivityAt: row.last_activity_at,
    read: !!row.read_at,
    card: row.show_card && !row.read_at && !row.card_dismissed_at,
  }
}

// ---------------------------------------------------------------------------
// What the notification is about
// ---------------------------------------------------------------------------

/**
 * A frozen copy of the report or job an admin action answers, from an admin ref ("feedback:<id>" or
 * "job:<tool>:<id>"). Checked against the customer, so one customer's report can never appear on another's.
 */
export async function reportSnapshot(ref: string | null | undefined, userId: string): Promise<ReportSnapshot | null> {
  if (!ref) return null
  const [kind, first, second] = ref.split(":")
  if (kind === "feedback" && first && UUID.test(first)) {
    const { data } = await supabaseAdmin.from("product_feedback").select("kind, tool, reason, note, created_at").eq("id", first).eq("user_id", userId).maybeSingle()
    if (!data) return null
    const tool = isFeedbackTool(data.tool) ? data.tool : null
    const reason = data.kind === "help" ? feedbackOptionLabel(HELP_TOPICS, data.reason) : tool ? feedbackOptionLabel(FEEDBACK_REASONS[tool], data.reason) : data.reason
    const note = typeof data.note === "string" ? data.note.trim() : ""
    return {
      kind: data.kind === "help" ? "help" : "result",
      tool,
      toolLabel: tool ? FEEDBACK_TOOL_LABELS[tool] : null,
      quote: (note || reason || "").slice(0, 300) || null,
      at: data.created_at,
    }
  }
  if (kind === "job" && first && second && UUID.test(second)) {
    const { data } = await supabaseAdmin.from("admin_generations").select("tool, created_at").eq("id", second).eq("tool", first).eq("user_id", userId).maybeSingle()
    if (!data) return null
    return { kind: "job", tool: data.tool, toolLabel: TOOL_LABELS[data.tool] ?? data.tool, quote: null, at: data.created_at }
  }
  return null
}

/** The "Try again" button for the tool a report or job was about. */
export function tryAgainFor(report: ReportSnapshot | null): { label: string; href: string } | null {
  const href = report?.tool ? TOOL_PATHS[report.tool] : undefined
  return href ? { label: "Try again", href } : null
}

/** Wording of the account update sent when an admin adds credits. */
export function creditNote(credits: number, balance: number, report: ReportSnapshot | null) {
  const amount = `${credits} credit${credits === 1 ? "" : "s"}`
  const now = `You now have ${balance} credit${balance === 1 ? "" : "s"}.`
  let why = ""
  if (report?.kind === "help") why = " after your message"
  else if (report?.kind === "result") why = ` after your report about your ${(report.toolLabel ?? "photo").toLowerCase()}`
  else if (report?.kind === "job") why = ` because your ${(report.toolLabel ?? "photo").toLowerCase()} didn't come out right`
  return { title: `${amount} added to your account`, body: `We've added ${amount}${why}. ${now}` }
}

// ---------------------------------------------------------------------------
// Creating
// ---------------------------------------------------------------------------

export type NewNotification = {
  userId: string
  kind: NotificationKind
  title: string
  body: string
  creditsAdded?: number | null
  reportRef?: string | null
  report?: ReportSnapshot | null
  action?: { label: string; href: string } | null
  imagePath?: string | null
  announcementId?: string | null
  showCard?: boolean
  sentBy: string
  /** Same key twice creates one notification, so a retried admin action can't double up. */
  dedupeKey?: string | null
}

function rowFor(n: NewNotification) {
  const action = n.action && isSafeInternalPath(n.action.href) && n.action.label.trim() ? n.action : null
  return {
    user_id: n.userId,
    kind: n.kind,
    title: n.title.trim().slice(0, 200),
    body: n.body.trim().slice(0, 6000),
    credits_added: n.creditsAdded && n.creditsAdded > 0 ? Math.floor(n.creditsAdded) : null,
    report_ref: n.reportRef ?? null,
    report: n.report ?? null,
    action_label: action ? action.label.trim().slice(0, 40) : null,
    action_href: action ? action.href : null,
    image_path: isSafeInternalPath(n.imagePath) ? n.imagePath : null,
    announcement_id: n.announcementId ?? null,
    // Personal messages and account updates always get the one-time card; announcements only when asked.
    show_card: n.kind === "announcement" ? !!n.showCard : true,
    sent_by: n.sentBy,
    dedupe_key: n.dedupeKey ?? null,
  }
}

export async function createNotification(n: NewNotification): Promise<{ ok: true; id: string } | { ok: false; message: string }> {
  if (!UUID.test(n.userId) || !n.title.trim() || !n.body.trim()) return { ok: false, message: "Missing title or message." }
  const { data, error } = await supabaseAdmin.from("notifications").insert(rowFor(n)).select("id").single()
  if (error) {
    if (error.code === "23505" && n.dedupeKey) {
      const { data: existing } = await supabaseAdmin.from("notifications").select("id").eq("dedupe_key", n.dedupeKey).maybeSingle()
      if (existing) return { ok: true, id: existing.id }
    }
    return { ok: false, message: error.message }
  }
  return { ok: true, id: data.id }
}

/** One notification per person, inserted in chunks. Returns how many were created. */
export async function createNotificationsForMany(userIds: string[], template: Omit<NewNotification, "userId" | "dedupeKey">) {
  let created = 0
  for (let i = 0; i < userIds.length; i += 500) {
    const rows = userIds.slice(i, i + 500).filter((id) => UUID.test(id)).map((userId) => rowFor({ ...template, userId }))
    if (rows.length === 0) continue
    const { error, count } = await supabaseAdmin.from("notifications").insert(rows, { count: "exact" })
    if (error) throw new Error(error.message)
    created += count ?? rows.length
  }
  return created
}

// ---------------------------------------------------------------------------
// The customer's inbox
// ---------------------------------------------------------------------------

export async function listForUser(userId: string): Promise<NotificationList> {
  const [{ data, error }, unreadResult] = await Promise.all([
    supabaseAdmin.from("notifications").select(COLUMNS).eq("user_id", userId).order("last_activity_at", { ascending: false }).limit(LIST_LIMIT),
    supabaseAdmin.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", userId).is("read_at", null),
  ])
  if (error) throw new Error(error.message)
  const items = ((data ?? []) as Row[]).map(toCustomer)
  // The card shows the newest personal message or account update first; an announcement only if nothing else waits.
  const card = items.find((n) => n.card && n.kind !== "announcement") ?? items.find((n) => n.card) ?? null
  return { items, unread: unreadResult.count ?? 0, card }
}

async function ownRow(userId: string, id: string): Promise<Row | null> {
  if (!UUID.test(id)) return null
  const { data } = await supabaseAdmin.from("notifications").select(COLUMNS).eq("id", id).eq("user_id", userId).maybeSingle()
  return (data as Row | null) ?? null
}

/** Opening a notification marks it read: that's what the admin's "Seen" shows. */
export async function openForUser(userId: string, id: string): Promise<{ item: CustomerNotification; replies: NotificationReply[] } | null> {
  const row = await ownRow(userId, id)
  if (!row) return null
  if (!row.read_at) {
    const readAt = new Date().toISOString()
    await supabaseAdmin.from("notifications").update({ read_at: readAt }).eq("id", id).eq("user_id", userId)
    row.read_at = readAt
  }
  const { data } = await supabaseAdmin
    .from("notification_replies")
    .select("id, author, body, created_at")
    .eq("notification_id", id)
    .order("created_at", { ascending: true })
  const replies = (data ?? []).map((r) => ({ id: r.id, author: r.author, body: r.body, createdAt: r.created_at })) as NotificationReply[]
  return { item: toCustomer(row), replies }
}

/** "Got it" on the dashboard card: the card goes, and the notification counts as seen. */
export async function dismissCardForUser(userId: string, id: string) {
  const row = await ownRow(userId, id)
  if (!row) return false
  const now = new Date().toISOString()
  await supabaseAdmin.from("notifications").update({ card_dismissed_at: now, read_at: row.read_at ?? now }).eq("id", id).eq("user_id", userId)
  return true
}

export type ReplyResult = { ok: true; reply: NotificationReply } | { ok: false; status: number; message: string }

/** A customer's reply. It lands in the admin Today queue as "reply:<id>". It never sends an email. */
export async function replyAsCustomer(userId: string, id: string, rawBody: unknown): Promise<ReplyResult> {
  const body = typeof rawBody === "string" ? rawBody.replace(/\r\n/g, "\n").trim() : ""
  if (!body) return { ok: false, status: 400, message: "Write a reply first." }
  if (body.length > MAX_REPLY_LENGTH) return { ok: false, status: 400, message: `Keep it under ${MAX_REPLY_LENGTH} characters.` }
  const row = await ownRow(userId, id)
  if (!row) return { ok: false, status: 404, message: "Not found." }
  if (!canReply(row.kind)) return { ok: false, status: 400, message: "This one can't be replied to." }

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { count } = await supabaseAdmin
    .from("notification_replies")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("author", "customer")
    .gte("created_at", since)
  if ((count ?? 0) >= MAX_REPLIES_PER_DAY) return { ok: false, status: 429, message: "That's a lot of replies today. Harvansh will get back to you soon." }

  const { data, error } = await supabaseAdmin
    .from("notification_replies")
    .insert({ notification_id: id, user_id: userId, author: "customer", body })
    .select("id, author, body, created_at")
    .single()
  if (error) return { ok: false, status: 500, message: "Couldn't send. Try again." }
  await supabaseAdmin.from("notifications").update({ last_activity_at: data.created_at }).eq("id", id)
  return { ok: true, reply: { id: data.id, author: "customer", body: data.body, createdAt: data.created_at } }
}
