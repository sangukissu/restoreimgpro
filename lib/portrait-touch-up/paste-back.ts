import { decode, encode } from "fast-png"
import type { HeadBox } from "@/lib/family-portrait/close-up"
import { applyGains, balanceGains, skinTone } from "@/lib/family-portrait/colour-balance"

/**
 * Puts the people GPT redrew back onto the original portrait, so a touch-up can't change anyone the customer didn't mark.
 *
 * GPT re-renders the whole picture: in the 3 Dec 2026 tests the people it was told to leave alone stayed in place
 * (0 px shift) but every pixel changed a little (the other faces by 15-35 levels), and a redrawn head can move, grow or
 * turn. So each marked person is pasted back whole (head, hair, neck, shoulders and body, from one render, so the new
 * head always fits its body), and every other person's face is cut out of the paste, so their faces stay exactly as
 * they were; only clothes or hair of theirs that overlap the marked person can change a little (owner, 3 Dec 2026).
 * When the other faces aren't known (the customer marked by hand because none were found), only the marked heads are
 * pasted, with a wide margin, since nothing would keep a neighbour's face out of a whole-person region.
 * Every edge fades over about 40 px, where the two pictures already agree, so it leaves no seam. If the fade band differs
 * from the original more than the rest of the picture does (GPT moved a head out of its region), GPT's whole picture
 * is used instead, so the moved head doesn't leave a seam.
 *
 * Nothing here fails a touch-up: GPT's picture is always delivered, pasted or whole (owner, 10 Dec 2026). A check for
 * left-over red marks counted a red top as marks and threw away 11 good touch-ups for one customer, each one a paid
 * render given back for another try. If the picture can't be read or isn't the portrait's size, it is used as it came.
 * Pure JavaScript (fast-png), so it runs in the Worker. 8-bit RGB or RGBA only.
 */

export type PasteChecks = {
  /** Mean difference (0-255) between the original and GPT's picture in the fade bands. */
  seam: number
  /** The same outside every region: how much GPT changed the parts it was told to leave alone. */
  outside: number
}

/** The picture to keep. png is null when GPT's own file should be used as it came ("as_is"). */
export type PasteResult =
  | { png: Uint8Array; mode: "pasted" | "full"; checks: PasteChecks }
  | { png: null; mode: "as_is"; reason: "unreadable" | "size" }

type Picture = { width: number; height: number; channels: number; data: Uint8Array }

function read(png: Uint8Array): Picture | null {
  try {
    const image = decode(png)
    if (image.depth !== 8 || (image.channels !== 3 && image.channels !== 4) || image.palette) return null
    return { width: image.width, height: image.height, channels: image.channels, data: image.data as Uint8Array }
  } catch {
    return null
  }
}

/**
 * A rounded rectangle in pixels, and the part of it inside the picture. The shape itself may run past the frame, so a
 * person cut off by the bottom edge is pasted right down to it instead of fading out just above it.
 */
type Region = { cx: number; cy: number; hw: number; hh: number; radius: number; x0: number; y0: number; x1: number; y1: number }

type Margins = { side: number; top: number; bottom: number }

function regionFor(box: HeadBox, width: number, height: number, feather: number, grow: (w: number, h: number) => Margins): Region {
  const [t, l, b, r] = box
  const top = (t / 1000) * height
  const left = (l / 1000) * width
  const bottom = (b / 1000) * height
  const right = (r / 1000) * width
  const m = grow(right - left, bottom - top)
  const x0 = left - m.side
  const x1 = right + m.side
  const y0 = top - m.top
  const y1 = bottom + m.bottom
  const hw = (x1 - x0) / 2
  const hh = (y1 - y0) / 2
  return {
    cx: x0 + hw,
    cy: y0 + hh,
    hw,
    hh,
    radius: Math.min(feather * 2, hw, hh),
    x0: Math.max(0, Math.floor(x0)),
    y0: Math.max(0, Math.floor(y0)),
    x1: Math.min(width, Math.ceil(x1)),
    y1: Math.min(height, Math.ceil(y1)),
  }
}

/** Just the head: hair and a moved head both run wider than the box, and long hair runs down past the chin. */
const headMargins = (w: number, h: number): Margins => ({ side: Math.max(50, 0.35 * w), top: Math.max(50, 0.3 * h), bottom: Math.max(60, 0.7 * h) })

/** The whole person: shoulders run about a head wide on each side, and the body about 3.5 heads down (or off the frame). */
const personMargins = (w: number, h: number): Margins => ({ side: Math.max(60, 0.9 * w), top: Math.max(50, 0.3 * h), bottom: Math.max(120, 3.5 * h) })

/** Another person's face, kept as it was: the face box and a little hairline, plus the fade, so the fade ends outside it. */
const keepMargins = (fade: number) => (w: number, h: number): Margins => ({
  side: fade + Math.max(12, 0.08 * w),
  top: fade + Math.max(12, 0.12 * h),
  bottom: fade + Math.max(12, 0.06 * h),
})

/** True when two 0-1000 boxes are the same person: either one's centre lies inside the other. */
function samePerson(a: HeadBox, b: HeadBox): boolean {
  const within = (box: HeadBox, y: number, x: number) => y >= box[0] && y <= box[2] && x >= box[1] && x <= box[3]
  return within(a, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2) || within(b, (a[0] + a[2]) / 2, (a[1] + a[3]) / 2)
}

/** How far inside the rounded region a pixel is, as 0 (at or past the edge) to 1 (a full fade inside). */
function inside(region: Region, x: number, y: number, feather: number): number {
  const qx = Math.abs(x - region.cx) - (region.hw - region.radius)
  const qy = Math.abs(y - region.cy) - (region.hh - region.radius)
  const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - region.radius
  const t = Math.min(1, Math.max(0, -outside / feather))
  return t * t * (3 - 2 * t)
}

/**
 * The original portrait PNG, GPT's redrawn PNG (same size), the heads that were marked, and every face found in the
 * portrait (0-1000 boxes; the marked ones among them are skipped), or null when the faces aren't known. Returns the
 * picture to keep, never a failure.
 */
export function pasteBack(originalPng: Uint8Array, redrawnPng: Uint8Array, heads: HeadBox[], faces: HeadBox[] | null = null): PasteResult {
  const original = read(originalPng)
  const redrawn = read(redrawnPng)
  if (!original || !redrawn) return { png: null, mode: "as_is", reason: "unreadable" }
  if (original.width !== redrawn.width || original.height !== redrawn.height) return { png: null, mode: "as_is", reason: "size" }
  const { width, height } = original
  const oc = original.channels
  const rc = redrawn.channels

  // GPT warms skin again on every render: bring its picture back to the original's skin colour first, so the pasted
  // heads match the people around them.
  const target = skinTone(original.data, oc, 2)
  const current = skinTone(redrawn.data, rc, 2)
  const gains = target && current ? balanceGains(current, target) : null
  if (gains) applyGains(redrawn.data, rc, gains)

  const feather = Math.max(24, Math.round(0.022 * Math.max(width, height)))
  const wholePeople = faces !== null
  const regions = heads.map((head) => regionFor(head, width, height, feather, wholePeople ? personMargins : headMargins))
  const keepFade = Math.max(12, Math.round(feather * 0.6))
  const kept = (faces ?? [])
    .filter((face) => !heads.some((head) => samePerson(head, face)))
    .map((face) => regionFor(face, width, height, keepFade, keepMargins(keepFade)))
  const alphaAt = (x: number, y: number) => {
    let a = 0
    for (const region of regions) {
      if (x < region.x0 || x >= region.x1 || y < region.y0 || y >= region.y1) continue
      a = Math.max(a, inside(region, x, y, feather))
      if (a >= 1) break
    }
    if (a <= 0) return 0
    for (const region of kept) {
      if (x < region.x0 || x >= region.x1 || y < region.y0 || y >= region.y1) continue
      a *= 1 - inside(region, x, y, keepFade)
      if (a <= 0) return 0
    }
    return a
  }

  const out = new Uint8Array(original.data)
  let seamSum = 0
  let seamCount = 0
  const touched = new Uint8Array(width * height)
  for (const region of regions) {
    for (let y = region.y0; y < region.y1; y++) {
      for (let x = region.x0; x < region.x1; x++) {
        const p = y * width + x
        if (touched[p]) continue
        touched[p] = 1
        const a = alphaAt(x, y)
        if (a <= 0) continue
        const o = p * oc
        const r = p * rc
        const R = redrawn.data[r]
        const G = redrawn.data[r + 1]
        const B = redrawn.data[r + 2]
        if (a < 0.95) {
          seamSum += (Math.abs(R - original.data[o]) + Math.abs(G - original.data[o + 1]) + Math.abs(B - original.data[o + 2])) / 3
          seamCount++
        }
        out[o] = Math.round(original.data[o] * (1 - a) + R * a)
        out[o + 1] = Math.round(original.data[o + 1] * (1 - a) + G * a)
        out[o + 2] = Math.round(original.data[o + 2] * (1 - a) + B * a)
      }
    }
  }

  // How much GPT changed everything outside the heads, from every 5th pixel.
  let outsideSum = 0
  let outsideCount = 0
  for (let p = 0; p < width * height; p += 5) {
    if (touched[p]) continue
    const o = p * oc
    const r = p * rc
    outsideSum += (Math.abs(redrawn.data[r] - original.data[o]) + Math.abs(redrawn.data[r + 1] - original.data[o + 1]) + Math.abs(redrawn.data[r + 2] - original.data[o + 2])) / 3
    outsideCount++
  }

  const checks: PasteChecks = {
    seam: seamCount ? seamSum / seamCount : 0,
    outside: outsideCount ? outsideSum / outsideCount : 0,
  }
  if (checks.seam <= Math.max(16, checks.outside * 1.6)) {
    return { mode: "pasted", png: encode({ width, height, data: out, depth: 8, channels: oc }), checks }
  }
  // GPT moved a head further than the region allows: its whole picture, so the moved head leaves no seam.
  return { mode: "full", png: encode({ width, height, data: redrawn.data, depth: 8, channels: rc }), checks }
}

/** Width and height from a PNG's header, without decoding it. Null if it isn't a PNG. */
export function pngSize(bytes: Uint8Array): { width: number; height: number } | null {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
  if (bytes.length < 24 || signature.some((v, i) => bytes[i] !== v)) return null
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  return { width: view.getUint32(16), height: view.getUint32(20) }
}
