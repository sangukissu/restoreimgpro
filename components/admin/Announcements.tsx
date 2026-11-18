"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Megaphone } from "lucide-react"
import { BTN_MAIN, BTN_SOFT, FIELD, RING } from "@/components/admin/AdminUi"
import { Sheet } from "@/components/admin/Sheet"
import { Toggle } from "@/components/admin/CaseActions"
import { NotificationBody } from "@/components/notifications/NotificationBody"
import { sendAnnouncementAction } from "@/app/admin/actions"
import { newIdempotencyKey, plural } from "@/lib/admin/format"
import type { ActionResult } from "@/lib/admin/types"
import { FEEDBACK_TOOL_LABELS } from "@/lib/product-feedback"
import { MY_MEDIA_PATH, TOOL_PATHS, isSafeInternalPath, type CustomerNotification } from "@/lib/notifications/shared"
import { cn } from "@/lib/utils"

export type AudienceOption = { key: string; label: string; count: number }

type ButtonKind = "none" | "tool" | "media" | "page"

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={cn("inline-flex h-10 items-center rounded-full px-4 text-[14px] transition-colors", on ? "bg-ink text-surface" : "bg-surface-2 text-ink-4 hover:bg-surface-3", RING)}>
      {children}
    </button>
  )
}

const Label = ({ children }: { children: React.ReactNode }) => <div className="text-[13px] text-ink-6">{children}</div>

/**
 * "New announcement": BringBack news in the dashboards of everyone in one group, as of the moment you send it.
 * Never an email. The preview is the same component customers see.
 */
export function NewAnnouncementButton({ audiences }: { audiences: AudienceOption[] }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={BTN_MAIN}>
        <Megaphone className="size-4" />
        New announcement
      </button>
      {open && <AnnouncementFlow audiences={audiences} onClose={() => setOpen(false)} />}
    </>
  )
}

function AnnouncementFlow({ audiences, onClose }: { audiences: AudienceOption[]; onClose: () => void }) {
  const router = useRouter()
  const [step, setStep] = useState<"write" | "review" | "done">("write")
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [buttonKind, setButtonKind] = useState<ButtonKind>("none")
  const [tool, setTool] = useState<string>("family_portrait")
  const [page, setPage] = useState("/dashboard")
  const [buttonLabel, setButtonLabel] = useState("")
  const [image, setImage] = useState("")
  const [audience, setAudience] = useState(audiences.find((a) => a.key === "all")?.key ?? audiences[0]?.key ?? "")
  const [card, setCard] = useState(false)
  const [typed, setTyped] = useState("")
  const [key, setKey] = useState(newIdempotencyKey)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()

  const group = audiences.find((a) => a.key === audience)
  const href = buttonKind === "tool" ? TOOL_PATHS[tool] : buttonKind === "media" ? MY_MEDIA_PATH : buttonKind === "page" ? page.trim() : ""
  const defaultLabel = buttonKind === "tool" ? "Try it now" : buttonKind === "media" ? "See your photos" : "Take a look"
  const action = buttonKind === "none" ? null : { label: buttonLabel.trim() || defaultLabel, href }
  const imageOk = !image.trim() || isSafeInternalPath(image.trim())
  const buttonOk = buttonKind === "none" || isSafeInternalPath(href)
  const valid = !!title.trim() && !!body.trim() && imageOk && buttonOk && !!group && group.count > 0

  const preview: CustomerNotification = {
    id: "preview",
    kind: "announcement",
    title: title.trim() || "Title",
    body: body.trim() || "Message",
    creditsAdded: null,
    report: null,
    actionLabel: action?.label ?? null,
    actionHref: action?.href ?? null,
    imagePath: image.trim() && imageOk ? image.trim() : null,
    createdAt: new Date().toISOString(),
    lastActivityAt: new Date().toISOString(),
    read: false,
    card,
  }

  const send = () =>
    start(async () => {
      const r = await sendAnnouncementAction({
        title,
        body,
        action,
        imagePath: image.trim() || null,
        segment: audience,
        showCard: card,
        confirmCount: Number(typed),
        idempotencyKey: key,
      })
      setResult(r)
      if (r.ok) {
        setStep("done")
        router.refresh()
        setTimeout(onClose, 1400)
      } else setKey(newIdempotencyKey())
    })

  const footer =
    step === "write" ? (
      <button type="button" disabled={!valid} onClick={() => setStep("review")} className={`${BTN_MAIN} w-full`}>Review</button>
    ) : step === "review" ? (
      <>
        {result && !result.ok ? <div role="status" className="pb-2 text-[14px] text-red-600">{result.message}</div> : null}
        <div className="grid grid-cols-[auto_1fr] gap-2">
          <button type="button" onClick={() => setStep("write")} className={BTN_SOFT}>Back</button>
          <button type="button" disabled={pending || !group || Number(typed) !== group.count} onClick={send} className={BTN_MAIN}>
            {pending ? "Sending…" : `Send to ${group ? group.count.toLocaleString() : 0}`}
          </button>
        </div>
      </>
    ) : undefined

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title="New announcement" footer={footer}>
      {step === "write" && (
        <div className="space-y-4">
          <div className="text-[14px] leading-5 text-ink-5">Shows under News in their dashboard, from &ldquo;BringBack news&rdquo;. No email, and no replies.</div>
          <div className="space-y-2">
            <Label>Title</Label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} aria-label="Title" placeholder="e.g. 4 new Christmas settings are here" className={`${FIELD} h-12`} />
          </div>
          <div className="space-y-2">
            <Label>Message</Label>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={5} maxLength={2000} aria-label="Message" className={`${FIELD} resize-none py-3 leading-6`} />
          </div>
          <div className="space-y-2">
            <Label>Button</Label>
            <div className="flex flex-wrap gap-1.5">
              <Pill on={buttonKind === "none"} onClick={() => setButtonKind("none")}>None</Pill>
              <Pill on={buttonKind === "tool"} onClick={() => setButtonKind("tool")}>Open a tool</Pill>
              <Pill on={buttonKind === "media"} onClick={() => setButtonKind("media")}>My Media</Pill>
              <Pill on={buttonKind === "page"} onClick={() => setButtonKind("page")}>Another page</Pill>
            </div>
            {buttonKind === "tool" && (
              <div className="flex flex-wrap gap-1.5">
                {Object.keys(TOOL_PATHS).map((k) => (
                  <Pill key={k} on={tool === k} onClick={() => setTool(k)}>{FEEDBACK_TOOL_LABELS[k as keyof typeof FEEDBACK_TOOL_LABELS] ?? k}</Pill>
                ))}
              </div>
            )}
            {buttonKind === "page" && (
              <input value={page} onChange={(e) => setPage(e.target.value)} aria-label="Page" placeholder="/dashboard/family-portrait?theme=christmas-pajamas" className={`${FIELD} h-12`} />
            )}
            {buttonKind === "page" && !isSafeInternalPath(page.trim()) && <div className="text-[13px] text-red-600">Use a page on the site, starting with /.</div>}
            {buttonKind !== "none" && (
              <input value={buttonLabel} onChange={(e) => setButtonLabel(e.target.value)} maxLength={40} aria-label="Button label" placeholder={defaultLabel} className={`${FIELD} h-12`} />
            )}
          </div>
          <div className="space-y-2">
            <Label>Image (optional)</Label>
            <input value={image} onChange={(e) => setImage(e.target.value)} aria-label="Image path" placeholder="/family-portrait-styles/christmas-pajamas.webp" className={`${FIELD} h-12`} />
            {!imageOk && <div className="text-[13px] text-red-600">Use an image on the site, starting with /.</div>}
          </div>
          <div className="space-y-2">
            <Label>Who gets it</Label>
            <div className="flex flex-wrap gap-1.5">
              {audiences.map((a) => (
                <Pill key={a.key} on={audience === a.key} onClick={() => setAudience(a.key)}>
                  {a.label} <span className="ml-1.5 tabular-nums opacity-60">{a.count.toLocaleString()}</span>
                </Pill>
              ))}
            </div>
            <div className="text-[13px] text-ink-6">Only people in the group when you send it. People who sign up later won&apos;t get it.</div>
          </div>
          <Toggle on={card} onChange={setCard} label="Also show it as a card at the top of their dashboard" hint="Once, until they open it or tap Got it. Leave off for small news." />
        </div>
      )}
      {step === "review" && (
        <div className="space-y-3">
          <div className="rounded-[18px] bg-[#23211f] p-4">
            <NotificationBody n={preview} />
          </div>
          <dl className="rounded-[16px] bg-surface-2 px-3.5">
            {[
              ["Who", group ? `${group.label}, ${plural(group.count, "person", "people")}` : ""],
              ["Card", card ? "Yes, once" : "No, only in the bell"],
              ["Email", "None"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-4 border-t border-edge/[0.08] py-2.5 first:border-t-0">
                <dt className="text-[14px] text-ink-6">{label}</dt>
                <dd className="text-right text-[15px] text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="space-y-2">
            <Label>Type {group?.count ?? 0} to confirm</Label>
            <input value={typed} onChange={(e) => setTyped(e.target.value.replace(/\D/g, ""))} inputMode="numeric" aria-label="Confirm count" className={`${FIELD} h-12`} />
          </div>
        </div>
      )}
      {step === "done" && <div className="py-10 text-center text-[15px] text-ink">{result?.message ?? "Sent."}</div>}
    </Sheet>
  )
}
