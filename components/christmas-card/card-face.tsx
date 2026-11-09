"use client"

import type { PointerEvent } from "react"
import { FONT as F } from "@/lib/christmas-card/fonts"
import { CARD_BLEED, CARD_H, CARD_W, type BackPattern, type CardDesign, type CardPhoto, type Fields, type Palette } from "@/lib/christmas-card/types"
import { Bg, CX, CardCtx, Grain, H, Holly, Snow, T, W, fir, star, useSvgId } from "./art"
import { MEMORY_DESIGNS } from "./designs-memories"
import { PRINT_DESIGNS } from "./designs-print"
import { HOME_DESIGNS } from "./designs-home"
import { MODERN_DESIGNS } from "./designs-modern"

export const CARD_DESIGNS: CardDesign[] = [...MEMORY_DESIGNS, ...PRINT_DESIGNS, ...HOME_DESIGNS, ...MODERN_DESIGNS]

export function designById(id: string) {
  return CARD_DESIGNS.find((design) => design.id === id) ?? CARD_DESIGNS[0]
}

export type BackContent = { note: string; signed: string; credit: boolean }

function BackBand({ pattern, p, y }: { pattern: BackPattern; p: Palette; y: number }) {
  const id = useSvgId()
  const range = (step: number) => Array.from({ length: Math.ceil(W / step) + 2 }, (_, i) => i * step - step / 2)
  const ink = p.contrastInk ?? p.ink

  if (pattern === "airmail") {
    return (
      <>
        <pattern id={id} width="240" height="240" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="60" height="240" fill={p.accent} />
          <rect x="120" width="60" height="240" fill={p.accent2} />
        </pattern>
        <rect y={y} width={W} height="120" fill={`url(#${id})`} />
      </>
    )
  }
  if (pattern === "pines") return <g fill={p.accent2 === p.bg ? ink : p.accent2}>{range(120).map((x, i) => <path key={x} d={fir(x, y + 120, i % 2 ? 90 : 116, i % 2 ? 90 : 120, 4)} />)}</g>
  if (pattern === "fans") {
    return (
      <g fill="none" stroke={p.gold} strokeWidth="4">
        {range(150).map((x) => [70, 48, 26].map((r) => <path key={`${x}${r}`} d={`M${x - r} ${y + 100}a${r} ${r} 0 0 1 ${r * 2} 0`} />))}
        <line x1="0" y1={y + 100} x2={W} y2={y + 100} />
      </g>
    )
  }
  if (pattern === "holly") return <g>{range(260).map((x, i) => <Holly key={x} x={x} y={y + 60} scale={0.62} rotate={i * 40} leaf={p.accent2} berry={p.accent} vein={p.bg} />)}</g>
  if (pattern === "snow") return <g stroke={p.gold} strokeWidth="5" strokeLinecap="round">{range(150).map((x) => [0, 60, 120].map((r) => <line key={`${x}${r}`} x1={x} y1={y + 24} x2={x} y2={y + 96} transform={`rotate(${r} ${x} ${y + 60})`} />))}</g>
  if (pattern === "film") {
    return (
      <g>
        <rect y={y} width={W} height="120" fill={p.bg === "#ece3d0" ? "#2c241c" : "#0b0806"} />
        {range(92).map((x) => [14, 80].map((dy) => <rect key={`${x}${dy}`} x={x} y={y + dy} width="50" height="26" rx="5" fill={p.soft} />))}
      </g>
    )
  }
  if (pattern === "waves") {
    return (
      <g fill="none" stroke={p.accent2} strokeWidth="6">
        {[24, 60, 96].map((dy) => <path key={dy} d={`M-40 ${y + dy}${range(120).map(() => "q30-26 60 0t60 0").join("")}`} />)}
      </g>
    )
  }
  if (pattern === "rules") {
    return (
      <g fill={ink}>
        <rect x="140" y={y + 40} width={W - 280} height="5" />
        <rect x="140" y={y + 58} width={W - 280} height="2" />
        <path d={star(CX, y + 50, 30, 12)} fill={p.gold} stroke={p.bg} strokeWidth="10" paintOrder="stroke" />
      </g>
    )
  }
  return <g fill={p.gold}>{range(130).map((x, i) => <path key={x} d={star(x, y + 60, i % 2 ? 22 : 38, i % 2 ? 9 : 15, 5)} />)}</g>
}

function CardBack({ design, p, back, year }: { design: CardDesign; p: Palette; back: BackContent; year: string }) {
  const ink = p.contrastInk ?? p.ink
  return (
    <>
      <Bg fill={p.bg} />
      {p.bg.toLowerCase() !== "#f2e8d5" && design.id !== "par-avion" ? <Snow count={70} seed={73} fill={ink} max={6} opacity={0.14} /> : null}
      <BackBand pattern={design.backPattern} p={p} y={150} />
      <T x={CX} y={840} w={1130} v={back.note} font={F.caveat} weight={500} size={84} min={44} lines={9} lh={1.24} fill={ink} center />
      <T x={CX} y={1500} w={1050} v={back.signed} font={F.apple} size={62} min={32} fill={ink} />
      <T x={CX} y={1640} w={600} v={year} font={F.josefin} weight={600} size={38} spacing={8} fill={ink} opacity={0.6} />
      <BackBand pattern={design.backPattern} p={p} y={H - 270} />
      {back.credit ? <T x={CX} y={H - 92} w={700} v="Made at bringback.pro" font={F.josefin} size={25} spacing={2} fill={ink} opacity={0.5} /> : null}
      <Grain opacity={0.55} />
    </>
  )
}

type CardFaceProps = {
  design: CardDesign
  palette: Palette
  fields: Fields
  photos: (CardPhoto | null)[]
  side: "front" | "back"
  back: BackContent
  grainUrl: string
  fontsVersion: number
  /** Include the printer's trim margin. */
  bleed?: boolean
  /** Paper grain and full snowfall: on for the main card and exports, off for small previews. */
  detail?: boolean
  interactive?: boolean
  /** Print files: device pixels per card unit. */
  outputScale?: number
  onPhotoDown?: (slot: number, event: PointerEvent<SVGElement>, overflowX: number, overflowY: number) => void
  onEmptyClick?: (slot: number) => void
  onMeasure?: (slot: number, overflowX: number, overflowY: number) => void
  className?: string
}

export function CardFace({
  design,
  palette,
  fields,
  photos,
  side,
  back,
  grainUrl,
  fontsVersion,
  bleed = false,
  detail = true,
  interactive = false,
  outputScale = 1,
  onPhotoDown,
  onEmptyClick,
  onMeasure,
  className,
}: CardFaceProps) {
  const Front = design.Front
  const viewBox = bleed
    ? `0 0 ${CARD_W} ${CARD_H}`
    : `${CARD_BLEED} ${CARD_BLEED} ${CARD_W - CARD_BLEED * 2} ${CARD_H - CARD_BLEED * 2}`
  return (
    <CardCtx.Provider value={{ photos, grainUrl, interactive, detail, fontsVersion, outputScale, onPhotoDown, onEmptyClick, onMeasure }}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        xmlnsXlink="http://www.w3.org/1999/xlink"
        width={CARD_W * outputScale}
        height={CARD_H * outputScale}
        viewBox={viewBox}
        className={className}
        /* Only the photos take touches, so words and frames drawn over them can't block a drag. */
        style={interactive ? { pointerEvents: "none" } : undefined}
        role="img"
        aria-label={`${design.name}, ${side}`}
      >
        {side === "front" ? (
          <Front p={palette} f={fields} photoCount={photos.filter(Boolean).length} />
        ) : (
          <CardBack design={design} p={palette} back={back} year={fields.year || "2026"} />
        )}
      </svg>
    </CardCtx.Provider>
  )
}
