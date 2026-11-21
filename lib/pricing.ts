/**
 * Single source of truth for public pricing, credit packs, and per-feature costs.
 * Checkout still loads live plan rows from the database; these values must stay
 * aligned with production payment_plans (4 / 20 / 60 credits, plus the 150-credit Christmas Pack
 * while it is on sale).
 */

export const SITE_URL = "https://bringback.pro" as const

export type CreditFeatureKey =
  | "restore"
  | "colorize"
  | "denoise"
  | "familyPortrait"
  | "addPerson"
  | "removePerson"
  | "animate"
  | "santaCamera"

export const FEATURE_CREDIT_COSTS: Record<
  CreditFeatureKey,
  { credits: number; label: string; notes?: string }
> = {
  restore: { credits: 1, label: "Photo restoration" },
  colorize: { credits: 1, label: "Colorize black-and-white photo" },
  denoise: { credits: 1, label: "Denoise / degrain photo" },
  familyPortrait: { credits: 2, label: "Studio family portrait" },
  addPerson: { credits: 2, label: "Add person to photo" },
  removePerson: { credits: 2, label: "Remove person from photo" },
  animate: { credits: 10, label: "Photo animation" },
  santaCamera: { credits: 10, label: "Santa Camera clip", notes: "Includes one free redo" },
}

export type PlanTier = "starter" | "pro" | "family" | "christmas"

export interface PublicPlan {
  tier: PlanTier
  /** Display name shown on marketing pages */
  name: string
  /** Short badge (e.g. Most Popular) */
  badge: string
  priceUsd: number
  priceDisplay: string
  credits: number
  description: string
  /** Honest feature equivalents for this credit amount */
  equivalents: string[]
  /** Whether this pack can fund at least one animation (10 credits) */
  includesAnimation: boolean
  ctaLabel: string
  schemaName: string
}

export const PUBLIC_PLANS: PublicPlan[] = [
  {
    tier: "starter",
    name: "Restoration Starter",
    badge: "One-time payment",
    priceUsd: 4.99,
    priceDisplay: "$4.99",
    credits: 4,
    description:
      "Low-risk way to restore a few important photos. Not enough credits for animation.",
    equivalents: [
      "Up to 4 photo restorations",
      "OR up to 2 studio family portraits ",
      "OR up to 2 add/remove person edits",
      "Does not include animation",
    ],
    includesAnimation: false,
    ctaLabel: "Start with restorations",
    schemaName: "BringBack Restoration Starter",
  },
  {
    tier: "pro",
    name: "Value Pack",
    badge: "Up to 10 portraits",
    priceUsd: 9.99,
    priceDisplay: "$9.99",
    credits: 20,
    description:
      "Enough credits for restorations plus animation or family reunions.",
    equivalents: [
      "Up to 20 photo restorations",
      "OR up to 2 photo animations",
      "OR up to 10 studio family portraits",
      "OR up to 10 add/remove person edits",
    ],
    includesAnimation: true,
    ctaLabel: "Bring memories to life",
    schemaName: "BringBack Value Pack",
  },
  {
    tier: "family",
    name: "Family Pack",
    badge: "Best Value",
    priceUsd: 24.99,
    priceDisplay: "$24.99",
    credits: 60,
    description:
      "For whole albums and multi-person projects.",
    equivalents: [
      "Up to 60 photo restorations",
      "OR up to 6 photo animations",
      "OR up to 30 studio family portraits",
      "OR up to 30 add/remove person edits",
    ],
    includesAnimation: true,
    ctaLabel: "Preserve family history",
    schemaName: "BringBack Family Pack",
  },
]

export const STARTER_PLAN = PUBLIC_PLANS[0]
export const PRO_PLAN = PUBLIC_PLANS[1]
export const FAMILY_PLAN = PUBLIC_PLANS[2]

/**
 * Christmas Pack: on sale until 24 Dec 2026, 11:59 pm US Pacific time, then gone for good this year.
 * The end date is real and must not move or restart. After it, /api/payment-plans hides the row and
 * checkout refuses it; archive the Dodo product too.
 */
export const CHRISTMAS_PACK_ENDS_AT = "2026-12-25T07:59:59Z"
export const CHRISTMAS_PACK_ENDS_LABEL = "24 December, 11:59 pm Pacific time"
export const CHRISTMAS_PLAN_ID = "christmas-plan"

export const CHRISTMAS_PLAN: PublicPlan = {
  tier: "christmas",
  name: "Christmas Pack",
  badge: "Best Value",
  priceUsd: 49.99,
  priceDisplay: "$49.99",
  credits: 150,
  description: "A portrait for every household on your list. On sale until 24 December only.",
  equivalents: [
    "Up to 75 studio family portraits",
    "OR up to 150 photo restorations",
    "OR up to 15 photo animations",
    "OR up to 75 add/remove person edits",
  ],
  includesAnimation: true,
  ctaLabel: "Get the Christmas Pack",
  schemaName: "BringBack Christmas Pack",
}

export function isChristmasPackOnSale(now: number = Date.now()): boolean {
  return now <= Date.parse(CHRISTMAS_PACK_ENDS_AT)
}

/** The packs on sale right now, smallest first. */
export function plansOnSale(now: number = Date.now()): PublicPlan[] {
  if (!isChristmasPackOnSale(now)) return PUBLIC_PLANS
  // While the Christmas Pack is on sale it is the cheapest per credit, so "Best Value" belongs to it alone.
  return [
    ...PUBLIC_PLANS.map((plan) => (plan.tier === "family" ? { ...plan, badge: "Whole albums" } : plan)),
    CHRISTMAS_PLAN,
  ]
}

/** What one studio family portrait (2 credits) costs on a pack, e.g. "$0.83". */
export function pricePerPortrait(priceUsd: number, credits: number): string {
  return `$${((priceUsd / credits) * FEATURE_CREDIT_COSTS.familyPortrait.credits).toFixed(2)}`
}

/** What one photo animation (10 credits) costs on a pack, e.g. "$5.00". */
export function pricePerAnimation(priceUsd: number, credits: number): string {
  return `$${((priceUsd / credits) * FEATURE_CREDIT_COSTS.animate.credits).toFixed(2)}`
}

export function pricePerCredit(priceUsd: number, credits: number): string {
  return `$${(priceUsd / credits).toFixed(2)}`
}

/** Lowest public offer price for schema Offer blocks */
export const LOWEST_OFFER_PRICE = STARTER_PLAN.priceUsd.toFixed(2)

export function formatCredits(n: number): string {
  return n === 1 ? "1 credit" : `${n} credits`
}

export function featureCostLine(key: CreditFeatureKey): string {
  const f = FEATURE_CREDIT_COSTS[key]
  return `${f.label}: ${formatCredits(f.credits)}`
}

export function planEquivalentsForSchema(): string[] {
  return PUBLIC_PLANS.flatMap((p) =>
    p.equivalents.map((e) => `${p.name} (${p.priceDisplay}, ${p.credits} credits): ${e}`)
  )
}

/** Schema.org Offer list derived from PUBLIC_PLANS */
export function schemaOffers() {
  // Permanent packs only: these offers are baked into static pages, which would outlive the Christmas Pack.
  return PUBLIC_PLANS.map((plan) => ({
    "@type": "Offer" as const,
    name: plan.schemaName,
    url: `${SITE_URL}/pricing`,
    priceCurrency: "USD",
    price: plan.priceUsd.toFixed(2),
    description: `${plan.credits} credits. ${plan.equivalents.join(" ")}`,
    eligibleRegion: {
      "@type": "Place" as const,
      name: "Worldwide",
    },
  }))
}
