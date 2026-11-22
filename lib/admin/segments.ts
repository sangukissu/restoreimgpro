import { supabaseAdmin } from "@/utils/supabase/admin"
import type { AdminUserSummary, LifecycleStage } from "./types"

/** The template that usually fits someone at this point in their journey. */
export const STAGE_TEMPLATE: Record<LifecycleStage, string> = {
  signed_up: "welcome",
  tried_free: "feedback",
  checkout_abandoned: "abandoned_checkout",
  paid_no_generation: "paid_no_generation",
  customer: "feedback",
  generation_failed: "generation_failed",
}

/**
 * Who belongs to each group is decided in the database (admin_user_in_group in
 * 20261122_admin_activity_and_groups.sql), so the Users tabs and the Emails page
 * always count the same people. Keep these keys in step with that function.
 */
export type GroupKey =
  | "all"
  | "new_24h"
  | "signed_up_7d"
  | "customers"
  | "never_paid"
  | "checkout_abandoned"
  | "paid_no_generation"
  | "generation_failed"

export type SegmentKey = Exclude<GroupKey, "new_24h">

/** Groups you can write to. The template is the composer's starting point. */
export const SEGMENTS: { key: SegmentKey; label: string; template: string }[] = [
  { key: "checkout_abandoned", label: "Stopped at checkout", template: "abandoned_checkout" },
  { key: "paid_no_generation", label: "Paid, never generated", template: "paid_no_generation" },
  { key: "generation_failed", label: "Latest job failed", template: "generation_failed" },
  { key: "signed_up_7d", label: "Signed up in the last 7 days", template: "welcome" },
  { key: "never_paid", label: "Signed up, never paid", template: "welcome" },
  { key: "customers", label: "All paying customers", template: "blank" },
  { key: "all", label: "Everyone", template: "blank" },
]

/** Tabs on the Users page, in order. */
export const USER_TABS: { key: GroupKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "new_24h", label: "New, last 24h" },
  { key: "customers", label: "Paid" },
  { key: "checkout_abandoned", label: "Stopped at checkout" },
  { key: "paid_no_generation", label: "Paid, no photo yet" },
  { key: "generation_failed", label: "Last job failed" },
  { key: "never_paid", label: "Never paid" },
]

export function isSegmentKey(value: string | null | undefined): value is SegmentKey {
  return SEGMENTS.some((s) => s.key === value)
}

export function isGroupKey(value: string | null | undefined): value is GroupKey {
  return USER_TABS.some((t) => t.key === value) || isSegmentKey(value)
}

/** Hard cap per send so one tap can't fire off the whole user base by mistake. */
export const MAX_SEGMENT_RECIPIENTS = 1000

export type GroupCount = { total: number; emailed: number; last_sent_at: string | null }
export type GroupCounts = Record<GroupKey, GroupCount>

/**
 * Per group: how many people, how many were already emailed for it (sent to the
 * group, or sent its usual template one by one), and when it was last written to.
 */
export async function groupCounts(): Promise<GroupCounts> {
  const { data, error } = await supabaseAdmin.rpc("admin_group_counts")
  if (error) throw new Error(`admin_group_counts: ${error.message}`)
  return data as GroupCounts
}

/** The people in a group as a query that can still be filtered, sorted and paged. */
export function groupQuery(key: GroupKey, opts: { freshOnly?: boolean; count?: boolean } = {}) {
  return supabaseAdmin.rpc(
    "admin_users_in_group",
    { p_group: key, p_fresh_only: !!opts.freshOnly },
    opts.count ? { count: "exact" } : undefined
  )
}

/**
 * Members of a group (up to `cap`) plus the true total, newest signups first.
 * With freshOnly, people already emailed for this group are left out.
 */
export async function segmentMembers(key: SegmentKey, cap = MAX_SEGMENT_RECIPIENTS, freshOnly = false) {
  const { data, count, error } = await groupQuery(key, { freshOnly, count: true })
    .neq("email", "")
    .order("created_at", { ascending: false })
    .range(0, cap - 1)
  if (error) throw new Error(`segment ${key}: ${error.message}`)
  return { rows: (data ?? []) as unknown as AdminUserSummary[], total: count ?? 0 }
}
