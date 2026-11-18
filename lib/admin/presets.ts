import { TOOL_LABELS, type FocusDetail, type JobDetail } from "./types"

/** What the action buttons start with, given the item the page was opened on. */
export type ActionPreset = {
  ref: string | null
  /** Credits to suggest. 0 means the item has no natural amount. */
  credits: number
  reason: string
  template: string
  tool: string
  /** The tool's key (e.g. "family_portrait"), so "Send a photo" can file it in the same place. */
  toolKey: string
  /** Show the combined credits-and-apology action. */
  makeRight: boolean
}

const NONE: ActionPreset = { ref: null, credits: 0, reason: "", template: "", tool: "", toolKey: "", makeRight: false }

function jobPreset(ref: string, job: JobDetail): ActionPreset {
  const tool = (TOOL_LABELS[job.tool] ?? job.tool).toLowerCase()
  const failed = job.state === "failed" || job.state === "stuck"
  return {
    ref,
    credits: job.credit === "returned" ? 0 : job.cost,
    reason: failed ? `${TOOL_LABELS[job.tool] ?? job.tool} job failed` : `${TOOL_LABELS[job.tool] ?? job.tool} result went wrong`,
    template: failed ? "generation_failed" : "result_went_wrong",
    tool,
    toolKey: job.tool,
    makeRight: true,
  }
}

export function presetFor(focus: FocusDetail | null): ActionPreset {
  if (!focus) return NONE
  switch (focus.kind) {
    case "job":
      return jobPreset(focus.ref, focus.job)
    case "feedback":
      if (focus.feedback.kind === "help") return { ...NONE, ref: focus.ref, template: "help_reply" }
      if (focus.job) return jobPreset(focus.ref, focus.job)
      return { ...NONE, ref: focus.ref, template: "feedback", toolKey: focus.feedback.tool ?? "" }
    case "checkout":
      return { ...NONE, ref: focus.ref, template: focus.checkout.state === "failed" ? "payment_failed" : "abandoned_checkout" }
    case "reply":
      return { ...NONE, ref: focus.ref }
    case "payment":
      return {
        ...NONE,
        ref: focus.ref,
        credits: focus.payment.status === "completed" ? 0 : focus.payment.credits_purchased,
        reason: focus.payment.status === "completed" ? "" : "Paid but credits not delivered",
        template: focus.payment.status === "completed" ? "purchase_thanks" : "payment_failed",
      }
  }
}
