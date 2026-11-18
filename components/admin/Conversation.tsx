"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { BTN_MAIN, FIELD } from "@/components/admin/AdminUi"
import { replyToCustomerAction } from "@/app/admin/actions"
import { formatDate } from "@/lib/admin/format"
import type { ActionResult, AdminThread } from "@/lib/admin/types"
import { cn } from "@/lib/utils"

const ORIGIN = { message: "Your message", account: "Account update", announcement: "Announcement" } as const

/**
 * A dashboard conversation on the user page: what you sent (with the report it answered and whether they've seen
 * it), every reply on both sides, and a box to answer. Your answer shows in their dashboard as unread. No email.
 */
export function ConversationPanel({ thread, userId }: { thread: AdminThread; userId: string }) {
  const router = useRouter()
  const [body, setBody] = useState("")
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const n = thread.notification

  const send = () =>
    start(async () => {
      const r = await replyToCustomerAction({ notificationId: n.id, userId, body })
      setResult(r)
      if (r.ok) {
        setBody("")
        router.refresh()
      }
    })

  return (
    <div className="space-y-3 py-4">
      <div className="rounded-[16px] bg-surface-2 px-3.5 py-3">
        <div className="flex items-baseline justify-between gap-3 text-[12.5px] text-ink-6">
          <span>
            {ORIGIN[n.kind]} · {formatDate(n.created_at)}
          </span>
          <span className={n.read_at ? "text-emerald-700" : ""}>{n.read_at ? `Seen ${formatDate(n.read_at)}` : "Not seen yet"}</span>
        </div>
        <div className="mt-1 text-[15px] font-medium leading-6 text-ink">{n.title}</div>
        {n.credits_added ? <div className="mt-0.5 text-[13.5px] text-emerald-700">+{n.credits_added} credits</div> : null}
        {n.report?.quote ? (
          <div className="mt-1 text-[13.5px] leading-5 text-ink-5">
            About their {n.report.kind === "help" ? "message" : (n.report.toolLabel ?? "report").toLowerCase()}: “{n.report.quote}”
          </div>
        ) : null}
        <div className="mt-2 line-clamp-6 whitespace-pre-wrap text-[14px] leading-[21px] text-ink-4">{n.body}</div>
      </div>

      <ul className="space-y-2">
        {thread.replies.map((r) => (
          <li key={r.id} className={cn("flex", r.author === "admin" ? "justify-end" : "justify-start")}>
            <div
              className={cn(
                "max-w-[85%] rounded-[16px] px-3.5 py-2.5 text-[14.5px] leading-[21px]",
                r.author === "admin" ? "bg-ink text-surface" : "bg-surface shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)] text-ink"
              )}
            >
              <div className="whitespace-pre-wrap">{r.body}</div>
              <div className={cn("mt-1 text-[12px]", r.author === "admin" ? "text-surface/60" : "text-ink-6")}>
                {r.author === "admin" ? "You" : "Customer"} · {formatDate(r.created_at)}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="space-y-2">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          maxLength={2000}
          aria-label="Your reply"
          placeholder="Reply in their dashboard (no email is sent)"
          className={`${FIELD} resize-none py-3 leading-6`}
        />
        {result ? <div role="status" className={cn("text-[14px]", result.ok ? "text-emerald-700" : "text-red-600")}>{result.message}</div> : null}
        <button type="button" disabled={pending || !body.trim()} onClick={send} className={`${BTN_MAIN} w-full`}>
          {pending ? "Sending…" : "Send reply"}
        </button>
      </div>
    </div>
  )
}
