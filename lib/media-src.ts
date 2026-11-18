/** A stored image key or URL, as something an <img> can load (private R2 keys go through the image proxy). */
export function imageSrc(value?: string | null): string | null {
  if (!value) return null
  return value.startsWith("images/") || value.startsWith("inputs/") ? `/api/image-proxy?key=${encodeURIComponent(value)}` : value
}

/** A stored video key or URL, as something a <video> can load (R2 keys go through the video proxy). */
export function videoSrc(value?: string | null): string | null {
  if (!value) return null
  return /^https?:\/\//.test(value) ? value : `/api/video-proxy?key=${encodeURIComponent(value)}`
}
