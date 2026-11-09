"use client"

import { createContext, useContext, useId, type PointerEvent, type ReactNode } from "react"
import { CARD_H, CARD_W, type CardPhoto } from "@/lib/christmas-card/types"

export const W = CARD_W
export const H = CARD_H
export const CX = W / 2

export type CardContext = {
  photos: (CardPhoto | null)[]
  grainUrl: string
  interactive: boolean
  detail: boolean
  fontsVersion: number
  /** Device pixels per card unit in a print file. */
  outputScale: number
  onPhotoDown?: (slot: number, event: PointerEvent<SVGElement>, overflowX: number, overflowY: number) => void
  onEmptyClick?: (slot: number) => void
  /** Reports how much of the photo is hidden in each direction, so the controls only offer real moves. */
  onMeasure?: (slot: number, overflowX: number, overflowY: number) => void
}

export const CardCtx = createContext<CardContext>({
  photos: [],
  grainUrl: "",
  interactive: false,
  detail: true,
  fontsVersion: 0,
  outputScale: 1,
})

export const useCard = () => useContext(CardCtx)

/** SVG ids can't contain the punctuation React's useId produces. */
export const useSvgId = () => useId().replace(/[^a-zA-Z0-9]/g, "")

/** Repeatable randomness: the same design always scatters its snow in the same places. */
export function rng(seed: number) {
  let value = seed
  return () => {
    value = (value * 16807) % 2147483647
    return (value - 1) / 2147483646
  }
}

export const star = (cx: number, cy: number, outer: number, inner: number, points = 5, rotate = -90) => {
  let d = ""
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 ? inner : outer
    const angle = ((rotate + (i * 180) / points) * Math.PI) / 180
    d += `${i ? "L" : "M"}${(cx + radius * Math.cos(angle)).toFixed(1)} ${(cy + radius * Math.sin(angle)).toFixed(1)}`
  }
  return `${d}Z`
}

/* ── Text ──────────────────────────────────────────────────────────────── */

let measuring: CanvasRenderingContext2D | null = null

function textWidth(text: string, font: string, spacing: number) {
  if (!measuring) measuring = document.createElement("canvas").getContext("2d")
  if (!measuring) return text.length * 20
  measuring.font = font
  return measuring.measureText(text).width + spacing * text.length
}

function wrapLines(value: string, width: number, font: string, spacing: number) {
  const lines: string[] = []
  for (const paragraph of value.split("\n")) {
    let current = ""
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const attempt = current ? `${current} ${word}` : word
      if (current && textWidth(attempt, font, spacing) > width) {
        lines.push(current)
        current = word
      } else {
        current = attempt
      }
    }
    lines.push(current)
  }
  return lines
}

type TextProps = {
  x: number
  y: number
  w: number
  v: string
  font: string
  size: number
  fill: string
  min?: number
  lines?: number
  lh?: number
  anchor?: "start" | "middle" | "end"
  weight?: number
  italic?: boolean
  spacing?: number
  upper?: boolean
  /** Centre the whole block on y, instead of starting the first line there. */
  center?: boolean
  rotate?: number
  opacity?: number
}

/** Words that always fit: wraps within the width, then steps down in size until the lines allowed are enough. */
export function T({
  x,
  y,
  w,
  v,
  font,
  size,
  fill,
  min = size * 0.42,
  lines = 1,
  lh = 1.18,
  anchor = "middle",
  weight = 400,
  italic = false,
  spacing = 0,
  upper = false,
  center = false,
  rotate,
  opacity,
}: TextProps) {
  useCard()
  const value = upper ? v.toUpperCase() : v
  const css = (px: number) => `${italic ? "italic " : ""}${weight} ${px}px "${font}", Georgia, serif`

  let px = size
  let result = wrapLines(value, w, css(px), spacing * (px / size))
  const fits = (candidate: string[], current: number) =>
    candidate.length <= lines && candidate.every((line) => textWidth(line, css(current), spacing * (current / size)) <= w)

  while (px > min && !fits(result, px)) {
    px = Math.max(min, px * 0.96)
    result = wrapLines(value, w, css(px), spacing * (px / size))
  }
  if (result.length > lines) {
    result = result.slice(0, lines)
    result[lines - 1] = `${result[lines - 1].replace(/s+S*$/, "")}…`
  }

  const lineHeight = px * lh
  const top = center ? y - ((result.length - 1) * lineHeight) / 2 + px * 0.34 : y

  return (
    <text
      x={x}
      y={top}
      textAnchor={anchor}
      fontFamily={`"${font}", Georgia, serif`}
      fontSize={px}
      fontWeight={weight}
      fontStyle={italic ? "italic" : "normal"}
      letterSpacing={spacing ? spacing * (px / size) : undefined}
      fill={fill}
      opacity={opacity}
      transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
    >
      {result.map((line, index) => (
        <tspan key={index} x={x} dy={index ? lineHeight : 0}>
          {line}
        </tspan>
      ))}
    </text>
  )
}

/* ── Photographs ───────────────────────────────────────────────────────── */

type PhotoProps = {
  slot: number
  x: number
  y: number
  w: number
  h: number
  /** A closed path in card coordinates. The window is a plain rectangle when left out. */
  clip?: string
  radius?: number
  empty: string
  emptyInk: string
}

export function Photo({ slot, x, y, w, h, clip, radius = 0, empty, emptyInk }: PhotoProps) {
  const { photos, interactive, outputScale, onPhotoDown, onEmptyClick, onMeasure } = useCard()
  const id = useSvgId()
  const photo = photos[slot]
  const shape = clip ? <path d={clip} /> : <rect x={x} y={y} width={w} height={h} rx={radius} />

  if (!photo) {
    return (
      <g onClick={interactive ? () => onEmptyClick?.(slot) : undefined} style={interactive ? { cursor: "pointer", pointerEvents: "all" } : undefined}>
        <clipPath id={id}>{shape}</clipPath>
        <rect x={x} y={y} width={w} height={h} fill={empty} clipPath={`url(#${id})`} />
        <g stroke={emptyInk} strokeWidth={Math.max(4, Math.min(w, h) * 0.012)} strokeLinecap="round" opacity={0.55}>
          <line x1={x + w / 2 - Math.min(w, h) * 0.07} y1={y + h / 2} x2={x + w / 2 + Math.min(w, h) * 0.07} y2={y + h / 2} />
          <line x1={x + w / 2} y1={y + h / 2 - Math.min(w, h) * 0.07} x2={x + w / 2} y2={y + h / 2 + Math.min(w, h) * 0.07} />
        </g>
      </g>
    )
  }

  const scale = Math.max(w / photo.width, h / photo.height) * photo.zoom
  const drawnW = photo.width * scale
  const drawnH = photo.height * scale
  const overflowX = drawnW - w
  const overflowY = drawnH - h
  if (interactive) onMeasure?.(slot, overflowX, overflowY)

  const left = x - overflowX / 2 + (photo.x * overflowX) / 2
  const top = y - overflowY / 2 + (photo.y * overflowY) / 2

  let placed = { href: photo.url, x: left, y: top, width: drawnW, height: drawnH }
  if (photo.render) {
    // Print file: only the part that shows, plus a margin for shaped windows, lined up to whole pixels.
    const margin = 48
    const snap = (value: number, round: (n: number) => number) => round(value * outputScale) / outputScale
    const from = { x: snap(Math.max(left, x - margin), Math.floor), y: snap(Math.max(top, y - margin), Math.floor) }
    const to = { x: snap(Math.min(left + drawnW, x + w + margin), Math.ceil), y: snap(Math.min(top + drawnH, y + h + margin), Math.ceil) }
    placed = {
      href: photo.render(
        { sx: (from.x - left) / scale, sy: (from.y - top) / scale, sw: (to.x - from.x) / scale, sh: (to.y - from.y) / scale },
        Math.round((to.x - from.x) * outputScale),
        Math.round((to.y - from.y) * outputScale),
      ),
      x: from.x,
      y: from.y,
      width: to.x - from.x,
      height: to.y - from.y,
    }
  }

  return (
    <g
      clipPath={`url(#${id})`}
      style={interactive ? { cursor: "grab", touchAction: "none", pointerEvents: "all" } : undefined}
      onPointerDown={interactive ? (event) => onPhotoDown?.(slot, event, overflowX, overflowY) : undefined}
    >
      <clipPath id={id}>{shape}</clipPath>
      <image {...placed} preserveAspectRatio="none" />
    </g>
  )
}

/* ── Paper, foil and light ─────────────────────────────────────────────── */

export function Grain({ opacity = 0.5 }: { opacity?: number }) {
  const { grainUrl, detail } = useCard()
  const id = useSvgId()
  if (!detail || !grainUrl) return null
  return (
    <>
      <pattern id={id} width="320" height="320" patternUnits="userSpaceOnUse">
        <image href={grainUrl} width="320" height="320" />
      </pattern>
      <rect width={W} height={H} fill={`url(#${id})`} opacity={opacity} />
    </>
  )
}

export function Foil({ id, base, shine = "#fff3cf" }: { id: string; base: string; shine?: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={base} />
      <stop offset="0.28" stopColor={shine} />
      <stop offset="0.5" stopColor={base} />
      <stop offset="0.74" stopColor="#8f6a2a" />
      <stop offset="1" stopColor={base} />
    </linearGradient>
  )
}

export function Snow({ count, seed, fill, top = 0, bottom = H, min = 3, max = 12, opacity = 0.9 }: {
  count: number
  seed: number
  fill: string
  top?: number
  bottom?: number
  min?: number
  max?: number
  opacity?: number
}) {
  const { detail } = useCard()
  const random = rng(seed)
  const flakes = Array.from({ length: detail ? count : Math.round(count / 2) }, () => ({
    x: random() * W,
    y: top + random() * (bottom - top),
    r: min + Math.pow(random(), 2.2) * (max - min),
    o: 0.35 + random() * 0.65,
  }))
  return (
    <g fill={fill} opacity={opacity}>
      {flakes.map((flake, index) => (
        <circle key={index} cx={flake.x} cy={flake.y} r={flake.r} opacity={flake.o} />
      ))}
    </g>
  )
}

/* ── Plants, trees and ornaments ───────────────────────────────────────── */

/** A fir built from overlapping boughs, so its outline looks cut rather than geometric. */
export function fir(cx: number, base: number, width: number, height: number, tiers = 5) {
  const tip = base - height
  const right: string[] = []
  for (let i = 1; i <= tiers; i++) {
    const y = tip + (height * i) / tiers
    const spread = (width / 2) * (i / tiers)
    right.push(`${spread.toFixed(1)} ${y.toFixed(1)}`)
    if (i < tiers) right.push(`${(spread * 0.56).toFixed(1)} ${(y - height * 0.02).toFixed(1)}`)
  }
  const point = (entry: string, side: number) => {
    const [dx, y] = entry.split(" ").map(Number)
    return `L${(cx + side * dx).toFixed(1)} ${y}`
  }
  return `M${cx} ${tip}${right.map((entry) => point(entry, 1)).join("")}${[...right].reverse().map((entry) => point(entry, -1)).join("")}Z`
}

export const hollyLeaf =
  "M0 0C10-14 8-22 20-24C18-34 26-40 34-42C36-52 46-56 58-58C60-48 68-44 78-44C76-34 84-28 92-26C88-16 92-8 100 0C92 8 88 16 92 26C84 28 76 34 78 44C68 44 60 48 58 58C46 56 36 52 34 42C26 40 18 34 20 24C8 22 10 14 0 0Z"

export function Holly({ x, y, scale = 1, rotate = 0, leaf, berry, vein }: { x: number; y: number; scale?: number; rotate?: number; leaf: string; berry: string; vein: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {[-34, 34, 180].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d={hollyLeaf} fill={leaf} />
          <path d="M6 0H92M28 0L42 -22M50 0L64 -26M28 0L42 22M50 0L64 26" stroke={vein} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
      ))}
      {[[-8, -8], [10, -4], [0, 10]].map(([cx, cy]) => (
        <g key={`${cx}${cy}`}>
          <circle cx={cx} cy={cy} r="13" fill={berry} />
          <circle cx={cx - 4} cy={cy - 4} r="3.4" fill="#fff" opacity="0.65" />
        </g>
      ))}
    </g>
  )
}

/** The eight-petalled star knitted and carved across Norway. */
export function Selburose({ cx, cy, r, fill, cut }: { cx: number; cy: number; r: number; fill: string; cut: string }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      {Array.from({ length: 8 }, (_, index) => (
        <g key={index} transform={`rotate(${index * 45})`}>
          <path d={`M0 0L${r * 0.27} ${-r * 0.42}L${r * 0.27} ${-r * 0.78}L0 ${-r}L${-r * 0.27} ${-r * 0.78}L${-r * 0.27} ${-r * 0.42}Z`} fill={fill} />
          <path d={`M0 ${-r * 0.22}L${r * 0.11} ${-r * 0.5}L0 ${-r * 0.76}L${-r * 0.11} ${-r * 0.5}Z`} fill={cut} />
        </g>
      ))}
    </g>
  )
}

export function Bauble({ cx, cy, r, fill, hi, cap }: { cx: number; cy: number; r: number; fill: string; hi: string; cap: string }) {
  return (
    <g>
      <rect x={cx - r * 0.2} y={cy - r * 1.2} width={r * 0.4} height={r * 0.26} rx={r * 0.05} fill={cap} />
      <circle cx={cx} cy={cy} r={r} fill={fill} />
      <ellipse cx={cx - r * 0.34} cy={cy - r * 0.4} rx={r * 0.2} ry={r * 0.32} fill={hi} opacity="0.5" transform={`rotate(32 ${cx - r * 0.34} ${cy - r * 0.4})`} />
    </g>
  )
}

export function Frangipani({ x, y, r, petal, heart }: { x: number; y: number; r: number; petal: string; heart: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 5 }, (_, index) => (
        <path
          key={index}
          transform={`rotate(${index * 72})`}
          d={`M0 0C${r * 0.62} ${-r * 0.24} ${r * 0.74} ${-r * 0.9} ${r * 0.14} ${-r}C${-r * 0.42} ${-r * 0.96} ${-r * 0.44} ${-r * 0.36} 0 0Z`}
          fill={petal}
        />
      ))}
      <circle r={r * 0.26} fill={heart} />
    </g>
  )
}

export function stampEdge(x: number, y: number, w: number, h: number, tooth = 30) {
  const across = Math.round(w / tooth)
  const down = Math.round(h / tooth)
  const stepX = w / across
  const stepY = h / down
  const r = Math.min(stepX, stepY) * 0.3
  let d = `M${x} ${y}`
  for (let i = 0; i < across; i++) d += `L${x + stepX * (i + 0.5) - r} ${y}A${r} ${r} 0 0 0 ${x + stepX * (i + 0.5) + r} ${y}`
  d += `L${x + w} ${y}`
  for (let i = 0; i < down; i++) d += `L${x + w} ${y + stepY * (i + 0.5) - r}A${r} ${r} 0 0 0 ${x + w} ${y + stepY * (i + 0.5) + r}`
  d += `L${x + w} ${y + h}`
  for (let i = across - 1; i >= 0; i--) d += `L${x + stepX * (i + 0.5) + r} ${y + h}A${r} ${r} 0 0 0 ${x + stepX * (i + 0.5) - r} ${y + h}`
  d += `L${x} ${y + h}`
  for (let i = down - 1; i >= 0; i--) d += `L${x} ${y + stepY * (i + 0.5) + r}A${r} ${r} 0 0 0 ${x} ${y + stepY * (i + 0.5) - r}`
  return `${d}Z`
}

/** A shallow arch: tall enough to read as an arch, wide enough to keep a whole family in the window. */
export const archPath = (x: number, y: number, w: number, h: number, rise = w / 2) =>
  `M${x} ${y + h}V${y + rise}A${w / 2} ${rise} 0 0 1 ${x + w} ${y + rise}V${y + h}Z`

export const lancetPath = (x: number, y: number, w: number, h: number, rise = w * 0.32) => {
  const shoulder = y + rise
  return `M${x} ${y + h}V${shoulder}Q${x} ${y + rise * 0.28} ${x + w / 2} ${y}Q${x + w} ${y + rise * 0.28} ${x + w} ${shoulder}V${y + h}Z`
}

export function Bg({ fill, children }: { fill: string; children?: ReactNode }) {
  return (
    <>
      <rect width={W} height={H} fill={fill} />
      {children}
    </>
  )
}
