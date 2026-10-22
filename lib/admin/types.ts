export type LifecycleStage =
  | "signed_up"
  | "tried_free"
  | "checkout_abandoned"
  | "paid_no_generation"
  | "customer"
  | "generation_failed"

export const LIFECYCLE_LABELS: Record<LifecycleStage, string> = {
  signed_up: "Signed up",
  tried_free: "Tried free, never paid",
  checkout_abandoned: "Abandoned checkout",
  paid_no_generation: "Paid, never generated",
  customer: "Paying customer",
  generation_failed: "Latest job failed",
}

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
}

export type ActivityEvent = {
  key: string
  kind: "signup" | "purchase" | "checkout_abandoned" | "generation_failed"
  at: string
  user_id: string
  detail: string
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

export type AuditRow = {
  id: string
  actor_email: string
  action: string
  target_user_id: string | null
  details: Record<string, unknown>
  created_at: string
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
  stage_counts: Partial<Record<LifecycleStage, number>>
}

/** Result shape for server actions driven by useActionState. */
export type ActionResult = { ok: boolean; message: string } | null
