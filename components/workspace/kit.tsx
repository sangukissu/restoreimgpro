"use client"

import React, { useEffect, useId, useRef, useState } from "react"
import { ArrowUp, Check, ChevronDown, Coins } from "lucide-react"
import { Compare } from "@/components/ui/compare"
import { cn } from "@/lib/utils"
import { ProofVideoLink } from "@/components/proof/proof-dialog"
import type { ProofToolId } from "@/lib/proof-videos"

/*
 * The one kit every BringBack tool is built from, so Restore, Family portrait, Add a person, Remove a person
 * and Animate read as one product:
 *
 *   Workspace   canvas on the left (what you're working on), panel on the right (what to do next); stacked on phones
 *   DropZone    the Hairline drop zone: drop, browse or paste, with a "Release to add" state while dragging
 *   ToolHeader  the tool's name and one plain sentence
 *   Step        numbered steps, all visible at once; done steps show a tick, later ones wait in grey
 *   ActionBar   the one button that spends credits, with the cost and your balance beside it
 *
 * While a tool works, its canvas shows that tool's own GenerationStage (./stage.tsx).
 */

export const FOCUS = "outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35"

export const BTN_PRIMARY = `inline-flex h-11 w-full sm:h-12 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-6 text-[15px] font-medium text-white transition-[background-color,scale,opacity] duration-150 hover:bg-[color-mix(in_srgb,var(--primary)_88%,black)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 ${FOCUS}`
export const BTN_SECONDARY = `inline-flex h-10 w-full sm:h-11 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full bg-surface px-5 text-[14.5px] font-medium text-ink shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)] transition-[background-color,scale] duration-150 hover:bg-surface-3 active:scale-[0.98] disabled:opacity-50 ${FOCUS}`
export const BTN_QUIET = `inline-flex h-10 select-none items-center justify-center gap-1.5 rounded-full px-4 text-[14px] font-medium text-ink-5 transition-colors hover:bg-surface-3 hover:text-ink ${FOCUS}`

/** Canvas left, panel right. The canvas is a white stage on the grey plate; the panel sits on the plate itself. */
export function Workspace({ canvas, panel, className }: { canvas: React.ReactNode; panel: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-[1120px] px-2 pt-2 sm:px-6 sm:pt-6", className)}>
      <div className="grid gap-1 rounded-[22px] bg-surface-2 p-1 sm:gap-2 sm:rounded-[30px] sm:p-2 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section
          aria-label="Canvas"
          className="relative flex min-h-[190px] min-w-0 flex-col overflow-hidden rounded-[18px] bg-surface shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)] sm:min-h-[460px] sm:rounded-[24px] lg:min-h-[600px]"
        >
          {canvas}
        </section>
        <aside aria-label="Steps" className="flex min-w-0 flex-col px-2 pb-2 pt-3 sm:px-4 sm:pb-3 sm:pt-4 lg:px-3">
          {panel}
        </aside>
      </div>
    </div>
  )
}

/**
 * The panel's title. A tool's own name is already on its tab, so below desktop it is kept only for screen
 * readers. A status title ("Your photo is ready") always shows, because it says what just happened.
 */
export function ToolHeader({ title, description, status = false }: { title: string; description: string; status?: boolean }) {
  return (
    <div className={cn("px-1", status ? "mb-3 sm:mb-5" : "bb-toolhead sr-only lg:not-sr-only lg:mb-5")}>
      <h1 className="!text-[17px] !font-medium !leading-6 !tracking-[-0.02em] text-ink sm:!text-[20px] sm:!leading-7">{title}</h1>
      <p className="mt-0.5 !text-[13px] !leading-[1.45] !text-ink-6 sm:mt-1 sm:!text-[14px] sm:!leading-[1.5]">{description}</p>
    </div>
  )
}

export type StepState = "todo" | "active" | "done"

/** One numbered step. Every step stays visible; only its state changes. */
export function Step({
  n,
  title,
  state,
  children,
}: {
  n: number
  title: string
  state: StepState
  children?: React.ReactNode
}) {
  return (
    <div className={cn("bb-step border-t border-edge/[0.08] px-1 py-3 first:border-t-0 first:pt-0 sm:py-4", state === "todo" && "opacity-55")}>
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className={cn(
            "grid size-[22px] shrink-0 place-items-center rounded-full text-[11.5px] font-medium tabular-nums sm:size-6 sm:text-[12px]",
            state === "done" ? "bg-ink text-surface" : state === "active" ? "bg-surface text-ink shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.14)]" : "bg-surface-3 text-ink-6"
          )}
        >
          {state === "done" ? <Check className="size-3.5" strokeWidth={2.5} /> : n}
        </span>
        <span className="text-[14px] font-medium tracking-[-0.01em] text-ink sm:text-[14.5px]">{title}</span>
      </div>
      {children ? <div className={cn("mt-2 sm:mt-3 sm:pl-[34px]", state === "todo" && "max-sm:hidden")}>{children}</div> : null}
    </div>
  )
}

/** Plain helper text inside a step. */
export function StepNote({ children }: { children: React.ReactNode }) {
  return <div className="text-[13px] leading-[1.5] text-ink-6 sm:text-[13.5px]">{children}</div>
}

/** A two-way choice, the way normal people pick an option: both answers in words, one selected. */
export function Choice<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: { value: T; label: string; hint?: string }[]
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-1.5">
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "flex items-start gap-3 rounded-[14px] px-3 py-2 text-left transition-colors sm:py-2.5",
              FOCUS,
              on ? "bg-surface shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.12)]" : "hover:bg-surface-3"
            )}
          >
            <span
              aria-hidden="true"
              className={cn("mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full", on ? "bg-ink" : "shadow-[inset_0_0_0_1.5px_rgb(var(--edge-rgb)/0.25)]")}
            >
              {on ? <span className="size-[7px] rounded-full bg-surface" /> : null}
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-medium text-ink">{o.label}</span>
              {o.hint ? <span className={cn("mt-0.5 text-[12.5px] leading-[1.45] text-ink-6", on ? "block" : "hidden sm:block")}>{o.hint}</span> : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/**
 * A compact menu for picking one of several options, styled like the rest of the app (the browser's own
 * dropdown looks foreign). The button shows the current choice; the list opens below it with a tick on the
 * chosen one. Escape or a press anywhere else closes it.
 */
export function MenuSelect<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: { value: T; label: string; note?: string }[]
  onChange: (v: T) => void
  label: string
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const current = options.find((o) => o.value === value)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("pointerdown", onDown)
    window.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${current?.label ?? ""}`}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-full pl-3.5 pr-2.5 text-[13.5px] font-medium text-ink transition-colors",
          FOCUS,
          open ? "bg-surface-3" : "bg-surface-2 hover:bg-surface-3"
        )}
      >
        {current?.label}
        <ChevronDown aria-hidden="true" className={cn("size-4 text-ink-6 transition-transform duration-200", open && "rotate-180")} />
      </button>
      <div
        role="listbox"
        aria-label={label}
        inert={!open}
        className={cn(
          "absolute right-0 top-full z-30 mt-1.5 w-52 origin-top-right rounded-[18px] bg-surface p-1.5 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08),0_18px_44px_-14px_rgb(0_0_0/0.35)] transition-[opacity,scale] duration-150 motion-reduce:transition-none",
          open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"
        )}
      >
        {options.map((o) => {
          const on = o.value === value
          return (
            <button
              key={o.value}
              type="button"
              role="option"
              aria-selected={on}
              onClick={() => {
                onChange(o.value)
                setOpen(false)
              }}
              className={cn(
                "flex h-9 w-full items-center gap-2 rounded-[12px] px-3 text-left text-[14px] transition-colors",
                FOCUS,
                on ? "bg-surface-2 font-medium text-ink" : "text-ink-4 hover:bg-surface-2"
              )}
            >
              <span className="min-w-0 flex-1 truncate">{o.label}</span>
              {o.note ? <span className="text-[12.5px] tabular-nums text-ink-7">{o.note}</span> : null}
              <Check aria-hidden="true" className={cn("size-4 shrink-0 text-ink", on ? "opacity-100" : "opacity-0")} strokeWidth={2.25} />
            </button>
          )
        })}
      </div>
    </div>
  )
}

/**
 * The one button that spends credits, always at the bottom of the panel. It says what it costs and what you
 * have; when you're short it becomes "Buy credits" instead of failing later.
 */
export function ActionBar({
  label,
  cost,
  credits,
  onAction,
  disabled,
  busy,
  busyLabel,
  secondary,
  proof,
}: {
  label: string
  cost: number
  credits: number
  onAction: () => void
  disabled?: boolean
  busy?: boolean
  busyLabel?: string
  secondary?: React.ReactNode
  /** The tool's real-run video, offered beside "Buy credits" for anyone deciding whether to pay. */
  proof?: ProofToolId
}) {
  const short = credits < cost
  const buy = () => window.dispatchEvent(new Event("open-payment-modal"))
  return (
    <div className="mt-auto px-1 pt-3 sm:pt-4">
      <div className="mb-2 flex items-center justify-between text-[13px] tabular-nums text-ink-6 sm:mb-2.5">
        <span>
          Uses {cost} credit{cost === 1 ? "" : "s"}
        </span>
        <span>You have {credits}</span>
      </div>
      {short && !disabled ? (
        <button type="button" onClick={buy} className={BTN_PRIMARY}>
          <Coins className="size-4" />
          Buy credits to continue
        </button>
      ) : (
        <button type="button" onClick={onAction} disabled={disabled || busy} className={BTN_PRIMARY}>
          {busy ? busyLabel ?? "Working…" : label}
        </button>
      )}
      {short && proof ? (
        <div className="mt-3 flex justify-center">
          <ProofVideoLink
            tool={proof}
            placement="dashboard"
            label="See a real run first"
            className="text-[13.5px]"
            action={(close) => (
              <button
                type="button"
                onClick={() => {
                  close()
                  buy()
                }}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-[14px] font-medium text-white transition-colors hover:bg-[color-mix(in_srgb,var(--primary)_88%,black)]"
              >
                <Coins className="size-4" />
                Buy credits
              </button>
            )}
          />
        </div>
      ) : null}
      {secondary ? <div className="mt-2 flex justify-center">{secondary}</div> : null}
    </div>
  )
}

/** Result actions in the panel: one primary download, then the natural next steps. */
export function ResultActions({ children }: { children: React.ReactNode }) {
  return <div className="mt-auto grid gap-1.5 px-1 pt-3 sm:gap-2 sm:pt-4">{children}</div>
}

const carriesFiles = (data: DataTransfer) => Array.from(data.types).includes("Files")

/**
 * The Hairline drop zone, sized to fill the canvas. Drop, browse or paste; while files hover it says
 * "Release to add". Validation stays with each tool, which knows its own rules.
 */
export function DropZone({
  onFiles,
  title = "Drop your photo here",
  hint,
  accept = "image/jpeg,image/jpg,image/png,image/webp",
  multiple = false,
  disabled = false,
  busy = false,
  compact = false,
  className,
}: {
  onFiles: (files: File[]) => void
  title?: string
  hint?: string
  accept?: string
  multiple?: boolean
  disabled?: boolean
  busy?: boolean
  /** A smaller zone for a second photo inside a step. */
  compact?: boolean
  className?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const depth = useRef(0)
  const [dragging, setDragging] = useState(false)
  const id = useId()
  const off = disabled || busy

  const take = (files: File[]) => {
    depth.current = 0
    setDragging(false)
    if (files.length && !off) onFiles(multiple ? files : files.slice(0, 1))
  }

  return (
    <div
      className={cn("relative flex w-full min-w-0", compact ? "" : "flex-1 p-1 sm:p-3", className)}
      onPaste={(e) => {
        const files = Array.from(e.clipboardData.files)
        if (files.length) {
          e.preventDefault()
          take(files)
        }
      }}
    >
      <button
        type="button"
        disabled={off}
        onClick={() => input.current?.click()}
        aria-describedby={`${id}-title ${id}-hint`}
        data-dragging={dragging || undefined}
        onDragEnter={(e) => {
          if (!carriesFiles(e.dataTransfer)) return
          e.preventDefault()
          if (!off) {
            depth.current++
            setDragging(true)
          }
        }}
        onDragOver={(e) => {
          if (!carriesFiles(e.dataTransfer)) return
          e.preventDefault()
          e.dataTransfer.dropEffect = off ? "none" : "copy"
          if (!off) setDragging(true)
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          depth.current = Math.max(0, depth.current - 1)
          if (!depth.current) setDragging(false)
        }}
        onDrop={(e) => {
          e.preventDefault()
          take(Array.from(e.dataTransfer.files))
        }}
        className={cn(
          "relative flex w-full cursor-pointer flex-col items-center justify-center gap-2.5 border text-center transition-colors duration-200 disabled:cursor-default motion-reduce:transition-none sm:gap-3",
          FOCUS,
          compact
            ? "min-h-[120px] rounded-[15px] px-4 py-5 sm:rounded-[18px]"
            : "min-h-[180px] flex-1 rounded-[14px] border-dashed px-4 py-6 sm:min-h-[280px] sm:rounded-[18px] sm:px-6 sm:py-10",
          dragging
            ? "border-primary bg-primary/[0.05]"
            : compact
              ? "border-edge/[0.12] bg-surface-2/60 hover:bg-surface-2"
              : "border-edge/[0.18] hover:bg-surface-2/50",
          busy && "opacity-70"
        )}
      >
        <span
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full border bg-surface transition-colors duration-200",
            compact ? "size-9" : "size-10 sm:size-11",
            dragging ? "border-primary/30 text-primary" : "border-edge/[0.12] text-ink-6"
          )}
        >
          {busy ? (
            <span className="size-4 animate-spin rounded-full border-2 border-edge/20 border-t-ink" />
          ) : (
            <ArrowUp className={compact ? "size-4" : "size-[18px]"} strokeWidth={1.75} aria-hidden="true" />
          )}
        </span>
        <span className="flex max-w-full flex-col items-center gap-1">
          <span id={`${id}-title`} className={cn("font-medium tracking-[-0.01em] text-ink", compact ? "text-[14px]" : "text-[15px] sm:text-[17px]")}>
            {busy ? "Checking your photo…" : dragging ? "Release to add" : title}
          </span>
          <span id={`${id}-hint`} className="text-balance text-[12.5px] leading-relaxed text-ink-6 sm:text-[13px]">
            <span className="whitespace-nowrap">
              <span className="text-ink underline decoration-edge/30 underline-offset-[3px]">Browse</span> or paste ·
            </span>{" "}
            {hint ?? "JPG, PNG or WebP up to 10 MB"}
          </span>
        </span>
      </button>
      <input
        ref={input}
        type="file"
        hidden
        disabled={off}
        multiple={multiple}
        accept={accept}
        onChange={(e) => {
          const files = Array.from(e.currentTarget.files ?? [])
          e.currentTarget.value = ""
          take(files)
        }}
      />
    </div>
  )
}

/** A selected photo inside the canvas, with a remove button and an optional caption under it. */
export function PhotoTile({
  src,
  alt,
  onRemove,
  caption,
  className,
}: {
  src: string
  alt: string
  onRemove?: () => void
  caption?: React.ReactNode
  className?: string
}) {
  return (
    <figure className={cn("m-0 min-w-0", className)}>
      <div className="relative overflow-hidden rounded-[16px] bg-surface-2 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} draggable={false} className="block aspect-square w-full object-cover" />
        {onRemove ? (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${alt}`}
            className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/75 outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <span aria-hidden="true" className="text-[18px] leading-none">×</span>
          </button>
        ) : null}
      </div>
      {caption ? <figcaption className="mt-1.5 truncate px-1 text-[12.5px] text-ink-6">{caption}</figcaption> : null}
    </figure>
  )
}

/**
 * A result in the canvas: the owner's Compare slider, sized to the photo's own shape so nothing is cropped
 * (up to the canvas height), with the original on the left and the result on the right.
 */
export function CanvasCompare({
  before,
  after,
  beforeLabel = "Original",
  afterLabel = "Restored",
}: {
  before: string
  after: string
  beforeLabel?: string
  afterLabel?: string
}) {
  const [ratio, setRatio] = useState<number | null>(null)
  return (
    <div className="flex flex-1 items-center justify-center p-1.5 sm:p-4">
      {/* Measure the result once so the slider takes the photo's shape. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={after} alt="" hidden onLoad={(e) => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight || 1)} />
      <div
        className="relative w-full"
        style={{
          aspectRatio: ratio ?? 4 / 3,
          maxWidth: ratio ? `min(100%, calc(560px * ${ratio}))` : "100%",
        }}
      >
        <Compare
          firstImage={before}
          secondImage={after}
          firstImageAlt={beforeLabel}
          secondImageAlt={afterLabel}
          beforeLabel={beforeLabel}
          afterLabel={afterLabel}
          introFrom={85}
          className="!aspect-auto absolute inset-0 size-full rounded-[16px] border-0"
        />
      </div>
    </div>
  )
}
