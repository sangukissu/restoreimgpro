/**
 * Positioning and honest product copy used across marketing pages.
 * Keep claims factual; do not invent user counts, ratings, or retention promises.
 */

export const BRAND = {
  name: "BringBack",
  legalName: "BringBack",
  domain: "bringback.pro",
  url: "https://bringback.pro",
  supportEmail: "support@bringback.pro",
  twitter: "https://x.com/AINotSoSmart",
  trustpilot: "https://www.trustpilot.com/review/bringback.pro",
} as const

export const POSITIONING = {
  category:
    "The family-photo preservation workspace: restore damage, reunite people, and pass the story on.",
  publicPromise: "Restore, reunite, and preserve the family photos that matter.",
  supportingPromise:
    "Repair old photos, bring family members into one picture, and add subtle motion to the faces you miss.",
} as const

export const PAGE_H1 = {
  home: "Restore, reunite, and preserve your family photos.",
  restoration: "Repair old photos while keeping their original character.",
  animation: "Add a subtle smile or movement to an old photo.",
  familyPortrait: "Bring separate family photos into one natural portrait.",
  addPerson: "Add a person to an existing photo.",
  removePerson: "Remove an unwanted person and rebuild the background.",
  colorize: "Colorize a black-and-white photo only when you choose to.",
  denoise: "Remove noise and grain from old or scanned photos.",
} as const

export const DASHBOARD_CTA = {
  restore: "/dashboard/restore",
  animate: "/dashboard/animate",
  familyPortrait: "/dashboard/family-portrait",
  addPerson: "/dashboard/add-person",
  removePerson: "/dashboard/remove-person",
  login: "/login",
  pricing: "/pricing",
} as const

/** Honest privacy language — do not promise 30-minute deletion until the full pipeline meets it. */
export const PRIVACY_COPY = {
  short:
    "Photos are processed securely for the feature you request. Results stay in My Media while you use your account, and the photos you upload are deleted after 30 days. We do not use your family photos to train general-purpose AI models.",
  faq:
    "We process uploads to deliver the feature you requested (restore, animate, reunite, etc.). Results stay in My Media while you use your account, so you can download them later; after 3 months without a visit we email you, and a week later we delete them. The photos you upload are deleted after 30 days, and you can delete anything yourself at any time from My Media. Third-party processors (hosting, payments, AI inference) handle data only as needed to run the service. See our Privacy Policy for processors and retention details.",
  noZeroRetention:
    "We do not claim zero retention. Uploads are kept 30 days; results stay while you use your account.",
} as const

export const LIMITATIONS_COPY = {
  faces:
    "When facial detail is missing, damaged, or very low resolution, AI may reconstruct plausible features rather than recover the exact original face. Always compare the result to the original before sharing or printing.",
  colorize:
    "AI color is an interpretation, not historical proof of original colors. Prefer restore-only when you want to keep black-and-white or sepia character.",
  identity:
    "If a result does not look like the person you remember, do not force a download—adjust inputs, try again, or keep the original.",
} as const

import urlPolicy from "@/config/url-policy.json"

/** Feature URLs retired via config/url-policy.json (derived directly from SSOT to prevent drift). */
export const CONSOLIDATED_FEATURE_SLUGS = Object.keys(urlPolicy.retiredKeywordPaths)
  .filter((path) => path.startsWith("/features/"))
  .map((path) => path.replace("/features/", ""))

export const CONSOLIDATED_APP_SLUGS = Object.keys(urlPolicy.retiredKeywordPaths)
  .filter((path) => path.startsWith("/app/"))
  .map((path) => path.replace("/app/", ""))
