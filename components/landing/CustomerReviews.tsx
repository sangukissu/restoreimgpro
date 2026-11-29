"use client"

import React, { useEffect, useState } from "react"
import { SECTION, COLUMN, BODY_GAP, SectionHead } from "./section-head"
import { MIN_REVIEWS_TO_SHOW, type PublicReview } from "@/lib/reviews"

/**
 * Real reviews from customers, approved in admin and shown only with the customer's own permission.
 * Loaded in the browser so an approval shows without a deploy. Renders nothing until enough are approved,
 * so a page never shows a half-empty section, and never anything made up.
 */
export function CustomerReviews({ limit = 6 }: { limit?: number }) {
  const [reviews, setReviews] = useState<PublicReview[]>([])

  useEffect(() => {
    let live = true
    fetch("/api/reviews/public")
      .then((res) => (res.ok ? res.json() : { reviews: [] }))
      .then((json) => {
        if (live && Array.isArray(json?.reviews)) setReviews(json.reviews)
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])

  if (reviews.length < MIN_REVIEWS_TO_SHOW) return null
  return <CustomerReviewsView reviews={reviews.slice(0, limit)} />
}

export function CustomerReviewsView({ reviews }: { reviews: PublicReview[] }) {
  return (
    <section id="reviews" aria-label="Customer reviews" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          eyebrow="Reviews"
          title={["What customers", "tell other families"]}
          lead="Honest, unpaid reviews from people who used BringBack, shared with their permission."
        />
        <ul className={`${BODY_GAP} m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3`}>
          {reviews.map((r) => (
            <li key={r.id} className="flex flex-col plate-corners bg-surface-2 px-5 py-6 sm:px-6 sm:py-7">
              <blockquote className="m-0 flex-1 whitespace-pre-line text-pretty text-[16px] leading-[1.6] text-ink">
                “{r.quote}”
              </blockquote>
              <div className="mt-5 text-[14px] leading-[1.4]">
                <span className="font-medium text-ink">{r.name ?? "BringBack customer"}</span>
                {r.country ? <span className="text-ink-6"> · {r.country}</span> : null}
                <div className="mt-0.5 text-[13px] text-ink-6">{r.month}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
