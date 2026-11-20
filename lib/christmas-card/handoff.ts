import { trackEvent } from "@/lib/analytics"

/**
 * Carries a finished result from a dashboard tool into the card maker. Only the photo's address
 * travels, in this tab's session storage, so nothing outside this site can put a photo there.
 */
const KEY = "bringback-card-photo"

/** Cards are only offered while people are making them: 1 November to 31 December. */
export function cardSeasonOpen(date = new Date()) {
  const month = date.getMonth()
  return month === 10 || month === 11
}

export function handPhotoToCardMaker(url: string, tool: string) {
  try {
    sessionStorage.setItem(KEY, url)
  } catch {
    // Storage blocked: the card maker still opens, and they can add the photo themselves.
  }
  trackEvent("make_card_clicked", { tool })
  window.location.href = "/christmas-card-maker"
}

export function hasHandedOffPhoto() {
  try {
    return Boolean(sessionStorage.getItem(KEY))
  } catch {
    return false
  }
}

function isAllowedPhotoUrl(url: string) {
  // Same-origin relative paths (e.g. /api/image-proxy?key=...), rejecting protocol-relative //urls.
  if (/^\/(?!\/)/.test(url)) return true
  try {
    const parsed = new URL(url)
    if (parsed.protocol === "https:") return true
    return typeof window !== "undefined" && parsed.origin === window.location.origin
  } catch {
    return false
  }
}

/** The handed-over photo as a file, once. Null when there isn't one or it couldn't be fetched. */
export async function takeHandedOffPhoto(): Promise<File | null> {
  let url: string | null = null
  try {
    url = sessionStorage.getItem(KEY)?.trim() ?? null
    sessionStorage.removeItem(KEY)
  } catch {
    return null
  }
  if (!url || !isAllowedPhotoUrl(url)) return null
  try {
    const response = await fetch(url, { cache: "no-store", credentials: "same-origin" })
    if (!response.ok) return null
    const blob = await response.blob()
    if (!blob.size) return null
    const rawType = (blob.type || response.headers.get("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase()
    if (rawType && !rawType.startsWith("image/") && rawType !== "application/octet-stream") {
      return null
    }
    const normalized = rawType === "image/jpg" ? "image/jpeg" : rawType
    const type = /^image\/(jpeg|png|webp)$/.test(normalized) ? normalized : "image/jpeg"
    const extension = type.split("/")[1].replace("jpeg", "jpg")
    return new File([blob], `bringback-photo.${extension}`, { type, lastModified: Date.now() })
  } catch {
    return null
  }
}
