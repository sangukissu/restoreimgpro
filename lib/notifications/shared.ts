/**
 * Dashboard notifications, shared by the customer's inbox, the API and admin. No server-only imports.
 *
 * Three kinds, always told apart by who they come from:
 *   message       Harvansh from BringBack. Every one-to-one admin email is mirrored as one, plus "Send a message".
 *                 Can be replied to.
 *   account       Your account. Credits added, citing the report they answer when there is one. Can be replied to.
 *   announcement  BringBack news, sent to a group. One-way, with an optional button.
 * Notifications never send email; only an admin email creates one.
 */

export type NotificationKind = "message" | "account" | "announcement"

/** Fired in the browser when something may have created a notification (a new finished result), so the inbox looks again. */
export const NOTIFICATIONS_REFRESH_EVENT = "bringback:notifications-refresh"

/** A frozen copy of what the customer reported, shown as "You told us: ..." in the notification. */
export type ReportSnapshot = {
  kind: "result" | "help" | "job"
  tool: string | null
  toolLabel: string | null
  /** Their own words when they wrote some, else the reason they picked. */
  quote: string | null
  at: string
}

export type CustomerNotification = {
  id: string
  kind: NotificationKind
  title: string
  body: string
  creditsAdded: number | null
  report: ReportSnapshot | null
  actionLabel: string | null
  actionHref: string | null
  imagePath: string | null
  createdAt: string
  lastActivityAt: string
  read: boolean
  /** Shown once as a card at the top of the dashboard. */
  card: boolean
}

export type NotificationReply = { id: string; author: "customer" | "admin"; body: string; createdAt: string }

export type NotificationList = { items: CustomerNotification[]; unread: number; card: CustomerNotification | null }

export const SENDER_NAME = "Harvansh"
export const MAX_REPLY_LENGTH = 1000
export const MAX_REPLIES_PER_DAY = 20

export function canReply(kind: NotificationKind) {
  return kind !== "announcement"
}

/** Who a notification is from, as the inbox shows it. */
export function originOf(kind: NotificationKind) {
  if (kind === "message") return `${SENDER_NAME} from BringBack`
  if (kind === "account") return "Your account"
  return "BringBack news"
}

/** Dashboard pages a "Try again" button can open, by tool key. */
export const TOOL_PATHS: Record<string, string> = {
  restore: "/dashboard/restore",
  family_portrait: "/dashboard/family-portrait",
  add_person: "/dashboard/add-person",
  remove_person: "/dashboard/remove-person",
  animate: "/dashboard/animate",
}

export const MY_MEDIA_PATH = "/dashboard/my-media"

/** Buttons and images may only point inside the site: a single leading slash, no scheme, no "//". */
export function isSafeInternalPath(value: unknown): value is string {
  return typeof value === "string" && value.length <= 200 && /^\/[A-Za-z0-9][A-Za-z0-9/_\-.?=&#%]*$/.test(value) && !value.includes("//")
}

/** "Nov 18" style date for report references. */
export function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

/** "About your report, Nov 18" / "About your message, Nov 18" / "About your family portrait, Nov 18". */
export function reportTag(report: ReportSnapshot) {
  const what = report.kind === "help" ? "your message" : report.kind === "job" && report.toolLabel ? `your ${report.toolLabel.toLowerCase()}` : "your report"
  return `About ${what}, ${shortDate(report.at)}`
}
