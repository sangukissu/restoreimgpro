"use client"

import { Film } from "lucide-react"
import { FOCUS } from "@/components/workspace/kit"
import { trackEvent } from "@/lib/analytics"
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing"
import type { PhotoPeople } from "@/lib/animation-presets"

/**
 * "Animate this photo": opens the animation tool with this finished result already loaded.
 * The animate page reads `preloadedImageUrl` from this tab's session storage on mount, and `preloadedPeople` when
 * the tool already knows who is in it (a family portrait is a group), so the customer isn't asked again.
 * The border is a slowly turning band of warm brand colours (see `.bb-animate-cta` in globals.css).
 */
export function AnimatePhotoButton({
  url,
  tool,
  label = "Animate this photo",
  people,
}: {
  url?: string | null
  tool: string
  label?: string
  people?: PhotoPeople
}) {
  if (!url) return null
  return (
    <button
      type="button"
      onClick={() => {
        try {
          sessionStorage.setItem("preloadedImageUrl", url)
          if (people) sessionStorage.setItem("preloadedPeople", people)
          else sessionStorage.removeItem("preloadedPeople")
        } catch {
          // Storage blocked: the animate page still opens and they can add the photo themselves.
        }
        trackEvent("animate_handoff_clicked", { tool })
        window.location.href = "/dashboard/animate"
      }}
      className={`bb-animate-cta group h-10 w-full select-none rounded-full sm:h-11 active:scale-[0.98] transition-[scale] duration-150 ${FOCUS}`}
    >
      <span className="relative flex size-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-surface px-5 text-[14.5px] font-medium text-ink transition-colors duration-150 group-hover:bg-surface-3">
        <Film className="size-4 text-primary" />
        {label}
        <span className="text-ink-5">· {FEATURE_CREDIT_COSTS.animate.credits} credits</span>
      </span>
    </button>
  )
}
