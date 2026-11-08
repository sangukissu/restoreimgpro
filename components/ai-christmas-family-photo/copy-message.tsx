"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"

export function CopyMessage({ message, label = "Send this to the family group chat" }: { message: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard can be blocked (insecure context, permissions); the text stays selectable.
    }
  }

  return (
    <div className="plate-corners-sm bg-surface p-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] sm:p-8">
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">
          {label}
        </p>
        <button
          type="button"
          onClick={copy}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-surface-3 px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-4"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy message"}
        </button>
      </div>
      <blockquote className="select-all text-base font-normal leading-relaxed text-ink-5">
        &ldquo;{message}&rdquo;
      </blockquote>
    </div>
  )
}
