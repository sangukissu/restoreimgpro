"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  acceptAllConsent,
  DEFAULT_CONSENT,
  readConsent,
  rejectNonEssentialConsent,
  writeConsent,
  type ConsentState,
} from "@/lib/consent"

/** Cookie banner is public-only — not on dashboard, login, admin, or auth. */
function isPublicMarketingPath(pathname: string | null): boolean {
  if (!pathname) return false
  if (pathname.startsWith("/dashboard")) return false
  if (pathname.startsWith("/login")) return false
  if (pathname.startsWith("/admin")) return false
  if (pathname.startsWith("/auth")) return false
  if (pathname.startsWith("/api")) return false
  return true
}

export function ConsentBanner() {
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  const [manage, setManage] = useState(false)
  const [draft, setDraft] = useState<ConsentState>(DEFAULT_CONSENT)

  const isPublic = isPublicMarketingPath(pathname)

  useEffect(() => {
    setMounted(true)
    const existing = readConsent()
    if (existing) {
      setDraft(existing)
      setOpen(false)
    } else {
      setDraft(DEFAULT_CONSENT)
      setOpen(true)
    }

    const onOpenSettings = () => {
      const current = readConsent() || DEFAULT_CONSENT
      setDraft(current)
      setManage(true)
      setOpen(true)
    }
    window.addEventListener("bb-open-cookie-settings", onOpenSettings)
    return () => window.removeEventListener("bb-open-cookie-settings", onOpenSettings)
  }, [])

  if (!mounted || !isPublic || !open) return null

  const close = () => {
    setOpen(false)
    setManage(false)
  }

  const saveCustom = () => {
    writeConsent({
      analytics: draft.analytics,
      support: draft.support,
      // YouTube is click-to-play, not a banner category
      media: draft.media,
    })
    close()
  }

  return (
    <div
      className="fixed bottom-3 left-3 z-[100] w-[min(100vw-1.5rem,22rem)] pointer-events-none"
      role="dialog"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-desc"
    >
      <div className="pointer-events-auto rounded-[24px] border border-edge/10 bg-surface p-5 text-ink shadow-[0_18px_48px_-12px_rgba(0,0,0,0.3)] backdrop-blur-xl">
        <p id="cookie-consent-title" className="text-[15px] font-medium tracking-[-0.02em] text-ink">
          Cookie preferences
        </p>
        <p id="cookie-consent-desc" className="mt-1.5 text-[12.5px] leading-relaxed text-ink-5">
          We use essential cookies for login, security, and checkout. Optional: Google Analytics,
          Microsoft Clarity, and Crisp help chat.{" "}
          <Link href="/privacy" className="font-medium text-ink underline decoration-edge/30 underline-offset-2">
            Privacy Policy
          </Link>
        </p>

        {manage && (
          <div className="mt-4 space-y-3 border-t border-edge/10 pt-4 text-[12px]">
            <label className="flex items-start gap-2.5 text-ink-5">
              <input type="checkbox" checked disabled className="mt-0.5 size-3.5 shrink-0 accent-[var(--primary)]" />
              <span>
                <span className="font-medium text-ink">Essential</span>
                <span className="block leading-relaxed text-ink-5">
                  Sign-in, security, and checkout — always on.
                </span>
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                className="mt-0.5 size-3.5 shrink-0 accent-[var(--primary)]"
                checked={draft.analytics}
                onChange={(e) => setDraft((d) => ({ ...d, analytics: e.target.checked }))}
              />
              <span>
                <span className="font-medium text-ink">Analytics</span>
                <span className="block leading-relaxed text-ink-5">
                  Google Analytics &amp; Microsoft Clarity. Not loaded unless you accept.
                </span>
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                className="mt-0.5 size-3.5 shrink-0 accent-[var(--primary)]"
                checked={draft.support}
                onChange={(e) => setDraft((d) => ({ ...d, support: e.target.checked }))}
              />
              <span>
                <span className="font-medium text-ink">Help chat (Crisp)</span>
                <span className="block leading-relaxed text-ink-5">
                  Support chat widget. Not loaded unless you accept.
                </span>
              </span>
            </label>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              acceptAllConsent()
              close()
            }}
            className="h-9 rounded-full bg-primary px-4 text-[12.5px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] outline-none transition-[background-color,scale] hover:bg-[#b96e32] active:scale-[0.99] focus-visible:ring-[3px] focus-visible:ring-primary/35"
          >
            Accept all
          </button>
          <button
            type="button"
            onClick={() => {
              rejectNonEssentialConsent()
              close()
            }}
            className="h-9 rounded-full border border-edge/10 bg-surface-2 px-4 text-[12.5px] font-medium text-ink outline-none transition-colors hover:bg-surface-3 focus-visible:ring-[3px] focus-visible:ring-primary/35"
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={() => (manage ? saveCustom() : setManage(true))}
            className="h-9 rounded-full px-2.5 text-[12.5px] font-medium text-ink-5 outline-none transition-colors hover:bg-surface-2 hover:text-ink focus-visible:ring-[3px] focus-visible:ring-primary/35"
          >
            {manage ? "Save" : "Customize"}
          </button>
        </div>
      </div>
    </div>
  )
}

export function openCookieSettings() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("bb-open-cookie-settings"))
  }
}
