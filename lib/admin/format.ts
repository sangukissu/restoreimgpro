import type { AuditRow } from "./types"

export function formatMoney(cents: number, currency = "USD") {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(cents / 100)
  } catch {
    return `${currency} ${(cents / 100).toFixed(2)}`
  }
}

export function formatDate(iso: string | null | undefined) {
  if (!iso) return "—"
  return (
    new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    }) + " UTC"
  )
}

/** "Nov 19, 2:09 AM" in UTC, the same clock Dodo uses. The year shows only when it isn't this year. */
export function shortDate(iso: string | null | undefined, now = Date.now()) {
  if (!iso) return "—"
  const d = new Date(iso)
  const sameYear = d.getUTCFullYear() === new Date(now).getUTCFullYear()
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  })
}

export function timeAgo(iso: string | null | undefined, now = Date.now()) {
  if (!iso) return "never"
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000))
  if (seconds < 60) return "just now"
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 48) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 60) return `${days}d ago`
  if (days < 730) return `${Math.round(days / 30)}mo ago`
  return `${Math.round(days / 365)}y ago`
}

export function shortId(id: string) {
  return id.slice(0, 8)
}

export function newIdempotencyKey() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n.toLocaleString()} ${n === 1 ? one : many}`
}

/** One plain sentence for each audit entry. */
export function describeAudit(row: AuditRow) {
  const d = row.details as Record<string, unknown>
  const text = (key: string) => (typeof d[key] === "string" ? (d[key] as string) : "")
  const num = (key: string) => (typeof d[key] === "number" ? (d[key] as number) : 0)
  switch (row.action) {
    case "credits.add":
      return `Added ${plural(num("amount"), "credit")}, ${num("before")} to ${num("after")}. ${text("reason")}`
    case "credits.remove":
      return `Removed ${plural(num("amount"), "credit")}, ${num("before")} to ${num("after")}. ${text("reason")}`
    case "credits.set":
      return `Set balance to ${num("after")}, was ${num("before")}. ${text("reason")}`
    case "email.send":
      return `Email "${text("subject")}" ${text("outcome") || "started"}`
    case "email.test":
      return `Test of "${text("subject")}" ${text("outcome") || "started"}`
    case "email.group":
      return `Group email "${text("subject")}" to ${text("segment")}: ${num("sent")} sent, ${num("failed")} failed`
    case "email.auto":
      return `Automatic email "${text("subject")}": ${num("sent")} sent, ${num("failed")} failed`
    case "photos.viewed":
      return `Viewed ${plural(num("count"), "photo")}${text("scope") ? ` (${text("scope")})` : ""}`
    case "photo.opened":
      return "Opened a photo at full size"
    case "touch_up.given":
      return `Gave 1 portrait touch-up (extra ${num("before")} to ${num("after")})`
    case "media.expired":
      return `Results deleted after 3 months without a visit (${plural(num("rows"), "item")})`
    case "retention.run": {
      const r = d as {
        mode?: string
        uploads?: { rows?: number; files?: number }
        warnings?: { due?: number; sent?: number }
        expired?: { due?: number; deleted?: number }
        stoppedEarly?: boolean
        errors?: string[]
      }
      const counting = r.mode !== "delete"
      const extras = [
        r.stoppedEarly ? "stopped early" : null,
        Array.isArray(r.errors) && r.errors.length > 0 ? `${plural(r.errors.length, "error")}: ${r.errors[0]}` : null,
      ].filter(Boolean)
      return `${counting ? "Retention check (counting only, nothing deleted)" : "Retention cleanup"}: uploads of ${r.uploads?.rows ?? 0} jobs (${r.uploads?.files ?? 0} files), ${counting ? `${r.warnings?.due ?? 0} warnings due` : `${r.warnings?.sent ?? 0} warnings sent`}, ${counting ? `${r.expired?.due ?? 0} accounts due` : `${r.expired?.deleted ?? 0} accounts cleared`}${extras.length ? ` · ${extras.join(" · ")}` : ""}`
    }
    case "photos.sent":
      return `Sent ${plural(num("count"), "photo")} to their My Media${Array.isArray(d.kinds) && d.kinds.length ? ` (${(d.kinds as string[]).join(", ")})` : ""}`
    case "case.done":
      return `Marked done: ${text("ref")}`
    case "case.reopened":
      return `Reopened: ${text("ref")}`
    case "account.delete":
      return `Deleted account ${text("email")}: ${text("outcome") || "started"}. ${text("reason")}`
    default:
      return row.action
  }
}
