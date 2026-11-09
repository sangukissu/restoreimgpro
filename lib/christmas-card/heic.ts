import { loadImage } from "./photo"

/** Windows and some Android pickers leave the type empty, so the file name counts too. */
const HEIC_TYPE = /^image\/hei[cf](-sequence)?$/i
const HEIC_NAME = /\.hei[cf]$/i

export const PHOTO_ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"

export const isHeic = (file: File) => HEIC_TYPE.test(file.type) || HEIC_NAME.test(file.name)

async function browserCanOpen(file: File) {
  const url = URL.createObjectURL(file)
  try {
    await loadImage(url)
    return true
  } catch {
    return false
  } finally {
    URL.revokeObjectURL(url)
  }
}

/**
 * Returns something this browser can draw. Safari opens iPhone photos itself. Everywhere else they
 * are converted to JPEG on the device, and the converter (over 1 MB) loads only when it's needed.
 */
export async function readablePhoto(file: File): Promise<Blob> {
  if (!isHeic(file) || (await browserCanOpen(file))) return file
  const { default: heic2any } = await import("heic2any")
  const converted = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 })
  return Array.isArray(converted) ? converted[0] : converted
}
