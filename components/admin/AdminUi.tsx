import Link from "next/link"
import { cn } from "@/lib/utils"

/* The admin's own small kit, on the site's system: white page, parchment plates, one ink, cognac for the main action. */

export const H1 = "!text-[22px] !font-medium !leading-7 !tracking-[-0.02em] text-ink sm:!text-[26px] sm:!leading-8"
export const H2 = "!text-[15px] !font-medium !leading-5 !tracking-[-0.01em] text-ink"
export const RING = "outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35"
export const BTN_MAIN = `inline-flex h-12 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-6 text-[15px] font-medium text-white transition-[background-color,scale,opacity] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 ${RING}`
export const BTN_SOFT = `inline-flex h-12 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full bg-surface-2 px-5 text-[15px] font-medium text-ink transition-[background-color,scale] duration-150 hover:bg-surface-3 active:scale-[0.98] disabled:opacity-50 ${RING}`
export const BTN_SMALL = `inline-flex h-10 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-surface px-4 text-[14px] font-medium text-ink-3 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)] transition-colors hover:bg-surface-3 disabled:opacity-50 ${RING}`
export const FIELD = "w-full rounded-[14px] bg-surface-2 px-3.5 text-[16px] text-ink outline-none placeholder:text-ink-7 focus:ring-[3px] focus:ring-primary/35"

export type Tone = "good" | "warn" | "bad" | "idle"

const DOT: Record<Tone, string> = {
  good: "bg-emerald-600",
  warn: "bg-amber-500",
  bad: "bg-red-600",
  idle: "bg-ink-9",
}

/** Status is an 8px dot and a plain word, never a coloured badge. */
export function Dot({ tone, className }: { tone: Tone; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block size-2 shrink-0 rounded-full", DOT[tone], className)} />
}

const STATUS_TONES: Record<string, Tone> = {
  completed: "good",
  sent: "good",
  customer: "good",
  recovered: "good",
  pending: "warn",
  abandoned: "warn",
  stuck: "warn",
  checkout_abandoned: "warn",
  paid_no_generation: "warn",
  failed: "bad",
  generation_failed: "bad",
}

export function toneFor(status: string): Tone {
  return STATUS_TONES[status] ?? "idle"
}

export function Status({ status, label, className }: { status: string; label?: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] text-ink-5", className)}>
      <Dot tone={toneFor(status)} />
      {label ?? status.replace(/_/g, " ")}
    </span>
  )
}

export function PageHead({ title, aside }: { title: string; aside?: React.ReactNode }) {
  return (
    <header className="flex items-center justify-between gap-3">
      <h1 className={H1}>{title}</h1>
      {aside}
    </header>
  )
}

/** One parchment plate. Rows inside are divided by hairlines, never by nested cards. */
export function Plate({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("rounded-[20px] bg-surface-2 px-3.5 sm:rounded-[24px] sm:px-5", className)}>{children}</div>
}

export const ROW = "border-t border-edge/[0.08] first:border-t-0"

export function RowLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("flex min-w-0 flex-1 items-center gap-3 py-3 outline-none focus-visible:rounded-lg focus-visible:ring-[3px] focus-visible:ring-primary/35", className)}>
      {children}
    </Link>
  )
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="py-10 text-center text-[14px] text-ink-6">{children}</div>
}

export function Section({ title, aside, children, className }: { title: string; aside?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-3 px-1">
        <h2 className={H2}>{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

export function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] text-ink-6">{label}</dt>
      <dd className="break-words text-[15px] text-ink">{children}</dd>
    </div>
  )
}

export function MigrationNotice() {
  return (
    <Plate className="py-6">
      <h2 className={H2}>One step left</h2>
      <div className="mt-1 text-[15px] leading-6 text-ink-5">
        Run <code className="break-all text-ink">supabase/migrations/20261109_admin_workspace.sql</code> in the Supabase SQL editor, then reload this page.
      </div>
    </Plate>
  )
}
