"use client"

import { FONT as F } from "@/lib/christmas-card/fonts"
import type { CardDesign, DesignProps, Palette } from "@/lib/christmas-card/types"
import { Bg, CX, Grain, H, Photo, Snow, T, W, stampEdge, star, useSvgId } from "./art"

/* ── Par Avion: for family on the other side of the world ──────────────── */

function Airmail({ p, f }: DesignProps) {
  const stripes = useSvgId()
  const stamp = stampEdge(190, 430, 1195, 975)
  const cancel = (y: number) => `M880 ${y}c50-30 100-30 150 0s100 30 150 0 100-30 150 0 100 30 150 0`
  return (
    <>
      <Bg fill={p.bg} />
      <pattern id={stripes} width="360" height="360" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="360" height="360" fill={p.bg} />
        <rect width="90" height="360" fill={p.accent} />
        <rect x="180" width="90" height="360" fill={p.accent2} />
      </pattern>
      <path d={`M0 0H${W}V${H}H0ZM122 122V${H - 122}H${W - 122}V122Z`} fillRule="evenodd" fill={`url(#${stripes})`} />
      <rect x="122" y="122" width={W - 244} height={H - 244} fill="none" stroke={p.ink} strokeOpacity="0.16" strokeWidth="3" />

      <g transform="rotate(-5 330 268)">
        <rect x="178" y="214" width="316" height="96" fill="none" stroke={p.accent2} strokeWidth="6" />
        <T x={336} y={280} w={280} v="Par Avion" upper font={F.josefin} weight={600} size={46} spacing={6} fill={p.accent2} />
      </g>

      <path d={stamp} transform="translate(9 12)" fill="#1a120a" opacity="0.2" />
      <path d={stamp} fill={p.soft} />
      <Photo slot={0} x={236} y={476} w={1103} h={818} empty={p.gold} emptyInk={p.ink} />
      <T x={240} y={1366} w={700} v="Christmas Post" upper font={F.josefin} weight={600} size={38} spacing={7} fill={p.accent} anchor="start" />
      <T x={1336} y={1372} w={200} v="25" font={F.abril} size={74} fill={p.accent} anchor="end" />

      <g stroke={p.accent2} strokeWidth="6" fill="none" opacity="0.72">
        {[300, 334, 368].map((y) => (
          <path key={y} d={cancel(y)} />
        ))}
      </g>
      <g transform="translate(1198 300)">
        <circle r="128" fill={p.bg} opacity="0.9" />
        <circle r="128" fill="none" stroke={p.accent2} strokeWidth="7" opacity="0.85" />
        <circle r="102" fill="none" stroke={p.accent2} strokeWidth="3.5" opacity="0.85" />
        <T x={0} y={-28} w={176} v={f.place} upper font={F.josefin} weight={600} size={32} min={17} spacing={3} fill={p.accent2} />
        <T x={0} y={26} w={180} v="25 Dec" upper font={F.elite} size={42} fill={p.accent2} />
        <T x={0} y={72} w={160} v={f.year} font={F.elite} size={36} fill={p.accent2} />
      </g>

      <T x={CX} y={1610} w={1180} v={f.greeting} font={F.apple} size={104} min={50} fill={p.ink} />
      <T x={CX} y={1730} w={1130} v={f.line} font={F.caveat} weight={500} size={66} min={40} lines={2} lh={1.12} fill={p.ink} opacity={0.82} />
      <T x={CX} y={1960} w={1100} v={f.family} font={F.caveat} weight={500} size={78} min={42} fill={p.accent} />
      <Grain opacity={0.65} />
    </>
  )
}

/* ── Slide Night: the family carousel in the dark front room ───────────── */

function SlideMount({ x, y, size, rotate, paper, edge }: { x: number; y: number; size: number; rotate: number; paper: string; edge: string }) {
  return (
    <g transform={`rotate(${rotate} ${x + size / 2} ${y + size / 2})`} opacity="0.92">
      <rect x={x} y={y} width={size} height={size} rx={size * 0.05} fill={paper} />
      <rect x={x + size * 0.09} y={y + size * 0.16} width={size * 0.82} height={size * 0.62} rx={size * 0.03} fill={edge} />
    </g>
  )
}

function Slide({ p, f }: DesignProps) {
  const glow = useSvgId()
  return (
    <>
      <radialGradient id={glow} cx="0.5" cy="0.4" r="0.78">
        <stop offset="0" stopColor={p.gold} stopOpacity="0.55" />
        <stop offset="1" stopColor={p.bg} stopOpacity="0" />
      </radialGradient>
      <Bg fill={p.bg} />
      <rect width={W} height={H} fill={`url(#${glow})`} />
      <SlideMount x={62} y={214} size={980} rotate={-11} paper={p.accent2} edge={p.bg} />
      <SlideMount x={530} y={620} size={980} rotate={9} paper={p.accent} edge={p.bg} />

      <rect x="149" y="289" width="1293" height="1293" rx="62" fill="#000" opacity="0.26" />
      <rect x="141" y="276" width="1293" height="1293" rx="62" fill={p.soft} />
      <rect x="141" y="276" width="1293" height="1293" rx="62" fill="none" stroke="#000" strokeOpacity="0.08" strokeWidth="3" />
      <T x={212} y={382} w={760} v="Christmas Colour Transparency" upper font={F.josefin} weight={600} size={32} spacing={5} fill={p.ink} anchor="start" />
      <path d={star(1344, 366, 34, 14)} fill={p.accent} />
      <rect x="226" y="426" width="1123" height="842" rx="40" fill="#120d0a" />
      <Photo slot={0} x={240} y={440} w={1095} h={814} radius={30} empty={p.gold} emptyInk={p.ink} />
      <T x={228} y={1366} w={820} v={f.family} font={F.elite} size={52} min={28} fill={p.ink} anchor="start" />
      <T x={228} y={1436} w={820} v={`Dec. ${f.year}`} font={F.elite} size={42} fill={p.ink} opacity={0.7} anchor="start" />
      <g fill={p.accent}>
        <rect x="1210" y="1360" width="136" height="16" />
        <rect x="1210" y="1392" width="136" height="16" fill={p.accent2} />
        <rect x="1210" y="1424" width="136" height="16" fill={p.gold} />
      </g>

      <T x={CX} y={1800} w={1260} v={f.greeting} font={F.fraunces} italic size={158} min={72} fill={p.contrastInk ?? p.ink} />
      <T x={CX} y={1930} w={1120} v={f.line} font={F.caveat} weight={500} size={70} min={42} lines={2} lh={1.08} fill={p.contrastInk ?? p.ink} opacity={0.82} />
      <Grain opacity={0.8} />
    </>
  )
}

/* ── On the Line: prints drying on a string of fairy lights ────────────── */

function Polaroid({ slot, x, y, w, h, photoH, rotate, caption, p }: { slot: number; x: number; y: number; w: number; h: number; photoH: number; rotate: number; caption: string; p: Palette }) {
  const inset = w * 0.075
  return (
    <g transform={`rotate(${rotate} ${x + w / 2} ${y})`}>
      <rect x={x + 8} y={y + 14} width={w} height={h} fill="#000" opacity="0.32" />
      <rect x={x} y={y} width={w} height={h} fill="#fbf8f0" />
      <Photo slot={slot} x={x + inset} y={y + inset} w={w - inset * 2} h={photoH} empty="#e7dfd0" emptyInk="#7b6f60" />
      <T x={x + w / 2} y={y + inset + photoH + (h - inset - photoH) * 0.66} w={w - inset * 2} v={caption} font={F.caveat} weight={500} size={w * 0.09} min={22} fill="#2b2622" />
      <rect x={x + w / 2 - 14} y={y - 44} width="28" height="86" rx="6" fill={p.gold} />
      <rect x={x + w / 2 - 14} y={y - 6} width="28" height="5" fill="#000" opacity="0.25" />
    </g>
  )
}

function Bulbs({ path, points, p }: { path: string; points: [number, number][]; p: Palette }) {
  const colours = [p.accent, p.gold, p.accent2, p.soft]
  return (
    <>
      <path d={path} fill="none" stroke="#0a0705" strokeWidth="6" opacity="0.8" />
      {points.map(([x, y], index) => {
        const colour = colours[index % colours.length]
        return (
          <g key={index}>
            <circle cx={x} cy={y + 34} r="62" fill={colour} opacity="0.18" />
            <rect x={x - 8} y={y} width="16" height="18" fill="#0a0705" />
            <path d={`M${x - 15} ${y + 18}c-8 26 8 42 15 42s23-16 15-42z`} fill={colour} />
          </g>
        )
      })}
    </>
  )
}

function Line({ p, f }: DesignProps) {
  const spread = (from: number, to: number, y: number, sag: number, n: number): [number, number][] =>
    Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n
      return [from + (to - from) * t, y + 4 * sag * t * (1 - t)]
    })
  return (
    <>
      <Bg fill={p.bg} />
      <Snow count={70} seed={31} fill={p.soft} max={7} opacity={0.3} />
      <Bulbs path={`M-20 170Q${CX} 360 ${W + 20} 170`} points={spread(0, W, 170, 92, 9)} p={p} />
      <Polaroid slot={1} x={176} y={262} w={560} h={650} photoH={500} rotate={-4} caption={f.cap2} p={p} />
      <Polaroid slot={2} x={838} y={266} w={560} h={650} photoH={500} rotate={3.6} caption={f.cap3} p={p} />
      <Bulbs path={`M-20 950Q${CX} 1130 ${W + 20} 950`} points={spread(0, W, 950, 90, 9)} p={p} />
      <Polaroid slot={0} x={222} y={1030} w={1130} h={830} photoH={660} rotate={-1.2} caption={f.cap1} p={p} />
      <T x={CX} y={2030} w={1220} v={f.greeting} font={F.pinyon} size={140} min={70} fill={p.ink} />
      <Grain opacity={0.5} />
    </>
  )
}

/* ── The Family Gazette: a year's news, front page ─────────────────────── */

function Gazette({ p, f }: DesignProps) {
  const left = 145
  const right = W - 145
  return (
    <>
      <Bg fill={p.bg} />
      <T x={CX} y={318} w={right - left} v={`The ${f.family} Gazette`} font={F.fraktur} size={190} min={82} fill={p.ink} />
      <rect x={left} y="362" width={right - left} height="7" fill={p.ink} />
      <rect x={left} y="376" width={right - left} height="2.5" fill={p.ink} />
      <T x={left} y={427} w={380} v={`Vol. ${f.year}`} upper font={F.oldStandard} size={33} spacing={2} fill={p.ink} anchor="start" />
      <T x={CX} y={427} w={520} v="Christmas Edition" upper font={F.oldStandard} weight={700} size={33} spacing={2} fill={p.accent} />
      <T x={right} y={427} w={380} v="Price: One Hug" upper font={F.oldStandard} size={33} spacing={2} fill={p.ink} anchor="end" />
      <rect x={left} y="452" width={right - left} height="2.5" fill={p.ink} />

      <T x={CX} y={606} w={right - left} v={f.greeting} upper font={F.oldStandard} weight={700} size={148} min={62} lines={2} lh={1.02} fill={p.ink} />
      <Photo slot={0} x={left} y={800} w={right - left} h={800} empty={p.soft} emptyInk={p.ink} />
      <T x={left} y={1648} w={right - left} v={f.caption} font={F.oldStandard} italic={false} size={36} min={24} fill={p.ink} anchor="start" opacity={0.84} />
      <rect x={left} y="1676" width={right - left} height="2.5" fill={p.ink} />

      <T x={left} y={1738} w={620} v={f.story1} font={F.oldStandard} size={40} min={27} lines={7} lh={1.24} fill={p.ink} anchor="start" />
      <rect x={CX - 1} y="1702" width="2.5" height="326" fill={p.ink} opacity="0.6" />
      <T x={CX + 24} y={1738} w={620} v={f.story2} font={F.oldStandard} size={40} min={27} lines={7} lh={1.24} fill={p.ink} anchor="start" />
      <Grain opacity={0.85} />
    </>
  )
}

const family = { key: "family", label: "Signed by", placeholder: "With love, the Sharma family" }

export const MEMORY_DESIGNS: CardDesign[] = [
  {
    id: "par-avion",
    name: "Par Avion",
    blurb: "A stamp from home, postmarked for whoever couldn't be there.",
    collection: "Memories",
    photos: [{ label: "Your family", windowWidth: 1103 }],
    fields: [
      { key: "greeting", label: "Greeting" },
      { key: "line", label: "A line underneath", multiline: true },
      family,
      { key: "place", label: "Postmarked from", placeholder: "Your town" },
      { key: "year", label: "Year" },
    ],
    defaults: { greeting: "Wish you were here", line: "Different cities, one family. Thinking of you this Christmas.", family: "With love from all of us", place: "Home", year: "2026" },
    palettes: [
      { name: "Blue & red", bg: "#f2e8d5", ink: "#2b2a33", accent: "#c8372d", accent2: "#21407a", soft: "#fdfaf2", gold: "#e3d4b4" },
      { name: "Evergreen", bg: "#efe7d3", ink: "#23332b", accent: "#a23226", accent2: "#1f5a44", soft: "#fdfaf2", gold: "#d9cda9" },
      { name: "Night mail", bg: "#17243b", ink: "#f4ecdc", accent: "#d9513f", accent2: "#d8c58f", soft: "#f6efe0", gold: "#34425e" },
    ],
    treatment: "warm",
    backPattern: "airmail",
    Front: Airmail,
  },
  {
    id: "slide-night",
    name: "Slide Night",
    blurb: "The projector comes out. Your family, in a cardboard slide mount.",
    collection: "Memories",
    photos: [{ label: "Your family", windowWidth: 1095 }],
    fields: [
      { key: "greeting", label: "Greeting" },
      { key: "line", label: "A line underneath", multiline: true },
      { key: "family", label: "Written on the slide", placeholder: "The Sharma family" },
      { key: "year", label: "Year" },
    ],
    defaults: { greeting: "The good old days are now", line: "Merry Christmas, from all of us.", family: "The whole family", year: "2026" },
    palettes: [
      { name: "Tungsten", bg: "#241811", ink: "#2c241c", accent: "#c8452f", accent2: "#d8a23a", soft: "#efe5d0", gold: "#a8652a", contrastInk: "#f5ead6" },
      { name: "Lightbox", bg: "#ece3d0", ink: "#2c241c", accent: "#c8452f", accent2: "#2e6a70", soft: "#fbf6ea", gold: "#f9efd6", contrastInk: "#2c241c" },
      { name: "Cherry", bg: "#6f1a1b", ink: "#2c241c", accent: "#e39a3c", accent2: "#e8d9b8", soft: "#f3e8d3", gold: "#c9483a", contrastInk: "#f8ecd8" },
    ],
    treatment: "warm",
    backPattern: "film",
    Front: Slide,
  },
  {
    id: "on-the-line",
    name: "On the Line",
    blurb: "Three prints, pegged up under the fairy lights.",
    collection: "Memories",
    photos: [
      { label: "The big one", windowWidth: 960 },
      { label: "Left print", windowWidth: 476 },
      { label: "Right print", windowWidth: 476 },
    ],
    fields: [
      { key: "greeting", label: "Greeting" },
      { key: "cap1", label: "Caption, big print" },
      { key: "cap2", label: "Caption, left print" },
      { key: "cap3", label: "Caption, right print" },
    ],
    defaults: { greeting: "Merry Christmas", cap1: "All of us, this year", cap2: "Summer", cap3: "Our favourite day" },
    palettes: [
      { name: "Fir", bg: "#14342b", ink: "#f7eeda", accent: "#e24b3c", accent2: "#4bb3a6", soft: "#f6efe0", gold: "#e8b64c" },
      { name: "Oxblood", bg: "#451316", ink: "#f8ecd8", accent: "#f0a33c", accent2: "#7ec3b0", soft: "#f6efe0", gold: "#e9c56a" },
      { name: "Midnight", bg: "#141d33", ink: "#f4efe2", accent: "#e5533f", accent2: "#5fb9c9", soft: "#f6efe0", gold: "#efc15a" },
    ],
    treatment: "warm",
    backPattern: "stars",
    Front: Line,
  },
  {
    id: "family-gazette",
    name: "The Family Gazette",
    blurb: "Your year, reported on the front page.",
    collection: "Memories",
    photos: [{ label: "Front page photo", windowWidth: 1285 }],
    fields: [
      { key: "family", label: "Family name", placeholder: "Sharma", maxLength: 24 },
      { key: "greeting", label: "Headline", maxLength: 54 },
      { key: "caption", label: "Photo caption", maxLength: 70 },
      { key: "story1", label: "First story", multiline: true },
      { key: "story2", label: "Second story", multiline: true },
      { key: "year", label: "Year" },
    ],
    defaults: {
      family: "Family",
      greeting: "Family survives another year",
      caption: "Pictured: everyone, briefly getting along.",
      story1: "Sources close to the kitchen confirm the turkey was mostly fine. All members remain on speaking terms, pending the board games.",
      story2: "In other news, the dog remains undefeated. Outlook for the new year: hopeful, with scattered naps. Merry Christmas to all our readers.",
      year: "2026",
    },
    palettes: [
      { name: "Newsprint", bg: "#ece6d6", ink: "#1e1c19", accent: "#b1261f", accent2: "#1e1c19", soft: "#d8d1bf", gold: "#ece6d6" },
      { name: "Salmon", bg: "#f2d9c3", ink: "#241814", accent: "#a7291f", accent2: "#241814", soft: "#e5c7ae", gold: "#f2d9c3" },
      { name: "Evening", bg: "#1c1f24", ink: "#ece6d6", accent: "#e8b64c", accent2: "#ece6d6", soft: "#2c3036", gold: "#1c1f24" },
    ],
    treatment: "print",
    printInk: (p) => ({ style: "halftone", dark: p.ink, light: p.bg }),
    backPattern: "rules",
    Front: Gazette,
  },
]

