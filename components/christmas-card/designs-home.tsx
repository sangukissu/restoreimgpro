"use client"

import { FONT as F } from "@/lib/christmas-card/fonts"
import type { CardDesign, DesignProps, Palette } from "@/lib/christmas-card/types"
import { Bauble, Bg, CX, Foil, Frangipani, Grain, H, Photo, Snow, T, W, archPath, fir, rng, star, useCard, useSvgId } from "./art"

/* ── The 24th Door ─────────────────────────────────────────────────────── */

function DoorIcon({ kind, x, y, fill }: { kind: number; x: number; y: number; fill: string }) {
  if (kind === 0) return <path d={star(x, y, 34, 14)} fill={fill} />
  if (kind === 1) return <path d={fir(x, y + 38, 62, 80, 3)} fill={fill} />
  if (kind === 2)
    return (
      <g fill={fill}>
        <circle cx={x} cy={y + 4} r="26" />
        <rect x={x - 7} y={y - 32} width="14" height="12" />
      </g>
    )
  if (kind === 3) return <path d={`M${x} ${y + 30}c-46-30-40-66-16-66 10 0 16 8 16 14 0-6 6-14 16-14 24 0 30 36-16 66z`} fill={fill} />
  return (
    <g stroke={fill} strokeWidth="6" strokeLinecap="round">
      {[0, 60, 120].map((r) => (
        <line key={r} x1={x} y1={y - 32} x2={x} y2={y + 32} transform={`rotate(${r} ${x} ${y})`} />
      ))}
    </g>
  )
}

function AdventDoor({ x, y, w, h, n, index, p }: { x: number; y: number; w: number; h: number; n: number; index: number; p: Palette }) {
  const panels = [p.accent, p.accent2, p.soft]
  const fill = panels[index % panels.length]
  const ink = index % panels.length === 2 ? p.accent : p.soft
  return (
    <g>
      <rect x={x + 7} y={y + 7} width={w - 14} height={h - 14} rx="10" fill={fill} />
      <rect x={x + 18} y={y + 18} width={w - 36} height={h - 36} rx="6" fill="none" stroke={ink} strokeWidth="2.5" opacity="0.5" />
      <DoorIcon kind={index % 5} x={x + w / 2} y={y + h / 2 + 26} fill={ink} />
      <T x={x + w / 2} y={y + 72} w={w - 40} v={String(n)} font={F.playfair} weight={700} size={46} fill={ink} />
      <circle cx={x + w - 34} cy={y + h / 2} r="5" fill={p.gold} />
    </g>
  )
}

function Advent({ p, f }: DesignProps) {
  const cols = 6
  const left = 112
  const cellW = (W - left * 2) / cols
  const cellH = 218
  const top = 112
  const numbers = [7, 19, 2, 13, 22, 5, 16, 1, 10, 21, 4, 17, 11, 3, 20, 8, 14, 23]
  const doors: { x: number; y: number; n: number }[] = []
  for (let r = 0; r < 2; r++) for (let c = 0; c < cols; c++) doors.push({ x: left + c * cellW, y: top + r * cellH, n: numbers[r * cols + c] })
  const openTop = top + cellH * 2 + 10
  const openHeight = 990
  const belowY = openTop + openHeight + 10
  for (let c = 0; c < cols; c++) doors.push({ x: left + c * cellW, y: belowY, n: numbers[12 + c] })
  const windowX = left + 7
  const hinge = W - left - 7
  const flap = 150
  return (
    <>
      <Bg fill={p.bg} />
      {doors.map((door, i) => (
        <AdventDoor key={i} x={door.x} y={door.y} w={cellW} h={cellH} n={door.n} index={i} p={p} />
      ))}
      <rect x={windowX} y={openTop} width={hinge - windowX} height={openHeight} rx="10" fill="#0d0a08" />
      <Photo slot={0} x={windowX + 12} y={openTop + 12} w={hinge - windowX - flap - 12} h={openHeight - 24} radius={6} empty={p.soft} emptyInk={p.accent} />
      <path d={`M${hinge} ${openTop}L${hinge - flap} ${openTop + 56}V${openTop + openHeight - 56}L${hinge} ${openTop + openHeight}Z`} fill={p.gold} />
      <path d={`M${hinge - 16} ${openTop + 32}L${hinge - flap + 14} ${openTop + 76}V${openTop + openHeight - 76}L${hinge - 16} ${openTop + openHeight - 32}Z`} fill="none" stroke={p.bg} strokeWidth="3" opacity="0.5" />
      <T x={hinge - flap / 2} y={openTop + openHeight / 2 + 34} w={flap - 30} v="24" font={F.playfair} weight={700} size={96} fill={p.bg} />
      <T x={CX} y={belowY + cellH + 118} w={1230} v={f.greeting} font={F.playfair} italic size={118} min={58} fill={p.ink} />
      <Grain opacity={0.6} />
    </>
  )
}

/* ── All on One Tree: for people who have never shared a photo ─────────── */

const TIERS: Record<number, number[]> = { 1: [1], 2: [2], 3: [1, 2], 4: [1, 3], 5: [1, 2, 2], 6: [1, 2, 3], 7: [1, 2, 4], 8: [1, 3, 4] }

function OneTree({ p, f }: DesignProps) {
  const { photos } = useCard()
  const foil = useSvgId()
  const filled = Math.max(1, photos.filter(Boolean).length)
  const rows = TIERS[Math.min(8, filled)]
  const areaTop = 400
  const areaBottom = 1700
  const rowGap = (areaBottom - areaTop) / rows.length
  const longest = Math.max(...rows)
  // Sized from the widest row, so the outermost bauble always stays clear of the printer's trim.
  const radius = Math.min(rowGap * 0.36, 190, (1275 / longest - 56) / 2)
  let slot = 0
  const places = rows.flatMap((count, row) => {
    const y = areaTop + rowGap * (row + 0.46)
    const spread = (row + 1) / rows.length
    const width = (count - 1) * (radius * 2 + 56) * (0.9 + spread * 0.1)
    return Array.from({ length: count }, (_, index) => {
      const x = count === 1 ? CX : CX - width / 2 + (width / (count - 1)) * index
      return { x, y, slot: slot++ }
    })
  })
  const treeBase = 1790
  return (
    <>
      <Foil id={foil} base={p.gold} />
      <Bg fill={p.bg} />
      <Snow count={130} seed={52} fill={p.soft} max={9} opacity={0.55} />
      <path d={fir(CX, treeBase, 1370, 1560, 6)} fill={p.accent2} />
      <g fill="none" stroke={`url(#${foil})`} strokeWidth="6" opacity="0.7">
        {[
          [560, 170],
          [800, 300],
          [1040, 430],
          [1280, 560],
          [1520, 660],
        ].map(([y, half], i) => (
          <path key={i} d={`M${CX - half} ${y}Q${CX} ${y + 130} ${CX + half} ${y - 30}`} />
        ))}
      </g>
      {Array.from({ length: 34 }, (_, i) => {
        const scatter = rng(33 + i * 7)
        const y = 540 + scatter() * 1190
        const reach = (600 * (y - 230)) / 1560
        const x = CX + (scatter() * 2 - 1) * reach
        const r = 12 + scatter() * 13
        return <Bauble key={i} cx={x} cy={y} r={r} fill={["#c93a32", p.gold, p.soft][i % 3]} hi="#fff" cap={p.gold} />
      })}
      <rect x={CX - 56} y={treeBase} width="112" height="76" fill={p.accent} />
      <path d={star(CX, 222, 92, 38)} fill={`url(#${foil})`} />
      {places.map(({ x, y, slot: index }) => {
        const key = `name${index + 1}`
        return (
          <g key={index}>
            <line x1={x} y1={y - radius - 56} x2={x} y2={y - radius} stroke={`url(#${foil})`} strokeWidth="5" />
            <rect x={x - 24} y={y - radius - 18} width="48" height="26" rx="5" fill={`url(#${foil})`} />
            <circle cx={x} cy={y} r={radius + 14} fill={`url(#${foil})`} />
            <Photo
              slot={index}
              x={x - radius}
              y={y - radius}
              w={radius * 2}
              h={radius * 2}
              clip={`M${x - radius} ${y}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0Z`}
              empty={p.bg}
              emptyInk={p.soft}
            />
            <T x={x} y={y + radius + 52} w={radius * 2.4} v={f[key] ?? ""} font={F.caveat} weight={500} size={54} min={26} fill={p.soft} />
          </g>
        )
      })}
      <T x={CX} y={2008} w={1230} v={f.greeting} font={F.fraunces} weight={600} size={108} min={54} fill={p.ink} />
      <Grain opacity={0.5} />
    </>
  )
}

/* ── Parol: the star lantern over Manila and Kerala ────────────────────── */

function Lantern({ cx, cy, r, p }: { cx: number; cy: number; r: number; p: Palette }) {
  const glow = useSvgId()
  const segments = [p.accent, p.gold, p.soft, p.accent2]
  const points = Array.from({ length: 10 }, (_, i) => {
    const radius = i % 2 ? r * 0.44 : r
    const angle = ((-90 + i * 36) * Math.PI) / 180
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]
  })
  const left = points[6]
  const right = points[4]
  return (
    <g>
      <radialGradient id={glow}>
        <stop offset="0" stopColor={p.gold} stopOpacity="0.8" />
        <stop offset="0.45" stopColor={p.accent} stopOpacity="0.28" />
        <stop offset="1" stopColor={p.bg} stopOpacity="0" />
      </radialGradient>
      <circle cx={cx} cy={cy} r={r * 2.2} fill={`url(#${glow})`} />
      <line x1={cx} y1="0" x2={cx} y2={cy - r} stroke={p.soft} strokeWidth="4" opacity="0.7" />
      {[left, right].map(([x, y], i) => (
        <g key={i}>
          {[-26, -8, 10, 28].map((dx, k) => (
            <path key={k} d={`M${x + dx * 0.4} ${y}q${dx} 90 ${dx * 0.7} ${150 + (k % 2) * 34}`} stroke={segments[(k + i) % 4]} strokeWidth="11" fill="none" strokeLinecap="round" />
          ))}
        </g>
      ))}
      {points.map(([x, y], i) => {
        const [nx, ny] = points[(i + 1) % points.length]
        return <path key={i} d={`M${cx} ${cy}L${x} ${y}L${nx} ${ny}Z`} fill={segments[i % 4]} stroke={p.bg} strokeWidth="3" />
      })}
      <path d={star(cx, cy, r, r * 0.44)} fill="none" stroke={p.gold} strokeWidth="9" strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r * 0.15} fill="#fff6d8" />
    </g>
  )
}

function Parol({ p, f }: DesignProps) {
  const sky = useSvgId()
  const random = rng(91)
  return (
    <>
      <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={p.bg} />
        <stop offset="1" stopColor={p.soft2 ?? p.bg} />
      </linearGradient>
      <rect width={W} height={H} fill={`url(#${sky})`} />
      {Array.from({ length: 46 }, (_, i) => (
        <path key={i} d={star(random() * W, random() * 780, 6 + random() * 10, 2.4 + random() * 3.4, 4, 0)} fill={p.soft} opacity={0.35 + random() * 0.6} />
      ))}
      <Lantern cx={CX} cy={430} r={330} p={p} />
      <rect x="182" y="952" width="1211" height="802" rx="24" fill={p.gold} />
      <Photo slot={0} x={200} y={970} w={1175} h={766} radius={14} empty={p.accent2} emptyInk={p.soft} />
      <T x={CX} y={1905} w={1230} v={f.greeting} font={F.dmSerif} size={146} min={66} fill={p.ink} />
      <T x={CX} y={2008} w={1150} v={f.line} font={F.josefin} size={48} min={26} fill={p.ink} opacity={0.86} />
      <Grain opacity={0.45} />
    </>
  )
}

/* ── Southern Summer: for everyone having Christmas at the beach ───────── */

function Summer({ p, f }: DesignProps) {
  const wave = (y: number, shift: number) => `M-40 ${y}q130-56 260 0t260 0 260 0 260 0 260 0 260 0 260 0V${H + 40}H-40Z`.replace("M-40", `M${-40 - shift}`)
  const arch = archPath(190, 300, 1195, 1060, 300)
  return (
    <>
      <Bg fill={p.bg} />
      <circle cx={CX} cy="800" r="735" fill={p.gold} />
      <g stroke={p.gold} strokeWidth="26" strokeLinecap="round">
        {Array.from({ length: 22 }, (_, i) => (
          <line key={i} x1={CX} y1={800 - 776} x2={CX} y2={800 - 880} transform={`rotate(${i * 16.36 - 172} ${CX} 800)`} />
        ))}
      </g>
      <path d={arch} fill="none" stroke={p.soft} strokeWidth="38" />
      <Photo slot={0} x={190} y={300} w={1195} h={1060} clip={arch} empty={p.accent} emptyInk={p.soft} />
      <path d={wave(1380, 90)} fill={p.accent} />
      <path d={wave(1470, 10)} fill={p.accent2} />
      <path d={wave(1700, 130)} fill={p.sand ?? p.soft} />
      <T x={CX} y={1640} w={1250} v={f.greeting} font={F.bebas} size={210} min={92} spacing={5} fill={p.soft} />
      <T x={CX} y={1860} w={1090} v={f.line} font={F.caveat} weight={500} size={78} min={42} fill={p.ink} />
      <T x={CX} y={1968} w={1000} v={f.family} font={F.josefin} weight={600} upper spacing={5} size={40} min={24} fill={p.ink} opacity={0.82} />
      <Frangipani x={196} y={1910} r={120} petal="#fffaf0" heart={p.gold} />
      <Frangipani x={1385} y={1940} r={94} petal="#fffaf0" heart={p.gold} />
      <Frangipani x={1262} y={2070} r={62} petal="#fffaf0" heart={p.gold} />
      <Grain opacity={0.45} />
    </>
  )
}

/* ── One Candle: a quiet card for someone who is missed ────────────────── */

function OneCandle({ p, f }: DesignProps) {
  const { photos } = useCard()
  const glow = useSvgId()
  const wax = useSvgId()
  const hasPhoto = Boolean(photos[0])
  const flameY = hasPhoto ? 1000 : 720
  const candleTop = flameY + 130
  const candleH = hasPhoto ? 420 : 620
  const ovalCx = CX
  const ovalCy = 500
  const rx = 300
  const ry = 340
  return (
    <>
      <radialGradient id={glow}>
        <stop offset="0" stopColor={p.gold} stopOpacity="0.7" />
        <stop offset="0.5" stopColor={p.gold} stopOpacity="0.14" />
        <stop offset="1" stopColor={p.gold} stopOpacity="0" />
      </radialGradient>
      <linearGradient id={wax} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={p.soft} stopOpacity="0.72" />
        <stop offset="0.45" stopColor={p.soft} />
        <stop offset="1" stopColor={p.soft} stopOpacity="0.62" />
      </linearGradient>
      <Bg fill={p.bg} />
      <circle cx={CX} cy={flameY} r="760" fill={`url(#${glow})`} />
      {hasPhoto ? (
        <>
          <ellipse cx={ovalCx} cy={ovalCy} rx={rx + 14} ry={ry + 14} fill="none" stroke={p.gold} strokeWidth="5" opacity="0.8" />
          <Photo
            slot={0}
            x={ovalCx - rx}
            y={ovalCy - ry}
            w={rx * 2}
            h={ry * 2}
            clip={`M${ovalCx - rx} ${ovalCy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`}
            empty={p.bg}
            emptyInk={p.ink}
          />
        </>
      ) : null}
      <path d={`M${CX} ${flameY - 118}C${CX + 62} ${flameY - 26} ${CX + 50} ${flameY + 62} ${CX} ${flameY + 72}C${CX - 50} ${flameY + 62} ${CX - 62} ${flameY - 26} ${CX} ${flameY - 118}Z`} fill={p.gold} />
      <path d={`M${CX} ${flameY - 48}C${CX + 26} ${flameY} ${CX + 22} ${flameY + 48} ${CX} ${flameY + 62}C${CX - 22} ${flameY + 48} ${CX - 26} ${flameY} ${CX} ${flameY - 48}Z`} fill="#fff8e4" />
      <rect x={CX - 3.5} y={flameY + 62} width="7" height="68" fill={p.ink} opacity="0.7" />
      <rect x={CX - 105} y={candleTop} width="210" height={candleH} rx="10" fill={`url(#${wax})`} />
      <T x={CX} y={1700} w={1180} v={f.greeting} font={F.cormorant} weight={500} italic size={104} min={56} lines={2} lh={1.08} fill={p.ink} />
      <T x={CX} y={1860} w={1180} v={f.remembered} font={F.pinyon} size={170} min={78} fill={p.gold} />
      <T x={CX} y={1990} w={1100} v={f.line} font={F.cormorant} weight={500} size={56} min={32} fill={p.ink} opacity={0.82} />
      <Grain opacity={0.42} />
    </>
  )
}

const greeting = { key: "greeting", label: "Greeting" }
const line = { key: "line", label: "A line underneath", multiline: true }
const family = { key: "family", label: "Signed by", placeholder: "With love, the Sharma family" }

const TREE_SLOTS = Array.from({ length: 8 }, (_, i) => ({ label: `Person ${i + 1}`, windowWidth: 300, optional: i > 0 }))

export const HOME_DESIGNS: CardDesign[] = [
  {
    id: "the-24th-door",
    name: "The 24th Door",
    blurb: "An advent calendar, open at the only door that matters.",
    collection: "Close to home",
    photos: [{ label: "Your family", windowWidth: 1190 }],
    fields: [greeting],
    defaults: { greeting: "Worth the wait" },
    palettes: [
      { name: "Toy shop", bg: "#f3e7d0", ink: "#2d3a2e", accent: "#be2f2b", accent2: "#24594a", soft: "#f9f0dc", gold: "#d7a23b" },
      { name: "Pine", bg: "#163a2e", ink: "#f6edd9", accent: "#b6302b", accent2: "#256951", soft: "#efe3c8", gold: "#d9a93f" },
      { name: "Night", bg: "#131e38", ink: "#f4eddc", accent: "#c13c33", accent2: "#27507d", soft: "#ece2c9", gold: "#deb14f" },
    ],
    treatment: "warm",
    backPattern: "snow",
    Front: Advent,
  },
  {
    id: "all-on-one-tree",
    name: "All on One Tree",
    blurb: "One photo of each person, up to eight, all on the same tree.",
    collection: "Close to home",
    photos: TREE_SLOTS,
    fields: [
      greeting,
      ...Array.from({ length: 8 }, (_, i) => ({ key: `name${i + 1}`, label: `Name ${i + 1}`, maxLength: 20 })),
    ],
    defaults: { greeting: "Together, wherever we are", name1: "Dad", name2: "Mum", name3: "Daughter", name4: "Son", name5: "", name6: "", name7: "", name8: "" },
    palettes: [
      { name: "Fir night", bg: "#0f2a22", ink: "#f6edd9", accent: "#7a4a24", accent2: "#1d5240", soft: "#f6edd9", gold: "#ddb155" },
      { name: "Ruby", bg: "#55151a", ink: "#f8ecd8", accent: "#2a1508", accent2: "#215a45", soft: "#f8ecd8", gold: "#e3b95f" },
      { name: "Snowfall", bg: "#e9ece6", ink: "#1f3a2e", accent: "#6f4522", accent2: "#20604a", soft: "#ffffff", gold: "#c29336" },
    ],
    treatment: "natural",
    backPattern: "pines",
    Front: OneTree,
  },
  {
    id: "parol",
    name: "Parol",
    blurb: "The star lantern that lights up Manila and every porch in Kerala.",
    collection: "Close to home",
    photos: [{ label: "Your family", windowWidth: 1175 }],
    fields: [greeting, line, family],
    defaults: { greeting: "Maligayang Pasko", line: "Sending the warmth of home to wherever you are.", family: "" },
    palettes: [
      { name: "Manila night", bg: "#0e1a3f", soft2: "#27386e", ink: "#f8f1df", accent: "#d93a3a", accent2: "#1f8a72", soft: "#f6eed8", gold: "#f2bd4a" },
      { name: "Kerala red", bg: "#5f0f19", soft2: "#a02a24", ink: "#fbeed7", accent: "#f2a13a", accent2: "#1e7a5f", soft: "#fff1d8", gold: "#f6c75c" },
      { name: "First light", bg: "#16365a", soft2: "#e3875a", ink: "#fff5e3", accent: "#e0483f", accent2: "#f0ac46", soft: "#fff3dd", gold: "#ffd16c" },
    ],
    treatment: "warm",
    backPattern: "stars",
    Front: Parol,
  },
  {
    id: "southern-summer",
    name: "Southern Summer",
    blurb: "For everyone having Christmas lunch in a swimsuit.",
    collection: "Close to home",
    photos: [{ label: "Your family", windowWidth: 1195 }],
    fields: [greeting, line, family],
    defaults: { greeting: "Merry Christmas", line: "From down under, with sunscreen on", family: "" },
    palettes: [
      { name: "Bondi", bg: "#8fd6da", ink: "#143b45", accent: "#19939d", accent2: "#0f6f7c", soft: "#fff9ec", gold: "#ffcd52", sand: "#f3dfb6" },
      { name: "Sunset", bg: "#f7b08a", ink: "#4a1f1a", accent: "#e0603f", accent2: "#c23e39", soft: "#fff5e6", gold: "#ffd166", sand: "#f6dfbd" },
      { name: "Noon", bg: "#ffe07a", ink: "#143f3f", accent: "#2aa79b", accent2: "#127a78", soft: "#fffaf0", gold: "#ff9f45", sand: "#f6e3bd" },
    ],
    treatment: "warm",
    backPattern: "waves",
    Front: Summer,
  },
  {
    id: "one-candle",
    name: "One Candle",
    blurb: "A quiet card, for a Christmas when someone is missed.",
    collection: "Close to home",
    photos: [{ label: "Their photo (optional)", windowWidth: 600, optional: true }],
    fields: [
      { key: "greeting", label: "Words", multiline: true },
      { key: "remembered", label: "Their name", placeholder: "Their name" },
      { key: "line", label: "A line underneath", multiline: true },
    ],
    defaults: { greeting: "Keeping a place for", remembered: "someone we love", line: "Thinking of you today and always." },
    palettes: [
      { name: "Candlelight", bg: "#1b1410", ink: "#f4e8d4", accent: "#8a5a2c", accent2: "#3a2a1e", soft: "#f5ecd9", gold: "#efbe62" },
      { name: "Winter dusk", bg: "#18222e", ink: "#ecebe2", accent: "#4a627a", accent2: "#2b3b4d", soft: "#eff0e8", gold: "#ecc477" },
      { name: "Linen", bg: "#efe7d8", ink: "#3a3027", accent: "#b89a6f", accent2: "#d9ccb5", soft: "#fffaf0", gold: "#c6924a" },
    ],
    treatment: "natural",
    backPattern: "rules",
    Front: OneCandle,
  },
]
