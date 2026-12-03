export type LifecycleStage =
  | "signed_up"
  | "tried_free"
  | "checkout_abandoned"
  | "paid_no_generation"
  | "customer"
  | "generation_failed"

export const LIFECYCLE_LABELS: Record<LifecycleStage, string> = {
  signed_up: "Signed up",
  tried_free: "Tried free",
  checkout_abandoned: "Abandoned checkout",
  paid_no_generation: "Paid, never generated",
  customer: "Paying customer",
  generation_failed: "Latest job failed",
}

/** "Tried free" has no members now that there is no free tier, so it isn't offered as a filter. */
export const VISIBLE_STAGES: LifecycleStage[] = ["signed_up", "checkout_abandoned", "paid_no_generation", "customer", "generation_failed"]

export function isStage(value: string | undefined | null): value is LifecycleStage {
  return !!value && value in LIFECYCLE_LABELS
}

export const TOOL_LABELS: Record<string, string> = {
  restore: "Restore",
  animate: "Animate",
  hug: "Nostalgic hug",
  add_person: "Add person",
  remove_person: "Remove person",
  family_portrait: "Family portrait",
}

/** Row of the admin_user_summary view. */
export type AdminUserSummary = {
  id: string
  email: string
  name: string
  created_at: string
  last_sign_in_at: string | null
  provider: string | null
  credits: number
  is_admin: boolean
  completed_payments: number
  revenue_cents: number
  last_paid_at: string | null
  abandoned_checkouts: number
  last_abandoned_at: string | null
  generations: number
  failed_generations: number
  last_generation_at: string | null
  last_generation_state: string | null
  last_generation_tool: string | null
  last_emailed_at: string | null
  stage: LifecycleStage
  last_paid_cents: number | null
  last_checkout_at: string | null
  /** Latest of signing up, signing in, opening checkout, paying or starting a job. */
  last_activity_at: string
}

export type PaymentRow = {
  id: string
  user_id: string
  dodo_payment_id: string | null
  amount_cents: number
  credits_purchased: number
  status: string
  payment_plan_id: string | null
  created_at: string
}

export type CheckoutState = "completed" | "failed" | "open" | "recovered" | "abandoned"

/** Row of the admin_checkouts view. */
export type CheckoutRow = {
  id: string
  user_id: string
  session_id: string | null
  plan_id: string | null
  price_cents: number | null
  country_code: string | null
  created_at: string
  completed_at: string | null
  failed_at: string | null
  reminder_sent_at: string | null
  exit_reason: string | null
  exit_note: string | null
  feedback_at: string | null
  state: CheckoutState
}

/** Row of the admin_generations view. */
export type GenerationRow = {
  id: string
  user_id: string
  tool: string
  status: string
  state: "completed" | "failed" | "in_progress" | "stuck"
  error_message: string | null
  created_at: string
  updated_at: string | null
  /** Its files are gone, the record stays: the customer deleted it, or 3 months without a visit (deleted_reason). */
  deleted_by_customer_at: string | null
  deleted_reason: "customer" | "inactive" | null
}

/** How the admin names a generation whose files are gone. */
export function deletedLabel(g: Pick<GenerationRow, "deleted_by_customer_at" | "deleted_reason">) {
  if (!g.deleted_by_customer_at) return null
  return g.deleted_reason === "inactive" ? "Deleted after 3 months away" : "Deleted by customer"
}

export type EmailLogRow = {
  id: string
  user_id: string | null
  to_email: string
  from_email: string
  subject: string
  body_text: string
  template_key: string | null
  batch_id: string | null
  resend_id: string | null
  status: "sent" | "failed"
  error: string | null
  sent_by: string
  created_at: string
}

/** One nightly media cleanup report, as lib/media-retention-cleanup records it. */
export type RetentionRun = {
  at: string
  report: {
    mode?: "report" | "delete"
    uploads?: { rows?: number; files?: number; failures?: number; orphansDeleted?: number }
    warnings?: { due?: number; sent?: number; failed?: number }
    expired?: { due?: number; deleted?: number }
    stoppedEarly?: boolean
    errors?: string[]
  }
}

export type AuditRow = {
  id: string
  actor_email: string
  action: string
  target_user_id: string | null
  details: Record<string, unknown>
  created_at: string
}

export type DeletionRow = {
  id: string
  user_id: string | null
  email_at_deletion: string | null
  status: string
  error_message: string | null
  created_at: string
  completed_at: string | null
}

export type WebhookRow = { id: string; event_type: string; processed: boolean; created_at: string }

/** Row of the admin_feedback view. */
export type FeedbackRow = {
  id: string
  user_id: string
  kind: "result" | "help"
  tool: string | null
  generation_id: string | null
  verdict: "like" | "dislike" | null
  reason: string | null
  note: string | null
  page_path: string | null
  review_key: string | null
  review_expires_at: string | null
  created_at: string
  handled_at: string | null
  handled_by: string | null
}

export type FeedbackStats = {
  help: number
  by_tool: { tool: string; likes: number; dislikes: number; top_reason: string | null; top_count: number | null }[]
}

export type QueueKind = "help" | "report" | "credit_not_returned" | "job_failed" | "job_stuck" | "payment_failed" | "reply"

/** Row of the admin_queue view. `ref` doubles as the focus value on the user page. */
export type QueueRow = {
  ref: string
  kind: QueueKind
  at: string
  user_id: string
  tool: string | null
  reason: string | null
  detail: string
}

export type Overview = {
  total_users: number
  signups_24h: number
  signups_7d: number
  customers: number
  revenue_total_cents: number
  revenue_30d_cents: number
  purchases_7d: number
  generations_7d: number
  generations_active: number
  generations_stuck: number
  generations_failed_7d: number
  outstanding_credits: number
  abandoned_checkouts: number
  queue_open: number
  stage_counts: Partial<Record<LifecycleStage, number>>
}

export type JobDetail = {
  tool: string
  id: string
  status: string
  state: GenerationRow["state"]
  created_at: string
  updated_at: string | null
  error_message: string | null
  cost: number
  facts: { label: string; value: string }[]
  /** null when this tool doesn't track returned credits. */
  credit: "returned" | "not_returned" | null
}

/** A family portrait's touch-up chat (lib/portrait-touch-up), shown on its report. */
export type AdminTouchUp = {
  /** Touch-ups the customer has left. */
  left: number
  status: "open" | "sent_to_team"
  events: { at: string; by: string; step: string; text?: string; data?: Record<string, unknown> }[]
  attempts: { id: string; kind: string; status: string; verdict: string | null; used: boolean; people: number; resultId: string | null; created_at: string }[]
}

export type FocusDetail =
  | { kind: "job"; ref: string; handled: boolean; job: JobDetail }
  | { kind: "payment"; ref: string; handled: boolean; payment: PaymentRow; webhooks: WebhookRow[] }
  | { kind: "checkout"; ref: string; handled: boolean; checkout: CheckoutRow }
  | { kind: "feedback"; ref: string; handled: boolean; feedback: FeedbackRow; job: JobDetail | null; touchUp: AdminTouchUp | null }
  | { kind: "reply"; ref: string; handled: boolean; thread: AdminThread }

/** A dashboard conversation as admin sees it: the notification you sent and every reply on both sides. */
export type AdminThread = {
  notification: {
    id: string
    kind: "message" | "account" | "announcement"
    title: string
    body: string
    credits_added: number | null
    report: { kind: string; toolLabel: string | null; quote: string | null; at: string } | null
    created_at: string
    read_at: string | null
    sent_by: string | null
  }
  replies: { id: string; author: "customer" | "admin"; body: string; created_at: string; sent_by: string | null }[]
}

/** One notification on a user's page: what they were sent and whether they've seen it. */
export type NotificationLogRow = {
  id: string
  kind: "message" | "account" | "announcement"
  title: string
  credits_added: number | null
  created_at: string
  read_at: string | null
}

export type MediaItem = {
  label: string
  kind: "image" | "video"
  /** Sized for the screen. */
  src: string
  /** Full-size link. Opening it is written to the audit log. */
  full: string
  ref?: string
}

export type HistoryEvent = {
  key: string
  at: string
  title: string
  detail?: string
  /** Signed credit change, when one is known. */
  credits?: number
  tone: "good" | "warn" | "bad" | "idle"
  /** Value for ?focus= when this event can be opened. */
  ref?: string
}

/** An announcement on the admin list, with how many people have opened it. */
export type AnnouncementRow = {
  id: string
  title: string
  body: string
  segment: string
  show_card: boolean
  recipients: number
  seen: number
  sent_by: string
  created_at: string
}

/** Result shape for admin server actions. */
export type ActionResult = { ok: boolean; message: string }
