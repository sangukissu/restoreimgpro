import { CHRISTMAS_PACK_ENDS_LABEL, CHRISTMAS_PLAN, FEATURE_CREDIT_COSTS } from "@/lib/pricing"
import { CHRISTMAS_CTA_HREF } from "@/lib/christmas-family-photo"
import { DASHBOARD_CTA } from "@/lib/site-copy"

/**
 * /christmas-offer: permanent URL that holds whatever offer the owner decides.
 *
 * While CHRISTMAS_OFFER is null the page shows the regular packs, is noindex,
 * and stays out of the sitemap. Setting it publishes the offer block and makes
 * the page indexable and listed. Only set it once the price, end date and
 * checkout are all live; an end date must be real and must not restart.
 */
export type ChristmasOffer = {
  /** The direct answer: what it is, the price, the real end date. */
  summary: string
  /** Button label and destination, such as a `/dashboard?buyPlan=` link. */
  ctaLabel: string
  ctaHref: string
  /** Each term on its own line. */
  terms: string[]
  /** Answer to "What happens after the offer?" */
  afterOffer: string
}

const CHRISTMAS_PACK_HREF = `${DASHBOARD_CTA.login}?next=${encodeURIComponent(`${CHRISTMAS_CTA_HREF}&buyPlan=christmas`)}`

/** The 2026 offer: the Christmas Pack. After its end date the page says so and keeps showing the regular packs. */
export const CHRISTMAS_OFFER: ChristmasOffer | null = {
  summary: `The Christmas Pack: ${CHRISTMAS_PLAN.credits} credits for ${CHRISTMAS_PLAN.priceDisplay}, enough for ${
    CHRISTMAS_PLAN.credits / FEATURE_CREDIT_COSTS.familyPortrait.credits
  } studio family portraits, a portrait for every household on your list. On sale until ${CHRISTMAS_PACK_ENDS_LABEL}.`,
  ctaLabel: "Get the Christmas Pack",
  ctaHref: CHRISTMAS_PACK_HREF,
  terms: [
    `${CHRISTMAS_PLAN.credits} credits for ${CHRISTMAS_PLAN.priceDisplay}, paid once. Nothing renews.`,
    `On sale until ${CHRISTMAS_PACK_ENDS_LABEL}. The end date will not be extended.`,
    "Credits never expire, so anything left over can be used after Christmas.",
    "Credits work on every tool, at the costs shown on the pricing page.",
    "Local tax may be added at checkout, depending on your country.",
  ],
  afterOffer:
    "The Christmas Pack is removed after 24 December. The Starter, Value and Family packs stay on sale, and credits you have already bought never expire.",
}

export const CHRISTMAS_OFFER_PAGE_URL = "https://bringback.pro/christmas-offer"
