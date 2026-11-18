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

/** The handed-over photo as a file, once. Null when there isn't one or it couldn't be fetched. */
export async function takeHandedOffPhoto(): Promise<File | null> {
  let url: string | null = null
  try {
    url = sessionStorage.getItem(KEY)
    sessionStorage.removeItem(KEY)
  } catch {
    return null
  }
  if (!url || !/^https:\/\//i.test(url)) return null
  try {
    const response = await fetch(url, { cache: "no-store" })
    if (!response.ok) return null
    const blob = await response.blob()
    const type = /^image\/(jpe?g|png|webp)$/i.test(blob.type) ? blob.type : "image/jpeg"
    const extension = type.split("/")[1].replace("jpeg", "jpg")
    return new File([blob], `bringback-photo.${extension}`, { type, lastModified: Date.now() })
  } catch {
    return null
  }
}
