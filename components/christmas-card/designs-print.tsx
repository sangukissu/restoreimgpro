"use client"

import { FONT as F } from "@/lib/christmas-card/fonts"
import type { CardDesign, DesignProps, Palette } from "@/lib/christmas-card/types"
import { Bg, CX, Foil, Grain, H, Holly, Photo, Selburose, Snow, T, W, archPath, fir, lancetPath, rng, star, useSvgId } from "./art"

/* ── Julekort: a two-colour Norwegian block print ──────────────────────── */

function KnitBand({ y, p }: { y: number; p: Palette }) {
  const size = 66
  const count = Math.ceil(W / size) + 2
  return (
    <g fill={p.soft}>
      <rect y={y} width={W} height="10" />
      <rect y={y + 138} width={W} height="10" />
      {Array.from({ length: count }, (_, i) => {
        const x = i * size - size / 2
        return (
          <g key={i}>
            <path d={`M${x} ${y + 79}l${size / 2} ${-size / 2}l${size / 2} ${size / 2}l${-size / 2} ${size / 2}z`} />
            <path d={`M${x + size / 2 - 11} ${y + 79}l11 -11l11 11l-11 11z`} fill={p.bg} />
          </g>
        )
      })}
    </g>
  )
}

function Julekort({ p, f }: DesignProps) {
  const window = archPath(190, 320, 1195, 1080, 300)
  const trees = [[150, 300, 400], [360, 220, 290], [1215, 220, 290], [1425, 300, 400]]
  return (
    <>
      <Bg fill={p.bg} />
      <Snow count={120} seed={8} fill={p.soft} max={9} opacity={0.5} />
      <KnitBand y={78} p={p} />
      <Selburose cx={225} cy={395} r={112} fill={p.soft} cut={p.bg} />
      <Selburose cx={W - 225} cy={395} r={112} fill={p.soft} cut={p.bg} />
      <path d={window} fill="none" stroke={p.accent} strokeWidth="44" transform="translate(9 8)" opacity="0.75" />
      <path d={window} fill="none" stroke={p.soft} strokeWidth="24" />
      <Photo slot={0} x={190} y={320} w={1195} h={1080} clip={window} empty={p.accent} emptyInk={p.soft} />
      {trees.map(([x, w, h], i) => (
        <g key={i}>
          <path d={fir(x + 9, 1538, w, h, 5)} fill={p.accent} opacity="0.85" />
          <path d={fir(x, 1530, w, h, 5)} fill={p.soft} />
        </g>
      ))}
      <rect y="1526" width={W} height="10" fill={p.soft} />
      <T x={CX} y={1718} w={1230} v={f.greeting} font={F.fraunces} weight={600} size={176} min={68} fill={p.soft} />
      <T x={CX} y={1830} w={1170} v={f.line} font={F.fraunces} italic size={58} min={32} fill={p.soft} opacity={0.92} />
      <KnitBand y={1948} p={p} />
      <Grain opacity={0.9} />
    </>
  )
}

/* ── Atomic Noël: 1957, a tinsel tree and a very good sofa ─────────────── */

function Burst({ x, y, r, stroke, dot }: { x: number; y: number; r: number; stroke: string; dot: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 12 }, (_, i) => {
        const long = i % 2 === 0
        return (
          <g key={i} transform={`rotate(${i * 30})`}>
            <line x1="0" y1={-r * 0.16} x2="0" y2={long ? -r : -r * 0.62} stroke={stroke} strokeWidth={r * 0.036} strokeLinecap="round" />
            <circle cy={long ? -r : -r * 0.62} r={r * 0.06} fill={dot} />
          </g>
        )
      })}
    </g>
  )
}

function AtomicTree({ x, base, w, h, fill, ball }: { x: number; base: number; w: number; h: number; fill: string; ball: string }) {
  return (
    <g>
      <rect x={x - 8} y={base} width="16" height="74" fill={fill} />
      <path d={`M${x} ${base - h}L${x + w / 2} ${base}H${x - w / 2}Z`} fill={fill} />
      {[0.38, 0.62, 0.86].flatMap((t) => [-0.26, 0, 0.26].map((side) => [t, side])).map(([t, side], i) => (
        <circle key={i} cx={x + side * w * t} cy={base - h + h * t} r={w * 0.03} fill={ball} />
      ))}
    </g>
  )
}

function Atomic({ p, f }: DesignProps) {
  return (
    <>
      <Bg fill={p.bg} />
      <path d="M-40 1160C240 960 520 1560 880 1370S1400 1240 1640 1500V2240H-40Z" fill={p.accent2} opacity="0.92" />
      <Burst x={240} y={270} r={210} stroke={p.gold} dot={p.accent} />
      <Burst x={1340} y={1640} r={250} stroke={p.ink} dot={p.gold} />
      <Burst x={1385} y={232} r={130} stroke={p.soft} dot={p.gold} />
      <T x={CX + 40} y={410} w={1090} v={f.greeting} font={F.abril} size={172} min={76} lines={2} lh={1} fill={p.soft} />
      <g transform="rotate(-3.4 787 1000)">
        <rect x="226" y="660" width="1123" height="842" rx="30" fill={p.ink} transform="translate(22 24)" />
        <rect x="200" y="634" width="1175" height="894" rx="36" fill={p.soft} />
        <Photo slot={0} x={232} y={666} w={1111} h={830} radius={20} empty={p.accent2} emptyInk={p.soft} />
      </g>
      <AtomicTree x={330} base={1860} w={300} h={420} fill={p.accent} ball={p.soft} />
      <AtomicTree x={560} base={1860} w={190} h={280} fill={p.gold} ball={p.ink} />
      <T x={1395} y={1950} w={760} v={f.family} font={F.josefin} weight={600} size={60} min={30} upper spacing={4} fill={p.soft} anchor="end" />
      <T x={1395} y={2020} w={760} v={f.line} font={F.josefin} size={40} min={24} fill={p.soft} anchor="end" />
      <Grain opacity={0.75} />
    </>
  )
}

/* ── Rose Window: leaded glass, lit from behind ────────────────────────── */

function polar(cx: number, cy: number, r1: number, r2: number, a1: number, a2: number) {
  const point = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`
  return `M${point(r1, a1)}A${r1} ${r1} 0 0 1 ${point(r1, a2)}L${point(r2, a2)}A${r2} ${r2} 0 0 0 ${point(r2, a1)}Z`
}

function RoseWindow({ p, f }: DesignProps) {
  const clip = useSvgId()
  const foil = useSvgId()
  const random = rng(77)
  const glass = [p.accent, p.accent2, p.gold, p.soft]
  const cx = CX
  const cy = 860
  const rings = [360, 620, 800, 980, 1180, 1420, 1700]
  const cells: { d: string; fill: string; dark: number }[] = []
  rings.slice(0, -1).forEach((inner, ring) => {
    const outer = rings[ring + 1]
    const count = 18 + ring * 6
    const offset = ring % 2 ? Math.PI / count : 0
    for (let i = 0; i < count; i++) {
      const a1 = (i / count) * Math.PI * 2 + offset
      const a2 = ((i + 1) / count) * Math.PI * 2 + offset
      cells.push({ d: polar(cx, cy, inner, outer, a1, a2), fill: glass[Math.floor(random() * glass.length)], dark: random() * 0.42 })
    }
  })
  const window = lancetPath(205, 175, 1165, 1240, 330)
  return (
    <>
      <clipPath id={clip}>
        <rect width={W} height="1660" />
      </clipPath>
      <Foil id={foil} base={p.gold} />
      <Bg fill={p.bg} />
      <g clipPath={`url(#${clip})`}>
        {cells.map((cell, index) => (
          <g key={index}>
            <path d={cell.d} fill={cell.fill} />
            <path d={cell.d} fill="#050507" opacity={cell.dark} stroke={p.bg} strokeWidth="16" strokeLinejoin="round" />
          </g>
        ))}
      </g>
      <path d={window} fill={p.bg} stroke={p.bg} strokeWidth="60" strokeLinejoin="round" />
      <path d={window} fill="none" stroke={`url(#${foil})`} strokeWidth="22" strokeLinejoin="round" />
      <Photo slot={0} x={205} y={175} w={1165} h={1240} clip={window} empty={p.accent2} emptyInk={p.soft} />
      <rect y="1660" width={W} height={H - 1660} fill={p.bg} />
      <rect y="1656" width={W} height="9" fill={`url(#${foil})`} />
      <T x={CX} y={1830} w={1240} v={f.greeting} font={F.playfair} italic size={140} min={66} fill={`url(#${foil})`} />
      <T x={CX} y={1928} w={1150} v={f.line} font={F.cormorant} weight={500} italic size={64} min={36} lines={2} lh={1.1} fill={p.ink} />
      <T x={CX} y={2052} w={1000} v={f.family} font={F.josefin} weight={600} upper spacing={6} size={36} min={22} fill={p.ink} opacity={0.82} />
      <Grain opacity={0.4} />
    </>
  )
}

/* ── Holly & Gilt: the engraved Victorian wreath ───────────────────────── */

function Wreath({ cx, cy, rx, ry, p, foil }: { cx: number; cy: number; rx: number; ry: number; p: Palette; foil: string }) {
  const count = 60
  const random = rng(19)
  const needles = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2
    return { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle), rotate: (angle * 180) / Math.PI + 90 + (random() - 0.5) * 18 }
  })
  const clusters = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2 + 0.26
    return { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle), rotate: (angle * 180) / Math.PI + 30 }
  })
  return (
    <g>
      {needles.map((needle, i) => (
        <g key={i} transform={`translate(${needle.x} ${needle.y}) rotate(${needle.rotate})`} stroke={p.accent2} strokeWidth="4.5" strokeLinecap="round">
          <line x1="-74" y1="0" x2="74" y2="0" />
          {[-60, -40, -20, 0, 20, 40, 60].map((nx) => (
            <g key={nx}>
              <line x1={nx} y1="0" x2={nx + 26} y2="-38" />
              <line x1={nx} y1="0" x2={nx + 26} y2="38" />
            </g>
          ))}
        </g>
      ))}
      {clusters.map((cluster, i) => (
        <Holly key={i} x={cluster.x} y={cluster.y} rotate={cluster.rotate} scale={1.02} leaf={p.accent2} berry={p.accent} vein={p.bg} />
      ))}
      <ellipse cx={cx} cy={cy} rx={rx - 104} ry={ry - 104} fill="none" stroke={`url(#${foil})`} strokeWidth="13" />
    </g>
  )
}

function HollyGilt({ p, f }: DesignProps) {
  const foil = useSvgId()
  // On pale paper a bright highlight would vanish, so the shine stays a mid gold.
  const palePaper = p.name === "Ivory"
  const cx = CX
  const cy = 830
  const rx = 640
  const ry = 610
  const inner = { rx: rx - 112, ry: ry - 112 }
  const oval = `M${cx - inner.rx} ${cy}a${inner.rx} ${inner.ry} 0 1 0 ${inner.rx * 2} 0a${inner.rx} ${inner.ry} 0 1 0 ${-inner.rx * 2} 0Z`
  return (
    <>
      <Foil id={foil} base={p.gold} shine={palePaper ? "#c79a48" : undefined} />
      <Bg fill={p.bg} />
      <rect x="112" y="112" width={W - 224} height={H - 224} fill="none" stroke={`url(#${foil})`} strokeWidth="9" />
      <rect x="134" y="134" width={W - 268} height={H - 268} fill="none" stroke={`url(#${foil})`} strokeWidth="3" />
      <Photo slot={0} x={cx - inner.rx} y={cy - inner.ry} w={inner.rx * 2} h={inner.ry * 2} clip={oval} empty={p.soft} emptyInk={p.ink} />
      <Wreath cx={cx} cy={cy} rx={rx} ry={ry} p={p} foil={foil} />
      <T x={CX} y={1680} w={1210} v={f.greeting} font={F.pinyon} size={208} min={92} fill={`url(#${foil})`} />
      <T x={CX} y={1806} w={1160} v={f.line} font={F.cormorant} weight={500} italic size={64} min={36} lines={2} lh={1.12} fill={p.ink} />
      <path d={`M${CX - 180} 1940H${CX - 34}M${CX + 34} 1940H${CX + 180}`} stroke={`url(#${foil})`} strokeWidth="4" />
      <path d={star(CX, 1940, 22, 9)} fill={`url(#${foil})`} />
      <T x={CX} y={2008} w={980} v={f.family} font={F.cormorant} weight={500} size={58} min={32} fill={p.ink} />
      <Grain opacity={0.5} />
    </>
  )
}

/* ── Grand Hotel: gilded Art Deco ──────────────────────────────────────── */

function Fan({ cx, cy, r, foil, bg, rays = 15 }: { cx: number; cy: number; r: number; foil: string; bg: string; rays?: number }) {
  return (
    <g>
      {Array.from({ length: rays }, (_, i) => {
        const a1 = Math.PI + (i / rays) * Math.PI
        const a2 = Math.PI + ((i + 0.62) / rays) * Math.PI
        return <path key={i} d={`M${cx} ${cy}L${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}L${cx + r * Math.cos(a2)} ${cy + r * Math.sin(a2)}Z`} fill={`url(#${foil})`} />
      })}
      <circle cx={cx} cy={cy} r={r * 0.3} fill={bg} />
      <circle cx={cx} cy={cy} r={r * 0.27} fill="none" stroke={`url(#${foil})`} strokeWidth="6" />
      <path d={star(cx, cy - r * 0.11, r * 0.11, r * 0.045)} fill={`url(#${foil})`} />
    </g>
  )
}

function GrandHotel({ p, f }: DesignProps) {
  const foil = useSvgId()
  const frameX = 215
  const frameY = 640
  const frameW = W - 430
  const frameH = 880
  const step = 34
  const stepped = (inset: number) => {
    const x = frameX - inset
    const y = frameY - inset
    const w = frameW + inset * 2
    const h = frameH + inset * 2
    return `M${x + step * 2} ${y}H${x + w - step * 2}V${y + step}H${x + w - step}V${y + step * 2}H${x + w}V${y + h - step * 2}H${x + w - step}V${y + h - step}H${x + w - step * 2}V${y + h}H${x + step * 2}V${y + h - step}H${x + step}V${y + h - step * 2}H${x}V${y + step * 2}H${x + step}V${y + step}H${x + step * 2}Z`
  }
  return (
    <>
      <Foil id={foil} base={p.gold} />
      <Bg fill={p.bg} />
      <Fan cx={CX} cy={560} r={440} foil={foil} bg={p.bg} />
      <rect x="112" y="112" width={W - 224} height={H - 224} fill="none" stroke={`url(#${foil})`} strokeWidth="6" />
      <path d={stepped(30)} fill="none" stroke={`url(#${foil})`} strokeWidth="9" />
      <path d={stepped(10)} fill={p.bg} stroke={`url(#${foil})`} strokeWidth="3" />
      <Photo slot={0} x={frameX} y={frameY} w={frameW} h={frameH} clip={stepped(0)} empty={p.accent} emptyInk={p.gold} />
      <T x={CX} y={1745} w={1190} v={f.greeting} font={F.limelight} size={128} min={60} fill={`url(#${foil})`} />
      <T x={CX} y={1846} w={1130} v={f.line} font={F.poiret} size={58} min={32} fill={p.ink} />
      <T x={CX} y={1980} w={1010} v={f.family} font={F.josefin} weight={600} upper spacing={9} size={40} min={22} fill={`url(#${foil})`} />
      <Grain opacity={0.32} />
    </>
  )
}

const greeting = { key: "greeting", label: "Greeting" }
const line = { key: "line", label: "A line underneath", multiline: true }
const family = { key: "family", label: "Signed by", placeholder: "With love, the Sharma family" }

export const PRINT_DESIGNS: CardDesign[] = [
  {
    id: "julekort",
    name: "Julekort",
    blurb: "A two-colour Norwegian block print, knitwear and all.",
    collection: "Printmaking",
    photos: [{ label: "Your family", windowWidth: 1195 }],
    fields: [greeting, line],
    defaults: { greeting: "God Jul", line: "Peace to your house this Christmas" },
    palettes: [
      { name: "Red ink", bg: "#b22a26", ink: "#f7ecd9", accent: "#6d1417", accent2: "#6d1417", soft: "#f7ecd9", gold: "#f7ecd9" },
      { name: "Forest ink", bg: "#1f4d3a", ink: "#f4ead6", accent: "#0f2e22", accent2: "#0f2e22", soft: "#f4ead6", gold: "#f4ead6" },
      { name: "Indigo ink", bg: "#1d3361", ink: "#f4ecdb", accent: "#0f1d3d", accent2: "#0f1d3d", soft: "#f4ecdb", gold: "#f4ecdb" },
    ],
    treatment: "natural",
    backPattern: "pines",
    Front: Julekort,
  },
  {
    id: "atomic-noel",
    name: "Atomic Noël",
    blurb: "1957. A tinsel tree and a very good sofa.",
    collection: "Printmaking",
    photos: [{ label: "Your family", windowWidth: 1111 }],
    fields: [greeting, line, family],
    defaults: { greeting: "Merry & Bright", line: "Peace on earth, good snacks to all.", family: "From all of us" },
    palettes: [
      { name: "Teal lounge", bg: "#1f7a78", ink: "#17322f", accent: "#e2563c", accent2: "#155c5b", soft: "#fbf1dc", gold: "#f1b63d" },
      { name: "Coral", bg: "#e56a4e", ink: "#3a1a14", accent: "#14635f", accent2: "#c74c35", soft: "#fff3df", gold: "#f6c447" },
      { name: "Mustard", bg: "#dfa32d", ink: "#3a2a0d", accent: "#b23a26", accent2: "#c48a1c", soft: "#fff5df", gold: "#1f6f6a" },
    ],
    treatment: "warm",
    backPattern: "stars",
    Front: Atomic,
  },
  {
    id: "rose-window",
    name: "Rose Window",
    blurb: "Your family, set in leaded glass and lit from behind.",
    collection: "Printmaking",
    photos: [{ label: "Your family", windowWidth: 1165 }],
    fields: [greeting, line, family],
    defaults: { greeting: "O Holy Night", line: "May the peace of Christmas fill your home.", family: "With love from all of us" },
    palettes: [
      { name: "Cathedral", bg: "#0e0f14", ink: "#f4ead4", accent: "#b81f2e", accent2: "#1a4fa0", soft: "#1f8a5f", gold: "#e0b24a" },
      { name: "Winter glass", bg: "#0b1a22", ink: "#eaf3f2", accent: "#2a8fa3", accent2: "#1c5c85", soft: "#7fc4c0", gold: "#dfe9e6" },
      { name: "Ember", bg: "#160c08", ink: "#f8ecd8", accent: "#c7381f", accent2: "#d9772a", soft: "#8f2a1c", gold: "#efc15a" },
    ],
    treatment: "warm",
    backPattern: "stars",
    Front: RoseWindow,
  },
  {
    id: "holly-gilt",
    name: "Holly & Gilt",
    blurb: "An engraved Victorian wreath, with real weight to it.",
    collection: "Printmaking",
    photos: [{ label: "Your family", windowWidth: 1056 }],
    fields: [greeting, line, family],
    defaults: { greeting: "Merry Christmas", line: "With every good wish for the season and the year to come.", family: "The whole family" },
    palettes: [
      { name: "Ivory", bg: "#f6efe0", ink: "#3a3128", accent: "#b3262a", accent2: "#27503d", soft: "#e8dfcb", gold: "#8f6621" },
      { name: "Evergreen", bg: "#143228", ink: "#f2e9d4", accent: "#d43a35", accent2: "#3a7558", soft: "#1e4436", gold: "#dcb25a" },
      { name: "Burgundy", bg: "#4e1219", ink: "#f6ead6", accent: "#efb34a", accent2: "#2f6a50", soft: "#621a22", gold: "#e0b65f" },
    ],
    treatment: "natural",
    backPattern: "holly",
    Front: HollyGilt,
  },
  {
    id: "grand-hotel",
    name: "Grand Hotel",
    blurb: "Gilded Art Deco, for a family that dresses for dinner.",
    collection: "Printmaking",
    photos: [{ label: "Your family", windowWidth: 1145 }],
    fields: [greeting, line, family],
    defaults: { greeting: "Merry Christmas", line: "And a most glamorous new year", family: "From all of us" },
    palettes: [
      { name: "Onyx", bg: "#0f0f10", ink: "#efe4cb", accent: "#26262a", accent2: "#26262a", soft: "#1c1c1f", gold: "#d7ae57" },
      { name: "Emerald", bg: "#0c3a2e", ink: "#f0e6cd", accent: "#14503f", accent2: "#14503f", soft: "#0f4536", gold: "#dfb760" },
      { name: "Midnight", bg: "#0e1b38", ink: "#ece4d0", accent: "#1a2c55", accent2: "#1a2c55", soft: "#14244a", gold: "#d9b25c" },
    ],
    treatment: "natural",
    backPattern: "fans",
    Front: GrandHotel,
  },
]
