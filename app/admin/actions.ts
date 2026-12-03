"use server"

import { randomUUID } from "crypto"
import { revalidatePath } from "next/cache"
import { Resend } from "resend"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { deleteAccount } from "@/lib/account-deletion"
import { requireAdminAction, type AdminActor } from "@/lib/admin/guard"
import { finishAudit, recordAudit, startAudit } from "@/lib/admin/audit"
import { getJob, isUuid } from "@/lib/admin/data"
import { fillPlaceholders, greetingName } from "@/lib/admin/email/render"
import { appUrl, sendAdminEmails, type AdminEmailRecipient } from "@/lib/admin/email/send"
import { createNotification, createNotificationsForMany, creditNote, reportSnapshot, tryAgainFor } from "@/lib/notifications/server"
import { MY_MEDIA_PATH, isSafeInternalPath } from "@/lib/notifications/shared"
import { JOB_SOURCES, jobMedia, mediaUrls } from "@/lib/admin/media"
import { MAX_SEGMENT_RECIPIENTS, isSegmentKey, segmentMembers } from "@/lib/admin/segments"
import { TOOL_LABELS, type ActionResult, type MediaItem } from "@/lib/admin/types"
import { getR2ObjectSize, getR2PresignedUploadUrl } from "@/lib/r2"
import {
  MAX_SENT_PHOTO_BYTES,
  MAX_SENT_PHOTOS,
  SENT_PHOTO_LABELS,
  SENT_PHOTO_TYPES,
  MAX_SENT_VIDEO_BYTES,
  SENT_VIDEO_LABEL,
  SENT_VIDEO_TYPES,
  isSentPhotoKey,
  isSentPhotoTool,
  isSentVideoKey,
  type SentPhotoTool,
} from "@/lib/admin/sent-photos"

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

export async function adjustCreditsAction(input: CreditInput & { notify?: boolean }): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    const result = await applyCredits(actor, input)
    if (!result.ok) return { ok: false, message: result.message }
    let message = result.message
    // Adding credits tells the customer in their dashboard, citing the report it answers when there is one.
    if (input.mode === "add" && input.notify !== false && typeof result.after === "number") {
      const note = await notifyCredits(actor, input.userId, input.amount, result.after, input.ref ?? null, `credits:${input.idempotencyKey}`)
      message += note.ok ? " They'll see it in their dashboard." : ` The dashboard note failed: ${note.message}`
    }
    refresh()
    return { ok: true, message }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

async function notifyCredits(actor: AdminActor, userId: string, amount: number, balance: number, ref: string | null, dedupeKey: string) {
  const report = await reportSnapshot(ref, userId)
  const note = creditNote(amount, balance, report)
  const created = await createNotification({
    userId,
    kind: "account",
    title: note.title,
    body: note.body,
    creditsAdded: amount,
    reportRef: report ? ref : null,
    report,
    action: tryAgainFor(report),
    sentBy: actor.email,
    dedupeKey,
  })
  if (created.ok) await recordAudit(actor.email, "notification.account", userId, { title: note.title, credits: amount, ...(ref ? { ref } : {}) })
  return created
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

/**
 * Every one-to-one admin email is also shown in the customer's dashboard as a message from Harvansh, because many
 * customers never see the email. Created before the email goes out, so it lands even if the email fails.
 */
async function mirrorEmail(actor: AdminActor, recipient: AdminEmailRecipient, input: EmailInput, ref: string | null | undefined, creditsAdded: number | null) {
  const vars = { name: recipient.name, email: recipient.email, credits: recipient.credits, app_url: appUrl() }
  const report = await reportSnapshot(ref, recipient.userId!)
  const created = await createNotification({
    userId: recipient.userId!,
    kind: "message",
    title: fillPlaceholders(input.subject, vars).trim(),
    body: fillPlaceholders(input.body, vars).trim(),
    creditsAdded,
    reportRef: report ? ref : null,
    report,
    action: tryAgainFor(report),
    sentBy: actor.email,
    dedupeKey: `email:${input.idempotencyKey}`,
  })
  if (created.ok) await recordAudit(actor.email, "notification.message", recipient.userId, { title: input.subject, mirrored: "email", ...(ref ? { ref } : {}) })
  return created
}

export async function sendUserEmailAction(input: EmailInput & { userId: string; ref?: string | null; notify?: boolean }): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    if (input.confirmed !== true) return { ok: false, message: "Confirm the email first." }
    const problem = checkDraft(input)
    if (problem) return { ok: false, message: problem }
    const recipient = await recipientFor(input.userId)
    if (!recipient) return { ok: false, message: "User not found or has no email." }
    const mirrored = input.notify === false ? null : await mirrorEmail(actor, recipient, input, input.ref, null)
    const result = await deliverOne(actor, recipient, input, input.ref)
    refresh()
    if (mirrored && !mirrored.ok) return { ok: result.ok, message: `${result.message} The dashboard copy failed: ${mirrored.message}` }
    if (!result.ok && mirrored?.ok) return { ok: false, message: `${result.message} It is in their dashboard, though.` }
    return mirrored?.ok ? { ok: true, message: `${result.message} Also in their dashboard.` } : result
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

/**
 * Emails a group. By default only people not yet emailed for this group get it
 * (see admin_emailed_for_group); includeEmailed sends to everyone in it.
 */
export async function sendSegmentEmailAction(input: EmailInput & { segment: string; confirmCount: number; includeEmailed?: boolean }): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    if (input.confirmed !== true) return { ok: false, message: "Confirm the email first." }
    const problem = checkDraft(input)
    if (problem) return { ok: false, message: problem }
    if (!isSegmentKey(input.segment)) return { ok: false, message: "Pick a group." }

    const freshOnly = input.includeEmailed !== true
    const { rows, total } = await segmentMembers(input.segment, MAX_SEGMENT_RECIPIENTS + 1, freshOnly)
    if (total === 0) return { ok: false, message: freshOnly ? "Everyone in that group was already emailed." : "That group has no one in it." }
    if (total > MAX_SEGMENT_RECIPIENTS) return { ok: false, message: `That's ${total} people. The limit per send is ${MAX_SEGMENT_RECIPIENTS}.` }
    if (input.confirmCount !== rows.length) return { ok: false, message: `It's now ${rows.length} people. Type ${rows.length} to confirm.` }

    const recipients: AdminEmailRecipient[] = rows.map((u) => ({ userId: u.id, email: u.email, name: greetingName(u.name), credits: u.credits }))
    const draft = { ...draftOf(input), segment: input.segment }
    const details = { segment: input.segment, subject: draft.subject, template: draft.templateKey, recipients: recipients.length, only_new: freshOnly }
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
  /** Also show it in their dashboard. On unless switched off. */
  notify?: boolean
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

    const mirrored = input.notify === false ? null : await mirrorEmail(actor, recipient, input.email, input.ref, input.credit.amount)
    const sent = await deliverOne(actor, recipient, input.email, input.ref)
    if (!sent.ok) {
      const shown = mirrored?.ok ? " It is in their dashboard, though." : ""
      return { ok: false, message: `The credits were added, but the email failed: ${sent.message}${shown}` }
    }

    if (input.ref) await markHandled(actor, input.ref, input.credit.userId)
    refresh()
    const where = mirrored?.ok ? ", and it's in their dashboard" : mirrored ? `. The dashboard copy failed: ${mirrored.message}` : ""
    return { ok: true, message: `Credits added and email sent to ${recipient.email}${where}.` }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

// ---------------------------------------------------------------------------
// Dashboard notifications: a message, a reply, an announcement. None of these send email.
// ---------------------------------------------------------------------------

export type MessageInput = {
  userId: string
  title: string
  body: string
  ref?: string | null
  /** "auto": "Try again" for the tool the report was about. "media": open My Media. */
  button: "auto" | "media" | "none"
  idempotencyKey: string
}

function checkMessage(title: string, body: string, key: string) {
  if (!title.trim()) return "Add a title."
  if (title.trim().length > 120) return "Keep the title under 120 characters."
  if (!body.trim()) return "Write a message."
  if (body.trim().length > 2000) return "Keep the message under 2,000 characters."
  if (!KEY.test(key)) return "This form expired. Close it and try again."
  return null
}

/** "Send a message": a personal message in their dashboard only. */
export async function sendNotificationAction(input: MessageInput): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    if (!isUuid(input.userId)) return { ok: false, message: "User not found." }
    const problem = checkMessage(input.title, input.body, input.idempotencyKey)
    if (problem) return { ok: false, message: problem }
    const report = await reportSnapshot(input.ref, input.userId)
    const action = input.button === "media" ? { label: "See your photos", href: MY_MEDIA_PATH } : input.button === "auto" ? tryAgainFor(report) : null
    const created = await createNotification({
      userId: input.userId,
      kind: "message",
      title: input.title,
      body: input.body,
      reportRef: report ? input.ref : null,
      report,
      action,
      sentBy: actor.email,
      dedupeKey: `message:${input.idempotencyKey}`,
    })
    if (!created.ok) return { ok: false, message: created.message }
    await recordAudit(actor.email, "notification.message", input.userId, { title: input.title, ...(input.ref ? { ref: input.ref } : {}) })
    refresh()
    return { ok: true, message: "Sent to their dashboard." }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

/**
 * Your answer to a customer's reply. It goes into the same conversation and makes it unread for them again, and
 * every reply of theirs in that conversation is marked done in Today.
 */
export async function replyToCustomerAction(input: { notificationId: string; userId: string; body: string }): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    if (!isUuid(input.notificationId) || !isUuid(input.userId)) return { ok: false, message: "Conversation not found." }
    const body = input.body.trim()
    if (!body) return { ok: false, message: "Write a reply." }
    if (body.length > 2000) return { ok: false, message: "Keep it under 2,000 characters." }
    const { data: thread } = await supabaseAdmin.from("notifications").select("id, kind").eq("id", input.notificationId).eq("user_id", input.userId).maybeSingle()
    if (!thread) return { ok: false, message: "Conversation not found." }

    const { data: reply, error } = await supabaseAdmin
      .from("notification_replies")
      .insert({ notification_id: input.notificationId, user_id: input.userId, author: "admin", body, sent_by: actor.email })
      .select("created_at")
      .single()
    if (error) return { ok: false, message: error.message }
    await supabaseAdmin.from("notifications").update({ last_activity_at: reply.created_at, read_at: null, card_dismissed_at: null }).eq("id", input.notificationId)

    const { data: theirs } = await supabaseAdmin.from("notification_replies").select("id").eq("notification_id", input.notificationId).eq("author", "customer")
    if (theirs?.length) {
      await supabaseAdmin.from("admin_handled").upsert(theirs.map((r) => ({ ref: `reply:${r.id}`, handled_by: actor.email })))
    }
    await recordAudit(actor.email, "notification.reply", input.userId, { notification: input.notificationId })
    refresh()
    return { ok: true, message: "Reply sent. It shows in their dashboard as unread." }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

export type AnnouncementInput = {
  title: string
  body: string
  action?: { label: string; href: string } | null
  imagePath?: string | null
  segment: string
  showCard: boolean
  confirmCount: number
  idempotencyKey: string
}

/** Most people one announcement goes to. It costs nothing to send, unlike email, but it's one insert per person. */
const MAX_ANNOUNCEMENT_RECIPIENTS = 20000

/** BringBack news to everyone in a segment right now. People who sign up later don't get it. */
export async function sendAnnouncementAction(input: AnnouncementInput): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    const problem = checkMessage(input.title, input.body, input.idempotencyKey)
    if (problem) return { ok: false, message: problem }
    if (!isSegmentKey(input.segment)) return { ok: false, message: "Pick who it goes to." }
    if (input.action && (!input.action.label.trim() || !isSafeInternalPath(input.action.href))) return { ok: false, message: "The button needs a label and a page on the site." }
    if (input.imagePath && !isSafeInternalPath(input.imagePath)) return { ok: false, message: "The image must be a path on the site, like /family-portrait-styles/christmas-pajamas.webp." }

    // A double-click or retry with the same form must not send it twice. A failed attempt leaves a "started" entry,
    // so only a finished send counts.
    const { data: already } = await supabaseAdmin.from("admin_audit_log").select("details").eq("idempotency_key", `announcement:${input.idempotencyKey}`).maybeSingle()
    if ((already?.details as { outcome?: string } | null)?.outcome === "sent") return { ok: true, message: "Already sent." }

    const { rows, total } = await segmentMembers(input.segment, MAX_ANNOUNCEMENT_RECIPIENTS + 1)
    if (total === 0) return { ok: false, message: "That group has no one in it." }
    if (total > MAX_ANNOUNCEMENT_RECIPIENTS) return { ok: false, message: `That group has ${total} people; the limit is ${MAX_ANNOUNCEMENT_RECIPIENTS}.` }
    if (input.confirmCount !== rows.length) return { ok: false, message: `The group now has ${rows.length} people. Type ${rows.length} to confirm.` }

    const auditId = await startAudit(actor.email, "notification.announcement", null, { title: input.title, segment: input.segment, recipients: rows.length }, `announcement:${input.idempotencyKey}`)
    const { data: announcement, error } = await supabaseAdmin
      .from("announcements")
      .insert({
        title: input.title.trim(),
        body: input.body.trim(),
        action_label: input.action?.label.trim() || null,
        action_href: input.action?.href || null,
        image_path: input.imagePath || null,
        segment: input.segment,
        show_card: input.showCard,
        recipients: rows.length,
        sent_by: actor.email,
      })
      .select("id")
      .single()
    if (error) {
      await finishAudit(auditId, { error: error.message }, "failed")
      return { ok: false, message: error.message }
    }
    const created = await createNotificationsForMany(
      rows.map((r) => r.id),
      {
        kind: "announcement",
        title: input.title,
        body: input.body,
        action: input.action ?? null,
        imagePath: input.imagePath ?? null,
        announcementId: announcement.id,
        showCard: input.showCard,
        sentBy: actor.email,
      }
    )
    await finishAudit(auditId, { title: input.title, segment: input.segment, recipients: created, announcement: announcement.id }, "sent")
    revalidatePath("/admin/announcements")
    return { ok: true, message: `Sent to ${created.toLocaleString()} ${created === 1 ? "person" : "people"}.` }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

// ---------------------------------------------------------------------------
// Send a photo or video: one you fixed or made by hand, into their My Media
// ---------------------------------------------------------------------------

/**
 * Where each kind lives, so it shows in My Media, downloads, deletes and goes with the account like any result. A
 * video goes into video_generations as an animation: no source photo, and its movement is named for My Media.
 */
const SENT_PHOTO_TABLES: Record<SentPhotoTool | "animate", { table: string; column: string; extra?: Record<string, unknown> }> = {
  restore: { table: "image_restorations", column: "restored_image_url", extra: { credits_charged: 0 } },
  family_portrait: { table: "family_portraits", column: "composed_image_url" },
  add_person: { table: "add_person_generations", column: "composed_image_url" },
  remove_person: { table: "remove_person_generations", column: "result_image_url" },
  animate: {
    table: "video_generations",
    column: "video_url",
    extra: { original_image_url: null, preset_id: "from-bringback", preset_name: SENT_VIDEO_LABEL, prompt: "" },
  },
}

/** "photo", "videos", "photos and video"...: what the admin is sending, for the result line and the message. */
function sentWords(photos: number, videos: number) {
  const word = (n: number, one: string) => (n === 0 ? "" : n === 1 ? one : `${one}s`)
  return [word(photos, "photo"), word(videos, "video")].filter(Boolean).join(" and ")
}

/**
 * Step 1, once per photo: a short-lived link the admin's browser uploads the file to, straight into the customer's
 * images folder in R2. Full quality, and no size limit from our own server in between.
 */
export async function sentPhotoUploadAction(input: { userId: string; contentType: string; size: number }): Promise<ActionResult & { key?: string; url?: string }> {
  try {
    await requireAdminAction()
    if (!isUuid(input.userId)) return { ok: false, message: "User not found." }
    const videoExt = SENT_VIDEO_TYPES[input.contentType]
    const ext = videoExt ?? SENT_PHOTO_TYPES[input.contentType]
    if (!ext) return { ok: false, message: "Use a JPG, PNG or WebP photo, or an MP4 or WebM video." }
    const max = videoExt ? MAX_SENT_VIDEO_BYTES : MAX_SENT_PHOTO_BYTES
    if (!(input.size > 0) || input.size > max) return { ok: false, message: `${videoExt ? "Videos" : "Photos"} can be up to ${max / 1024 / 1024} MB.` }
    // Videos go to their videos folder: the video proxy only plays keys in the customer's own folder.
    const key = `${videoExt ? "videos" : "images"}/${input.userId}/${Date.now()}-from-bringback-${randomUUID().replace(/-/g, "").slice(0, 8)}.${ext}`
    const url = await getR2PresignedUploadUrl(key, input.contentType)
    return { ok: true, message: "", key, url }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

export type SendPhotosInput = {
  userId: string
  /** Each photo with the tool it shows as in My Media; a video's tool is "animate". */
  photos: { key: string; tool: string }[]
  /** A message from you in their dashboard, with the photo and a button to My Media. */
  notify: boolean
  title: string
  body: string
  ref?: string | null
  idempotencyKey: string
}

/**
 * Step 2: the uploaded photos go into their My Media (no credits, never counted as their generations) and, if you
 * like, a dashboard message tells them. Sending it from a report marks the report done. A retry adds nothing twice.
 */
export async function sendPhotosAction(input: SendPhotosInput): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    if (!isUuid(input.userId)) return { ok: false, message: "User not found." }
    if (!KEY.test(input.idempotencyKey)) return { ok: false, message: "This form expired. Close it and try again." }
    const photos = Array.isArray(input.photos) ? input.photos : []
    if (photos.length === 0) return { ok: false, message: "Add a photo or video." }
    if (photos.length > MAX_SENT_PHOTOS) return { ok: false, message: `Send up to ${MAX_SENT_PHOTOS} at a time.` }
    const fits = (p: { key: string; tool: string }) =>
      p.tool === "animate" ? isSentVideoKey(p.key, input.userId) : isSentPhotoTool(p.tool) && isSentPhotoKey(p.key, input.userId)
    if (photos.some((p) => !fits(p))) {
      return { ok: false, message: "Something about these photos is off. Close this and try again." }
    }
    if (input.notify) {
      const problem = checkMessage(input.title, input.body, input.idempotencyKey)
      if (problem) return { ok: false, message: problem }
    }

    const { data: profile } = await supabaseAdmin.from("user_profiles").select("user_id").eq("user_id", input.userId).maybeSingle()
    if (!profile) return { ok: false, message: "User not found." }

    const sizes = await Promise.all(photos.map((p) => getR2ObjectSize(p.key)))
    if (sizes.some((size) => !size)) return { ok: false, message: "A file didn't finish uploading. Remove it, add it again and send." }

    const now = Date.now()
    for (const [i, p] of photos.entries()) {
      const { table, column, extra } = SENT_PHOTO_TABLES[p.tool as SentPhotoTool | "animate"]
      const { data: existing, error: findError } = await supabaseAdmin.from(table).select("id").eq("user_id", input.userId).eq(column, p.key).maybeSingle()
      if (findError) throw new Error(findError.message)
      if (existing) continue
      // A millisecond apart, so My Media (newest first) shows them in the order you added them.
      const at = new Date(now + photos.length - 1 - i).toISOString()
      const { error } = await supabaseAdmin
        .from(table)
        .insert({ user_id: input.userId, status: "completed", [column]: p.key, added_by_admin: true, created_at: at, updated_at: at, ...extra })
      if (error) throw new Error(error.message)
    }

    const kinds = [...new Set(photos.map((p) => (p.tool === "animate" ? SENT_VIDEO_LABEL : SENT_PHOTO_LABELS[p.tool as SentPhotoTool])))]
    const ref = input.ref && REF.test(input.ref) ? input.ref : null
    await recordAudit(actor.email, "photos.sent", input.userId, { count: photos.length, kinds, notified: input.notify, ...(ref ? { ref } : {}) })
    if (ref) await markHandled(actor, ref, input.userId)

    const stills = photos.filter((p) => p.tool !== "animate")
    const sent = sentWords(stills.length, photos.length - stills.length)
    const placed = `The ${sent} ${photos.length === 1 ? "is" : "are"} in their My Media`
    if (input.notify) {
      const report = await reportSnapshot(ref, input.userId)
      const created = await createNotification({
        userId: input.userId,
        kind: "message",
        title: input.title,
        body: input.body,
        reportRef: report ? ref : null,
        report,
        action: { label: `See your ${sent}`, href: MY_MEDIA_PATH },
        // A message shows a picture, not a video: the first photo when there is one.
        imagePath: stills[0] ? `/api/image-proxy?key=${encodeURIComponent(stills[0].key)}&width=640` : null,
        sentBy: actor.email,
        dedupeKey: `photos:${input.idempotencyKey}`,
      })
      refresh()
      if (!created.ok) return { ok: false, message: `${placed}, but the dashboard message failed: ${created.message}` }
      await recordAudit(actor.email, "notification.message", input.userId, { title: input.title, ...(ref ? { ref } : {}) })
      return { ok: true, message: `${placed}, and they've got a message about it.` }
    }
    refresh()
    return { ok: true, message: `${placed}.` }
  } catch (err) {
    return { ok: false, message: errorMessage(err) }
  }
}

// ---------------------------------------------------------------------------
// Done marks
// ---------------------------------------------------------------------------

const REF = /^(feedback|checkout|payment|reply):[0-9a-f-]{36}$|^job:[a-z_]+:[0-9a-f-]{36}$/i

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
// Portrait touch-ups (lib/portrait-touch-up)
// ---------------------------------------------------------------------------

/** Gives a customer one more portrait touch-up, e.g. after one that went wrong. Logged. */
export async function giveTouchUpBackAction(input: { userId: string }): Promise<ActionResult> {
  try {
    const actor = await requireAdminAction()
    if (!isUuid(input.userId)) return { ok: false, message: "User not found." }
    const { data, error } = await supabaseAdmin.from("user_profiles").select("extra_touch_ups").eq("user_id", input.userId).maybeSingle()
    if (error) return { ok: false, message: error.message }
    if (!data) return { ok: false, message: "User not found." }
    const before = data.extra_touch_ups ?? 0
    await recordAudit(actor.email, "touch_up.given", input.userId, { before, after: before + 1 })
    // Only if nobody changed it in the meantime, so two clicks give one.
    const { data: updated, error: updateError } = await supabaseAdmin
      .from("user_profiles")
      .update({ extra_touch_ups: before + 1 })
      .eq("user_id", input.userId)
      .eq("extra_touch_ups", before)
      .select("user_id")
    if (updateError) return { ok: false, message: updateError.message }
    if (!updated?.length) return { ok: false, message: "It changed while you were looking. Refresh and try again." }
    refresh()
    return { ok: true, message: "Gave them 1 touch-up." }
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
    // A family portrait's touch-ups: each attempt's result and the marked portrait and photos it sent.
    if (data.tool === "family_portrait" && data.generation_id) {
      const { data: attempts } = await supabaseAdmin
        .from("portrait_touch_ups")
        .select("result_portrait_id")
        .eq("user_id", input.userId)
        .eq("root_id", data.generation_id)
        .not("result_portrait_id", "is", null)
        .order("created_at", { ascending: true })
      let n = 0
      for (const attempt of attempts ?? []) {
        n++
        const found = await getJob("family_portrait", attempt.result_portrait_id as string, input.userId)
        if (found) {
          items.push(
            ...jobMedia("family_portrait", found.row).map((m) => ({
              ...m,
              label: `Touch-up ${n} · ${m.label === "Upload 1" || m.label === "Upload" ? "Marked portrait" : m.label}`,
            }))
          )
        }
      }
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
