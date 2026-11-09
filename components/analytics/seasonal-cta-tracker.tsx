"use client"

import { useEffect } from "react"
import { trackEvent } from "@/lib/analytics"

const CTA_DESTINATIONS = ["/dashboard", "/login", "/pricing", "/christmas-card-maker"]

/**
 * Records `cta_click` for every link on a seasonal page that leads towards buying or using a tool.
 * It listens at the document, so new sections and CTAs are covered without wiring each one.
 */
export function SeasonalCtaTracker({ page }: { page: string }) {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!link || link.origin !== window.location.origin) return
      if (!CTA_DESTINATIONS.some((path) => link.pathname === path || link.pathname.startsWith(`${path}/`))) return

      trackEvent("cta_click", {
        page,
        destination: link.pathname,
        label: (link.textContent || "").trim().slice(0, 80),
      })
    }
    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [page])

  return null
}
