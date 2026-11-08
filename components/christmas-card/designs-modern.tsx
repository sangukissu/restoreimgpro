"use client"

import { FONT as F } from "@/lib/christmas-card/fonts"
import type { CardDesign, DesignProps } from "@/lib/christmas-card/types"
import { Bg, CX, Foil, Grain, H, Photo, Snow, T, W, fir, rng, star, useSvgId } from "./art"

/* ── North Light: aurora over a silent forest ──────────────────────────── */

function Ribbon({ id, d, colour }: { id: string; d: string; colour: string }) {
  return (
    <>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={colour} stopOpacity="0" />
        <stop offset="0.72" stopColor={colour} stopOpacity="0.68" />
        <stop offset="1" stopColor={colour} stopOpacity="0" />
      </linearGradient>
      <path d={d} fill={`url(#${id})`} />
    </>
  )
}

function NorthLight({ p, f }: DesignProps) {
  const a = useSvgId()
  const b = useSvgId()
  const c = useSvgId()
  const sky = useSvgId()
  const random = rng(404)
  const ridge = (base: number, seed: number, w: number, h: number, fill: string) => {
    const r = rng(seed)
    const count = Math.ceil(W / (w * 0.62)) + 2
    return (
      <g fill={fill}>
        {Array.from({ length: count }, (_, i) => (
          <path key={i} d={fir(i * w * 0.62 - 40 + r() * 30, base + r() * 34, w * (0.8 + r() * 0.4), h * (0.72 + r() * 0.5), 6)} />
        ))}
        <rect y={base + 6} width={W} height={H - base} />
      </g>
    )
  }
  return (
    <>
      <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={p.bg} />
        <stop offset="1" stopColor={p.soft} />
      </linearGradient>
      <rect width={W} height={H} fill={`url(#${sky})`} />
      {Array.from({ length: 90 }, (_, i) => (
        <circle key={i} cx={random() * W} cy={random() * 1400} r={1.6 + random() * 3.2} fill="#fff" opacity={0.3 + random() * 0.7} />
      ))}
      <Ribbon id={a} colour={p.accent} d="M-80 120C260 40 420 420 760 300S1320 60 1680 240V1120C1300 880 1000 1160 700 1020S200 900 -80 1160Z" />
      <Ribbon id={b} colour={p.accent2} d="M-80 420C320 300 500 640 900 520S1400 400 1680 520V1260C1320 1040 1020 1300 660 1160S240 1140 -80 1320Z" />
      <Ribbon id={c} colour={p.gold} d="M-80 700C340 600 620 860 960 760S1420 680 1680 800V1400C1300 1240 960 1420 640 1320S220 1300 -80 1420Z" />
      <rect x="175" y="205" width="1225" height="935" rx="36" fill="#fff" opacity="0.1" />
      <rect x="175" y="205" width="1225" height="935" rx="36" fill="none" stroke={p.ink} strokeOpacity="0.5" strokeWidth="3" />
      <Photo slot={0} x={205} y={235} w={1165} h={875} radius={22} empty={p.soft} emptyInk={p.ink} />
      <T x={CX} y={1362} w={1250} v={f.greeting} font={F.dmSerif} size={184} min={84} fill={p.ink} />
      <T x={CX} y={1470} w={1120} v={f.line} font={F.josefin} size={50} min={28} fill={p.ink} opacity={0.88} />
      {ridge(1830, 11, 230, 330, p.deep ?? p.bg)}
      {ridge(2030, 23, 300, 420, "#04090b")}
      <Snow count={80} seed={6} fill="#fff" top={1520} max={7} opacity={0.75} />
      <T x={CX} y={2082} w={980} v={f.family} font={F.josefin} weight={600} upper spacing={7} size={36} min={22} fill={p.ink} opacity={0.9} />
      <Grain opacity={0.4} />
    </>
  )
}

/* ── Big Noël: the word and the photograph, nothing else ───────────────── */

function BigNoel({ p, f }: DesignProps) {
  const foil = useSvgId()
  return (
    <>
      <Foil id={foil} base={p.gold} />
      <Bg fill={p.bg} />
      <Photo slot={0} x={0} y={0} w={W} h={1510} empty={p.soft} emptyInk={p.ink} />
      <T x={CX} y={1745} w={1320} v={f.greeting} font={F.fraunces} weight={400} size={390} min={110} spacing={-6} fill={p.ink} />
      <rect x="140" y="1852" width={W - 280} height="3" fill={p.ink} opacity="0.55" />
      <T x={140} y={1950} w={760} v={f.family} font={F.josefin} weight={600} upper spacing={5} size={38} min={22} fill={p.ink} anchor="start" />
      <T x={W - 140} y={1950} w={560} v={f.year} font={F.josefin} weight={600} upper spacing={5} size={38} fill={p.ink} anchor="end" />
      <T x={140} y={2020} w={W - 280} v={f.line} font={F.fraunces} italic size={44} min={26} fill={p.ink} anchor="start" opacity={0.78} />
      <Grain opacity={0.35} />
    </>
  )
}

/* ── Two Inks: risograph on uncoated stock ─────────────────────────────── */

function TwoInks({ p, f }: DesignProps) {
  const dots = useSvgId()
  const inks = useSvgId()
  const random = rng(120)
  return (
    <>
      <pattern id={dots} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx="11" cy="11" r="6.5" fill={p.accent2} />
      </pattern>
      <clipPath id={inks}>
        <rect y="1440" width={W} height={H - 1440} />
      </clipPath>
      <Bg fill={p.bg} />
      <path d={star(1210, 340, 410, 120, 8, 0)} fill={p.accent} style={{ mixBlendMode: "multiply" }} />
      <path d={star(1234, 366, 410, 120, 8, 0)} fill={`url(#${dots})`} opacity="0.9" />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={star(150 + random() * 620, 180 + random() * 360, 18 + random() * 34, 7 + random() * 8, 8, 0)} fill={i % 2 ? p.accent : p.accent2} />
      ))}
      <rect x="176" y="622" width="1223" height="918" fill={p.accent} transform="translate(26 24)" />
      <Photo slot={0} x={176} y={622} w={1223} h={918} empty={p.soft} emptyInk={p.ink} />
      <T x={CX} y={1800} w={1270} v={f.greeting} font={F.bebas} size={280} min={110} spacing={6} fill={p.accent2} />
      <T x={CX + 9} y={1809} w={1270} v={f.greeting} font={F.bebas} size={280} min={110} spacing={6} fill={p.accent} opacity={0.72} />
      <T x={CX} y={1928} w={1180} v={f.line} font={F.josefin} weight={600} size={52} min={28} fill={p.accent2} />
      <T x={CX} y={2016} w={1000} v={f.family} font={F.josefin} size={40} min={24} fill={p.accent2} />
      <Grain opacity={1} />
    </>
  )
}

const greeting = { key: "greeting", label: "Greeting" }
const line = { key: "line", label: "A line underneath", multiline: true }
const family = { key: "family", label: "Signed by", placeholder: "The Sharma family" }

export const MODERN_DESIGNS: CardDesign[] = [
  {
    id: "north-light",
    name: "North Light",
    blurb: "Aurora over a silent forest, and all of you beneath it.",
    collection: "Modern",
    photos: [{ label: "Your family", windowWidth: 1165 }],
    fields: [greeting, line, family],
    defaults: { greeting: "Peace on Earth", line: "However far apart we are, it's the same sky.", family: "From all of us" },
    palettes: [
      { name: "Polar", bg: "#061428", ink: "#f4f7ee", accent: "#2bbf8f", accent2: "#1aa0a8", soft: "#143b59", gold: "#b6e27c", deep: "#0a1e2c" },
      { name: "Fjord", bg: "#07211f", ink: "#f2f6ea", accent: "#5bd68d", accent2: "#2c9d7e", soft: "#124a48", gold: "#d7e68a", deep: "#072a26" },
      { name: "Ember sky", bg: "#1a0d12", ink: "#fff1e0", accent: "#e8603f", accent2: "#f09a3e", soft: "#5a2219", gold: "#ffd27a", deep: "#2a1110" },
    ],
    treatment: "natural",
    backPattern: "pines",
    Front: NorthLight,
  },
  {
    id: "big-noel",
    name: "Big Noël",
    blurb: "One word, one photograph. Nothing to get in the way.",
    collection: "Modern",
    photos: [{ label: "Your family", windowWidth: 1575 }],
    fields: [greeting, line, family, { key: "year", label: "Year" }],
    defaults: { greeting: "Noël", line: "Wishing you a season of small, good things.", family: "The whole family", year: "2026" },
    palettes: [
      { name: "Paper", bg: "#faf7f0", ink: "#1b1a18", accent: "#b42a23", accent2: "#1b1a18", soft: "#e8e2d4", gold: "#b98a35" },
      { name: "Forest", bg: "#163529", ink: "#f4ecd9", accent: "#d6a54a", accent2: "#f4ecd9", soft: "#25493a", gold: "#d6a54a" },
      { name: "Oxblood", bg: "#5a141a", ink: "#f7ead6", accent: "#d6a54a", accent2: "#f7ead6", soft: "#6f2027", gold: "#d6a54a" },
    ],
    treatment: "natural",
    backPattern: "rules",
    Front: BigNoel,
  },
  {
    id: "two-inks",
    name: "Two Inks",
    blurb: "Risograph on uncoated stock, slightly and deliberately off-register.",
    collection: "Modern",
    photos: [{ label: "Your family", windowWidth: 1223 }],
    fields: [greeting, line, family],
    defaults: { greeting: "Jolly", line: "Merry Christmas and a very happy new year", family: "From all of us" },
    palettes: [
      { name: "Red & teal", bg: "#f4eedf", ink: "#17423f", accent: "#f0523d", accent2: "#14514d", soft: "#e4dcc7", gold: "#f0523d" },
      { name: "Orange & green", bg: "#f6efdf", ink: "#144a33", accent: "#f28a2e", accent2: "#14533a", soft: "#e6dcc4", gold: "#f28a2e" },
      { name: "Coral & navy", bg: "#f5eee0", ink: "#17274f", accent: "#f2685a", accent2: "#1a2d5e", soft: "#e4dcc9", gold: "#f2685a" },
    ],
    treatment: "print",
    printInk: (p) => ({ style: "duotone", dark: p.accent2, light: p.bg }),
    backPattern: "stars",
    Front: TwoInks,
  },
]
