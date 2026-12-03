"use client"

import { useEffect, useState } from "react"
import { Check, ThumbsDown, ThumbsUp } from "lucide-react"
import { FOCUS } from "@/components/workspace/kit"
import { ReviewForm } from "@/components/reviews/review-form"
import { trackEvent } from "@/lib/analytics"
import { NOTIFICATIONS_REFRESH_EVENT } from "@/lib/notifications/shared"
import { REVIEW_INVITE_BODY, REVIEW_INVITE_TITLE } from "@/lib/reviews"
import {
  FEEDBACK_REASONS,
  MAX_FEEDBACK_NOTE_LENGTH,
  OTHER_REASON,
  REVIEW_COPY_DAYS,
  type FeedbackTool,
} from "@/lib/product-feedback"

type Verdict = "like" | "dislike"
type Stage = "vote" | "reasons" | "done"

/**
 * One tap under a finished result. A thumbs down opens tool-specific reasons in place, so nothing
 * interrupts the download. Only the verdict, reason and note are saved, never the photo.
 */
export function ResultFeedback({ tool, generationId }: { tool: FeedbackTool; generationId?: string | null }) {
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [stage, setStage] = useState<Stage>("vote")
  const [reason, setReason] = useState("")
  const [note, setNote] = useState("")
  const [shareForReview, setShareForReview] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const [reviewOpen, setReviewOpen] = useState(false)

  // A new finished result can be the one that earns the review message: let the inbox look again.
  useEffect(() => {
    if (generationId) window.dispatchEvent(new Event(NOTIFICATIONS_REFRESH_EVENT))
  }, [generationId])

  if (!generationId) return null

  const send = async (payload: Record<string, unknown>) => {
    const response = await fetch("/api/generation-feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tool, generationId, ...payload }),
    })
    if (!response.ok) throw new Error("Could not save feedback")
    return (await response.json().catch(() => ({}))) as { reviewAsk?: boolean }
  }

  const vote = (next: Verdict) => {
    if (next === verdict && stage !== "vote") return
    setVerdict(next)
    setError("")
    setStage(next === "like" ? "done" : "reasons")
    if (next !== "like") setReviewOpen(false)
    trackEvent("result_feedback", { tool, verdict: next })
    send({ verdict: next })
      .then((result) => {
        if (next === "like" && result?.reviewAsk) {
          setReviewOpen(true)
          trackEvent("review_asked", { source: "thumbs_up", tool })
        }
      })
      .catch(() => {
        // The tap is a bonus signal; the reason form still works if this one failed.
      })
  }

  const noteRequired = reason === OTHER_REASON
  const canSend = Boolean(reason) && (!noteRequired || note.trim().length > 0) && !sending

  const submitReason = async () => {
    if (!canSend) return
    setSending(true)
    setError("")
    try {
      await send({ verdict: "dislike", reason, note, shareForReview })
      setStage("done")
      trackEvent("result_feedback_reason", { tool, reason })
    } catch {
      setError("That didn't send. Please try again.")
    } finally {
      setSending(false)
    }
  }

  const heading =
    stage === "reasons"
      ? "What went wrong?"
      : stage === "done"
        ? verdict === "like"
          ? "Glad it worked."
          : "Thanks for telling us."
        : "How did this turn out?"

  const thumb = (value: Verdict, label: string, Icon: typeof ThumbsUp) => {
    const on = verdict === value
    return (
      <button
        type="button"
        onClick={() => vote(value)}
        aria-label={label}
        aria-pressed={on}
        className={`grid size-10 place-items-center rounded-full transition-[background-color,color,scale] duration-200 active:scale-95 sm:size-9 ${FOCUS} ${
          on ? "bg-ink text-surface" : "text-ink-5 hover:bg-surface-3 hover:text-ink"
        }`}
      >
        <Icon className="size-[17px]" strokeWidth={1.9} />
      </button>
    )
  }

  return (
    <section aria-label="Rate this result" className="rounded-[16px] bg-surface-2 px-3.5 py-2">
      <div className="flex min-h-10 items-center justify-between gap-3">
        <p aria-live="polite" className="flex min-w-0 items-center gap-2 !text-[14px] !font-medium !leading-[1.3] !text-ink">
          {stage === "done" ? <Check className="size-4 shrink-0 text-primary" strokeWidth={2.4} /> : null}
          {heading}
        </p>
        <div className="flex shrink-0 gap-0.5">
          {thumb("like", "It worked", ThumbsUp)}
          {thumb("dislike", "It didn't work", ThumbsDown)}
        </div>
      </div>

      {reviewOpen && verdict === "like" ? (
        <div className="pb-2.5 pt-1">
          <p className="!mb-2.5 !text-[13px] !leading-[1.45] !text-ink-5">
            {REVIEW_INVITE_TITLE} {REVIEW_INVITE_BODY}
          </p>
          <ReviewForm source="thumbs_up" onDismiss={() => setReviewOpen(false)} />
        </div>
      ) : null}

      {stage === "done" && verdict === "dislike" ? (
        <p className="pb-1.5 !text-[13px] !leading-[1.45] !text-ink-5">
          We read every report, and it decides what we fix next.
        </p>
      ) : null}

      {/* A family portrait someone doesn't look right in can be touched up straight away (lib/portrait-touch-up). */}
      {verdict === "dislike" && tool === "family_portrait" && stage !== "vote" ? (
        <a
          href={`/dashboard/touch-up?portrait=${generationId}`}
          className={`mb-2 mt-1 flex items-center justify-between gap-3 rounded-[14px] bg-surface px-3.5 py-2.5 text-[13.5px] leading-[1.4] text-ink shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)] transition-colors hover:bg-surface-3 ${FOCUS}`}
        >
          <span>
            <span className="font-medium">Someone doesn&apos;t look like themselves?</span>{" "}
            <span className="text-ink-5">Mark them and we&apos;ll touch up just their face.</span>
          </span>
          <span className="shrink-0 font-medium text-primary">Touch up</span>
        </a>
      ) : null}

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none ${
          stage === "reasons" ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
        inert={stage !== "reasons"}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pb-2 pt-1">
            <div role="radiogroup" aria-label="What went wrong" className="flex flex-wrap gap-1.5">
              {FEEDBACK_REASONS[tool].map((option) => {
                const on = reason === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setReason(option.value)}
                    className={`h-9 rounded-full px-3 text-[13px] font-medium transition-colors ${FOCUS} ${
                      on ? "bg-surface text-ink shadow-[0_0_0_1.5px_var(--primary)]" : "bg-surface text-ink-5 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)] hover:text-ink"
                    }`}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>

            <input
              type="text"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault()
                  void submitReason()
                }
              }}
              maxLength={MAX_FEEDBACK_NOTE_LENGTH}
              aria-label="Tell us more"
              placeholder={noteRequired ? "What went wrong?" : "Anything else? (optional)"}
              className={`mt-2.5 h-10 w-full rounded-[12px] bg-surface px-3 text-[14px] text-ink placeholder:text-ink-7 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)] ${FOCUS}`}
            />

            <label className="mt-2.5 flex cursor-pointer items-start gap-2.5 text-[13px] leading-[1.45] text-ink-5">
              <input
                type="checkbox"
                checked={shareForReview}
                onChange={(event) => setShareForReview(event.target.checked)}
                className="mt-[3px] size-4 shrink-0 accent-[var(--primary)]"
              />
              <span>Let us look at this one. We keep a private copy for {REVIEW_COPY_DAYS} days, then delete it.</span>
            </label>

            {error ? (
              <p role="alert" className="mt-2 !text-[13px] !leading-[1.45] !text-red-700 dark:!text-red-300">
                {error}
              </p>
            ) : null}

            <div className="mt-3 flex items-center gap-1">
              <button
                type="button"
                onClick={submitReason}
                disabled={!canSend}
                className={`h-10 rounded-full bg-ink px-5 text-[14px] font-medium text-surface transition-opacity disabled:opacity-40 ${FOCUS}`}
              >
                {sending ? "Sending…" : "Send"}
              </button>
              <button
                type="button"
                onClick={() => setStage("done")}
                className={`h-10 rounded-full px-3.5 text-[14px] font-medium text-ink-5 hover:text-ink ${FOCUS}`}
              >
                Not now
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
