/**
 * Customer reviews: the words and limits shared by the review form, the API and admin.
 *
 * The question asks what they'd tell someone else, not about one photo: asked about a photo, people review
 * the photo ("lovely result"). Asked for advice, they describe the service, which is what a visitor reads.
 */

export const REVIEW_QUESTION = "What would you tell someone who's thinking about using BringBack?"
export const REVIEW_HINT = "For example: what you used it for, what you were worried about, and how it turned out."
export const REVIEW_INVITE_TITLE = "Would you help others find BringBack?"
export const REVIEW_INVITE_BODY = "A few honest words from you help other families decide. It takes a minute."

export const MAX_REVIEW_LENGTH = 1500
export const MIN_REVIEW_LENGTH = 10
export const MAX_REVIEW_NAME_LENGTH = 60
export const MAX_REVIEW_COUNTRY_LENGTH = 60

/** The rules for asking. A customer is asked only with at least this many results... */
export const MIN_RESULTS_TO_ASK = 2
/** ...the dashboard message comes from this many results... */
export const MIN_RESULTS_FOR_MESSAGE = 3
/** ...and never if more than this share of everything they made was rated down. */
export const MAX_DISLIKE_SHARE = 0.3

/** The site shows the section only once this many reviews are approved. */
export const MIN_REVIEWS_TO_SHOW = 3

export const REVIEW_PAGE_PATH = "/dashboard/review"

export type ReviewSource = "thumbs_up" | "message"
export type ReviewStatus = "waiting" | "approved" | "hidden"

/** What the site shows for one approved review. */
export type PublicReview = { id: string; quote: string; name: string | null; country: string | null; month: string }

export function cleanReviewText(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ").trim().slice(0, max) : ""
}
