"use client"

import { useEffect, useMemo, useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Bell, Check, Coins, HeartHandshake, ImagePlus, Loader2, Mail, X } from "lucide-react"
import { BTN_MAIN, BTN_SOFT, BTN_SMALL, FIELD, RING } from "@/components/admin/AdminUi"
import { Sheet } from "@/components/admin/Sheet"
import {
  adjustCreditsAction,
  deleteAccountAction,
  makeItRightAction,
  sendNotificationAction,
  sendPhotosAction,
  sentPhotoUploadAction,
  sendSegmentEmailAction,
  sendTestEmailAction,
  sendUserEmailAction,
  setHandledAction,
} from "@/app/admin/actions"
import { ADMIN_EMAIL_TEMPLATES, fillTemplateContext, findTemplate, type TemplateContext } from "@/lib/admin/email/templates"
import { fillPlaceholders, renderEmailHtml } from "@/lib/admin/email/render"
import { newIdempotencyKey, plural } from "@/lib/admin/format"
import type { ActionPreset } from "@/lib/admin/presets"
import type { ActionResult } from "@/lib/admin/types"
import {
  MAX_SENT_PHOTO_BYTES,
  MAX_SENT_PHOTOS,
  MAX_SENT_VIDEO_BYTES,
  SENT_PHOTO_LABELS,
  SENT_PHOTO_TOOLS,
  SENT_PHOTO_TYPES,
  SENT_VIDEO_LABEL,
  SENT_VIDEO_TYPES,
  isVideoType,
  sentPhotoToolFor,
  type SentPhotoTool,
} from "@/lib/admin/sent-photos"
import { NotificationBody } from "@/components/notifications/NotificationBody"
import type { CustomerNotification } from "@/lib/notifications/shared"
import { cn } from "@/lib/utils"

export type EmailContext = { sender: { from: string; replyTo: string }; appUrl: string }
export type CaseUser = { id: string; email: string; greeting: string; credits: number; isAdmin: boolean }

type Vars = { name: string; email: string; credits: number }

// ---------------------------------------------------------------------------
// Small parts
// ---------------------------------------------------------------------------

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn("inline-flex h-10 items-center rounded-full px-4 text-[14px] transition-colors", on ? "bg-ink text-surface" : "bg-surface-2 text-ink-4 hover:bg-surface-3", RING)}
    >
      {children}
    </button>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="text-[13px] text-ink-6">{children}</div>
}

function Message({ result }: { result: ActionResult | null }) {
  if (!result) return null
  return (
    <div role="status" className={cn("pb-2 text-[14px] leading-5", result.ok ? "text-emerald-700" : "text-red-600")}>
      {result.message}
    </div>
  )
}

function Done({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-surface-2 text-ink">
        <Check className="size-5" />
      </span>
      <div className="text-[15px] leading-6 text-ink">{message}</div>
    </div>
  )
}

function Summary({ rows }: { rows: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="rounded-[16px] bg-surface-2 px-3.5">
      {rows.map((r) => (
        <div key={r.label} className="flex items-baseline justify-between gap-4 border-t border-edge/[0.08] py-2.5 first:border-t-0">
          <dt className="shrink-0 text-[14px] text-ink-6">{r.label}</dt>
          <dd className="min-w-0 break-words text-right text-[15px] text-ink">{r.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** A yes/no line, e.g. "Also show it in their dashboard". */
export function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-[16px] bg-surface-2 px-3.5 py-3">
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-[18px] shrink-0 accent-[#cd6928]" />
      <span className="min-w-0">
        <span className="block text-[15px] leading-5 text-ink">{label}</span>
        {hint ? <span className="mt-0.5 block text-[13px] leading-[18px] text-ink-6">{hint}</span> : null}
      </span>
    </label>
  )
}

/** Closes the sheet and refreshes the page shortly after a success, so the tick is seen. */
function useFinish(onClose: () => void) {
  const router = useRouter()
  return () => {
    router.refresh()
    setTimeout(onClose, 1100)
  }
}

// ---------------------------------------------------------------------------
// Credit fields, shared by Give credits and Make it right
// ---------------------------------------------------------------------------

const REASONS = ["Result went wrong", "Job failed", "Goodwill", "Paid but credits not delivered"]

function creditOutcome(mode: string, amount: number, before: number) {
  if (mode === "add") return before + amount
  if (mode === "remove") return before - amount
  return amount
}

function CreditFields({
  amount,
  setAmount,
  reason,
  setReason,
  suggested,
}: {
  amount: string
  setAmount: (v: string) => void
  reason: string
  setReason: (v: string) => void
  suggested: number
}) {
  const chips = [...new Set([suggested, 1, 2, 5, 10, 19].filter((n) => n > 0))]
  const reasons = reason && !REASONS.includes(reason) ? [reason, ...REASONS] : REASONS
  return (
    <>
      <div className="space-y-2">
        <Label>How many credits</Label>
        <div className="flex flex-wrap gap-1.5">
          {chips.map((n) => (
            <Pill key={n} on={amount === String(n)} onClick={() => setAmount(String(n))}>
              {n}
            </Pill>
          ))}
        </div>
        <input value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} inputMode="numeric" aria-label="Credits" placeholder="Or type a number" className={`${FIELD} h-12`} />
      </div>
      <div className="space-y-2">
        <Label>Why (goes in the audit log)</Label>
        <div className="flex flex-wrap gap-1.5">
          {reasons.map((r) => (
            <Pill key={r} on={reason === r} onClick={() => setReason(r)}>
              {r}
            </Pill>
          ))}
        </div>
        <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} aria-label="Reason" placeholder="Or write your own" className={`${FIELD} h-12`} />
      </div>
    </>
  )
}

// ---------------------------------------------------------------------------
// Email draft
// ---------------------------------------------------------------------------

function useDraft(initial: string, context: TemplateContext) {
  const start = findTemplate(initial)
  const [templateKey, setTemplateKey] = useState(start.key)
  const [subject, setSubject] = useState(fillTemplateContext(start.subject, context))
  const [body, setBody] = useState(fillTemplateContext(start.body, context))
  const apply = (key: string, ctx: TemplateContext = context) => {
    const t = findTemplate(key)
    setTemplateKey(t.key)
    setSubject(fillTemplateContext(t.subject, ctx))
    setBody(fillTemplateContext(t.body, ctx))
  }
  return { templateKey, subject, setSubject, body, setBody, apply }
}

type Draft = ReturnType<typeof useDraft>

function DraftFields({ draft, context }: { draft: Draft; context: TemplateContext }) {
  return (
    <>
      <div className="space-y-2">
        <Label>Start from</Label>
        <div className="flex flex-wrap gap-1.5">
          {ADMIN_EMAIL_TEMPLATES.map((t) => (
            <Pill key={t.key} on={draft.templateKey === t.key} onClick={() => draft.apply(t.key, context)}>
              {t.label}
            </Pill>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <Label>Subject</Label>
        <input value={draft.subject} onChange={(e) => draft.setSubject(e.target.value)} maxLength={200} aria-label="Subject" className={`${FIELD} h-12`} />
      </div>
      <div className="space-y-2">
        <Label>Message</Label>
        {/* Tall enough for the whole letter, so the sheet is the only thing that scrolls. */}
        <textarea value={draft.body} onChange={(e) => draft.setBody(e.target.value)} rows={Math.max(8, draft.body.split("\n").reduce((n, line) => n + Math.max(1, Math.ceil(line.length / 36)), 1))} aria-label="Message" className={`${FIELD} resize-none py-3 leading-6`} />
      </div>
    </>
  )
}

function EmailPreview({ subject, body, vars, appUrl, to, from }: { subject: string; body: string; vars: Vars; appUrl: string; to: string; from: string }) {
  const full = { ...vars, app_url: appUrl }
  const html = useMemo(() => renderEmailHtml(fillPlaceholders(body, full)), [body, full.name, full.email, full.credits, full.app_url]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="space-y-2">
      <Summary
        rows={[
          { label: "To", value: to },
          { label: "From", value: from },
          { label: "Subject", value: fillPlaceholders(subject, full) },
        ]}
      />
      <iframe title="Email preview" srcDoc={html} sandbox="" className="h-[340px] w-full rounded-[16px] bg-white shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]" />
    </div>
  )
}

const hasBlanks = (text: string) => /\{\{\s*(tool|credits_added)\s*\}\}/.test(text)

// ---------------------------------------------------------------------------
// Give credits
// ---------------------------------------------------------------------------

function CreditFlow({ user, preset, onClose }: { user: CaseUser; preset: ActionPreset; onClose: () => void }) {
  const [step, setStep] = useState<"edit" | "review" | "done">("edit")
  const [mode, setMode] = useState<"add" | "remove" | "set">("add")
  const [amount, setAmount] = useState(preset.credits ? String(preset.credits) : "")
  const [reason, setReason] = useState(preset.reason)
  const [notify, setNotify] = useState(true)
  const [key] = useState(newIdempotencyKey)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const finish = useFinish(onClose)

  const n = Number(amount)
  const valid = amount !== "" && Number.isInteger(n) && (mode === "set" || n > 0) && !!reason.trim() && (mode !== "remove" || n <= user.credits)
  const telling = mode === "add" && notify
  const after = creditOutcome(mode, n, user.credits)

  const confirm = () =>
    start(async () => {
      const r = await adjustCreditsAction({ userId: user.id, mode, amount: n, reason, expectedBefore: user.credits, idempotencyKey: key, ref: preset.ref, confirmed: true, notify: telling })
      setResult(r)
      if (r.ok) {
        setStep("done")
        finish()
      }
    })

  const footer =
    step === "edit" ? (
      <button type="button" disabled={!valid} onClick={() => setStep("review")} className={`${BTN_MAIN} w-full`}>
        Review
      </button>
    ) : step === "review" ? (
      <>
        <Message result={result} />
        <div className="grid grid-cols-[auto_1fr] gap-2">
          <button type="button" onClick={() => setStep("edit")} className={BTN_SOFT}>
            Back
          </button>
          <button type="button" disabled={pending} onClick={confirm} className={BTN_MAIN}>
            {pending ? "Saving…" : "Confirm"}
          </button>
        </div>
      </>
    ) : undefined

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title="Change credits" footer={footer}>
      {step === "edit" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Balance: {user.credits}</Label>
            <div className="flex gap-1.5">
              <Pill on={mode === "add"} onClick={() => setMode("add")}>Add</Pill>
              <Pill on={mode === "remove"} onClick={() => setMode("remove")}>Remove</Pill>
              <Pill on={mode === "set"} onClick={() => setMode("set")}>Set to</Pill>
            </div>
          </div>
          <CreditFields amount={amount} setAmount={setAmount} reason={reason} setReason={setReason} suggested={preset.credits} />
          {mode === "remove" && n > user.credits && <div className="text-[14px] text-red-600">They only have {user.credits}.</div>}
          {mode === "add" && (
            <Toggle
              on={notify}
              onChange={setNotify}
              label="Tell them in their dashboard"
              hint={preset.ref ? "An account update that says the credits are for the report you opened this from." : "An account update saying the credits were added. No email."}
            />
          )}
        </div>
      )}
      {step === "review" && (
        <Summary
          rows={[
            { label: "Customer", value: user.email },
            { label: "Change", value: mode === "set" ? `Set to ${n}` : `${mode === "add" ? "Add" : "Remove"} ${plural(n, "credit")}` },
            { label: "Balance", value: `${user.credits} to ${after}` },
            { label: "Reason", value: reason },
            { label: "Dashboard", value: telling ? (preset.ref ? "Account update, citing the report" : "Account update") : "Nothing" },
          ]}
        />
      )}
      {step === "done" && <Done message={result?.message ?? "Saved."} />}
    </Sheet>
  )
}

// ---------------------------------------------------------------------------
// Email one customer
// ---------------------------------------------------------------------------

function EmailFlow({ user, preset, context, onClose, initial }: { user: CaseUser; preset: ActionPreset; context: EmailContext; onClose: () => void; initial: string }) {
  const tplContext = { tool: preset.tool }
  const draft = useDraft(initial, tplContext)
  const [step, setStep] = useState<"write" | "review" | "done">("write")
  const [notify, setNotify] = useState(true)
  const [key, setKey] = useState(newIdempotencyKey)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const finish = useFinish(onClose)
  const vars = { name: user.greeting, email: user.email, credits: user.credits }
  const payload = { subject: draft.subject, body: draft.body, templateKey: draft.templateKey, idempotencyKey: key, confirmed: true }
  const valid = !!draft.subject.trim() && !!draft.body.trim() && !hasBlanks(draft.subject + draft.body)

  const send = () =>
    start(async () => {
      const r = await sendUserEmailAction({ ...payload, userId: user.id, ref: preset.ref, notify })
      setResult(r)
      if (r.ok) {
        setStep("done")
        finish()
      } else setKey(newIdempotencyKey())
    })
  const test = () => start(async () => setResult(await sendTestEmailAction({ ...payload, userId: user.id })))

  const footer =
    step === "write" ? (
      <button type="button" disabled={!valid} onClick={() => setStep("review")} className={`${BTN_MAIN} w-full`}>
        Review
      </button>
    ) : step === "review" ? (
      <>
        <Message result={result} />
        <div className="grid grid-cols-[auto_auto_1fr] gap-2">
          <button type="button" onClick={() => setStep("write")} className={BTN_SOFT}>Back</button>
          <button type="button" disabled={pending} onClick={test} className={BTN_SOFT}>Test to me</button>
          <button type="button" disabled={pending} onClick={send} className={BTN_MAIN}>{pending ? "Sending…" : "Send"}</button>
        </div>
      </>
    ) : undefined

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title={`Email ${user.email}`} footer={footer}>
      {step === "write" && (
        <div className="space-y-4">
          <DraftFields draft={draft} context={tplContext} />
          <Toggle on={notify} onChange={setNotify} label="Also show it in their dashboard" hint="As a message from you they can reply to. Many people never see emails." />
        </div>
      )}
      {step === "review" && (
        <div className="space-y-3">
          <EmailPreview subject={draft.subject} body={draft.body} vars={vars} appUrl={context.appUrl} to={user.email} from={context.sender.from} />
          <Summary rows={[{ label: "Dashboard", value: notify ? "Also shown as a message" : "Email only" }]} />
        </div>
      )}
      {step === "done" && <Done message={result?.message ?? "Sent."} />}
    </Sheet>
  )
}

// ---------------------------------------------------------------------------
// Make it right
// ---------------------------------------------------------------------------

function MakeRightFlow({ user, preset, context, onClose }: { user: CaseUser; preset: ActionPreset; context: EmailContext; onClose: () => void }) {
  const [step, setStep] = useState<"credits" | "write" | "review" | "done">("credits")
  const [amount, setAmount] = useState(preset.credits ? String(preset.credits) : "")
  const [reason, setReason] = useState(preset.reason)
  const [notify, setNotify] = useState(true)
  const [key, setKey] = useState(newIdempotencyKey)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const finish = useFinish(onClose)

  const n = Number(amount)
  const tplContext = { tool: preset.tool, credits_added: plural(n, "credit") }
  const draft = useDraft(preset.template || "result_went_wrong", tplContext)
  const after = user.credits + n
  const vars = { name: user.greeting, email: user.email, credits: after }
  const creditsValid = Number.isInteger(n) && n > 0 && !!reason.trim()
  const emailValid = !!draft.subject.trim() && !!draft.body.trim()

  const toWrite = () => {
    // The amount may have changed, so the letter is refilled from the chosen template.
    draft.apply(draft.templateKey, tplContext)
    setStep("write")
  }

  const confirm = () =>
    start(async () => {
      const r = await makeItRightAction({
        ref: preset.ref,
        notify,
        credit: { userId: user.id, mode: "add", amount: n, reason, expectedBefore: user.credits, idempotencyKey: key, confirmed: true },
        email: { subject: draft.subject, body: draft.body, templateKey: draft.templateKey, idempotencyKey: key, confirmed: true },
      })
      setResult(r)
      if (r.ok) {
        setStep("done")
        finish()
      } else if (!r.message.startsWith("The credits were added")) setKey(newIdempotencyKey())
    })

  const footer =
    step === "credits" ? (
      <button type="button" disabled={!creditsValid} onClick={toWrite} className={`${BTN_MAIN} w-full`}>Next: the email</button>
    ) : step === "write" ? (
      <div className="grid grid-cols-[auto_1fr] gap-2">
        <button type="button" onClick={() => setStep("credits")} className={BTN_SOFT}>Back</button>
        <button type="button" disabled={!emailValid} onClick={() => setStep("review")} className={BTN_MAIN}>Review</button>
      </div>
    ) : step === "review" ? (
      <>
        <Message result={result} />
        <div className="grid grid-cols-[auto_1fr] gap-2">
          <button type="button" onClick={() => setStep("write")} className={BTN_SOFT}>Back</button>
          <button type="button" disabled={pending} onClick={confirm} className={BTN_MAIN}>{pending ? "Working…" : "Confirm both"}</button>
        </div>
      </>
    ) : undefined

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title="Make it right" footer={footer}>
      {step === "credits" && <div className="space-y-4"><Label>Balance: {user.credits}</Label><CreditFields amount={amount} setAmount={setAmount} reason={reason} setReason={setReason} suggested={preset.credits} /></div>}
      {step === "write" && (
        <div className="space-y-4">
          <DraftFields draft={draft} context={tplContext} />
          <Toggle on={notify} onChange={setNotify} label="Also show it in their dashboard" hint="With the credits and the report it answers. They can reply there." />
        </div>
      )}
      {step === "review" && (
        <div className="space-y-3">
          <Summary rows={[{ label: "Credits", value: `Add ${plural(n, "credit")}` }, { label: "Balance", value: `${user.credits} to ${after}` }, { label: "Reason", value: reason }, { label: "Dashboard", value: notify ? "Also shown as a message" : "Email only" }]} />
          <EmailPreview subject={draft.subject} body={draft.body} vars={vars} appUrl={context.appUrl} to={user.email} from={context.sender.from} />
        </div>
      )}
      {step === "done" && <Done message={result?.message ?? "Done."} />}
    </Sheet>
  )
}

// ---------------------------------------------------------------------------
// Dashboard message: no email
// ---------------------------------------------------------------------------

function MessageFlow({ user, preset, onClose }: { user: CaseUser; preset: ActionPreset; onClose: () => void }) {
  const [step, setStep] = useState<"write" | "review" | "done">("write")
  const [title, setTitle] = useState("")
  const [body, setBody] = useState(`Hi ${user.greeting},\n\n`)
  const [button, setButton] = useState<"auto" | "media" | "none">(preset.ref ? "auto" : "none")
  const [key, setKey] = useState(newIdempotencyKey)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const finish = useFinish(onClose)
  const valid = !!title.trim() && body.trim().length > `Hi ${user.greeting},`.length

  const send = () =>
    start(async () => {
      const r = await sendNotificationAction({ userId: user.id, title, body, ref: preset.ref, button, idempotencyKey: key })
      setResult(r)
      if (r.ok) {
        setStep("done")
        finish()
      } else setKey(newIdempotencyKey())
    })

  const buttonLabel = button === "auto" ? `Try again${preset.tool ? ` (${preset.tool})` : ""}` : button === "media" ? "See your photos" : "None"
  const footer =
    step === "write" ? (
      <button type="button" disabled={!valid} onClick={() => setStep("review")} className={`${BTN_MAIN} w-full`}>Review</button>
    ) : step === "review" ? (
      <>
        <Message result={result} />
        <div className="grid grid-cols-[auto_1fr] gap-2">
          <button type="button" onClick={() => setStep("write")} className={BTN_SOFT}>Back</button>
          <button type="button" disabled={pending} onClick={send} className={BTN_MAIN}>{pending ? "Sending…" : "Send to their dashboard"}</button>
        </div>
      </>
    ) : undefined

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title="Dashboard message" footer={footer}>
      {step === "write" && (
        <div className="space-y-4">
          <div className="text-[14px] leading-5 text-ink-5">Shows in their dashboard as a message from you, with a card at the top until they open it. No email is sent.</div>
          <div className="space-y-2">
            <Label>Title</Label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} aria-label="Title" placeholder="e.g. About your family portrait" className={`${FIELD} h-12`} />
          </div>
          <div className="space-y-2">
            <Label>Message</Label>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={7} maxLength={2000} aria-label="Message" className={`${FIELD} resize-none py-3 leading-6`} />
          </div>
          <div className="space-y-2">
            <Label>Button</Label>
            <div className="flex flex-wrap gap-1.5">
              {preset.ref ? <Pill on={button === "auto"} onClick={() => setButton("auto")}>Try again</Pill> : null}
              <Pill on={button === "media"} onClick={() => setButton("media")}>See your photos</Pill>
              <Pill on={button === "none"} onClick={() => setButton("none")}>None</Pill>
            </div>
          </div>
        </div>
      )}
      {step === "review" && (
        <div className="space-y-3">
          <Summary rows={[{ label: "To", value: user.email }, { label: "From", value: "Harvansh from BringBack" }, { label: "About", value: preset.ref ? "The item you opened this from" : "Nothing in particular" }, { label: "Button", value: buttonLabel }]} />
          <div className="rounded-[16px] bg-surface-2 px-3.5 py-3">
            <div className="text-[15px] font-medium leading-6 text-ink">{title}</div>
            <div className="mt-1 whitespace-pre-wrap text-[14px] leading-[21px] text-ink-4">{body}</div>
          </div>
        </div>
      )}
      {step === "done" && <Done message={result?.message ?? "Sent."} />}
    </Sheet>
  )
}

// ---------------------------------------------------------------------------
// Send a photo or video: one you fixed or made by hand, into their My Media
// ---------------------------------------------------------------------------

/** A file being sent. A video goes into their animations; a photo shows as the tool picked below. */
type PhotoUpload = { id: string; file: File; preview: string; video: boolean; state: "uploading" | "done" | "failed"; key?: string; error?: string }

/** "photo", "videos", "photos and video"...: what you're sending, in the message and the buttons. */
const sentWords = (photos: number, videos: number) => {
  const word = (n: number, one: string) => (n === 0 ? "" : n === 1 ? one : `${one}s`)
  return [word(photos, "photo"), word(videos, "video")].filter(Boolean).join(" and ") || "photo"
}

const photoMessage = (greeting: string, photos: number, videos: number) =>
  `Hi ${greeting},\n\nI ${photos ? "fixed" : "made"} your ${sentWords(photos, videos)} by hand. ${photos + videos > 1 ? "They're" : "It's"} in My Media now, ready to download.`

function PhotoFlow({ user, preset, onClose }: { user: CaseUser; preset: ActionPreset; onClose: () => void }) {
  const [step, setStep] = useState<"pick" | "review" | "done">("pick")
  const [photos, setPhotos] = useState<PhotoUpload[]>([])
  const [tool, setTool] = useState<SentPhotoTool>(sentPhotoToolFor(preset.toolKey))
  const [notify, setNotify] = useState(true)
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [edited, setEdited] = useState({ title: false, body: false })
  const [dragging, setDragging] = useState(false)
  const [note, setNote] = useState("")
  const [key, setKey] = useState(newIdempotencyKey)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const finish = useFinish(onClose)
  const input = useRef<HTMLInputElement>(null)
  const previews = useRef<string[]>([])
  useEffect(() => () => previews.current.forEach((u) => URL.revokeObjectURL(u)), [])

  // The wording follows what you add (photos, videos, how many) until you change it yourself.
  const count = photos.length
  const videoCount = photos.filter((p) => p.video).length
  const stillCount = count - videoCount
  const sent = sentWords(stillCount, videoCount)
  const shownTitle = edited.title ? title : `Your ${sent} ${count > 1 ? "are" : "is"} ready`
  const shownBody = edited.body ? body : photoMessage(user.greeting, stillCount, videoCount)

  const patch = (id: string, change: Partial<PhotoUpload>) => setPhotos((list) => list.map((p) => (p.id === id ? { ...p, ...change } : p)))
  const upload = async (p: PhotoUpload) => {
    patch(p.id, { state: "uploading", error: undefined })
    try {
      const link = await sentPhotoUploadAction({ userId: user.id, contentType: p.file.type, size: p.file.size })
      if (!link.ok || !link.key || !link.url) throw new Error(link.message || "couldn't get an upload link")
      const res = await fetch(link.url, { method: "PUT", headers: { "Content-Type": p.file.type }, body: p.file })
      if (!res.ok) throw new Error(`storage answered ${res.status}`)
      patch(p.id, { state: "done", key: link.key })
    } catch (err) {
      patch(p.id, { state: "failed", error: err instanceof Error ? err.message : "network error" })
    }
  }
  const add = (files: FileList | File[] | null) => {
    if (!files) return
    const room = MAX_SENT_PHOTOS - photos.length
    const fresh: PhotoUpload[] = []
    const problems: string[] = []
    for (const original of Array.from(files)) {
      const type = original.type === "image/jpg" ? "image/jpeg" : original.type
      const video = isVideoType(type)
      const max = video ? MAX_SENT_VIDEO_BYTES : MAX_SENT_PHOTO_BYTES
      if (video ? !SENT_VIDEO_TYPES[type] : !SENT_PHOTO_TYPES[type]) problems.push(`${original.name}: use JPG, PNG or WebP, or an MP4 or WebM video.`)
      else if (original.size > max) problems.push(`${original.name}: over ${max / 1024 / 1024} MB.`)
      else if (fresh.length >= room) problems.push(`Up to ${MAX_SENT_PHOTOS} at a time.`)
      else {
        const file = type === original.type ? original : new File([original], original.name, { type })
        const preview = URL.createObjectURL(file)
        previews.current.push(preview)
        fresh.push({ id: newIdempotencyKey(), file, preview, video, state: "uploading" })
      }
    }
    setNote([...new Set(problems)].join(" "))
    if (fresh.length === 0) return
    setPhotos((list) => [...list, ...fresh])
    fresh.forEach((p) => void upload(p))
  }

  const uploading = photos.some((p) => p.state === "uploading")
  const failed = photos.some((p) => p.state === "failed")
  const ready = count > 0 && !uploading && !failed
  const messageOk = !notify || (!!shownTitle.trim() && shownBody.trim().length > `Hi ${user.greeting},`.length)

  const send = () =>
    start(async () => {
      const r = await sendPhotosAction({
        userId: user.id,
        photos: photos.map((p) => ({ key: p.key ?? "", tool: p.video ? "animate" : tool })),
        notify,
        title: shownTitle,
        body: shownBody,
        ref: preset.ref,
        idempotencyKey: key,
      })
      setResult(r)
      if (r.ok) {
        setStep("done")
        finish()
      } else setKey(newIdempotencyKey())
    })

  const preview: CustomerNotification = {
    id: "preview",
    kind: "message",
    title: shownTitle.trim() || "Title",
    body: shownBody.trim() || "Message",
    creditsAdded: null,
    report: null,
    actionLabel: `See your ${sent}`,
    actionHref: "#",
    // A message shows a picture, not a video: the first photo when there is one.
    imagePath: photos.find((p) => !p.video)?.preview ?? null,
    createdAt: new Date().toISOString(),
    lastActivityAt: new Date().toISOString(),
    read: false,
    card: true,
  }

  const footer =
    step === "pick" ? (
      <button type="button" disabled={!ready || !messageOk} onClick={() => setStep("review")} className={`${BTN_MAIN} w-full`}>
        {uploading ? "Uploading…" : count === 0 ? "Add a photo or video first" : "Review"}
      </button>
    ) : step === "review" ? (
      <>
        <Message result={result} />
        <div className="grid grid-cols-[auto_1fr] gap-2">
          <button type="button" onClick={() => setStep("pick")} className={BTN_SOFT}>Back</button>
          <button type="button" disabled={pending} onClick={send} className={BTN_MAIN}>
            {pending ? "Sending…" : count === 1 ? `Send the ${sent}` : `Send ${count} ${videoCount === 0 ? "photos" : stillCount === 0 ? "videos" : "files"}`}
          </button>
        </div>
      </>
    ) : undefined

  return (
    <Sheet open onOpenChange={(o) => !o && !pending && onClose()} title="Send a photo or video" footer={footer}>
      {step === "pick" && (
        <div className="space-y-4">
          <div className="text-[14px] leading-5 text-ink-5">Goes into their My Media at full quality, like their own results. No credits used.</div>
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
            multiple
            className="hidden"
            onChange={(e) => {
              add(e.target.files)
              e.target.value = ""
            }}
          />
          <button
            type="button"
            onClick={() => input.current?.click()}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              add(e.dataTransfer.files)
            }}
            disabled={count >= MAX_SENT_PHOTOS}
            className={cn(
              "flex w-full flex-col items-center justify-center gap-1.5 rounded-[18px] border-2 border-dashed px-4 text-center transition-colors disabled:opacity-50",
              count ? "h-20" : "h-36",
              dragging ? "border-primary/60 bg-primary/[0.06]" : "border-edge/20 hover:border-edge/40",
              RING,
            )}
          >
            <ImagePlus className="size-5 text-ink-5" />
            <span className="text-[15px] font-medium text-ink">{count ? "Add another" : "Choose photos or videos"}</span>
            {count ? null : <span className="text-[13px] text-ink-6">or drop them here · JPG, PNG, WebP, MP4 or WebM</span>}
          </button>
          {note ? <div className="text-[13px] leading-5 text-red-600">{note}</div> : null}

          {count > 0 && (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {photos.map((p) => (
                <li key={p.id} className="relative">
                  {p.video ? (
                    // The first frame stands in for the video; it isn't played here.
                    <video src={p.preview} muted playsInline preload="metadata" className={cn("aspect-square w-full rounded-[14px] bg-black object-cover", p.state !== "done" && "opacity-60")} />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.preview} alt="" className={cn("aspect-square w-full rounded-[14px] object-cover object-top", p.state !== "done" && "opacity-60")} />
                  )}
                  {p.video ? (
                    <span className="absolute left-1.5 top-1.5 inline-flex h-6 items-center rounded-full bg-black/60 px-2 text-[12px] font-medium text-white">Video</span>
                  ) : null}
                  <span className="absolute inset-x-1.5 bottom-1.5 flex justify-center">
                    {p.state === "uploading" ? (
                      <span className="inline-flex h-6 items-center gap-1 rounded-full bg-black/60 px-2 text-[12px] text-white"><Loader2 className="size-3 animate-spin" />Uploading</span>
                    ) : p.state === "done" ? (
                      <span className="inline-flex size-6 items-center justify-center rounded-full bg-emerald-600 text-white" aria-label="Uploaded"><Check className="size-3.5" strokeWidth={2.5} /></span>
                    ) : (
                      <button type="button" onClick={() => void upload(p)} title={p.error} className="inline-flex h-6 items-center whitespace-nowrap rounded-full bg-red-600 px-2.5 text-[12px] font-medium text-white">
                        Retry
                      </button>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPhotos((list) => list.filter((x) => x.id !== p.id))}
                    aria-label={p.video ? "Remove video" : "Remove photo"}
                    className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-black/60 text-white"
                  >
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {failed ? (
            <div className="text-[13px] leading-5 text-red-600">
              Upload failed: {photos.find((p) => p.state === "failed")?.error?.replace(/\.$/, "")}. Tap Retry, or remove it.
            </div>
          ) : null}

          {stillCount > 0 || videoCount === 0 ? (
            <div className="space-y-2">
              <Label>{videoCount ? "Photos show in My Media as" : "Shows in My Media as"}</Label>
              <div className="flex flex-wrap gap-1.5">
                {SENT_PHOTO_TOOLS.map((t) => (
                  <Pill key={t} on={tool === t} onClick={() => setTool(t)}>{SENT_PHOTO_LABELS[t]}</Pill>
                ))}
              </div>
            </div>
          ) : null}
          {videoCount > 0 ? (
            <div className="text-[13px] leading-5 text-ink-5">
              {videoCount > 1 ? "The videos show" : "The video shows"} in My Media as {SENT_VIDEO_LABEL}, with their animations.
            </div>
          ) : null}

          <Toggle
            on={notify}
            onChange={setNotify}
            label="Tell them in their dashboard"
            hint={`A message from you${stillCount ? " with the photo" : ""} and a button to My Media. They can reply. No email.`}
          />
          {notify && (
            <>
              <div className="space-y-2">
                <Label>Title</Label>
                <input
                  value={shownTitle}
                  onChange={(e) => {
                    setTitle(e.target.value)
                    setEdited((x) => ({ ...x, title: true }))
                  }}
                  maxLength={120}
                  aria-label="Title"
                  className={`${FIELD} h-12`}
                />
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <textarea
                  value={shownBody}
                  onChange={(e) => {
                    setBody(e.target.value)
                    setEdited((x) => ({ ...x, body: true }))
                  }}
                  rows={5}
                  maxLength={2000}
                  aria-label="Message"
                  className={`${FIELD} resize-none py-3 leading-6`}
                />
              </div>
            </>
          )}
        </div>
      )}
      {step === "review" && (
        <div className="space-y-3">
          <Summary
            rows={[
              { label: "To", value: user.email || "Their dashboard" },
              ...(stillCount ? [{ label: "Photos", value: `${stillCount}, as ${SENT_PHOTO_LABELS[tool]}` }] : []),
              ...(videoCount ? [{ label: "Videos", value: `${videoCount}, as ${SENT_VIDEO_LABEL}` }] : []),
              { label: "Credits", value: "None used" },
              { label: "Dashboard message", value: notify ? "Yes, from you" : "No" },
              ...(preset.ref ? [{ label: "Report", value: "Marked done" }] : []),
            ]}
          />
          {notify ? (
            <div className="rounded-[18px] bg-[#23211f] p-4">
              <NotificationBody n={preview} />
            </div>
          ) : null}
        </div>
      )}
      {step === "done" && <Done message={result?.message ?? "Sent."} />}
    </Sheet>
  )
}

// ---------------------------------------------------------------------------
// The action bar on a user page
// ---------------------------------------------------------------------------

// Phones: icon over a short label, so five actions fit a 320 px screen. Desktop: icon and label in a row.
const BAR_BTN = "flex h-[42px] min-w-0 flex-1 flex-col items-center justify-center gap-[3px] rounded-full px-1 text-[11.5px] font-medium leading-none transition-[background-color,scale] active:scale-[0.97] outline-none focus-visible:ring-2 focus-visible:ring-white/50 lg:flex-none lg:flex-row lg:gap-1.5 lg:px-4 lg:text-[14px]"

export function CaseActions({ user, preset, context, emailTemplate }: { user: CaseUser; preset: ActionPreset; context: EmailContext; emailTemplate: string }) {
  const [flow, setFlow] = useState<null | "credits" | "email" | "right" | "message" | "photo">(null)
  const close = () => setFlow(null)
  return (
    <>
      <div className="fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3 lg:static lg:justify-start lg:px-0">
        <div className="flex h-[56px] w-full max-w-[520px] items-center gap-1 rounded-[28px] bg-[#23211f]/95 p-[7px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_14px_36px_-8px_rgba(0,0,0,0.5)] backdrop-blur-xl lg:w-auto lg:shadow-none">
          {preset.makeRight && user.email && (
            <button type="button" onClick={() => setFlow("right")} className={cn(BAR_BTN, "flex-[1.5] bg-primary text-white")}>
              <HeartHandshake className="size-4 shrink-0" />
              <span className="truncate">Make it right</span>
            </button>
          )}
          <button type="button" onClick={() => setFlow("credits")} className={cn(BAR_BTN, "text-white/85 hover:bg-white/10")}>
            <Coins className="size-4 shrink-0" />
            <span className="truncate">Credits</span>
          </button>
          {user.email && (
            <button type="button" onClick={() => setFlow("email")} className={cn(BAR_BTN, preset.makeRight ? "text-white/85 hover:bg-white/10" : "bg-primary text-white")}>
              <Mail className="size-4 shrink-0" />
              <span className="truncate">Email</span>
            </button>
          )}
          <button type="button" onClick={() => setFlow("message")} className={cn(BAR_BTN, "text-white/85 hover:bg-white/10")}>
            <Bell className="size-4 shrink-0" />
            <span className="truncate">Message</span>
          </button>
          <button type="button" onClick={() => setFlow("photo")} aria-label="Send a photo or video" className={cn(BAR_BTN, "text-white/85 hover:bg-white/10")}>
            <ImagePlus className="size-4 shrink-0" />
            <span className="truncate">Photo</span>
          </button>
        </div>
      </div>
      {flow === "credits" && <CreditFlow user={user} preset={preset} onClose={close} />}
      {flow === "email" && <EmailFlow user={user} preset={preset} context={context} onClose={close} initial={preset.template || emailTemplate} />}
      {flow === "right" && <MakeRightFlow user={user} preset={preset} context={context} onClose={close} />}
      {flow === "message" && <MessageFlow user={user} preset={preset} onClose={close} />}
      {flow === "photo" && <PhotoFlow user={user} preset={preset} onClose={close} />}
    </>
  )
}

// ---------------------------------------------------------------------------
// Done toggle
// ---------------------------------------------------------------------------

export function DoneButton({ refId, userId, handled }: { refId: string; userId: string | null; handled: boolean }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [error, setError] = useState("")
  const toggle = () =>
    start(async () => {
      const r = await setHandledAction({ ref: refId, userId, handled: !handled })
      if (r.ok) router.refresh()
      else setError(r.message)
    })
  return (
    <button type="button" onClick={toggle} disabled={pending} title={error || undefined} className={BTN_SMALL}>
      {handled ? "Reopen" : "Done"}
    </button>
  )
}

// ---------------------------------------------------------------------------
// Group email
// ---------------------------------------------------------------------------

/** A group on the Emails page. `emailed` were already written to for this group; the rest are new. */
export type GroupOption = { key: string; label: string; count: number; emailed: number; lastSentAt: string | null; template: string; sample: Vars | null }

export function GroupEmailButton({ group, context, maxRecipients }: { group: GroupOption; context: EmailContext; maxRecipients: number }) {
  const [open, setOpen] = useState(false)
  // Opening is allowed while either choice (only new people, or everyone) fits under the limit.
  const tooMany = group.count - group.emailed > maxRecipients
  return (
    <>
      <button type="button" disabled={group.count === 0 || tooMany} onClick={() => setOpen(true)} title={tooMany ? `The limit per send is ${maxRecipients.toLocaleString()}` : undefined} className={BTN_SMALL}>
        Write
      </button>
      {open && <GroupFlow group={group} context={context} maxRecipients={maxRecipients} onClose={() => setOpen(false)} />}
    </>
  )
}

function GroupFlow({ group, context, maxRecipients, onClose }: { group: GroupOption; context: EmailContext; maxRecipients: number; onClose: () => void }) {
  const draft = useDraft(group.template, {})
  const [step, setStep] = useState<"write" | "review" | "done">("write")
  const [typed, setTyped] = useState("")
  const [includeEmailed, setIncludeEmailed] = useState(false)
  const [key, setKey] = useState(newIdempotencyKey)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const finish = useFinish(onClose)
  const vars = group.sample ?? { name: "there", email: "someone@example.com", credits: 0 }
  const payload = { subject: draft.subject, body: draft.body, templateKey: draft.templateKey, idempotencyKey: key, segment: group.key, confirmed: true }
  const fresh = group.count - group.emailed
  const target = includeEmailed ? group.count : fresh
  const overLimit = target > maxRecipients

  const send = () =>
    start(async () => {
      const r = await sendSegmentEmailAction({ ...payload, includeEmailed, confirmCount: Number(typed) })
      setResult(r)
      if (r.ok) {
        setStep("done")
        finish()
      } else setKey(newIdempotencyKey())
    })
  const test = () => start(async () => setResult(await sendTestEmailAction(payload)))

  const footer =
    step === "write" ? (
      <button type="button" disabled={!draft.subject.trim() || !draft.body.trim() || hasBlanks(draft.subject + draft.body)} onClick={() => setStep("review")} className={`${BTN_MAIN} w-full`}>Review</button>
    ) : step === "review" ? (
      <>
        <Message result={result} />
        <div className="grid grid-cols-[auto_auto_1fr] gap-2">
          <button type="button" onClick={() => setStep("write")} className={BTN_SOFT}>Back</button>
          <button type="button" disabled={pending} onClick={test} className={BTN_SOFT}>Test to me</button>
          <button type="button" disabled={pending || target === 0 || overLimit || Number(typed) !== target} onClick={send} className={BTN_MAIN}>{pending ? "Sending…" : `Send to ${target.toLocaleString()}`}</button>
        </div>
      </>
    ) : undefined

  const who =
    group.emailed === 0
      ? `Everyone in this group: ${plural(group.count, "person", "people")}.`
      : includeEmailed
        ? `All ${plural(group.count, "person", "people")}, including the ${group.emailed.toLocaleString()} already emailed for this group.`
        : `The ${plural(fresh, "person", "people")} not emailed yet. The ${group.emailed.toLocaleString()} already emailed for this group are skipped.`

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title={group.label} footer={footer}>
      {step === "write" && <div className="space-y-4"><DraftFields draft={draft} context={{}} /></div>}
      {step === "review" && (
        <div className="space-y-3">
          <div className="rounded-[16px] bg-surface-2 px-3.5 py-3 text-[14px] leading-5 text-ink">
            {who}
            {target === 0 && <span className="mt-0.5 block text-[13px] leading-[18px] text-ink-6">No one new since the last email. Tick the box below to write to them again.</span>}
            {overLimit && <span className="mt-0.5 block text-[13px] leading-[18px] text-red-600">Over the {maxRecipients.toLocaleString()} limit per send.</span>}
          </div>
          {group.emailed > 0 && (
            <Toggle
              on={includeEmailed}
              onChange={(v) => {
                setIncludeEmailed(v)
                setTyped("")
              }}
              label={`Also send to the ${group.emailed.toLocaleString()} already emailed`}
              hint="Already emailed means they got an email sent to this group, or this group's usual template sent one by one."
            />
          )}
          <EmailPreview subject={draft.subject} body={draft.body} vars={vars} appUrl={context.appUrl} to={`${plural(target, "person", "people")}, one copy each`} from={context.sender.from} />
          {target > 0 && !overLimit && (
            <div className="space-y-2">
              <Label>Type {target} to confirm</Label>
              <input value={typed} onChange={(e) => setTyped(e.target.value.replace(/\D/g, ""))} inputMode="numeric" aria-label="Confirm count" className={`${FIELD} h-12`} />
            </div>
          )}
        </div>
      )}
      {step === "done" && <Done message={result?.message ?? "Sent."} />}
    </Sheet>
  )
}

// ---------------------------------------------------------------------------
// Delete an account on request
// ---------------------------------------------------------------------------

export function DeleteAccountButton({ user }: { user: CaseUser }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState("")
  const [reason, setReason] = useState("Customer asked")
  const [key] = useState(newIdempotencyKey)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  useEffect(() => {
    if (result?.ok) {
      const t = setTimeout(() => router.push("/admin/users"), 1100)
      return () => clearTimeout(t)
    }
  }, [result, router])
  if (user.isAdmin || !user.email) return null

  const confirm = () => start(async () => setResult(await deleteAccountAction({ userId: user.id, confirmEmail: typed, reason, idempotencyKey: key })))
  const matches = typed.trim().toLowerCase() === user.email.toLowerCase()

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="px-1 text-[14px] text-ink-6 underline-offset-2 hover:underline">
        Delete this account
      </button>
      {open && (
        <Sheet
          open
          onOpenChange={setOpen}
          title="Delete this account"
          footer={
            result?.ok ? undefined : (
              <>
                <Message result={result} />
                <button type="button" disabled={pending || !matches || !reason.trim()} onClick={confirm} className={`${BTN_MAIN} w-full !bg-red-600`}>
                  {pending ? "Deleting…" : "Delete forever"}
                </button>
              </>
            )
          }
        >
          {result?.ok ? (
            <Done message={result.message} />
          ) : (
            <div className="space-y-4">
              <div className="text-[15px] leading-6 text-ink-4">This removes their login, photos, results and credits. It can&apos;t be undone. Payment records stay, without their name or email.</div>
              <div className="space-y-2">
                <Label>Why (goes in the audit log)</Label>
                <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} aria-label="Reason" className={`${FIELD} h-12`} />
              </div>
              <div className="space-y-2">
                <Label>Type {user.email} to confirm</Label>
                <input value={typed} onChange={(e) => setTyped(e.target.value)} autoCapitalize="none" autoCorrect="off" aria-label="Confirm email" className={`${FIELD} h-12`} />
              </div>
            </div>
          )}
        </Sheet>
      )}
    </>
  )
}
