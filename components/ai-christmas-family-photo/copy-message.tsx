"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"

export function CopyMessage({ message }: { message: string }) {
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
    <div className="rounded-[1.8rem] border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-brand-orange">
          Send this to the family group chat
        </p>
        <button
          type="button"
          onClick={copy}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand-black px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-orange"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy message"}
        </button>
      </div>
      <blockquote className="select-all text-base font-medium leading-relaxed text-gray-700">
        &ldquo;{message}&rdquo;
      </blockquote>
    </div>
  )
}
