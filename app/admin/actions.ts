"use server"

import { randomUUID } from "crypto"
import { revalidatePath } from "next/cache"
import { Resend } from "resend"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { deleteAccount } from "@/lib/account-deletion"
import { requireAdminAction, type AdminActor } from "@/lib/admin/guard"
import { finishAudit, recordAudit, startAudit } from "@/lib/admin/audit"
import { getJob, isUuid } from "@/lib/admin/data"
import { greetingName } from "@/lib/admin/email/render"
import { sendAdminEmails, type AdminEmailRecipient } from "@/lib/admin/email/send"
import { JOB_SOURCES, jobMedia, mediaUrls } from "@/lib/admin/media"
import { MAX_SEGMENT_RECIPIENTS, isSegmentKey, segmentMembers } from "@/lib/admin/segments"
import { TOOL_LABELS, type ActionResult, type MediaItem } from "@/lib/admin/types"

const KEY = /^[\w:-]{8,100}$/

function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : String(err)
}

function refresh() {
  revalidatePath("/admin", "layout")
}

async function recipientFor(userId: string): Promise<AdminEmailRecipient | null> {
  if (!isUuid(userId)) return null
  const { data } = await supabaseAdmin
    .from("admin_user_summary")
    .select("id, email, name, credits")
    .eq("id", userId)
    .maybeSingle()
  if (!data?.email) return null
  return { userId: data.id, email: data.email, name: greetingName(data.name), credits: data.credits ?? 0 }
}

// ---------------------------------------------------------------------------
// Credits
// ---------------------------------------------------------------------------

export type CreditInput = {
  userId: string
  mode: "add" | "remove" | "set"
  amount: number
  reason: string
  expectedBefore: number
  idempotencyKey: string
  ref?: string | null
  confirmed: boolean
}

const CREDIT_ERRORS: Record<string, string> = {
  bad_mode: "Unknown change.",
  bad_amount: "Enter a whole number of credits.",
  reason_required: "Add a short reason. It goes in the audit log.",
  key_required: "This form expired. Close it and try again.",
  no_user: "User not found.",
}

async function applyCredits(actor: AdminActor, input: CreditInput): Promise<ActionResult & { after?: number }> {
  if (input.confirmed !== true) return { ok: false, message: "Confirm the change first." }
  if (!isUuid(input.userId)) return { ok: false, message: "User not found." }
  if (!KEY.test(input.idempotencyKey)) return { ok: false, message: CREDIT_ERRORS.key_required }

  const { data, error } = await supabaseAdmin.rpc("admin_adjust_credits", {
    p_actor_email: actor.email,
    p_user_id: input.userId,
    p_mode: input.mode,
    p_amount: input.amount,
    p_reason: input.reason.trim().slice(0, 200),
    p_expected_before: input.expectedBefore,
    p_idempotency_key: `credits:${input.idempotencyKey}`,
    p_context: input.ref ? { ref: input.ref } : {},
  })
  if (error) return { ok: false, message: error.message }

  const result = data as { ok: boolean; code?: string; before?: number; after?: number; duplicate?: boolean }
  if (!result.ok) {
    if (result.code === "balance_changed") {
      return { ok: false, message: `The balance changed to ${result.before} while you were reviewing. Nothing was applied. Close this and check it again.` }
    }
    if (result.code === "not_enough") return { ok: false, message: `They only have ${result.before} credits.` }
    return { ok: false, message: CREDIT_ERRORS[result.code ?? ""] ?? "The change was refused." }
  }
  return { ok: true, message: `Credits ${result.before} to ${result.after}. Saved to the audit log.`, after: result.after }
}

export async function adjustCreditsAction(input: CreditInput): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    const result = await applyCredits(actor, input)
    if (result.ok) refresh()
    return { ok: result.ok, message: result.message }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

// ---------------------------------------------------------------------------
// Email
// ---------------------------------------------------------------------------

export type EmailInput = {
  subject: string
  body: string
  templateKey: string | null
  idempotencyKey: string
  confirmed: boolean
}

function checkDraft(input: EmailInput) {
  if (!input.subject.trim()) return "Add a subject."
  if (!input.body.trim()) return "Write a message."
  if (input.subject.length > 200) return "The subject is too long."
  if (!KEY.test(input.idempotencyKey)) return "This form expired. Close it and try again."
  return null
}

const draftOf = (input: EmailInput, key = input.idempotencyKey) => ({
  subject: input.subject.trim(),
  body: input.body.trim(),
  templateKey: input.templateKey,
  idempotencyKey: key,
})

async function deliverOne(actor: AdminActor, recipient: AdminEmailRecipient, input: EmailInput, ref?: string | null): Promise<ActionResult> {
  const draft = draftOf(input)
  const details = { subject: draft.subject, template: draft.templateKey, to: recipient.email, ...(ref ? { ref } : {}) }
  const auditId = await startAudit(actor.email, "email.send", recipient.userId, details, `email:${draft.idempotencyKey}`)
  try {
    const outcome = await sendAdminEmails([recipient], draft, actor.email)
    if (outcome.failed) {
      await finishAudit(auditId, { ...details, error: outcome.errors[0] }, "failed")
      return { ok: false, message: outcome.errors[0] ?? "Resend rejected the email." }
    }
    await finishAudit(auditId, details, "sent")
    return { ok: true, message: `Email sent to ${recipient.email}.` }
  } catch (err) {
    await finishAudit(auditId, { ...details, error: errorMessage(err) }, "failed")
    throw err
  }
}

export async function sendUserEmailAction(input: EmailInput & { userId: string; ref?: string | null }): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    if (input.confirmed !== true) return { ok: false, message: "Confirm the email first." }
    const problem = checkDraft(input)
    if (problem) return { ok: false, message: problem }
    const recipient = await recipientFor(input.userId)
    if (!recipient) return { ok: false, message: "User not found or has no email." }
    const result = await deliverOne(actor, recipient, input, input.ref)
    refresh()
    return result
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

/** Renders for this customer but delivers only to the signed-in admin. */
export async function sendTestEmailAction(input: EmailInput & { userId?: string; segment?: string }): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    const problem = checkDraft(input)
    if (problem) return { ok: false, message: problem }

    let sample: AdminEmailRecipient | null = null
    if (input.userId) sample = await recipientFor(input.userId)
    else if (isSegmentKey(input.segment)) {
      const first = (await segmentMembers(input.segment, 1)).rows[0]
      if (first) sample = { userId: first.id, email: first.email, name: greetingName(first.name), credits: first.credits }
    }
    if (!sample) return { ok: false, message: "No one to base the test on." }

    const key = `test-${randomUUID()}`
    const draft = { ...draftOf(input, key), subject: `[TEST] ${input.subject.trim()}` }
    const details = { subject: draft.subject, template: draft.templateKey, to: actor.email, rendered_for: sample.email }
    const auditId = await startAudit(actor.email, "email.test", sample.userId, details, `email:${key}`)
    const outcome = await sendAdminEmails([{ ...sample, userId: null, email: actor.email }], draft, actor.email)
    await finishAudit(auditId, details, outcome.failed ? "failed" : "sent")
    return outcome.failed ? { ok: false, message: outcome.errors[0] ?? "Resend rejected the email." } : { ok: true, message: `Test sent to ${actor.email}.` }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

export async function sendSegmentEmailAction(input: EmailInput & { segment: string; confirmCount: number }): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    if (input.confirmed !== true) return { ok: false, message: "Confirm the email first." }
    const problem = checkDraft(input)
    if (problem) return { ok: false, message: problem }
    if (!isSegmentKey(input.segment)) return { ok: false, message: "Pick a group." }

    const { rows, total } = await segmentMembers(input.segment, MAX_SEGMENT_RECIPIENTS + 1)
    if (total === 0) return { ok: false, message: "That group has no one in it." }
    if (total > MAX_SEGMENT_RECIPIENTS) return { ok: false, message: `That group has ${total} people. The limit per send is ${MAX_SEGMENT_RECIPIENTS}.` }
    if (input.confirmCount !== rows.length) return { ok: false, message: `The group now has ${rows.length} people. Type ${rows.length} to confirm.` }

    const recipients: AdminEmailRecipient[] = rows.map((u) => ({ userId: u.id, email: u.email, name: greetingName(u.name), credits: u.credits }))
    const draft = draftOf(input)
    const details = { segment: input.segment, subject: draft.subject, template: draft.templateKey, recipients: recipients.length }
    const auditId = await startAudit(actor.email, "email.group", null, details, `email:${draft.idempotencyKey}`)
    const outcome = await sendAdminEmails(recipients, draft, actor.email)
    await finishAudit(auditId, { ...details, sent: outcome.sent, failed: outcome.failed }, outcome.failed ? "partly failed" : "sent")
    refresh()

    const summary = `Sent ${outcome.sent} of ${recipients.length}.`
    return outcome.failed ? { ok: false, message: `${summary} ${outcome.failed} failed: ${outcome.errors.join("; ")}` } : { ok: true, message: summary }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

/** Asks Resend what happened to one email after it left. */
export async function checkDeliveryAction(logId: string): Promise<ActionResult> {
  try {
    await requireAdminAction()
    if (!isUuid(logId)) return { ok: false, message: "Email not found." }
    const { data } = await supabaseAdmin.from("admin_email_logs").select("resend_id").eq("id", logId).maybeSingle()
    if (!data?.resend_id) return { ok: false, message: "Never reached Resend." }
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) return { ok: false, message: "Resend isn't configured." }
    const { data: email, error } = await new Resend(apiKey).emails.get(data.resend_id)
    if (error || !email) return { ok: false, message: error?.message ?? "Resend has no record of it." }
    return { ok: true, message: String(email.last_event ?? "sent").replace(/_/g, " ") }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

// ---------------------------------------------------------------------------
// Make it right: credits back and an apology, as one confirmed step
// ---------------------------------------------------------------------------

export async function makeItRightAction(input: {
  credit: CreditInput
  email: EmailInput
  ref: string | null
}): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    if (input.credit.confirmed !== true || input.email.confirmed !== true) return { ok: false, message: "Confirm this first." }
    const problem = checkDraft(input.email)
    if (problem) return { ok: false, message: problem }
    if (input.credit.mode !== "add") return { ok: false, message: "Unknown change." }

    const credit = await applyCredits(actor, { ...input.credit, ref: input.ref })
    if (!credit.ok) return { ok: false, message: credit.message }
    refresh()

    // Read after the credit lands, so the email states the new balance.
    const recipient = await recipientFor(input.credit.userId)
    if (!recipient) return { ok: false, message: `${credit.message} This user has no email address, so nothing was sent.` }

    const sent = await deliverOne(actor, recipient, input.email, input.ref)
    if (!sent.ok) return { ok: false, message: `The credits were added, but the email failed: ${sent.message}` }

    if (input.ref) await markHandled(actor, input.ref, input.credit.userId)
    refresh()
    return { ok: true, message: `Credits added and email sent to ${recipient.email}.` }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

// ---------------------------------------------------------------------------
// Done marks
// ---------------------------------------------------------------------------

const REF = /^(feedback|checkout|payment):[0-9a-f-]{36}$|^job:[a-z_]+:[0-9a-f-]{36}$/i

async function markHandled(actor: AdminActor, ref: string, userId: string | null) {
  const { error } = await supabaseAdmin.from("admin_handled").upsert({ ref, handled_by: actor.email })
  if (error) throw new Error(error.message)
  await recordAudit(actor.email, "case.done", userId, { ref })
}

export async function setHandledAction(input: { ref: string; userId: string | null; handled: boolean }): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    if (!REF.test(input.ref)) return { ok: false, message: "Unknown item." }
    if (input.handled) {
      await markHandled(actor, input.ref, input.userId)
    } else {
      const { error } = await supabaseAdmin.from("admin_handled").delete().eq("ref", input.ref)
      if (error) return { ok: false, message: error.message }
      await recordAudit(actor.email, "case.reopened", input.userId, { ref: input.ref })
    }
    refresh()
    return { ok: true, message: input.handled ? "Marked done." : "Reopened." }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

// ---------------------------------------------------------------------------
// Photos. Each reveal is logged before any link is handed over.
// ---------------------------------------------------------------------------

export type MediaResult = { ok: boolean; message: string; items: MediaItem[] }

export async function revealJobMediaAction(input: { tool: string; id: string; userId: string }): Promise<MediaResult> {
  try {
    const actor = await requireAdminAction()
    const found = await getJob(input.tool, input.id, input.userId)
    if (!found) return { ok: false, message: "Job not found.", items: [] }
    const items = jobMedia(input.tool, found.row)
    await recordAudit(actor.email, "photos.viewed", input.userId, { count: items.length, scope: `${TOOL_LABELS[input.tool] ?? input.tool} job`, job: `${input.tool}:${input.id}` })
    return { ok: true, message: "", items }
  } catch (err) {
    return { ok: false, message: errorMessage(err), items: [] }
  }
}

export async function revealFeedbackMediaAction(input: { feedbackId: string; userId: string }): Promise<MediaResult> {
  try {
    const actor = await requireAdminAction()
    if (!isUuid(input.feedbackId) || !isUuid(input.userId)) return { ok: false, message: "Not found.", items: [] }
    const { data } = await supabaseAdmin
      .from("product_feedback")
      .select("tool, generation_id, review_key")
      .eq("id", input.feedbackId)
      .eq("user_id", input.userId)
      .maybeSingle()
    if (!data) return { ok: false, message: "Not found.", items: [] }

    const items: MediaItem[] = []
    if (data.review_key) {
      const kind = /\.(mp4|webm|mov)$/i.test(data.review_key) ? "video" : "image"
      items.push({ label: "Copy they shared", kind, ...mediaUrls(data.review_key, kind) })
    }
    if (data.tool && data.generation_id) {
      const found = await getJob(data.tool, data.generation_id, input.userId)
      if (found) items.push(...jobMedia(data.tool, found.row))
    }
    await recordAudit(actor.email, "photos.viewed", input.userId, { count: items.length, scope: "feedback report", feedback: input.feedbackId })
    return { ok: true, message: "", items }
  } catch (err) {
    return { ok: false, message: errorMessage(err), items: [] }
  }
}

const PHOTO_GRID_LIMIT = 60

export async function revealUserMediaAction(userId: string): Promise<MediaResult> {
  try {
    const actor = await requireAdminAction()
    if (!isUuid(userId)) return { ok: false, message: "User not found.", items: [] }

    const groups = await Promise.all(
      Object.entries(JOB_SOURCES).map(async ([tool, source]) => {
        const { data, error } = await supabaseAdmin
          .from(source.table)
          .select(["id", "created_at", "status", ...source.columns].join(", "))
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(PHOTO_GRID_LIMIT)
        if (error) throw new Error(error.message)
        return ((data ?? []) as unknown as Record<string, unknown>[]).flatMap((row) =>
          jobMedia(tool, row, 320).map((m) => ({ ...m, label: `${TOOL_LABELS[tool]} · ${m.label}`, ref: `job:${tool}:${row.id}`, at: String(row.created_at) }))
        )
      })
    )
    const items = groups.flat().sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, PHOTO_GRID_LIMIT)
    await recordAudit(actor.email, "photos.viewed", userId, { count: items.length, scope: "all photos" })
    return { ok: true, message: "", items: items.map(({ at: _at, ...item }) => item) }
  } catch (err) {
    return { ok: false, message: errorMessage(err), items: [] }
  }
}

// ---------------------------------------------------------------------------
// Account deletion, when a customer asks for it
// ---------------------------------------------------------------------------

export async function deleteAccountAction(input: { userId: string; confirmEmail: string; reason: string; idempotencyKey: string }): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    if (!isUuid(input.userId)) return { ok: false, message: "User not found." }
    if (!input.reason.trim()) return { ok: false, message: "Add a short reason. It goes in the audit log." }
    if (!KEY.test(input.idempotencyKey)) return { ok: false, message: "This form expired. Close it and try again." }

    const { data: target } = await supabaseAdmin.from("admin_user_summary").select("email, is_admin").eq("id", input.userId).maybeSingle()
    if (!target) return { ok: false, message: "User not found." }
    if (target.is_admin) return { ok: false, message: "Admin accounts can't be deleted from here." }
    if (!target.email || input.confirmEmail.trim().toLowerCase() !== target.email.toLowerCase()) {
      return { ok: false, message: "The typed email doesn't match this account." }
    }

    const details = { email: target.email, reason: input.reason.trim().slice(0, 200) }
    const auditId = await startAudit(actor.email, "account.delete", input.userId, details, `delete:${input.idempotencyKey}`)
    const result = await deleteAccount({ userId: input.userId, email: target.email, ipAddress: null, userAgent: `admin:${actor.email}` })
    await finishAudit(auditId, details, result.ok ? "completed" : "failed")
    refresh()
    return result.ok ? { ok: true, message: `Deleted ${target.email}.` } : { ok: false, message: result.error }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}
