"use client"

import * as React from "react"
import { Copy, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ActionResult } from "@/lib/admin/types"

/** Native <select> so values arrive in plain FormData. */
export function NativeSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-9 rounded-md border border-input bg-white px-3 text-sm text-brand-black shadow-xs",
        "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export function ActionMessage({ result }: { result: ActionResult }) {
  if (!result) return null
  return (
    <p role="status" className={cn("text-sm", result.ok ? "text-emerald-700" : "text-red-600")}>
      {result.message}
    </p>
  )
}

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
    <button
      type="button"
      onClick={onCopy}
      className={cn("inline-flex items-center justify-center rounded p-1 text-gray-500 hover:bg-gray-100", className)}
      aria-label="Copy to clipboard"
      title={copied ? "Copied!" : "Copy"}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  )
}
