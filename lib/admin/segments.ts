import { supabaseAdmin } from "@/utils/supabase/admin"
import type { ActivityEvent, AdminUserSummary, LifecycleStage } from "./types"

/** The template that usually fits someone at this point in their journey. */
export const STAGE_TEMPLATE: Record<LifecycleStage, string> = {
  signed_up: "welcome",
  tried_free: "tried_free",
  checkout_abandoned: "abandoned_checkout",
  paid_no_generation: "paid_no_generation",
  customer: "feedback",
  generation_failed: "generation_failed",
}

export const ACTIVITY_TEMPLATE: Record<ActivityEvent["kind"], string> = {
  signup: "welcome",
  purchase: "purchase_thanks",
  checkout_abandoned: "abandoned_checkout",
  generation_failed: "generation_failed",
}

export type SegmentKey =
  | "checkout_abandoned"
  | "tried_free"
  | "never_paid"
  | "signed_up_7d"
  | "paid_no_generation"
  | "generation_failed"
  | "customers"
  | "all"

export const SEGMENTS: { key: SegmentKey; label: string; template: string }[] = [
  { key: "checkout_abandoned", label: "Abandoned checkout (never paid)", template: "abandoned_checkout" },
  { key: "tried_free", label: "Tried free, never paid", template: "tried_free" },
  { key: "never_paid", label: "Signed up, never paid", template: "welcome" },
  { key: "signed_up_7d", label: "Signed up in the last 7 days", template: "welcome" },
  { key: "paid_no_generation", label: "Paid, never generated", template: "paid_no_generation" },
  { key: "generation_failed", label: "Latest job failed", template: "generation_failed" },
  { key: "customers", label: "All paying customers", template: "blank" },
  { key: "all", label: "Everyone", template: "blank" },
]

export function isSegmentKey(value: string | null | undefined): value is SegmentKey {
  return SEGMENTS.some((s) => s.key === value)
}

/** Hard cap per send so one click can't fire off the whole user base by mistake. */
export const MAX_SEGMENT_RECIPIENTS = 1000

function segmentQuery(key: SegmentKey, head: boolean, now: number) {
  let q = supabaseAdmin
    .from("admin_user_summary")
    .select(head ? "id" : "*", { count: "exact", head })
    .neq("email", "")
  switch (key) {
    case "checkout_abandoned":
    case "tried_free":
    case "paid_no_generation":
    case "generation_failed":
      q = q.eq("stage", key)
      break
    case "never_paid":
      q = q.eq("completed_payments", 0)
      break
    case "signed_up_7d":
      q = q.gte("created_at", new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString())
      break
    case "customers":
      q = q.gt("completed_payments", 0)
      break
    case "all":
      break
  }
  return q
}

export async function countSegment(key: SegmentKey, now = Date.now()) {
  const { count, error } = await segmentQuery(key, true, now)
  if (error) throw new Error(`segment ${key}: ${error.message}`)
  return count ?? 0
}

/** Members of a segment (up to `cap`) plus the true total, newest signups first. */
export async function segmentMembers(key: SegmentKey, cap = MAX_SEGMENT_RECIPIENTS, now = Date.now()) {
  const { data, count, error } = await segmentQuery(key, false, now)
    .order("created_at", { ascending: false })
    .range(0, cap - 1)
  if (error) throw new Error(`segment ${key}: ${error.message}`)
  return { rows: (data ?? []) as unknown as AdminUserSummary[], total: count ?? 0 }
}
