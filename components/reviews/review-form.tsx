"use client"

import { useState } from "react"
import { Check } from "lucide-react"
import { FOCUS } from "@/components/workspace/kit"
import { trackEvent } from "@/lib/analytics"
import {
  MAX_REVIEW_COUNTRY_LENGTH,
  MAX_REVIEW_LENGTH,
  MAX_REVIEW_NAME_LENGTH,
  MIN_REVIEW_LENGTH,
  REVIEW_HINT,
  REVIEW_QUESTION,
  type ReviewSource,
} from "@/lib/reviews"

const INPUT = `w-full rounded-[12px] bg-surface px-3 text-[15px] text-ink placeholder:text-ink-7 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)] ${FOCUS}`

/**
 * The one review form, under a thumbs up and on the review page. Both ticks start off: words and a name go on
 * the site only when the customer chooses it.
 */
export function ReviewForm({ source, onDismiss }: { source: ReviewSource; onDismiss?: () => void }) {
  const [text, setText] = useState("")
  const [name, setName] = useState("")
  const [country, setCountry] = useState("")
  const [showWords, setShowWords] = useState(false)
  const [showName, setShowName] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const [sent, setSent] = useState(false)

  const canSend = text.trim().length >= MIN_REVIEW_LENGTH && (!showName || name.trim().length > 0) && !sending

  const submit = async () => {
    if (!canSend) return
    setSending(true)
    setError("")
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: text, displayName: name, country, showWords, showName, source }),
      })
      const json = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(json?.error || "That didn't send. Please try again.")
      setSent(true)
      trackEvent("review_sent", { source, show_words: showWords, show_name: showName })
    } catch (err) {
      setError(err instanceof Error ? err.message : "That didn't send. Please try again.")
    } finally {
      setSending(false)
    }
  }

  if (sent) {
    return (
      <p aria-live="polite" className="flex items-center gap-2 py-1 !text-[14px] !font-medium !leading-[1.4] !text-ink">
        <Check className="size-4 shrink-0 text-primary" strokeWidth={2.4} />
        Thank you. Harvansh reads every one.
      </p>
    )
  }

  return (
    <div className="space-y-2.5">
      <label className="block">
        <span className="block text-[14px] font-medium leading-[1.4] text-ink">{REVIEW_QUESTION}</span>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={MAX_REVIEW_LENGTH}
          rows={4}
          placeholder={REVIEW_HINT}
          className={`mt-2 block min-h-[104px] resize-y py-2.5 leading-[1.5] ${INPUT}`}
        />
      </label>

      <div className="grid gap-2 sm:grid-cols-2">
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={MAX_REVIEW_NAME_LENGTH}
          aria-label="Your name"
          placeholder="Your name"
          autoComplete="given-name"
          className={`h-10 ${INPUT}`}
        />
        <input
          type="text"
          value={country}
          onChange={(event) => setCountry(event.target.value)}
          maxLength={MAX_REVIEW_COUNTRY_LENGTH}
          aria-label="Country (optional)"
          placeholder="Country (optional)"
          autoComplete="country-name"
          className={`h-10 ${INPUT}`}
        />
      </div>

      <div className="space-y-1.5">
        <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-[1.45] text-ink-5">
          <input
            type="checkbox"
            checked={showWords}
            onChange={(event) => setShowWords(event.target.checked)}
            className="mt-[3px] size-4 shrink-0 accent-[var(--primary)]"
          />
          <span>BringBack may show my words on its website.</span>
        </label>
        <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-[1.45] text-ink-5">
          <input
            type="checkbox"
            checked={showName}
            onChange={(event) => setShowName(event.target.checked)}
            className="mt-[3px] size-4 shrink-0 accent-[var(--primary)]"
          />
          <span>Show my name with them.</span>
        </label>
      </div>

      {error ? (
        <p role="alert" className="!text-[13px] !leading-[1.45] !text-red-700 dark:!text-red-300">
          {error}
        </p>
      ) : null}

      <div className="flex items-center gap-1 pt-0.5">
        <button
          type="button"
          onClick={submit}
          disabled={!canSend}
          className={`h-10 rounded-full bg-ink px-5 text-[14px] font-medium text-surface transition-opacity disabled:opacity-40 ${FOCUS}`}
        >
          {sending ? "Sending…" : "Send"}
        </button>
        {onDismiss ? (
          <button type="button" onClick={onDismiss} className={`h-10 rounded-full px-3.5 text-[14px] font-medium text-ink-5 hover:text-ink ${FOCUS}`}>
            Not now
          </button>
        ) : null}
      </div>
    </div>
  )
}
