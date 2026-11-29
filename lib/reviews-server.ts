import { supabaseAdmin } from "@/utils/supabase/admin"
import { createNotification } from "@/lib/notifications/server"
import {
  MAX_DISLIKE_SHARE,
  MIN_REVIEWS_TO_SHOW,
  MIN_RESULTS_FOR_MESSAGE,
  MIN_RESULTS_TO_ASK,
  REVIEW_INVITE_BODY,
  REVIEW_INVITE_TITLE,
  REVIEW_PAGE_PATH,
  type PublicReview,
} from "@/lib/reviews"

/** Finished results across all tools (not admin-sent), results rated down, and unhandled help reports. */
export type Standing = { results: number; dislikes: number; openHelp: number }

const MESSAGE_SENDER = "system:reviews"
const messageKey = (userId: string) => `review-ask:${userId}`

export async function getStanding(userId: string): Promise<Standing> {
  const { data, error } = await supabaseAdmin.rpc("review_standing", { p_user_id: userId })
  if (error) throw new Error(error.message)
  const row = (Array.isArray(data) ? data[0] : data) ?? {}
  return { results: Number(row.results) || 0, dislikes: Number(row.dislikes) || 0, openHelp: Number(row.open_help) || 0 }
}

/**
 * Whether this customer may be asked for a review (and may send one).
 * Rules agreed 29 Nov 2026: at least MIN_RESULTS_TO_ASK results, no more than MAX_DISLIKE_SHARE of everything
 * they made rated down, and no help report still waiting for an answer.
 */
export function qualifies(standing: Standing): boolean {
  // Multiplying instead of dividing: no division by zero, and exactly 30% still qualifies ("more than 30%" doesn't).
  return (
    standing.results >= MIN_RESULTS_TO_ASK &&
    standing.dislikes <= standing.results * MAX_DISLIKE_SHARE &&
    standing.openHelp === 0
  )
}

/** Has written one, and when each ask went out. */
async function askState(userId: string) {
  const [{ data: review }, { data: asks }] = await Promise.all([
    supabaseAdmin.from("customer_reviews").select("id").eq("user_id", userId).maybeSingle(),
    supabaseAdmin.from("review_asks").select("thumbs_up_at, message_at").eq("user_id", userId).maybeSingle(),
  ])
  return { reviewed: !!review, thumbsUpAt: asks?.thumbs_up_at ?? null, messageAt: asks?.message_at ?? null }
}

async function recordAsk(userId: string, column: "thumbs_up_at" | "message_at") {
  const { error } = await supabaseAdmin
    .from("review_asks")
    .upsert({ user_id: userId, [column]: new Date().toISOString() }, { onConflict: "user_id" })
  if (error) throw new Error(error.message)
}

/**
 * Ask 1, right after a thumbs up: true means show the review box now. It counts as asked once shown,
 * so it never comes back under a later thumbs up.
 */
export async function claimThumbsUpAsk(userId: string): Promise<boolean> {
  const state = await askState(userId)
  if (state.reviewed || state.thumbsUpAt) return false
  if (!qualifies(await getStanding(userId))) return false
  await recordAsk(userId, "thumbs_up_at")
  return true
}

/**
 * Ask 2: a dashboard message once they have MIN_RESULTS_FOR_MESSAGE results, unless they already wrote one
 * under a thumbs up. Runs whenever their notifications load, so it appears as soon as that result does.
 * Cheap once sent: one lookup, no counting.
 */
export async function ensureReviewMessage(userId: string): Promise<void> {
  const state = await askState(userId)
  if (state.reviewed || state.messageAt) return
  const standing = await getStanding(userId)
  if (standing.results < MIN_RESULTS_FOR_MESSAGE || !qualifies(standing)) return
  const created = await createNotification({
    userId,
    kind: "message",
    title: REVIEW_INVITE_TITLE,
    body: REVIEW_INVITE_BODY,
    action: { label: "Write a review", href: REVIEW_PAGE_PATH },
    sentBy: MESSAGE_SENDER,
    dedupeKey: messageKey(userId),
  })
  if (!created.ok) throw new Error(created.message)
  await recordAsk(userId, "message_at")
}

/** Once they've written one, the invitation card has done its job. */
export async function closeReviewMessage(userId: string) {
  const now = new Date().toISOString()
  await supabaseAdmin
    .from("notifications")
    .update({ card_dismissed_at: now, read_at: now })
    .eq("user_id", userId)
    .eq("dedupe_key", messageKey(userId))
    .is("card_dismissed_at", null)
}

/** What the review page needs to know about this customer. */
export async function reviewPageState(userId: string): Promise<"form" | "done" | "not_now"> {
  const { reviewed } = await askState(userId)
  if (reviewed) return "done"
  return qualifies(await getStanding(userId)) ? "form" : "not_now"
}

/** Approved reviews the customer agreed to show, newest first; none until there are enough to fill the section. */
export async function listPublicReviews(limit = 12): Promise<PublicReview[]> {
  const { data, error } = await supabaseAdmin
    .from("customer_reviews")
    .select("id, body, edited_body, display_name, country, show_name, created_at")
    .eq("status", "approved")
    .eq("show_words", true)
    .order("created_at", { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  const rows = data ?? []
  if (rows.length < MIN_REVIEWS_TO_SHOW) return []
  return rows.map((r) => ({
    id: r.id,
    quote: (r.edited_body || r.body).trim(),
    name: r.show_name && r.display_name ? r.display_name : null,
    country: r.country || null,
    month: new Date(r.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }),
  }))
}
