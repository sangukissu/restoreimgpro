/*
 * The particle engine behind the generation stage. Every scene is built from the family's own photo: the photo is
 * cut into a grid of small chips, each chip is a piece of the real picture, and the chips come apart and go back
 * together. At rest the chips sit exactly in place, so the photo reads as a photo; in motion they read as pixels.
 *
 *   restore   the faded print blows apart from one edge and lands back clear, the sweep turning each cycle
 *   portrait  separate prints swirl into one shared print
 *   add       the person's photo streams into the family photo and settles there
 *   remove    the painted area lifts off as dust and the gap fills in from its surroundings
 *   animate   the photo breathes with depth while a wave of light runs through it, frame by frame
 *   hug       the two photos unravel, wrap around each other and meet
 *
 * Chips are drawn straight from offscreen copies of the photo with drawImage, so no pixels are ever read back and
 * photos from other origins work. The one exception is the fill colour for "remove", which falls back to a blur.
 */

export type SceneKind = "restore" | "portrait" | "add" | "remove" | "animate" | "hug"

export type Rect = { x: number; y: number; w: number; h: number }

export type Env = {
  /** Canvas size in CSS pixels. */
  W: number
  H: number
  dpr: number
  /** Where the photos sit; particles may fly outside it, across the whole canvas. */
  region: Rect
  imgs: HTMLImageElement[]
  mask: HTMLImageElement | null
  small: boolean
}

export type Painter = {
  draw(ctx: CanvasRenderingContext2D, t: number): void
  /** A settled moment shown when motion is reduced. */
  rest: number
}

type Tile = {
  /** Home in the final layout (top-left, CSS px). */
  x: number
  y: number
  /** Home in the starting layout. */
  ax: number
  ay: number
  /** Source in its sheet, CSS px. */
  sx: number
  sy: number
  k: number
  r1: number
  r2: number
  r3: number
  /** A per-scene scalar: edge feather, depth, distance to the mask centre… */
  e: number
  p: number
}

/* ── maths ─────────────────────────────────────────────────────────────── */

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
const c01 = (v: number) => clamp(v, 0, 1)
const smooth = (v: number) => {
  const p = c01(v)
  return p * p * (3 - 2 * p)
}
const inOut = (v: number) => {
  const p = c01(v)
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
}
const outCubic = (v: number) => 1 - Math.pow(1 - c01(v), 3)
/** 0 → 1 → 0, flat at both ends. */
const bell = (v: number) => {
  const s = Math.sin(Math.PI * c01(v))
  return s * s
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ratioOf = (img: HTMLImageElement) => img.naturalWidth / img.naturalHeight || 4 / 3

export function seeded(seed: number) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
type Rand = () => number

/* ── layout ────────────────────────────────────────────────────────────── */

function fitBox(ratio: number, maxW: number, maxH: number) {
  let w = maxW
  let h = w / ratio
  if (h > maxH) {
    h = maxH
    w = h * ratio
  }
  return { w, h }
}

/** Chip size so a photo of this area splits into about `target` chips. */
const cellFor = (area: number, target: number) => clamp(Math.round(Math.sqrt(area / target)), 3, 9)

const snap = (v: number, cs: number) => Math.max(cs, Math.floor(v / cs) * cs)

function place(cx: number, cy: number, w: number, h: number, cs: number): Rect {
  const sw = snap(w, cs)
  const sh = snap(h, cs)
  return { x: Math.round(cx - sw / 2), y: Math.round(cy - sh / 2), w: sw, h: sh }
}

function outsideRounded(x: number, y: number, w: number, h: number, r: number) {
  const dx = x < r ? r - x : x > w - r ? x - (w - r) : 0
  const dy = y < r ? r - y : y > h - r ? y - (h - r) : 0
  return dx * dx + dy * dy > r * r
}

function grid(r: Rect, cs: number, rand: Rand, radius = 0, k = 0): Tile[] {
  const out: Tile[] = []
  for (let y = 0; y < r.h; y += cs) {
    for (let x = 0; x < r.w; x += cs) {
      if (radius > 0 && outsideRounded(x + cs / 2, y + cs / 2, r.w, r.h, radius)) continue
      out.push({ x: r.x + x, y: r.y + y, ax: r.x + x, ay: r.y + y, sx: x, sy: y, k, r1: rand(), r2: rand(), r3: rand(), e: 0, p: 0 })
    }
  }
  return out
}

/* ── sheets: offscreen copies of a photo, in one of a few looks ─────────── */

type Look = "plain" | "aged" | "clear"

function canvasOf(w: number, h: number) {
  const c = document.createElement("canvas")
  c.width = Math.max(1, Math.ceil(w))
  c.height = Math.max(1, Math.ceil(h))
  return c
}

function drawCover(g: CanvasRenderingContext2D, img: CanvasImageSource & { naturalWidth?: number; naturalHeight?: number; width: number; height: number }, w: number, h: number, focusY = 0.5) {
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  const ir = iw / ih
  const r = w / h
  let sw = iw
  let sh = ih
  let sx = 0
  let sy = 0
  if (ir > r) {
    sw = ih * r
    sx = (iw - sw) / 2
  } else {
    sh = iw / r
    sy = (ih - sh) * focusY
  }
  g.drawImage(img, sx, sy, sw, sh, 0, 0, w, h)
}

function makeSheet(img: HTMLImageElement, w: number, h: number, dpr: number, look: Look, rand: Rand, focusY = 0.5) {
  const c = canvasOf(w * dpr, h * dpr)
  const g = c.getContext("2d")!
  g.imageSmoothingQuality = "high"
  const W = c.width
  const H = c.height

  if (look === "aged") {
    // Soften first: a small copy scaled back up, the way an old print loses its edges.
    const soft = canvasOf(W / 2.4, H / 2.4)
    const sg = soft.getContext("2d")!
    sg.imageSmoothingQuality = "high"
    drawCover(sg, img, soft.width, soft.height, focusY)
    g.drawImage(soft, 0, 0, W, H)
    g.globalCompositeOperation = "saturation"
    g.fillStyle = "rgba(128,128,128,0.92)"
    g.fillRect(0, 0, W, H)
    g.globalCompositeOperation = "multiply"
    g.fillStyle = "rgb(236,206,158)"
    g.fillRect(0, 0, W, H)
    g.globalCompositeOperation = "source-over"
    g.fillStyle = "rgba(170,146,114,0.4)"
    g.fillRect(0, 0, W, H)
    const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.75)
    vg.addColorStop(0, "rgba(40,28,16,0)")
    vg.addColorStop(1, "rgba(40,28,16,0.5)")
    g.fillStyle = vg
    g.fillRect(0, 0, W, H)
    const specks = Math.round((W * H) / (dpr * dpr) / 700)
    for (let i = 0; i < specks; i++) {
      const s = (0.4 + rand() * 1.3) * dpr
      g.fillStyle = `rgba(255,246,230,${0.15 + rand() * 0.4})`
      g.fillRect(rand() * W, rand() * H, s, s)
    }
    g.strokeStyle = "rgba(255,244,226,0.2)"
    g.lineWidth = 0.7 * dpr
    for (let i = 0; i < 4; i++) {
      const x = rand() * W
      g.beginPath()
      g.moveTo(x, rand() * H * 0.3)
      g.lineTo(x + (rand() - 0.5) * 16 * dpr, H * (0.6 + rand() * 0.4))
      g.stroke()
    }
  } else {
    drawCover(g, img, W, H, focusY)
    if (look === "clear") {
      // A touch more contrast and colour: the print as it looked the day it was made.
      g.globalCompositeOperation = "soft-light"
      g.globalAlpha = 0.42
      drawCover(g, img, W, H, focusY)
      g.globalAlpha = 1
      g.globalCompositeOperation = "source-over"
    }
  }
  return c
}

/** A heavy blur of a sheet, by scaling it down and back up. */
function blurSheet(src: HTMLCanvasElement) {
  const tiny = canvasOf(src.width / 18, src.height / 18)
  const tg = tiny.getContext("2d")!
  tg.imageSmoothingQuality = "high"
  tg.drawImage(src, 0, 0, tiny.width, tiny.height)
  const out = canvasOf(src.width, src.height)
  const og = out.getContext("2d")!
  og.imageSmoothingQuality = "high"
  og.drawImage(tiny, 0, 0, out.width, out.height)
  return out
}

/** A copy whose edges fade out in an oval, so a pasted photo melts into the one under it. */
function featherSheet(src: HTMLCanvasElement) {
  const out = canvasOf(src.width, src.height)
  const g = out.getContext("2d")!
  g.drawImage(src, 0, 0)
  g.globalCompositeOperation = "destination-in"
  const W = out.width
  const H = out.height
  g.translate(W / 2, H / 2)
  g.scale(W / 2, H / 2)
  const rg = g.createRadialGradient(0, 0, 0.55, 0, 0, 1)
  rg.addColorStop(0, "rgba(0,0,0,1)")
  rg.addColorStop(1, "rgba(0,0,0,0)")
  g.fillStyle = rg
  g.fillRect(-1, -1, 2, 2)
  return out
}

/* ── drawing ───────────────────────────────────────────────────────────── */

function roundedPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

function whole(ctx: CanvasRenderingContext2D, sheet: HTMLCanvasElement, x: number, y: number, w: number, h: number, radius: number) {
  if (radius > 0) {
    ctx.save()
    roundedPath(ctx, x, y, w, h, radius)
    ctx.clip()
    ctx.drawImage(sheet, x, y, w, h)
    ctx.restore()
  } else {
    ctx.drawImage(sheet, x, y, w, h)
  }
}

function chip(ctx: CanvasRenderingContext2D, sheet: HTMLCanvasElement, dpr: number, t: Tile, cs: number, x: number, y: number, scale: number) {
  const s = cs * scale
  const o = (cs - s) / 2
  // The extra half pixel closes hairline seams between neighbours at fractional device pixels.
  ctx.drawImage(sheet, t.sx * dpr, t.sy * dpr, cs * dpr, cs * dpr, x + o, y + o, s + 0.5, s + 0.5)
}

/** Paper behind a print, with its shadow. */
function paper(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, alpha: number, pad = 4) {
  if (alpha <= 0.003) return
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.shadowColor = "rgba(0,0,0,0.55)"
  ctx.shadowBlur = 34
  ctx.shadowOffsetY = 16
  ctx.fillStyle = "#f3efe8"
  roundedPath(ctx, x - pad, y - pad, w + pad * 2, h + pad * 2, 7)
  ctx.fill()
  ctx.restore()
}

function bloom(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) {
  if (a <= 0.003 || r <= 0) return
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, `rgba(255,214,170,${0.5 * a})`)
  g.addColorStop(0.45, `rgba(205,105,40,${0.2 * a})`)
  g.addColorStop(1, "rgba(205,105,40,0)")
  ctx.globalCompositeOperation = "lighter"
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
  ctx.globalCompositeOperation = "source-over"
}

/** Warm sparks where chips land, gathered during a pass and drawn in one go. */
class Sparks {
  private v: number[] = []
  add(x: number, y: number, a: number) {
    if (a > 0.02) this.v.push(x, y, a)
  }
  flush(ctx: CanvasRenderingContext2D, cs: number) {
    if (!this.v.length) return
    ctx.globalCompositeOperation = "lighter"
    const pad = cs * 0.15
    for (let i = 0; i < this.v.length; i += 3) {
      ctx.fillStyle = `rgba(255,196,140,${Math.min(0.5, this.v[i + 2] * 0.55)})`
      ctx.fillRect(this.v[i] - pad, this.v[i + 1] - pad, cs + pad * 2, cs + pad * 2)
    }
    ctx.globalCompositeOperation = "source-over"
    this.v.length = 0
  }
}

function bezier(a: number, c: number, b: number, t: number) {
  const m = 1 - t
  return m * m * a + 2 * m * t * c + t * t * b
}

/* ── scenes ────────────────────────────────────────────────────────────── */

const RADIUS = 12

function restore(env: Env, rand: Rand): Painter {
  const { region: R, dpr } = env
  const img = env.imgs[0]
  const box = fitBox(ratioOf(img), R.w * 0.96, R.h)
  const cs = cellFor(box.w * box.h, env.small ? 2300 : 3800)
  const r = place(R.x + R.w / 2, R.y + R.h / 2, box.w, box.h, cs)
  const aged = makeSheet(img, r.w, r.h, dpr, "aged", rand)
  const clear = makeSheet(img, r.w, r.h, dpr, "clear", rand)
  const tiles = grid(r, cs, rand, RADIUS)
  const sparks = new Sparks()
  const reach = Math.max(r.w, r.h)

  const L = 7.4
  const START = 0.5
  const SPREAD = 1.5
  const SETTLED = START + SPREAD + 0.35 + 2.6 + 0.45
  // → ↘ ← ↑ : the sweep turns each cycle so the loop never feels like a replay.
  const SWEEPS = [0, Math.PI * 0.25, Math.PI, -Math.PI * 0.5]

  const draw = (ctx: CanvasRenderingContext2D, t: number) => {
    const cycle = Math.floor(t / L)
    const u = t - cycle * L
    const a = SWEEPS[cycle % SWEEPS.length]
    const dx = Math.cos(a)
    const dy = Math.sin(a)

    // The empty frame stays while the photo is away.
    ctx.strokeStyle = "rgba(255,240,220,0.08)"
    ctx.lineWidth = 1
    roundedPath(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, RADIUS)
    ctx.stroke()

    if (u < START) return whole(ctx, aged, r.x, r.y, r.w, r.h, RADIUS)
    if (u > SETTLED) {
      whole(ctx, clear, r.x, r.y, r.w, r.h, RADIUS)
      bloom(ctx, r.x + r.w / 2, r.y + r.h / 2, reach * 0.7, 0.5 * bell((u - SETTLED + 0.45) / 1.6))
      const back = smooth((u - (L - 1.0)) / 0.85)
      if (back > 0) {
        ctx.globalAlpha = back
        whole(ctx, aged, r.x, r.y, r.w, r.h, RADIUS)
        ctx.globalAlpha = 1
      }
      return
    }

    let wx = dx * 0.75 + 0.25
    let wy = dy * 0.75 - 0.7
    const wl = Math.hypot(wx, wy) || 1
    wx /= wl
    wy /= wl
    const px = -wy
    const py = wx
    const p0 = Math.min(0, r.w * dx) + Math.min(0, r.h * dy)
    const span = Math.max(0, r.w * dx) + Math.max(0, r.h * dy) - p0 || 1

    for (const tl of tiles) {
      const p = ((tl.sx + cs / 2) * dx + (tl.sy + cs / 2) * dy - p0) / span
      const s = u - (START + p * SPREAD + tl.r1 * 0.35)
      const F = 2.0 + tl.r2 * 0.6
      if (s <= 0) {
        chip(ctx, aged, dpr, tl, cs, tl.x, tl.y, 1)
        continue
      }
      if (s >= F) {
        chip(ctx, clear, dpr, tl, cs, tl.x, tl.y, 1)
        const since = s - F
        if (since < 0.45) sparks.add(tl.x, tl.y, (1 - since / 0.45) * 0.45)
        continue
      }
      const g = s / F
      const A = bell(Math.pow(g, 0.82))
      const mag = (0.22 + tl.r3 * 0.5) * reach
      const sw = Math.sin(g * Math.PI * 2 + tl.r1 * 6.28) * (16 + tl.r2 * 34) + Math.sin(tl.y * 0.045 + u * 1.6) * 10
      const x = tl.x + (wx * mag + px * sw) * A
      const y = tl.y + (wy * mag + py * sw) * A
      chip(ctx, g < 0.5 ? aged : clear, dpr, tl, cs, x, y, 1 - 0.62 * A)
      if (g > 0.85) sparks.add(x, y, ((g - 0.85) / 0.15) * 0.35)
    }
    sparks.flush(ctx, cs)
  }
  return { draw, rest: SETTLED + 0.5 }
}

function portrait(env: Env, rand: Rand): Painter {
  const { region: R, dpr, W } = env
  const imgs = env.imgs.slice(0, 4)
  const n = imgs.length
  const ch0 = Math.min(R.h * 0.84, (R.w * 0.96) / n / 0.8)
  const cs = cellFor(n * ch0 * ch0 * 0.8, env.small ? 2200 : 3400)
  const ch = snap(ch0, cs)
  const cw = snap(ch0 * 0.8, cs)
  const cx = R.x + R.w / 2
  const cy = R.y + R.h / 2
  const top = Math.round(cy - ch / 2)
  const gap = n > 1 ? clamp((W - 24 - n * cw) / (n - 1), 6, cw * 0.5) : 0
  const ax0 = cx - (n * cw + (n - 1) * gap) / 2
  const bx0 = Math.round(cx - (n * cw) / 2)
  const A = imgs.map((_, i) => ({ x: Math.round(ax0 + i * (cw + gap)), y: top + Math.round((i % 2 ? -1 : 1) * ch * (n > 1 ? 0.07 : 0)) }))
  const B = imgs.map((_, i) => ({ x: bx0 + i * cw, y: top }))
  const sheets = imgs.map((img) => makeSheet(img, cw, ch, dpr, "plain", rand, 0.35))
  const tiles: Tile[] = []
  imgs.forEach((_, i) => {
    for (const tl of grid({ x: B[i].x, y: B[i].y, w: cw, h: ch }, cs, rand, 0, i)) {
      tl.ax = tl.x - B[i].x + A[i].x
      tl.ay = tl.y - B[i].y + A[i].y
      tiles.push(tl)
    }
  })
  const sparks = new Sparks()

  const L = 8.6
  const HOLD = 1.0
  const LANDED = HOLD + (n - 1) * 0.14 + 0.55 + 2.6 + 0.3
  const RET = 7.0
  const span = n * cw

  const draw = (ctx: CanvasRenderingContext2D, t: number) => {
    const u = t % L
    const onePrint = smooth((u - (LANDED - 0.4)) / 0.5) * (1 - smooth((u - RET) / 0.3))
    const prints = 1 - smooth((u - HOLD) / 0.35) + smooth((u - (RET + 0.5)) / 0.6)

    bloom(ctx, cx, cy, Math.max(span, ch) * 0.8, onePrint * 0.9)
    paper(ctx, bx0, top, span, ch, onePrint, 5)

    if (u < HOLD || u >= RET) {
      imgs.forEach((_, i) => {
        const e = u < HOLD ? 1 : inOut((u - RET - i * 0.06) / 1.1)
        const x = lerp(B[i].x, A[i].x, e)
        const y = lerp(B[i].y, A[i].y, e)
        paper(ctx, x, y, cw, ch, Math.min(1, prints))
        whole(ctx, sheets[i], x, y, cw, ch, 0)
      })
      return
    }
    if (u > LANDED) {
      imgs.forEach((_, i) => whole(ctx, sheets[i], B[i].x, B[i].y, cw, ch, 0))
      return
    }
    for (const tl of tiles) {
      const d = HOLD + tl.k * 0.14 + tl.r1 * 0.55
      const F = 2.1 + tl.r2 * 0.5
      if (u < d) {
        chip(ctx, sheets[tl.k], dpr, tl, cs, tl.ax, tl.ay, 1)
        continue
      }
      if (u >= d + F) {
        chip(ctx, sheets[tl.k], dpr, tl, cs, tl.x, tl.y, 1)
        if (u - d - F < 0.4) sparks.add(tl.x, tl.y, (1 - (u - d - F) / 0.4) * 0.4)
        continue
      }
      const g = (u - d) / F
      const e = inOut(g)
      // Each photo swirls round the centre on its own side before it lands.
      const vx = tl.ax - cx
      const vy = tl.ay - cy
      const th = (tl.k % 2 ? -1 : 1) * 1.75
      const c = Math.cos(th)
      const s = Math.sin(th)
      const kx = cx + (vx * c - vy * s) * 0.6 + (tl.r3 - 0.5) * cw * 0.5
      const ky = cy + (vx * s + vy * c) * 0.6 + (tl.r1 - 0.5) * ch * 0.3
      const x = bezier(tl.ax, kx, tl.x, e)
      const y = bezier(tl.ay, ky, tl.y, e)
      chip(ctx, sheets[tl.k], dpr, tl, cs, x, y, 1 - 0.5 * bell(g))
      if (g > 0.85) sparks.add(x, y, ((g - 0.85) / 0.15) * 0.45)
    }
    sparks.flush(ctx, cs)
  }
  return { draw, rest: (LANDED + RET) / 2 }
}

function add(env: Env, rand: Rand): Painter {
  const { region: R, dpr, W } = env
  const [base, person] = env.imgs
  const wide = R.w > 460
  const bb = fitBox(ratioOf(base), R.w * (wide ? 0.8 : 0.94), R.h * (wide ? 1 : 0.88))
  const cs = cellFor(bb.w * bb.h, env.small ? 2400 : 3800)
  const r = place(R.x + R.w / 2 - (wide ? R.w * 0.07 : 0), R.y + R.h / 2 + (wide ? 0 : R.h * 0.06), bb.w, bb.h, cs)
  const baseSheet = makeSheet(base, r.w, r.h, dpr, "plain", rand)

  if (!person) {
    return {
      draw: (ctx, t) => {
        whole(ctx, baseSheet, r.x, r.y, r.w, r.h, RADIUS)
        bloom(ctx, r.x + r.w * 0.66, r.y + r.h / 2, r.h * 0.6, 0.4 + 0.3 * Math.sin(t * 1.4))
      },
      rest: 0,
    }
  }

  const ch = snap(r.h * 0.52, cs)
  const cw = snap(ch * 0.8, cs)
  const bx = clamp(Math.round(r.x + r.w * 0.68 - cw / 2), r.x + cs, r.x + r.w - cw - cs)
  const by = Math.round(r.y + r.h * 0.52 - ch / 2)
  const ax = Math.round(Math.min(W - cw - 14, r.x + r.w - cw * 0.3))
  const ay = Math.round(Math.max(10, r.y - ch * 0.2))
  const pSheet = makeSheet(person, cw, ch, dpr, "plain", rand, 0.3)
  const pSoft = featherSheet(pSheet)
  const tiles = grid({ x: bx, y: by, w: cw, h: ch }, cs, rand)
  const dirx = bx - ax
  const diry = by - ay
  const dl = Math.hypot(dirx, diry) || 1
  for (const tl of tiles) {
    tl.ax = tl.x - bx + ax
    tl.ay = tl.y - by + ay
    const nx = (tl.sx + cs / 2) / cw - 0.5
    const ny = (tl.sy + cs / 2) / ch - 0.5
    tl.e = 1 - smooth((Math.hypot(nx / 0.5, ny / 0.5) - 0.55) / 0.45)
    // Chips nearest the family photo leave first.
    tl.p = 1 - c01(((tl.sx + cs / 2) * dirx + (tl.sy + cs / 2) * diry) / dl / Math.hypot(cw, ch) + 0.5)
  }
  const sparks = new Sparks()

  const L = 7.4
  const HOLD = 1.0
  const LANDED = HOLD + 0.8 + 0.3 + 1.95 + 0.45
  const OUT = 5.7
  const BACK = 6.5
  const mx = (ax + bx) / 2
  const my = (ay + by) / 2

  const draw = (ctx: CanvasRenderingContext2D, t: number) => {
    const u = t % L
    whole(ctx, baseSheet, r.x, r.y, r.w, r.h, RADIUS)
    bloom(ctx, bx + cw / 2, by + ch / 2, Math.max(cw, ch) * 1.1, 0.75 * bell((u - 2.7) / 2.2))

    if (u < HOLD || u >= BACK) {
      const f = u < HOLD ? 1 : smooth((u - BACK) / 0.7)
      const lift = (1 - f) * -10
      paper(ctx, ax, ay + lift, cw, ch, f, 3)
      ctx.globalAlpha = f
      whole(ctx, pSheet, ax, ay + lift, cw, ch, 0)
      ctx.globalAlpha = 1
      return
    }
    paper(ctx, ax, ay, cw, ch, 1 - smooth((u - HOLD) / 0.35), 3)
    if (u > LANDED) {
      const f = 1 - smooth((u - OUT) / 0.7)
      if (f > 0) {
        ctx.globalAlpha = f
        whole(ctx, pSoft, bx, by, cw, ch, 0)
        ctx.globalAlpha = 1
      }
      return
    }
    for (const tl of tiles) {
      const d = HOLD + tl.p * 0.8 + tl.r1 * 0.3
      const F = 1.5 + tl.r2 * 0.45
      if (u < d) {
        chip(ctx, pSheet, dpr, tl, cs, tl.ax, tl.ay, 1)
        continue
      }
      if (u >= d + F) {
        ctx.globalAlpha = tl.e
        chip(ctx, pSheet, dpr, tl, cs, tl.x, tl.y, 1)
        ctx.globalAlpha = 1
        if (u - d - F < 0.4) sparks.add(tl.x, tl.y, (1 - (u - d - F) / 0.4) * 0.35 * tl.e)
        continue
      }
      const g = (u - d) / F
      const e = inOut(g)
      const kx = mx + (tl.r3 - 0.5) * cw * 0.8
      const ky = my - R.h * (0.22 + tl.r3 * 0.2)
      const x = bezier(tl.ax, kx, tl.x, e)
      const y = bezier(tl.ay, ky, tl.y, e)
      ctx.globalAlpha = lerp(1, tl.e, e)
      chip(ctx, pSheet, dpr, tl, cs, x, y, 1 - 0.5 * bell(g))
      ctx.globalAlpha = 1
      if (g > 0.85) sparks.add(x, y, ((g - 0.85) / 0.15) * 0.4 * tl.e)
    }
    sparks.flush(ctx, cs)
  }
  return { draw, rest: (LANDED + OUT) / 2 }
}

function remove(env: Env, rand: Rand): Painter {
  const { region: R, dpr } = env
  const img = env.imgs[0]
  const box = fitBox(ratioOf(img), R.w * 0.96, R.h)
  const cs = cellFor(box.w * box.h, env.small ? 2600 : 4200)
  const r = place(R.x + R.w / 2, R.y + R.h / 2, box.w, box.h, cs)
  const base = makeSheet(img, r.w, r.h, dpr, "plain", rand)
  const cols = r.w / cs
  const rows = r.h / cs

  // Which chips the painted mask covers. The mask is stretched over the photo, as the brush drew it.
  let cells: Uint8Array | null = null
  if (env.mask) {
    try {
      const mc = canvasOf(cols, rows)
      const mg = mc.getContext("2d", { willReadFrequently: true })!
      mg.drawImage(env.mask, 0, 0, cols, rows)
      const d = mg.getImageData(0, 0, cols, rows).data
      const out = new Uint8Array(cols * rows)
      let any = 0
      for (let i = 0; i < cols * rows; i++) {
        if (d[i * 4 + 3] > 40) {
          out[i] = 1
          any++
        }
      }
      if (any) cells = out
    } catch {
      cells = null
    }
  }
  if (!cells) {
    cells = new Uint8Array(cols * rows)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const nx = (x + 0.5) / cols - 0.5
        const ny = (y + 0.5) / rows - 0.48
        if ((nx / 0.2) ** 2 + (ny / 0.32) ** 2 <= 1) cells[y * cols + x] = 1
      }
    }
  }
  const m = cells

  // What fills the gap: each chip takes the colours of the nearest untouched chips around it.
  let fill: HTMLCanvasElement
  try {
    const fc = canvasOf(cols, rows)
    const fg = fc.getContext("2d", { willReadFrequently: true })!
    fg.drawImage(img, 0, 0, cols, rows)
    const id = fg.getImageData(0, 0, cols, rows)
    const d = id.data
    const src = new Uint8ClampedArray(d)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x
        if (!m[i]) continue
        let rr = 0
        let gg = 0
        let bb = 0
        let ww = 0
        const take = (j: number, dist: number) => {
          const w = 1 / dist
          rr += src[j * 4] * w
          gg += src[j * 4 + 1] * w
          bb += src[j * 4 + 2] * w
          ww += w
        }
        let l = x - 1
        while (l >= 0 && m[y * cols + l]) l--
        if (l >= 0) take(y * cols + l, x - l)
        let rt = x + 1
        while (rt < cols && m[y * cols + rt]) rt++
        if (rt < cols) take(y * cols + rt, rt - x)
        let up = y - 1
        while (up >= 0 && m[up * cols + x]) up--
        if (up >= 0) take(up * cols + x, y - up)
        let dn = y + 1
        while (dn < rows && m[dn * cols + x]) dn++
        if (dn < rows) take(dn * cols + x, dn - y)
        d[i * 4] = ww ? rr / ww : 120
        d[i * 4 + 1] = ww ? gg / ww : 112
        d[i * 4 + 2] = ww ? bb / ww : 104
        d[i * 4 + 3] = 255
      }
    }
    // Two box-blur passes over the filled cells only, so the patch reads as smooth surroundings, not a mosaic.
    for (let pass = 0; pass < 2; pass++) {
      const prev = new Uint8ClampedArray(d)
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          if (!m[i]) continue
          let rr = 0
          let gg = 0
          let bb = 0
          let n = 0
          for (let oy = -1; oy <= 1; oy++) {
            for (let ox = -1; ox <= 1; ox++) {
              const xx = x + ox
              const yy = y + oy
              if (xx < 0 || yy < 0 || xx >= cols || yy >= rows) continue
              const j = (yy * cols + xx) * 4
              rr += prev[j]
              gg += prev[j + 1]
              bb += prev[j + 2]
              n++
            }
          }
          d[i * 4] = rr / n
          d[i * 4 + 1] = gg / n
          d[i * 4 + 2] = bb / n
        }
      }
    }
    fg.putImageData(id, 0, 0)
    fill = canvasOf(r.w * dpr, r.h * dpr)
    const g2 = fill.getContext("2d")!
    g2.imageSmoothingQuality = "high"
    g2.drawImage(fc, 0, 0, fill.width, fill.height)
  } catch {
    // A photo from another origin can't be read back; a blur of it still matches its colours.
    fill = blurSheet(base)
  }

  const tiles: Tile[] = []
  let mcx = 0
  let mcy = 0
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (!m[y * cols + x]) continue
      const sx = x * cs
      const sy = y * cs
      tiles.push({ x: r.x + sx, y: r.y + sy, ax: 0, ay: 0, sx, sy, k: 0, r1: rand(), r2: rand(), r3: rand(), e: 0, p: x / cols })
      mcx += sx
      mcy += sy
    }
  }
  mcx /= tiles.length || 1
  mcy /= tiles.length || 1
  let far = 1
  for (const tl of tiles) far = Math.max(far, Math.hypot(tl.sx - mcx, tl.sy - mcy))
  const pmin = tiles.reduce((v, tl) => Math.min(v, tl.p), 1)
  const pmax = tiles.reduce((v, tl) => Math.max(v, tl.p), 0)
  for (const tl of tiles) {
    tl.e = Math.hypot(tl.sx - mcx, tl.sy - mcy) / far
    tl.p = (tl.p - pmin) / (pmax - pmin || 1)
    const a = tl.r2 * Math.PI * 2
    const rad = 24 + tl.r3 * 44
    tl.ax = tl.x + Math.cos(a) * rad
    tl.ay = tl.y + Math.sin(a) * rad
  }
  const sparks = new Sparks()
  const reach = Math.max(r.w, r.h)

  const L = 7.0
  const MARK = 1.1
  const FILLED = 2.9 + 1.1 + 0.3 + 1.1 + 0.35
  const BACK = 6.05

  const draw = (ctx: CanvasRenderingContext2D, t: number) => {
    const u = t % L
    whole(ctx, base, r.x, r.y, r.w, r.h, RADIUS)

    // First, show what's going: the painted area glows.
    if (u < MARK + 0.4) {
      const a = 0.45 * bell(u / (MARK + 0.4))
      ctx.fillStyle = `rgba(224,138,79,${a})`
      for (const tl of tiles) ctx.fillRect(tl.x, tl.y, cs, cs)
    }

    if (u > FILLED) {
      for (const tl of tiles) chip(ctx, fill, dpr, tl, cs, tl.x, tl.y, 1)
      const back = smooth((u - BACK) / 0.85)
      if (back > 0) {
        ctx.globalAlpha = back
        whole(ctx, base, r.x, r.y, r.w, r.h, RADIUS)
        ctx.globalAlpha = 1
      }
      return
    }

    // The gap left behind.
    ctx.fillStyle = "rgba(17,15,13,0.94)"
    for (const tl of tiles) {
      const sd = u - (MARK - 0.2 + tl.p * 0.9 + tl.r1 * 0.3)
      if (sd > 0.08) ctx.fillRect(tl.x, tl.y, cs, cs)
    }
    // The fill arriving, outside in.
    for (const tl of tiles) {
      const sf = u - (2.9 + (1 - tl.e) * 1.1 + tl.r3 * 0.3)
      const Ff = 0.8 + tl.r1 * 0.3
      if (sf <= 0) continue
      if (sf >= Ff) {
        chip(ctx, fill, dpr, tl, cs, tl.x, tl.y, 1)
        if (sf - Ff < 0.35) sparks.add(tl.x, tl.y, (1 - (sf - Ff) / 0.35) * 0.4)
        continue
      }
      const q = sf / Ff
      const e = outCubic(q)
      ctx.globalAlpha = smooth(q * 2)
      chip(ctx, fill, dpr, tl, cs, lerp(tl.ax, tl.x, e), lerp(tl.ay, tl.y, e), 0.35 + 0.65 * e)
      ctx.globalAlpha = 1
    }
    // The painted area lifting away as dust.
    for (const tl of tiles) {
      const sd = u - (MARK - 0.2 + tl.p * 0.9 + tl.r1 * 0.3)
      const D = 1.3 + tl.r2 * 0.5
      if (sd <= 0 || sd >= D) continue
      const q = sd / D
      const A = Math.pow(q, 1.5)
      const mag = (0.25 + tl.r3 * 0.45) * reach
      const sw = Math.sin(q * 5 + tl.r1 * 6.28) * 14
      ctx.globalAlpha = 1 - smooth((q - 0.35) / 0.65)
      chip(ctx, base, dpr, tl, cs, tl.x + (0.75 * mag + 0.65 * sw) * A, tl.y + (-0.65 * mag + 0.75 * sw) * A, 1 - 0.7 * q)
      ctx.globalAlpha = 1
    }
    sparks.flush(ctx, cs)
  }
  return { draw, rest: FILLED + 0.4 }
}

function animate(env: Env, rand: Rand): Painter {
  const { region: R, dpr } = env
  const img = env.imgs[0]
  const box = fitBox(ratioOf(img), R.w * 0.9, R.h * 0.98)
  const cs = cellFor(box.w * box.h, env.small ? 2000 : 3200)
  const r = place(R.x + R.w / 2, R.y + R.h / 2, box.w, box.h, cs)
  const sheet = makeSheet(img, r.w, r.h, dpr, "plain", rand)
  const tiles = grid(r, cs, rand, RADIUS)
  for (const tl of tiles) {
    const nx = (tl.sx + cs / 2) / r.w - 0.5
    const ny = (tl.sy + cs / 2) / r.h - 0.42
    tl.e = 1 - c01(Math.hypot(nx, ny * 1.1) / 0.62)
  }
  const sparks = new Sparks()
  const P = 3.6
  const band = r.w * 0.09

  const draw = (ctx: CanvasRenderingContext2D, t: number) => {
    // Depth: the middle of the photo leans further than its edges, so it seems to breathe.
    const parX = Math.sin(t * 0.6) * 6
    const parY = Math.cos(t * 0.45) * 3.5
    const wf = r.x - band * 2 + ((t % P) / P) * (r.w + band * 4)
    for (const tl of tiles) {
      const dep = tl.e
      const ox = Math.sin(t * 1.3 + tl.y * 0.03 + tl.r1 * 0.8) * 1.4 * dep + parX * (dep - 0.4)
      let oy = Math.cos(t * 1.1 + tl.x * 0.024) * 1.1 * dep + parY * (dep - 0.4)
      const q = (tl.x + cs / 2 - wf) / band
      const b = Math.exp(-q * q)
      oy -= b * (5 + tl.r2 * 5)
      chip(ctx, sheet, dpr, tl, cs, tl.x + ox, tl.y + oy, 1 + b * 0.3)
      if (b > 0.3) sparks.add(tl.x + ox, tl.y + oy, b * 0.22)
    }
    sparks.flush(ctx, cs)
    // The frame being drawn: a soft band of light riding the wave.
    if (wf > r.x - band && wf < r.x + r.w + band) {
      ctx.save()
      roundedPath(ctx, r.x - 2, r.y - 12, r.w + 4, r.h + 24, RADIUS)
      ctx.clip()
      ctx.globalCompositeOperation = "lighter"
      const lg = ctx.createLinearGradient(wf - band, 0, wf + band, 0)
      lg.addColorStop(0, "rgba(255,214,170,0)")
      lg.addColorStop(0.5, "rgba(255,214,170,0.18)")
      lg.addColorStop(1, "rgba(255,214,170,0)")
      ctx.fillStyle = lg
      ctx.fillRect(wf - band, r.y - 12, band * 2, r.h + 24)
      ctx.restore()
    }
  }
  return { draw, rest: 0 }
}

function hug(env: Env, rand: Rand): Painter {
  const { region: R, dpr, W } = env
  const [ia, ib] = env.imgs
  if (!ib) return portrait(env, rand)
  const ch0 = Math.min(R.h * 0.84, (R.w * 0.46) / 0.8)
  const cs = cellFor(2 * ch0 * ch0 * 0.8, env.small ? 2200 : 3400)
  const ch = snap(ch0, cs)
  const cw = snap(ch0 * 0.8, cs)
  const cx = Math.round(R.x + R.w / 2)
  const cy = Math.round(R.y + R.h / 2)
  const gap = clamp(W - 24 - 2 * cw, 10, cw * 0.55)
  const ov = Math.round(cw * 0.03)
  const A = [
    { x: Math.round(cx - cw - gap / 2), y: Math.round(cy - ch / 2 + 8) },
    { x: Math.round(cx + gap / 2), y: Math.round(cy - ch / 2 - 8) },
  ]
  const B = [
    { x: cx - cw + ov, y: Math.round(cy - ch / 2 + 3) },
    { x: cx - ov, y: Math.round(cy - ch / 2 - 3) },
  ]
  const sheets = [makeSheet(ia, cw, ch, dpr, "plain", rand, 0.3), makeSheet(ib, cw, ch, dpr, "plain", rand, 0.3)]
  const tiles: Tile[] = []
  for (let k = 0; k < 2; k++) {
    for (const tl of grid({ x: B[k].x, y: B[k].y, w: cw, h: ch }, cs, rand, 0, k)) {
      tl.ax = tl.x - B[k].x + A[k].x
      tl.ay = tl.y - B[k].y + A[k].y
      // Each photo starts unravelling from the edge that faces the other.
      tl.e = k === 0 ? 1 - (tl.sx + cs / 2) / cw : (tl.sx + cs / 2) / cw
      tiles.push(tl)
    }
  }
  const sparks = new Sparks()

  const L = 8.0
  const HOLD = 1.0
  const LANDED = HOLD + 0.7 + 0.4 + 2.7
  const RET = 6.6

  const draw = (ctx: CanvasRenderingContext2D, t: number) => {
    const u = t % L
    bloom(ctx, cx, cy, Math.max(cw, ch) * 1.1, smooth((u - 3.0) / 0.9) * (1 - smooth((u - RET) / 0.6)))
    const prints = 1 - smooth((u - HOLD) / 0.35) + smooth((u - (RET + 0.4)) / 0.6)

    if (u < HOLD || u >= RET) {
      for (let k = 0; k < 2; k++) {
        const e = u < HOLD ? 1 : inOut((u - RET - k * 0.05) / 0.95)
        const x = lerp(B[k].x, A[k].x, e)
        const y = lerp(B[k].y, A[k].y, e)
        paper(ctx, x, y, cw, ch, Math.min(1, prints))
        whole(ctx, sheets[k], x, y, cw, ch, 0)
      }
      return
    }
    if (u > LANDED) {
      whole(ctx, sheets[0], B[0].x, B[0].y, cw, ch, 0)
      whole(ctx, sheets[1], B[1].x, B[1].y, cw, ch, 0)
      return
    }
    for (const tl of tiles) {
      const d = HOLD + tl.e * 0.7 + tl.r1 * 0.4
      const F = 2.2 + tl.r2 * 0.5
      if (u < d) {
        chip(ctx, sheets[tl.k], dpr, tl, cs, tl.ax, tl.ay, 1)
        continue
      }
      if (u >= d + F) {
        chip(ctx, sheets[tl.k], dpr, tl, cs, tl.x, tl.y, 1)
        if (u - d - F < 0.4) sparks.add(tl.x, tl.y, (1 - (u - d - F) / 0.4) * 0.4)
        continue
      }
      const g = (u - d) / F
      const e = inOut(g)
      // One photo arcs over the top, the other under the bottom: two streams wrapping round each other.
      const kx = cx + (tl.r3 - 0.5) * cw * 0.9
      const ky = cy + (tl.k === 0 ? -1 : 1) * ch * (0.5 + tl.r3 * 0.35)
      const x = bezier(tl.ax, kx, tl.x, e)
      const y = bezier(tl.ay, ky, tl.y, e)
      chip(ctx, sheets[tl.k], dpr, tl, cs, x, y, 1 - 0.5 * bell(g))
      if (g > 0.85) sparks.add(x, y, ((g - 0.85) / 0.15) * 0.45)
    }
    sparks.flush(ctx, cs)
  }
  return { draw, rest: (LANDED + RET) / 2 }
}

/* ── entry ─────────────────────────────────────────────────────────────── */

const SCENES: Record<SceneKind, (env: Env, rand: Rand) => Painter> = { restore, portrait, add, remove, animate, hug }

export function buildPainter(kind: SceneKind, env: Env): Painter {
  const rand = seeded(7919)
  const inner = SCENES[kind](env, rand)
  // Dust in the light, behind everything, the same in every scene.
  const motes = Array.from({ length: env.small ? 22 : 34 }, () => ({
    x: rand() * env.W,
    y: rand() * env.H,
    s: 0.6 + rand() * 1.3,
    v: 4 + rand() * 10,
    a: 0.05 + rand() * 0.16,
    p: rand() * 6.28,
  }))
  const span = env.H + 10
  return {
    rest: inner.rest,
    draw(ctx, t) {
      for (const m of motes) {
        const y = (((m.y - m.v * t) % span) + span) % span - 5
        const x = m.x + Math.sin(t * 0.4 + m.p) * 12
        ctx.fillStyle = `rgba(255,236,214,${m.a * (0.6 + 0.4 * Math.sin(t * 0.9 + m.p))})`
        ctx.fillRect(x, y, m.s, m.s)
      }
      inner.draw(ctx, t)
    },
  }
}

export function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = "async"
    img.onload = () => resolve(img.naturalWidth ? img : null)
    img.onerror = () => resolve(null)
    img.src = src
  })
}
