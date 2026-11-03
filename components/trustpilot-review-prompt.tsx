"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Star } from "lucide-react"
import { Button } from "@/components/ui/button"

export function TrustpilotReviewPrompt({ hasPurchased }: { hasPurchased: boolean }) {
  const [hasReviewed, setHasReviewed] = useState(false)
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setIsHydrated(true)
    const reviewedFlag = localStorage.getItem("trustpilotReviewCompleted")
    setHasReviewed(reviewedFlag === "true")
  }, [hasPurchased])

  const handleReviewed = () => {
    localStorage.setItem("trustpilotReviewCompleted", "true")
    setHasReviewed(true)
  }

  if (!isHydrated || !hasPurchased || hasReviewed) return null

  return (
    <div className="fixed bottom-24 right-3 z-50 w-[calc(100%-1.5rem)] max-w-sm sm:right-4 sm:max-w-md lg:bottom-4">
      <div className="rounded-[24px] border border-edge/10 bg-surface/95 p-5 text-ink shadow-[0_18px_48px_-12px_rgba(0,0,0,0.3)] backdrop-blur-xl">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Star className="size-[18px]" strokeWidth={1.8} />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-[17px] font-medium leading-tight tracking-[-0.02em] text-ink">
              Enjoying BringBack?
            </h3>
            <p className="text-[13.5px] leading-relaxed text-ink-5">
              Please rate us on Trustpilot. This helps other people trust us and improves our visibility.
            </p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button asChild className="h-11 w-full rounded-full bg-primary font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-[#b96e32]">
            <Link
              href="https://www.trustpilot.com/review/bringback.pro"
              target="_blank"
              rel="noopener noreferrer"
            >
              Leave Review
            </Link>
          </Button>
          <Button onClick={handleReviewed} variant="outline" className="h-11 w-full rounded-full border-edge/10 bg-surface-2 font-medium text-ink hover:bg-surface-3 hover:text-ink">
            I Reviewed
          </Button>
        </div>
      </div>
    </div>
  )
}
