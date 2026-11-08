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

export const CHRISTMAS_OFFER: ChristmasOffer | null = null

export const CHRISTMAS_OFFER_PAGE_URL = "https://bringback.pro/christmas-offer"
