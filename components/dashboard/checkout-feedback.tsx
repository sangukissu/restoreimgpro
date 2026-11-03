"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const reasons = [
  ["too_expensive", "Price was too high"],
  ["unsure_results", "Unsure the result would be good"],
  ["trust", "I wasn't confident buying yet"],
  ["payment_issue", "Payment didn't work"],
  ["payment_method", "My payment method wasn't available"],
  ["not_ready", "Just looking / not ready"],
  ["other", "Something else"],
] as const

export function CheckoutFeedback({ attemptId }: { attemptId: string }) {
  const [reason, setReason] = useState("")
  const [note, setNote] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [visible, setVisible] = useState(true)

  function dismiss() {
    const url = new URL(window.location.href)
    url.searchParams.delete("checkout")
    url.searchParams.delete("attempt")
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash)
    setVisible(false)
  }

  async function submit() {
    if (!reason || pending) return
    setPending(true)
    setError("")
    try {
      const response = await fetch("/api/checkout/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId, reason, note }),
      })
      if (!response.ok) throw new Error("Could not save feedback")
      dismiss()
    } catch {
      setError("Couldn't save that. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={visible} onOpenChange={(open) => { if (!open && !pending) dismiss() }}>
      <DialogContent className="no-scrollbar max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto rounded-[24px] border-edge/10 bg-surface p-5 text-ink shadow-[0_24px_80px_-20px_rgba(0,0,0,0.4)] sm:max-w-xl sm:p-7" showCloseButton={false}>
        <DialogHeader className="gap-1.5 text-left">
          <DialogTitle className="text-[24px] font-medium leading-[1.15] tracking-[-0.03em] text-ink">What stopped you today?</DialogTitle>
          <DialogDescription className="text-[13.5px] leading-relaxed text-ink-5">
            One quick answer helps us improve checkout. This is optional.
          </DialogDescription>
        </DialogHeader>

        <fieldset className="grid gap-2 sm:grid-cols-2" disabled={pending}>
          <legend className="sr-only">Choose why you left checkout</legend>
          {reasons.map(([value, label]) => (
            <label key={value} className="cursor-pointer">
              <input
                type="radio"
                name="checkout-reason"
                value={value}
                checked={reason === value}
                onChange={() => setReason(value)}
                className="peer sr-only"
              />
              <span className="flex min-h-11 items-center rounded-[14px] border border-edge/10 bg-surface-2 px-3.5 py-2.5 text-[13.5px] leading-snug text-ink-5 transition-[background-color,border-color,color,box-shadow] hover:bg-surface-3 hover:text-ink peer-checked:border-primary peer-checked:bg-primary/[0.055] peer-checked:text-ink peer-checked:shadow-[0_0_0_1px_var(--primary)] peer-focus-visible:outline-none peer-focus-visible:ring-[3px] peer-focus-visible:ring-primary/35">
                {label}
              </span>
            </label>
          ))}
        </fieldset>

        {reason && (
          <label className="grid gap-2 text-[13.5px] font-medium text-ink">
            <span>Anything else? <span className="font-normal text-ink-6">(optional)</span></span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={500}
              rows={3}
              disabled={pending}
              placeholder="Tell us a little more"
              className="w-full resize-none rounded-[14px] border border-edge/10 bg-surface-2 px-3.5 py-3 text-[13.5px] font-normal text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink-6 focus:border-primary focus:ring-[3px] focus:ring-primary/20"
            />
          </label>
        )}

        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <div className="flex items-center justify-end gap-2.5">
          <button type="button" onClick={dismiss} disabled={pending} className="h-10 rounded-full px-4 text-sm font-medium text-ink-5 outline-none transition-colors hover:bg-surface-2 hover:text-ink focus-visible:ring-[3px] focus-visible:ring-primary/35 disabled:opacity-50">
            Skip
          </button>
          <button type="button" onClick={submit} disabled={!reason || pending} className="h-10 rounded-full bg-primary px-5 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] outline-none transition-[background-color,scale] hover:bg-[#b96e32] active:scale-[0.99] focus-visible:ring-[3px] focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:opacity-50">
            {pending ? "Sending…" : "Send feedback"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
