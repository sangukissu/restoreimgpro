"use client"

import { useEffect, useRef, useState } from "react"
import { Check, CircleHelp } from "lucide-react"
import { HELP_TOPICS, MAX_HELP_MESSAGE_LENGTH } from "@/lib/product-feedback"

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-white/50"

/** The header's help icon and the panel it opens. */
export function HelpMenu({ email, path }: { email: string; path: string }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false)
    const onDown = (event: PointerEvent) => !rootRef.current?.contains(event.target as Node) && setOpen(false)
    window.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onDown)
    return () => {
      window.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label="Get help"
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`grid size-9 place-items-center rounded-full outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-primary/35 ${
          open ? "bg-surface-2 text-ink" : "text-ink-5 hover:bg-surface-2 hover:text-ink"
        }`}
      >
        <CircleHelp className="size-5" strokeWidth={1.8} />
      </button>
      <div
        role="dialog"
        aria-label="Help"
        inert={!open}
        className={`absolute right-0 top-full z-50 mt-2 w-[min(calc(100vw-1.5rem),400px)] origin-top-right rounded-[24px] bg-[#23211f]/97 p-2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_18px_48px_-10px_rgba(0,0,0,0.55)] backdrop-blur-xl transition-[opacity,translate,scale] duration-200 motion-reduce:transition-none ${
          open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none -translate-y-1 scale-[0.98] opacity-0"
        }`}
      >
        <HelpPanel email={email} path={path} onDone={() => setOpen(false)} />
      </div>
    </div>
  )
}

/** Choose a topic, write a message, and get a real reply by email. */
function HelpPanel({ email, path, onDone }: { email: string; path: string; onDone: () => void }) {
  const [topic, setTopic] = useState("")
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  const canSend = Boolean(topic) && message.trim().length >= 3 && !sending

  const submit = async () => {
    if (!canSend) return
    setSending(true)
    setError("")
    try {
      const response = await fetch("/api/help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, message, pagePath: path }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || "That didn't send. Please try again.")
      setSent(true)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "That didn't send. Please try again.")
    } finally {
      setSending(false)
    }
  }

  if (sent) {
    return (
      <div className="p-3 text-white">
        <span className="grid size-9 place-items-center rounded-full bg-white/[0.14]">
          <Check className="size-[18px] text-[#e08a4f]" strokeWidth={2.4} />
        </span>
        <h2 className="mt-3 !text-[19px] !leading-[1.25] !tracking-[-0.02em] !text-white">Got it. We&apos;ll reply soon.</h2>
        <p className="mt-1 break-words !text-[13.5px] !leading-[1.45] !text-white/60">The answer will come to {email}.</p>
        <button
          type="button"
          onClick={() => {
            setSent(false)
            setTopic("")
            setMessage("")
            onDone()
          }}
          className={`mt-4 h-10 w-full rounded-full bg-white text-[14px] font-medium text-[#23211f] ${FOCUS}`}
        >
          Done
        </button>
      </div>
    )
  }

  return (
    <div className="p-1.5 text-white">
      <div className="px-2 pb-3 pt-1.5">
        <h2 className="!text-[19px] !leading-[1.25] !tracking-[-0.02em] !text-white">How can we help?</h2>
        <p className="mt-1 !text-[13.5px] !leading-[1.45] !text-white/60">A real person reads this and replies by email.</p>
      </div>
      <div role="radiogroup" aria-label="Topic" className="flex flex-wrap gap-1.5 px-2">
        {HELP_TOPICS.map((option) => {
          const on = topic === option.value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setTopic(option.value)}
              className={`h-9 rounded-full px-3 text-[13px] font-medium transition-colors ${FOCUS} ${
                on ? "bg-white text-[#23211f]" : "bg-white/[0.08] text-white/75 hover:bg-white/[0.14] hover:text-white"
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      <div className="p-2">
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={MAX_HELP_MESSAGE_LENGTH}
          rows={3}
          aria-label="Your message"
          placeholder="Tell us what happened"
          className={`w-full resize-none rounded-[14px] bg-white/[0.08] px-3 py-2.5 text-[14px] text-white placeholder:text-white/40 ${FOCUS}`}
        />
        {error ? (
          <p role="alert" className="mt-1.5 !text-[13px] !leading-[1.45] !text-[#f0a884]">
            {error}
          </p>
        ) : null}
        <button
          type="button"
          onClick={submit}
          disabled={!canSend}
          className={`mt-2 h-10 w-full rounded-full bg-white text-[14px] font-medium text-[#23211f] transition-opacity disabled:opacity-40 ${FOCUS}`}
        >
          {sending ? "Sending…" : "Send"}
        </button>
      </div>
    </div>
  )
}
