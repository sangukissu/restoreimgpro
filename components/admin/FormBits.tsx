"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Check, Copy } from "lucide-react"
import { cn } from "@/lib/utils"

export function CopyTextButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = React.useState(false)
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard can be blocked; nothing useful to do.
    }
  }
  return (
    <button type="button" onClick={onCopy} className={cn("inline-grid size-8 shrink-0 place-items-center rounded-full text-ink-6 hover:bg-surface-2", className)} aria-label="Copy" title={copied ? "Copied" : "Copy"}>
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </button>
  )
}

/** Returns to wherever the row was tapped; a shared link falls back to Users. */
export function BackLink() {
  const router = useRouter()
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/admin/users"))}
      className="-ml-1 inline-flex h-9 items-center gap-1 rounded-full pr-2 text-[14px] text-ink-5 hover:text-ink"
    >
      <ArrowLeft className="size-4" /> Back
    </button>
  )
}
