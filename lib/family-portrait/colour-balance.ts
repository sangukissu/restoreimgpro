/**
 * Brings a family portrait's skin back to the colour of the customer's own photos. GPT Image 2.6 pushes skin toward
 * red: studio portraits came back 5 to 7% redder against green and blue than the family's phone photos, even with a
 * colour line in the prompt (29 Nov 2026, "everyone turned red"). So after each render the skin in the portrait is
 * measured, compared with the skin the browser measured in the photos, and one gain per channel moves it back.
 *
 * Careful on purpose: it only takes red away, never adds it; no channel moves more than 8%; brightness stays the
 * same; and scenes lit by warm light (sunset, fire, lamps) are left alone, since there the warmth is the light.
 * No server-only imports: the browser measures the photos with the same code the server uses on the portrait.
 */

/** Mean red over green and red over blue of the skin in a picture. */
export type SkinTone = { rg: number; rb: number }

/** Skin-coloured pixels must make up at least this share of the ones looked at, or the picture has too little skin. */
const MIN_SKIN_SHARE = 0.002
/** The most any channel is moved. */
const MAX_GAIN = 1.08
/** Differences smaller than this are left alone. */
const TOLERANCE = 1.01

/**
 * Mean R/G and R/B of the pixels whose colour falls in the usual skin range (YCbCr), looking at every `step`th pixel
 * of RGB or RGBA data. Null when there is too little skin to say.
 */
export function skinTone(data: ArrayLike<number>, channels: number, step = 1): SkinTone | null {
  let r = 0
  let g = 0
  let b = 0
  let n = 0
  let seen = 0
  for (let i = 0; i + 2 < data.length; i += channels * step) {
    const R = data[i]
    const G = data[i + 1]
    const B = data[i + 2]
    seen++
    const y = 0.299 * R + 0.587 * G + 0.114 * B
    const cb = 128 - 0.168736 * R - 0.331264 * G + 0.5 * B
    const cr = 128 + 0.5 * R - 0.418688 * G - 0.081312 * B
    if (cb > 77 && cb < 127 && cr > 133 && cr < 173 && y > 60 && y < 235) {
      r += R
      g += G
      b += B
      n++
    }
  }
  if (n < 50 || n < seen * MIN_SKIN_SHARE || g === 0 || b === 0) return null
  return { rg: r / g, rb: r / b }
}

/** Reads a skin tone from untrusted JSON: two plausible ratios, or null. */
export function parseSkinTone(raw: unknown): SkinTone | null {
  const v = raw as { rg?: unknown; rb?: unknown } | null
  const rg = Number(v?.rg)
  const rb = Number(v?.rb)
  return Number.isFinite(rg) && Number.isFinite(rb) && rg > 0.8 && rg < 2.5 && rb > 0.8 && rb < 3.5 ? { rg, rb } : null
}

/** The average of several photos' skin tones, or null if none had enough skin. */
export function averageSkinTone(tones: (SkinTone | null)[]): SkinTone | null {
  const known = tones.filter((t): t is SkinTone => !!t)
  if (known.length === 0) return null
  return {
    rg: known.reduce((sum, t) => sum + t.rg, 0) / known.length,
    rb: known.reduce((sum, t) => sum + t.rb, 0) / known.length,
  }
}

/**
 * Red, green and blue gains that bring the portrait's skin to the photos', or null when the portrait is not redder
 * than the photos by more than the tolerance. Green and blue rise only where the portrait is too red against them,
 * by at most 8%; then all three are scaled so brightness stays the same, which takes a little red away.
 */
export function balanceGains(portrait: SkinTone, photos: SkinTone): [number, number, number] | null {
  const green = Math.min(MAX_GAIN, Math.max(1, portrait.rg / photos.rg))
  const blue = Math.min(MAX_GAIN, Math.max(1, portrait.rb / photos.rb))
  if (green < TOLERANCE && blue < TOLERANCE) return null
  const brightness = 0.299 + 0.587 * green + 0.114 * blue
  return [1 / brightness, green / brightness, blue / brightness]
}

/** Multiplies every pixel of RGB or RGBA data by the gains, in place. Alpha is left as it is. */
export function applyGains(data: Uint8Array | Uint8ClampedArray, channels: number, gains: [number, number, number]) {
  const [gr, gg, gb] = gains
  for (let i = 0; i + 2 < data.length; i += channels) {
    data[i] = Math.min(255, Math.round(data[i] * gr))
    data[i + 1] = Math.min(255, Math.round(data[i + 1] * gg))
    data[i + 2] = Math.min(255, Math.round(data[i + 2] * gb))
  }
}

/** Light that warms skin on purpose (a sunset, a fire, lamps): those scenes keep their warmth. */
export function isWarmLight(lighting: string): boolean {
  return /\b(warm|golden|sun|sunset|fire|lamp|lamps|candle|candles|chandelier)\b/i.test(lighting)
}
