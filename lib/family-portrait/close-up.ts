/**
 * Closer views for the family portrait. A person photographed full-length or from across the room is a small part
 * of their photo, and those are the faces customers reported as changed or blended with a relative (27 Nov 2026: in
 * an 8-person portrait the three sent as close selfies kept their faces, the five sent from further away did not).
 * So the photo check reports where each head is, the browser cuts a closer view of anyone small in their photo from
 * the original file (before the upload is shrunk), and it goes to the model in place of the photo: one image per
 * person, since every image sent costs and the full photo shows nothing more of them that the portrait uses.
 *
 * The closer view runs from the head to the waist, upright 3:4, never a tight face: GPT draws a head at the size it
 * fills in its reference, and with nothing below the chin it guesses the body. A family that sent only tight selfies
 * got children's heads as big as their parents' and a father with someone else's build (24 Nov 2026). Head to waist
 * is also all a portrait shows: 86% of 70 portraits from 15 to 27 Nov stopped at the waist or higher.
 * No server-only imports: the browser crops, the API checks, and the test harness uses the same numbers.
 */

/** Where a head is in its photo: [top, left, bottom, right], each 0 to 1000 of the photo's height or width. */
export type HeadBox = [number, number, number, number]

/**
 * The closer view is this many head-heights tall: a little space above the hair, the head, and the body down to
 * about the waist (an adult's waist is about three head-heights below the top of the head, a child's a little less).
 */
const VIEW_HEADS_TALL = 3.4
/** Space above the hair, in head-heights. */
const VIEW_HEADROOM = 0.3
/** Width over height: upright 3:4, wide enough for the shoulders and arms. */
const VIEW_ASPECT = 3 / 4
/** Only cut a closer view when it is at most this share of the photo's height; a bigger one only repeats the photo. */
const VIEW_MAX_SHARE = 0.7
/**
 * Closer views are drawn between these heights, so a small figure still arrives as a clear picture, but never
 * enlarged more than twice: a figure cut from a small photo has no more detail to give, only blur.
 */
const VIEW_MIN_HEIGHT = 640
const VIEW_MAX_HEIGHT = 1344
const VIEW_MAX_ENLARGE = 2
/** A photo that ends this many head-heights below the top of the head or sooner shows only the head and shoulders. */
const HEAD_AND_SHOULDERS_HEADS = 2.2

/** Reads a head box from untrusted JSON. Null unless it is four numbers in order inside the photo. */
export function parseHeadBox(raw: unknown): HeadBox | null {
  if (!Array.isArray(raw) || raw.length !== 4) return null
  const [top, left, bottom, right] = raw.map((n) => Math.round(Number(n)))
  if (![top, left, bottom, right].every((n) => Number.isFinite(n) && n >= 0 && n <= 1000)) return null
  if (bottom - top < 10 || right - left < 10) return null
  return [top, left, bottom, right]
}

/**
 * True when the photo stops around the chest, so it says nothing about the person's height or build: a selfie or a
 * tight head shot. Roughly: the bottom edge is less than about one more head below the chin.
 */
export function onlyHeadAndShoulders(head: HeadBox): boolean {
  const [top, , bottom] = head
  return top + (bottom - top) * HEAD_AND_SHOULDERS_HEADS > 1000
}

export interface CloserView {
  /** Pixel rectangle to cut from the photo. */
  x: number
  y: number
  width: number
  height: number
  /** Size to draw it at. */
  outputWidth: number
  outputHeight: number
}

/**
 * The upright rectangle to cut from a photo of `width` x `height` pixels for a head-to-waist view of the person whose
 * head is `head`, or null when they already fill much of the photo (a selfie, a waist-up shot) and a closer view
 * would only repeat it.
 */
export function closerView(head: HeadBox, width: number, height: number): CloserView | null {
  const [top, left, bottom, right] = head
  const headH = ((bottom - top) / 1000) * height
  const headW = ((right - left) / 1000) * width
  // Shoulders are about two heads wide, so a wide head (big hair, a hat) makes the view bigger too.
  const viewH = Math.round(Math.max(headH * VIEW_HEADS_TALL, (headW * 2.4) / VIEW_ASPECT))
  if (viewH > height * VIEW_MAX_SHARE || viewH < 32) return null
  const viewW = Math.min(width, Math.round(viewH * VIEW_ASPECT))

  const cx = ((left + right) / 2000) * width
  const x = Math.round(Math.min(Math.max(cx - viewW / 2, 0), width - viewW))
  const y = Math.round(Math.min(Math.max((top / 1000) * height - headH * VIEW_HEADROOM, 0), height - viewH))
  const outputHeight = Math.round(Math.min(VIEW_MAX_HEIGHT, Math.max(viewH, Math.min(VIEW_MIN_HEIGHT, viewH * VIEW_MAX_ENLARGE))))
  const outputWidth = Math.round((outputHeight * viewW) / viewH)
  return { x, y, width: viewW, height: viewH, outputWidth, outputHeight }
}
