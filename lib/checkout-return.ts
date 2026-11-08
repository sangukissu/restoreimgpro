import { sanitizeAuthDestination } from "./auth/redirect"

export const DEFAULT_CHECKOUT_RETURN_PATH = "/dashboard/restore"

const MAX_RETURN_PATH_LENGTH = 1024
const PARSE_BASE = "https://bringback.local"

/**
 * Query params owned by the checkout round trip. They are stripped from the page the buyer
 * left so a second purchase never carries the first one's status back with it.
 * `payment_id` and `status` are the ones Dodo appends to the return URL.
 */
const CHECKOUT_QUERY_PARAMS = ["payment", "checkout", "attempt", "buyPlan", "payment_id", "status"]

/**
 * Reduces a client-supplied path to a same-origin page under /dashboard/.
 * Anything else, including /admin, the bare /dashboard redirect and encoded path tricks, falls
 * back to Restore.
 */
export function sanitizeCheckoutReturnPath(value: unknown): string {
  if (typeof value !== "string" || value.length > MAX_RETURN_PATH_LENGTH) {
    return DEFAULT_CHECKOUT_RETURN_PATH
  }
  if (/[\u0000-\u001f\u007f]/.test(value)) return DEFAULT_CHECKOUT_RETURN_PATH

  const safe = sanitizeAuthDestination(value, DEFAULT_CHECKOUT_RETURN_PATH)
  const parsed = new URL(safe, PARSE_BASE)
  if (!parsed.pathname.startsWith("/dashboard/") || parsed.pathname === "/dashboard/") {
    return DEFAULT_CHECKOUT_RETURN_PATH
  }
  if (/%(2f|5c|2e)/i.test(parsed.pathname)) return DEFAULT_CHECKOUT_RETURN_PATH

  return `${parsed.pathname}${parsed.search}`
}

function withCheckoutParams(appUrl: string, returnPath: string, params: Record<string, string>) {
  const url = new URL(returnPath, appUrl)
  url.hash = ""
  for (const name of CHECKOUT_QUERY_PARAMS) url.searchParams.delete(name)
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value)
  return url.toString()
}

export function buildCheckoutSuccessUrl(appUrl: string, returnPath: string) {
  return withCheckoutParams(appUrl, returnPath, { payment: "success" })
}

export function buildCheckoutCancelUrl(appUrl: string, returnPath: string, attemptId: string) {
  return withCheckoutParams(appUrl, returnPath, { checkout: "cancelled", attempt: attemptId })
}
