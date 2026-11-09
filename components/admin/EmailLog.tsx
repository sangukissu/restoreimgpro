"use client"

import { useEffect, useMemo, useState } from "react"
import { Dot, ROW } from "@/components/admin/AdminUi"
import { Sheet } from "@/components/admin/Sheet"
import { checkDeliveryAction } from "@/app/admin/actions"
import { fillPlaceholders, renderEmailHtml } from "@/lib/admin/email/render"
import type { EmailLogRow } from "@/lib/admin/types"

export function SentEmailRow({ email, when, fullDate }: { email: EmailLogRow; when: string; fullDate: string }) {
  const [open, setOpen] = useState(false)
  const [delivery, setDelivery] = useState<string | null>(null)

  useEffect(() => {
    if (!open || delivery || !email.resend_id) return
    let live = true
    checkDeliveryAction(email.id).then((r) => live && setDelivery(r.message))
    return () => {
      live = false
    }
  }, [open, delivery, email.id, email.resend_id])

  return (
    <li className={ROW}>
      <button type="button" onClick={() => setOpen(true)} className="flex w-full items-center gap-3 py-3 text-left">
        <Dot tone={email.status === "sent" ? "good" : "bad"} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] text-ink">{email.subject}</span>
          <span className="block truncate text-[13px] text-ink-6">{email.to_email}{email.batch_id ? " · group" : ""}</span>
        </span>
        <span className="shrink-0 text-[13px] tabular-nums text-ink-6">{when}</span>
      </button>
      {open && (
        <Sheet open onOpenChange={setOpen} title={email.subject}>
          <dl className="space-y-1 pb-3 text-[14px] text-ink-5">
            <div>To {email.to_email}</div>
            <div>{fullDate} · by {email.sent_by}</div>
            <div>Status: {email.status}{delivery ? `, ${delivery}` : ""}</div>
            {email.resend_id && <div className="break-all">Resend ID {email.resend_id}</div>}
            {email.error && <div className="text-red-600">{email.error}</div>}
          </dl>
          <div className="whitespace-pre-wrap rounded-[16px] bg-surface-2 p-3.5 text-[15px] leading-6 text-ink">{email.body_text}</div>
        </Sheet>
      )}
    </li>
  )
}

export function TemplateRow({ label, subject, body, appUrl }: { label: string; subject: string; body: string; appUrl: string }) {
  const [open, setOpen] = useState(false)
  const html = useMemo(() => {
    const sample = body.replace(/\{\{\s*tool\s*\}\}/g, "restore").replace(/\{\{\s*credits_added\s*\}\}/g, "2 credits")
    return renderEmailHtml(fillPlaceholders(sample, { name: "Margaret", email: "margaret@example.com", credits: 5, app_url: appUrl }))
  }, [body, appUrl])
  return (
    <li className={ROW}>
      <button type="button" onClick={() => setOpen(true)} className="flex w-full items-center gap-3 py-3 text-left">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] text-ink">{label}</span>
          <span className="block truncate text-[13px] text-ink-6">{subject || "You write the subject"}</span>
        </span>
      </button>
      {open && (
        <Sheet open onOpenChange={setOpen} title={label}>
          <iframe title="Template preview" srcDoc={html} sandbox="" className="mb-2 h-[60dvh] w-full rounded-[16px] bg-white shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]" />
        </Sheet>
      )}
    </li>
  )
}
