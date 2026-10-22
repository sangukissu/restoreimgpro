"use server"

import { revalidatePath } from "next/cache"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { requireAdminAction } from "@/lib/admin/guard"
import { recordAudit } from "@/lib/admin/audit"
import { isUuid } from "@/lib/admin/data"
import { greetingName } from "@/lib/admin/email/render"
import { sendAdminEmails, type AdminEmailRecipient } from "@/lib/admin/email/send"
import { MAX_SEGMENT_RECIPIENTS, isSegmentKey, segmentMembers } from "@/lib/admin/segments"
import type { ActionResult } from "@/lib/admin/types"

const MAX_CREDITS = 1_000_000

function readDraft(formData: FormData) {
  const subject = String(formData.get("subject") ?? "").trim()
  const body = String(formData.get("body") ?? "").trim()
  const templateKey = String(formData.get("templateKey") ?? "") || null
  const idempotencyKey = String(formData.get("idempotencyKey") ?? "")
  if (!subject) return { error: "Subject is required." } as const
  if (!body) return { error: "Message body is required." } as const
  if (subject.length > 200) return { error: "Subject is too long." } as const
  if (!/^[\w-]{8,100}$/.test(idempotencyKey)) return { error: "Form expired. Reload and try again." } as const
  return { draft: { subject, body, templateKey, idempotencyKey } } as const
}

function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : String(err)
}

async function recipientFor(userId: string): Promise<AdminEmailRecipient | null> {
  if (!isUuid(userId)) return null
  const { data } = await supabaseAdmin
    .from("admin_user_summary")
    .select("id, email, name, credits")
    .eq("id", userId)
    .maybeSingle()
  if (!data?.email) return null
  return { userId: data.id, email: data.email, name: greetingName(data.name, data.email), credits: data.credits ?? 0 }
}

/** Sends to one user, or with intent=test renders it for that user but delivers to the admin. */
export async function sendUserEmailAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    const parsed = readDraft(formData)
    if ("error" in parsed) return { ok: false, message: parsed.error! }

    const recipient = await recipientFor(String(formData.get("userId") ?? ""))
    if (!recipient) return { ok: false, message: "User not found or has no email." }

    const isTest = formData.get("intent") === "test"
    const target = isTest ? { ...recipient, userId: null, email: actor.email } : recipient
    const draft = isTest
      ? { ...parsed.draft, subject: `[TEST] ${parsed.draft.subject}`, idempotencyKey: `${parsed.draft.idempotencyKey}-test-${Date.now()}` }
      : parsed.draft

    const outcome = await sendAdminEmails([target], draft, actor.email)
    if (outcome.failed) return { ok: false, message: outcome.errors[0] ?? "Resend rejected the email." }

    if (!isTest) {
      await recordAudit(actor.email, "email.sent", recipient.userId, { subject: draft.subject, template: draft.templateKey })
      revalidatePath("/admin", "layout")
    }
    return { ok: true, message: isTest ? `Test sent to ${actor.email}.` : `Email sent to ${recipient.email}.` }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

export async function sendSegmentEmailAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    const parsed = readDraft(formData)
    if ("error" in parsed) return { ok: false, message: parsed.error! }

    const segment = String(formData.get("segment") ?? "")
    if (!isSegmentKey(segment)) return { ok: false, message: "Pick a segment." }

    const { rows, total } = await segmentMembers(segment, MAX_SEGMENT_RECIPIENTS + 1)
    if (total === 0) return { ok: false, message: "That segment has no recipients." }
    if (total > MAX_SEGMENT_RECIPIENTS) {
      return { ok: false, message: `Segment has ${total} people; the limit per send is ${MAX_SEGMENT_RECIPIENTS}.` }
    }
    const recipients: AdminEmailRecipient[] = rows.map((u) => ({
      userId: u.id,
      email: u.email,
      name: greetingName(u.name, u.email),
      credits: u.credits,
    }))

    if (formData.get("intent") === "test") {
      const sample = recipients[0]
      const outcome = await sendAdminEmails(
        [{ ...sample, userId: null, email: actor.email }],
        { ...parsed.draft, subject: `[TEST] ${parsed.draft.subject}`, idempotencyKey: `${parsed.draft.idempotencyKey}-test-${Date.now()}` },
        actor.email
      )
      return outcome.failed
        ? { ok: false, message: outcome.errors[0] ?? "Resend rejected the email." }
        : { ok: true, message: `Test sent to ${actor.email} (rendered for ${sample.email}).` }
    }

    const confirmCount = Number(formData.get("confirmCount") ?? NaN)
    if (confirmCount !== recipients.length) {
      return { ok: false, message: `The segment now has ${recipients.length} people. Type ${recipients.length} to confirm.` }
    }

    const outcome = await sendAdminEmails(recipients, parsed.draft, actor.email)
    await recordAudit(actor.email, "email.segment_sent", null, {
      segment,
      subject: parsed.draft.subject,
      sent: outcome.sent,
      failed: outcome.failed,
    })
    revalidatePath("/admin", "layout")

    const summary = `Sent ${outcome.sent} of ${recipients.length}.`
    return outcome.failed
      ? { ok: false, message: `${summary} ${outcome.failed} failed: ${outcome.errors.join("; ")}` }
      : { ok: true, message: summary }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

export async function adjustCreditsAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    const userId = String(formData.get("userId") ?? "")
    const mode = String(formData.get("mode") ?? "add")
    const amount = Number(formData.get("amount") ?? NaN)
    const reason = String(formData.get("reason") ?? "").trim()

    if (!isUuid(userId)) return { ok: false, message: "User not found." }
    if (!["add", "remove", "set"].includes(mode)) return { ok: false, message: "Unknown mode." }
    if (!Number.isInteger(amount) || amount < 0 || amount > MAX_CREDITS) {
      return { ok: false, message: `Amount must be a whole number between 0 and ${MAX_CREDITS}.` }
    }
    if (mode !== "set" && amount === 0) return { ok: false, message: "Amount must be greater than 0." }
    if (!reason) return { ok: false, message: "Add a short reason. It goes in the audit log." }

    const { data: profile, error: readError } = await supabaseAdmin
      .from("user_profiles")
      .select("credits")
      .eq("user_id", userId)
      .maybeSingle()
    if (readError) return { ok: false, message: readError.message }
    if (!profile) return { ok: false, message: "This user has no profile row." }

    const rawBefore = profile.credits as number | null
    const before = rawBefore ?? 0
    let after: number
    if (mode === "add") after = Math.min(MAX_CREDITS, before + amount)
    else if (mode === "remove") {
      if (amount > before) return { ok: false, message: `User only has ${before} credits.` }
      after = before - amount
    } else after = amount

    // Only write if the balance is still what we read, so a credit spent in
    // the meantime isn't silently overwritten.
    let update = supabaseAdmin.from("user_profiles").update({ credits: after }).eq("user_id", userId)
    update = rawBefore === null ? update.is("credits", null) : update.eq("credits", rawBefore)
    const { data: updated, error } = await update.select("credits")
    if (error) return { ok: false, message: error.message }
    if (!updated?.length) return { ok: false, message: "Balance changed while saving. Reload and try again." }

    await recordAudit(actor.email, `credits.${mode}`, userId, { amount, before, after, reason })
    revalidatePath("/admin", "layout")
    return { ok: true, message: `Credits ${before} → ${after}.` }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}
