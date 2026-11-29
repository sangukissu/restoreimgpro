"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronUp, CreditCard, Images, Inbox, Mail, Megaphone, MessageCircle, ScrollText, Search, Star, Users, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

const SECTIONS: { href: string; label: string; hint: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "Today", hint: "What needs you", icon: Inbox },
  { href: "/admin/users", label: "Users", hint: "Everyone who signed up", icon: Users },
  { href: "/admin/generations", label: "Generations", hint: "Every job and result", icon: Images },
  { href: "/admin/payments", label: "Payments", hint: "Purchases and checkouts", icon: CreditCard },
  { href: "/admin/feedback", label: "Feedback", hint: "Bad results and help messages", icon: MessageCircle },
  { href: "/admin/reviews", label: "Reviews", hint: "Approve reviews for the site", icon: Star },
  { href: "/admin/emails", label: "Emails", hint: "Groups, templates, everything sent", icon: Mail },
  { href: "/admin/announcements", label: "Announcements", hint: "News in customers' dashboards", icon: Megaphone },
  { href: "/admin/audit", label: "Log", hint: "Every admin action", icon: ScrollText },
]

function isActive(path: string, href: string) {
  return href === "/admin" ? path === href : path.startsWith(href)
}

const FOCUS_DARK = "outline-none focus-visible:ring-2 focus-visible:ring-white/50"
const BAR =
  "flex h-[56px] items-center gap-1 rounded-[28px] bg-[#23211f]/95 p-[7px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_14px_36px_-8px_rgba(0,0,0,0.5)] backdrop-blur-xl"

/** On a computer, a quiet rail. On a phone, the dock: this section by name, with every section one tap away. */
export default function AdminNav({ openCount }: { openCount: number }) {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const current = SECTIONS.find((s) => isActive(path, s.href)) ?? SECTIONS[0]
  const CurrentIcon = current.icon
  // A user page has its own action bar in this spot.
  const onCase = /^\/admin\/users\/[^/]+$/.test(path)

  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !rootRef.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open])

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-[232px] shrink-0 flex-col gap-0.5 px-3 py-6 lg:flex" aria-label="Admin">
        <Link href="/admin" className="mb-4 px-3 text-[17px] font-medium tracking-[-0.02em] text-ink">
          BringBack
        </Link>
        <form action="/admin/search" className="mb-3 px-1">
          <input name="q" placeholder="Search anything" aria-label="Search" className="h-10 w-full rounded-full bg-surface-2 px-4 text-[14px] text-ink outline-none placeholder:text-ink-7 focus:ring-[3px] focus:ring-primary/35" />
        </form>
        {SECTIONS.map(({ href, label, icon: Icon }) => {
          const active = isActive(path, href)
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-10 items-center gap-3 rounded-full px-3 text-[14.5px] transition-colors",
                active ? "bg-surface-2 font-medium text-ink" : "text-ink-5 hover:bg-surface-2 hover:text-ink"
              )}
            >
              <Icon className="size-[17px]" strokeWidth={1.9} />
              {label}
              {href === "/admin" && openCount > 0 && <span className="ml-auto text-[13px] tabular-nums text-primary">{openCount}</span>}
            </Link>
          )
        })}
        <Link href="/dashboard" className="mt-auto px-3 text-[13.5px] text-ink-6 hover:text-ink">
          Back to BringBack
        </Link>
      </aside>

      {!onCase && (
        <nav aria-label="Admin" className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3 lg:hidden">
          <div ref={rootRef} className="pointer-events-auto relative w-full max-w-[520px]">
            <div
              id="admin-sections"
              inert={!open}
              className={cn(
                "absolute bottom-full left-0 right-0 mb-3 rounded-[24px] bg-[#23211f]/97 p-2 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_18px_48px_-10px_rgba(0,0,0,0.55)] backdrop-blur-xl transition-[opacity,translate] duration-200 motion-reduce:transition-none",
                open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
              )}
            >
              {SECTIONS.map(({ href, label, hint, icon: Icon }) => (
                <Link key={href} href={href} className={cn("flex items-center gap-3 rounded-[14px] px-3 py-2.5", isActive(path, href) ? "bg-white/[0.12]" : "active:bg-white/[0.08]", FOCUS_DARK)}>
                  <Icon className="size-[18px] shrink-0 text-white/80" strokeWidth={1.9} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium leading-5">{label}</span>
                    <span className="block truncate text-[13px] leading-[18px] text-white/55">{hint}</span>
                  </span>
                  {href === "/admin" && openCount > 0 && <span className="text-[14px] tabular-nums text-white/80">{openCount}</span>}
                </Link>
              ))}
              <Link href="/dashboard" className={cn("mt-1 block rounded-[14px] px-3 py-2.5 text-[14px] text-white/60", FOCUS_DARK)}>
                Back to BringBack
              </Link>
            </div>

            <div className={BAR}>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="admin-sections"
                aria-label={`${current.label}. Choose a section`}
                className={cn("flex h-[42px] min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-3.5 text-[#23211f] active:scale-[0.98]", FOCUS_DARK)}
              >
                <CurrentIcon className="size-[17px] shrink-0" strokeWidth={1.9} />
                <span className="truncate text-[14.5px] font-medium">{current.label}</span>
                {openCount > 0 && <span className="text-[13px] tabular-nums text-[#cd6928]">{openCount}</span>}
                <ChevronUp className={cn("ml-auto size-4 shrink-0 transition-transform duration-200", open && "rotate-180")} strokeWidth={2} />
              </button>
              <Link href="/admin/search" aria-label="Search" className={cn("grid size-[42px] shrink-0 place-items-center rounded-full text-white/75 active:bg-white/10", FOCUS_DARK)}>
                <Search className="size-[18px]" strokeWidth={2} />
              </Link>
            </div>
          </div>
        </nav>
      )}
    </>
  )
}
