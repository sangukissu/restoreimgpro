"use server"

import { revalidatePath } from "next/cache"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { requireAdminAction } from "@/lib/admin/guard"
import { recordAudit } from "@/lib/admin/audit"
import { isUuid } from "@/lib/admin/data"
import type { ActionResult } from "@/lib/admin/types"
import { MAX_REVIEW_LENGTH, cleanReviewText, type ReviewStatus } from "@/lib/reviews"

const STATUSES: ReviewStatus[] = ["waiting", "approved", "hidden"]

/** Approve, hide or put back a review. Only reviews the customer allowed on the site can be approved. */
export async function setReviewStatusAction(id: string, status: ReviewStatus): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    if (!isUuid(id) || !STATUSES.includes(status)) return { ok: false, message: "Something's off. Reload and try again." }
    const { data: review } = await supabaseAdmin.from("customer_reviews").select("user_id, show_words").eq("id", id).maybeSingle()
    if (!review) return { ok: false, message: "That review is gone." }
    if (status === "approved" && !review.show_words) return { ok: false, message: "They didn't allow their words on the site." }
    const { error } = await supabaseAdmin
      .from("customer_reviews")
      .update({ status, reviewed_by: actor.email, reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("id", id)
    if (error) throw new Error(error.message)
    await recordAudit(actor.email, `review.${status}`, review.user_id, { review_id: id })
    revalidatePath("/admin/reviews")
    return { ok: true, message: status === "approved" ? "Approved. It shows on the site within 10 minutes." : status === "hidden" ? "Hidden." : "Moved back to waiting." }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "That didn't work." }
  }
}

/**
 * Typo fixes only. The customer's own words stay in body; the fix goes in edited_body, so what they wrote
 * can always be shown next to what the site shows. Saving it back to their exact words clears the fix.
 */
export async function saveReviewFixAction(id: string, text: string): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    if (!isUuid(id)) return { ok: false, message: "Something's off. Reload and try again." }
    const fixed = cleanReviewText(text, MAX_REVIEW_LENGTH)
    if (!fixed) return { ok: false, message: "The review can't be empty." }
    const { data: review } = await supabaseAdmin.from("customer_reviews").select("user_id, body").eq("id", id).maybeSingle()
    if (!review) return { ok: false, message: "That review is gone." }
    const edited = fixed === review.body ? null : fixed
    const { error } = await supabaseAdmin.from("customer_reviews").update({ edited_body: edited, updated_at: new Date().toISOString() }).eq("id", id)
    if (error) throw new Error(error.message)
    await recordAudit(actor.email, "review.fixed", review.user_id, { review_id: id, cleared: edited === null })
    revalidatePath("/admin/reviews")
    return { ok: true, message: edited ? "Fix saved." : "Back to their exact words." }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "That didn't work." }
  }
}
