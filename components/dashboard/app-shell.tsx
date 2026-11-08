"use client"

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Check, ChevronUp, CircleHelp, Coins, House, Images, LogOut, Monitor, Moon, Plus, Sun, UserX, type LucideIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { DASHBOARD_TOOLS, creditsLabel, toolForPath } from "./tools"
import { purgeCheckoutDrafts } from "@/lib/checkout-draft"
import { HelpPanel } from "./help-panel"

/*
 * The dashboard is one workspace, with no sidebar and no home page of cards. A slim bar on top (logo, help); under it
 * the same pill tabs as the homepage hero, one per tool, so switching tools is one click in place; then the tool.
 * A dock floats at the bottom, the same on a phone and a desktop: Home (the workspace), My Media, your credits and
 * your account. Account opens a labelled panel above the bar. Credits stay in view because every tool spends them.
 */

export type ShellUser = { email: string }

const EASE = "cubic-bezier(0.32,0.72,0,1)"
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-white/50"
const ICON = "size-[18px] shrink-0"

const BAR =
  "relative flex h-[56px] items-center gap-0.5 rounded-[28px] bg-[#23211f]/95 p-[7px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.25),0_14px_36px_-8px_rgba(0,0,0,0.5)] backdrop-blur-xl"
const PANEL =
  "absolute bottom-full left-1/2 mb-3 w-[min(calc(100vw-1.5rem),440px)] -translate-x-1/2 rounded-[24px] bg-[#23211f]/97 p-2 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_18px_48px_-10px_rgba(0,0,0,0.55)] backdrop-blur-xl transition-[opacity,translate,scale] duration-300 motion-reduce:transition-none"

function Sep() {
  return <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-white/[0.12]" />
}

/** A dock item. The current page shows its name; on wider screens every item does. */
function DockItem({
  icon: Icon,
  label,
  active,
  href,
  onClick,
  expanded,
  showActiveLabel = true,
}: {
  icon: LucideIcon
  label: string
  active: boolean
  href?: string
  onClick?: () => void
  expanded?: boolean
  showActiveLabel?: boolean
}) {
  const cls = `flex h-[42px] shrink-0 items-center gap-2 rounded-full px-[12px] text-[14px] font-medium transition-[background-color,color,scale] duration-200 active:scale-95 ${FOCUS} ${
    active ? "bg-white/[0.14] text-white" : "text-white/60 hover:bg-white/[0.08] hover:text-white"
  }`
  const inner = (
    <>
      <Icon className={ICON} strokeWidth={2} />
      <span className={active && showActiveLabel ? "whitespace-nowrap" : `hidden whitespace-nowrap ${showActiveLabel ? "sm:inline" : "lg:inline"}`}>{label}</span>
    </>
  )
  return href ? (
    <Link href={href} aria-current={active ? "page" : undefined} aria-label={label} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} aria-expanded={expanded} aria-label={label} className={cls}>
      {inner}
    </button>
  )
}

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const

/** Light / dark / system, so the theme can be changed without leaving the dashboard. */
function ThemeRow({ className }: { className: string }) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const current = mounted ? theme ?? "system" : null
  return (
    <div className={`${className} justify-between`}>
      <span className="text-white/85">Theme</span>
      <div role="radiogroup" aria-label="Theme" className="flex gap-0.5 rounded-full bg-white/[0.08] p-0.5">
        {THEMES.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={current === value}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            className={`grid size-8 place-items-center rounded-full transition-colors ${FOCUS} ${current === value ? "bg-white/[0.18] text-white" : "text-white/55 hover:text-white"}`}
          >
            <Icon className="size-[15px]" strokeWidth={2} />
          </button>
        ))}
      </div>
    </div>
  )
}

function AccountPanel({ user, credits, onBuyCredits }: { user: ShellUser; credits: number; onBuyCredits?: () => void }) {
  const [leaving, setLeaving] = useState(false)
  const row = `flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left text-[14px] transition-colors ${FOCUS}`
  const signOut = async () => {
    setLeaving(true)
    try {
      const res = await fetch("/api/auth/signout", { method: "POST", headers: { "Content-Type": "application/json" } })
      if (res.ok) {
        await purgeCheckoutDrafts()
        window.location.href = "/login"
        return
      }
    } catch {
      /* fall through */
    }
    setLeaving(false)
  }
  return (
    <>
      <div className="flex items-center gap-3 px-3 pb-3 pt-2.5">
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-white/[0.14] text-[14px] font-medium">
          {(user.email || "?").charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[14px] font-medium">{user.email}</span>
          <span className="block text-[12.5px] tabular-nums text-white/55">{creditsLabel(credits)} · credits never expire</span>
        </span>
      </div>
      <div className="h-px bg-white/[0.08]" />
      <div className="pt-1.5">
        <button type="button" onClick={onBuyCredits} className={`${row} text-white hover:bg-white/[0.07]`}>
          <Coins className="size-[17px] text-[#e08a4f]" strokeWidth={1.9} />
          Buy credits
        </button>
        <ThemeRow className={row} />
        <Link href="/dashboard/account/delete" className={`${row} text-white/55 hover:bg-white/[0.07]`}>
          <UserX className="size-[17px] text-white/45" strokeWidth={1.9} />
          Delete account
        </Link>
        <button type="button" onClick={signOut} disabled={leaving} className={`${row} text-white/85 hover:bg-white/[0.07] disabled:opacity-60`}>
          <LogOut className="size-[17px] text-white/60" strokeWidth={1.9} />
          {leaving ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </>
  )
}

/** Desktop keeps every tool in one pill bar. Phones use the current-tool button in the bottom dock. */
function ToolTabs({ path }: { path: string }) {
  const isOn = (href: string) => path === href || path.startsWith(`${href}/`)
  return (
    <nav aria-label="Tools">
      <ul className="m-0 hidden list-none justify-center p-0 lg:flex">
        <li className="inline-flex gap-1 rounded-full bg-surface-2 p-1">
          {DASHBOARD_TOOLS.map((t) => {
            const Icon = t.icon
            const on = isOn(t.href)
            return (
              <Link
                key={t.id}
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={`inline-flex h-9 select-none items-center gap-2 whitespace-nowrap rounded-full px-4 text-[14px] font-medium outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-[3px] focus-visible:ring-primary/35 ${
                  on ? "bg-surface text-ink shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.07)]" : "text-ink-5 hover:text-ink"
                }`}
              >
                <Icon className={`size-4 ${on ? "text-ink" : "text-ink-7"}`} strokeWidth={1.75} />
                {t.tab}
              </Link>
            )
          })}
        </li>
      </ul>
    </nav>
  )
}

function ToolsPanel({ path, onNavigate }: { path: string; onNavigate: () => void }) {
  const current = toolForPath(path)
  return (
    <div className="no-scrollbar max-h-[min(72dvh,620px)] overflow-y-auto p-1.5 text-white">
      <div className="px-3 pb-2.5 pt-2">
        <p className="text-[15px] font-medium text-white">Choose a tool</p>
        <p className="mt-0.5 text-[12.5px] text-white/50">Your credits work across every tool.</p>
      </div>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {DASHBOARD_TOOLS.map((tool) => {
          const Icon = tool.icon
          const active = current?.id === tool.id
          return (
            <li key={tool.id}>
              <Link
                href={tool.href}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
                className={`flex items-center gap-3 rounded-[17px] p-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/50 ${active ? "bg-white/[0.12]" : "hover:bg-white/[0.07]"}`}
              >
                <span className="relative size-[68px] shrink-0 overflow-hidden rounded-[12px] bg-white/[0.08]">
                  <img
                    src={tool.thumb}
                    alt=""
                    className="size-full object-cover"
                    style={{ objectPosition: tool.thumbPos, transform: tool.thumbScale ? `scale(${tool.thumbScale})` : undefined }}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <Icon className="size-[15px] shrink-0 text-white/65" strokeWidth={1.8} />
                    <span className="truncate text-[14px] font-medium text-white">{tool.tab}</span>
                    {active ? <Check className="ml-auto size-4 shrink-0 text-[#e08a4f]" aria-label="Current tool" /> : null}
                  </span>
                  <span className="mt-1 block truncate text-[12.5px] text-white/55">{tool.blurb}</span>
                  <span className="mt-1 block text-[12px] font-medium tabular-nums text-white/80">{creditsLabel(tool.credits)}</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

type DockPanel = "account" | "tools" | "help"

function Dock({ user, credits, onBuyCredits, path }: { user: ShellUser; credits: number; onBuyCredits?: () => void; path: string }) {
  const [panel, setPanel] = useState<null | DockPanel>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const currentTool = toolForPath(path)
  const inWorkspace = path === "/dashboard" || Boolean(currentTool)

  useEffect(() => setPanel(null), [path])
  useEffect(() => {
    const open = () => setPanel("help")
    window.addEventListener("open-help-panel", open)
    return () => window.removeEventListener("open-help-panel", open)
  }, [])
  useEffect(() => {
    if (!panel) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null)
    const onDown = (e: PointerEvent) => !rootRef.current?.contains(e.target as Node) && setPanel(null)
    window.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onDown)
    return () => {
      window.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onDown)
    }
  }, [panel])

  const toggle = (p: DockPanel) => setPanel((cur) => (cur === p ? null : p))
  const panelState = (p: DockPanel) =>
    panel === p ? "opacity-100 translate-y-0 scale-100" : "pointer-events-none translate-y-2 scale-[0.98] opacity-0"
  const CurrentToolIcon = currentTool?.icon

  return (
    <nav aria-label="Dashboard" className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3">
      {/* On a tool page the current-tool button stretches to fill a full-width bar. Elsewhere there is nothing to
          stretch, so the bar hugs its items and stays centred instead of leaving a gap on the right. */}
      <div ref={rootRef} className={`pointer-events-auto relative max-w-[520px] lg:w-auto ${currentTool ? "w-full" : "w-auto"}`}>
        <div role="dialog" aria-label="Account" inert={panel !== "account"} className={`${PANEL} ${panelState("account")}`} style={{ transitionTimingFunction: EASE }}>
          <AccountPanel
            user={user}
            credits={credits}
            onBuyCredits={() => {
              setPanel(null)
              onBuyCredits?.()
            }}
          />
        </div>

        <div role="dialog" aria-label="Help" inert={panel !== "help"} className={`${PANEL} ${panelState("help")}`} style={{ transitionTimingFunction: EASE }}>
          <HelpPanel email={user.email} path={path} onDone={() => setPanel(null)} />
        </div>

        {currentTool ? (
          <div
            id="mobile-tools-panel"
            role="dialog"
            aria-label="Choose a tool"
            inert={panel !== "tools"}
            className={`${PANEL} ${panelState("tools")} lg:hidden`}
            style={{ transitionTimingFunction: EASE, width: "min(calc(100vw - 1.5rem), 520px)" }}
          >
            <ToolsPanel path={path} onNavigate={() => setPanel(null)} />
          </div>
        ) : null}

        <div className={`${BAR} w-full`}>
          {currentTool && CurrentToolIcon ? (
            <button
              type="button"
              onClick={() => toggle("tools")}
              aria-expanded={panel === "tools"}
              aria-controls="mobile-tools-panel"
              aria-label={`${currentTool.tab}. Choose a tool`}
              className={`mr-auto flex h-[42px] min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-3 text-[#23211f] shadow-[0_1px_2px_rgba(0,0,0,0.18)] transition-[background-color,scale] duration-200 hover:bg-[#f7f5f2] active:scale-[0.98] lg:hidden ${FOCUS}`}
            >
              <CurrentToolIcon className="size-[17px] shrink-0" strokeWidth={1.9} />
              <span className="truncate text-[13.5px] font-medium">{currentTool.short}</span>
              <ChevronUp className={`ml-auto size-4 shrink-0 transition-transform duration-200 ${panel === "tools" ? "rotate-180" : ""}`} strokeWidth={2} />
            </button>
          ) : null}
          {/* Active state follows the page only. Tying it to an open panel hid the active label, so the dock
              shrank and every item jumped left whenever Account or Tools opened. */}
          <DockItem href="/dashboard" icon={House} label="Home" active={inWorkspace} showActiveLabel={!currentTool} />
          <DockItem
            href="/dashboard/my-media"
            icon={Images}
            label="My Media"
            active={path.startsWith("/dashboard/my-media")}
            showActiveLabel={!currentTool}
          />
          <DockItem icon={CircleHelp} label="Help" active={panel === "help"} onClick={() => toggle("help")} expanded={panel === "help"} showActiveLabel={false} />
          <Sep />
          <button
            type="button"
            onClick={onBuyCredits}
            aria-label={`${creditsLabel(credits)}. Buy credits`}
            className={`flex h-[42px] shrink-0 items-center gap-1.5 rounded-full pl-2.5 pr-2 text-[14px] font-medium text-white transition-[background-color,scale] duration-200 hover:bg-white/[0.08] active:scale-95 sm:pl-3 sm:pr-2.5 ${FOCUS}`}
          >
            <Coins className="size-[17px] text-[#e08a4f]" strokeWidth={2} />
            <span className="tabular-nums">{new Intl.NumberFormat("en-US").format(credits)}</span>
            <span className="hidden text-white/60 sm:inline">credits</span>
            <Plus className="size-4 text-white/50" strokeWidth={2.2} />
          </button>
          <button
            type="button"
            onClick={() => toggle("account")}
            aria-expanded={panel === "account"}
            aria-label="Your account"
            className={`grid size-[42px] shrink-0 place-items-center rounded-full transition-[background-color,scale] duration-200 active:scale-95 ${FOCUS} ${
              panel === "account" ? "bg-white/[0.14]" : "hover:bg-white/[0.08]"
            }`}
          >
            <span aria-hidden="true" className="grid size-[30px] place-items-center rounded-full bg-white/[0.16] text-[13px] font-medium text-white">
              {(user.email || "?").charAt(0).toUpperCase()}
            </span>
          </button>
        </div>
      </div>
    </nav>
  )
}

export function DashboardShell({
  user,
  credits,
  onBuyCredits,
  children,
  pathOverride,
}: {
  user: ShellUser
  credits: number
  onBuyCredits?: () => void
  children: React.ReactNode
  /** For previews outside /dashboard. */
  pathOverride?: string
}) {
  const pathname = usePathname() ?? "/dashboard"
  const path = pathOverride ?? pathname
  const link = `rounded-full px-3 py-1.5 text-[14px] text-ink-5 transition-colors hover:bg-surface-2 hover:text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35`

  return (
    <div className="min-h-dvh bg-surface text-ink">
      <header className="mx-auto flex h-12 w-full max-w-[1120px] items-center justify-between gap-4 px-3 sm:h-16 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35" aria-label="BringBack home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/bringback-logo.webp" alt="" width={28} height={28} className="size-7 rounded-full" />
          <span className="text-[16px] font-medium tracking-[-0.02em] text-ink">BringBack</span>
        </Link>
        <button type="button" onClick={() => window.dispatchEvent(new Event("open-help-panel"))} className={`-mr-3 ${link}`}>
          Get help
        </button>
      </header>

      {toolForPath(path) ? (
        <div className="mx-auto w-full max-w-[1120px] px-2 sm:px-6 sm:pt-2">
          <ToolTabs path={path} />
        </div>
      ) : null}

      {/* Pages set their own column; the bottom padding keeps the last row clear of the dock. */}
      <div className="pb-24 sm:pb-32">{children}</div>

      <Dock user={user} credits={credits} onBuyCredits={onBuyCredits} path={path} />
    </div>
  )
}

/** A dashboard page's title row: a two-tone heading and at most one control beside it. */
export function PageHeader({ heading, aside, action }: { heading: string; aside?: string; action?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <h1 className="min-w-0 text-balance !text-[26px] !leading-[1.15] !tracking-[-0.03em] text-ink sm:!text-[32px]">
        {heading}
        {aside ? <span className="text-ink-6"> {aside}</span> : null}
      </h1>
      {action}
    </header>
  )
}
