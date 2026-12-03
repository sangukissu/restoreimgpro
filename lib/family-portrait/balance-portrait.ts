import { decode, encode } from "fast-png"
import { applyGains, balanceGains, skinTone, type SkinTone } from "./colour-balance"

/**
 * Balances a finished portrait PNG against the skin tone of the customer's photos (see colour-balance.ts). Returns
 * the new PNG and the gains used, or null when nothing needed changing or the image isn't one it can read
 * (8-bit RGB or RGBA only). Pure JavaScript, so it runs in the Worker.
 */
export function balancePortrait(png: Uint8Array, photos: SkinTone): { png: Uint8Array; gains: [number, number, number] } | null {
  const image = decode(png)
  if (image.depth !== 8 || (image.channels !== 3 && image.channels !== 4) || image.palette) return null
  const data = image.data as Uint8Array
  // Every other pixel is plenty for a mean over thousands of skin pixels.
  const portrait = skinTone(data, image.channels, 2)
  if (!portrait) return null
  const gains = balanceGains(portrait, photos)
  if (!gains) return null
  applyGains(data, image.channels, gains)
  return { png: encode({ width: image.width, height: image.height, data, depth: 8, channels: image.channels }), gains }
}
