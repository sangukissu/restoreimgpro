import { FEEDBACK_REASONS, HELP_TOPICS, feedbackOptionLabel, isFeedbackTool } from "@/lib/product-feedback"
import type { UserDetail } from "./data"
import { formatDate, formatMoney } from "./format"
import { jobCost } from "./media"
import { TOOL_LABELS, deletedLabel, type HistoryEvent } from "./types"

const FIVE_MINUTES = 5 * 60 * 1000

/**
 * Everything that happened to one customer, newest first. There's no credit ledger, so job
 * amounts come from each tool's list price. The page labels them as approximate.
 */
export function buildHistory(d: UserDetail): HistoryEvent[] {
  const events: HistoryEvent[] = [
    { key: "signup", at: d.summary.created_at, title: "Signed up", detail: d.summary.provider ? `With ${d.summary.provider}` : undefined, tone: "idle" },
  ]

  for (const p of d.payments) {
    const paid = p.status === "completed"
    events.push({
      key: `pay${p.id}`,
      at: p.created_at,
      title: paid ? `Paid ${formatMoney(p.amount_cents)}` : `Payment ${p.status}`,
      detail: p.payment_plan_id ?? undefined,
      credits: paid ? p.credits_purchased : undefined,
      tone: paid ? "good" : p.status === "failed" ? "bad" : "idle",
      ref: `payment:${p.id}`,
    })
  }

  for (const c of d.checkouts) {
    if (c.state === "completed") continue
    events.push({
      key: `chk${c.id}`,
      at: c.failed_at ?? c.created_at,
      title: c.state === "failed" ? "Checkout failed" : c.state === "open" ? "Checkout open" : c.state === "recovered" ? "Left checkout, bought later" : "Left checkout",
      detail: [c.plan_id, c.exit_reason, c.exit_note].filter(Boolean).join(" · ") || undefined,
      tone: c.state === "failed" ? "bad" : c.state === "abandoned" ? "warn" : "idle",
      ref: `checkout:${c.id}`,
    })
  }

  const touchUps = new Set(d.touchUpIds)
  for (const g of d.generations) {
    const touchUp = g.tool === "family_portrait" && touchUps.has(g.id)
    const tool = `${TOOL_LABELS[g.tool] ?? g.tool}${touchUp ? " touch-up" : ""}`
    const failed = g.state === "failed"
    events.push({
      key: `job${g.tool}${g.id}`,
      at: g.created_at,
      title: failed ? `${tool} failed` : g.state === "stuck" ? `${tool} stuck` : g.state === "in_progress" ? `${tool} running` : tool,
      detail: [g.error_message, deletedLabel(g)].filter(Boolean).join(" · ") || undefined,
      // A touch-up costs no credits, so it shows no amount.
      credits: g.state === "completed" && !touchUp ? -jobCost(g.tool) : undefined,
      tone: failed ? "bad" : g.state === "stuck" ? "warn" : "idle",
      ref: `job:${g.tool}:${g.id}`,
    })
  }

  for (const a of d.audit) {
    if (a.action === "media.expired") {
      events.push({ key: `audit${a.id}`, at: a.created_at, title: "Results deleted after 3 months without a visit", tone: "warn" })
      continue
    }
    if (a.action === "photos.sent") {
      const count = Number(a.details.count ?? 0)
      events.push({ key: `audit${a.id}`, at: a.created_at, title: `You sent ${count === 1 ? "a photo" : `${count} photos`} to My Media`, tone: "good" })
      continue
    }
    if (!a.action.startsWith("credits.")) continue
    const after = Number(a.details.after ?? 0)
    const before = Number(a.details.before ?? 0)
    events.push({
      key: `audit${a.id}`,
      at: a.created_at,
      title: a.action === "credits.set" ? `Balance set to ${after} by admin` : "Credits changed by admin",
      detail: typeof a.details.reason === "string" ? a.details.reason : undefined,
      credits: after - before,
      tone: "good",
    })
  }

  for (const n of d.notifications) {
    events.push({
      key: `note${n.id}`,
      at: n.created_at,
      title: n.kind === "account" ? `Dashboard: ${n.title}` : `Dashboard message: ${n.title}`,
      detail: n.read_at ? `Seen ${formatDate(n.read_at)}` : "Not seen yet",
      tone: n.read_at ? "good" : "idle",
    })
  }

  for (const r of d.customerReplies) {
    events.push({ key: `reply${r.id}`, at: r.created_at, title: "Replied in the dashboard", detail: r.body, tone: "warn", ref: `reply:${r.id}` })
  }

  for (const e of d.emails) {
    events.push({
      key: `mail${e.id}`,
      at: e.created_at,
      title: e.sent_by.startsWith("system:") ? `Automatic email: ${e.subject}` : `Emailed: ${e.subject}`,
      detail: e.status === "failed" ? `Failed. ${e.error ?? ""}`.trim() : undefined,
      tone: e.status === "failed" ? "bad" : "idle",
    })
  }

  const winback1 = d.profile?.winback_email_1_sent_at
  if (winback1) events.push({ key: "winback1", at: winback1, title: "Automatic email: first reminder", tone: "idle" })
  if (d.profile?.winback_email_2_sent_at) events.push({ key: "winback2", at: d.profile.winback_email_2_sent_at, title: "Automatic email: last reminder", tone: "idle" })

  for (const c of d.checkouts) {
    if (!c.reminder_sent_at) continue
    // The first reminder and the checkout reminder are usually the same email.
    if (winback1 && Math.abs(new Date(winback1).getTime() - new Date(c.reminder_sent_at).getTime()) < FIVE_MINUTES) continue
    events.push({ key: `reminder${c.id}`, at: c.reminder_sent_at, title: "Automatic email: checkout reminder", tone: "idle" })
  }

  for (const f of d.feedback) {
    if (f.kind === "help") {
      events.push({
        key: `fb${f.id}`,
        at: f.created_at,
        title: `Help: ${feedbackOptionLabel(HELP_TOPICS, f.reason)}`,
        detail: f.note ?? undefined,
        tone: f.handled_at ? "idle" : "warn",
        ref: `feedback:${f.id}`,
      })
    } else if (f.verdict === "dislike") {
      const reason = isFeedbackTool(f.tool) ? feedbackOptionLabel(FEEDBACK_REASONS[f.tool], f.reason) : f.reason
      events.push({
        key: `fb${f.id}`,
        at: f.created_at,
        title: `Disliked ${TOOL_LABELS[f.tool ?? ""] ?? "a result"}`,
        detail: [reason, f.note].filter(Boolean).join(" · ") || undefined,
        tone: f.handled_at ? "idle" : "warn",
        ref: `feedback:${f.id}`,
      })
    } else {
      events.push({ key: `fb${f.id}`, at: f.created_at, title: `Liked ${TOOL_LABELS[f.tool ?? ""] ?? "a result"}`, tone: "good", ref: `feedback:${f.id}` })
    }
  }

  return events.sort((a, b) => (a.at < b.at ? 1 : -1))
}
