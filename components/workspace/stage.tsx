"use client"

import React, { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

/*
 * What fills the canvas while a tool is working. It covers the whole canvas, and each tool acts out what it does
 * with the family's own photos:
 *
 *   restore   a glowing line sweeps across the faded print and it comes back clear behind it
 *   portrait  the separate photos drift in from the edges and gather into one group
 *   add       the person's photo glides in and settles into the family photo
 *   remove    only the area you painted shimmers and dissolves
 *   animate   the portrait moves gently while a row of frames runs underneath, like a timeline
 *   hug       the two photos drift towards each other and meet in a warm glow
 *
 * Text is kept to a title and an honest clock: time so far and the usual time. No percentages, no phases.
 * Transforms, opacity and clip-path only; under reduced motion every scene rests on its finished state.
 */

export type StageScene = "restore" | "portrait" | "add" | "remove" | "animate" | "hug"

/** Height of the scene area, shared by every print so they can size from it. */
const SCENE_H = "clamp(200px, 40vh, 380px)"

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

const AGED = "grayscale(0.85) sepia(0.55) contrast(0.74) brightness(0.72) blur(1.2px)"
const CLEAR = "contrast(1.06) saturate(1.12) brightness(1.03)"
const PRINT = "overflow-hidden rounded-[6px] bg-[#f3efe8] p-[4px] shadow-[0_22px_50px_-14px_rgba(0,0,0,0.75)] sm:p-[5px]"

type Vars = React.CSSProperties & Record<`--${string}`, string>

function useElapsed() {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const id = window.setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => window.clearInterval(id)
  }, [])
  return seconds
}

function useRatio(src?: string) {
  const [ratio, setRatio] = useState<number | null>(null)
  useEffect(() => {
    if (!src) return
    const img = new Image()
    img.onload = () => setRatio(img.naturalWidth / img.naturalHeight || null)
    img.src = src
  }, [src])
  return ratio ?? 4 / 3
}

/** A box with the photo's own shape that fits inside `frac` of the scene's height and the scene's width. */
const fit = (ratio: number, frac: number): React.CSSProperties => ({
  width: `min(100%, calc(${SCENE_H} * ${frac} * ${ratio}))`,
  aspectRatio: String(ratio),
})

function Print({ src, className, style, imgStyle }: { src: string; className?: string; style?: React.CSSProperties; imgStyle?: React.CSSProperties }) {
  return (
    <div className={cn(PRINT, className)} style={style}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" draggable={false} className="block size-full rounded-[3px] object-cover" style={imgStyle} />
    </div>
  )
}

function Seam() {
  return (
    <span aria-hidden="true" className="bb-st-seam pointer-events-none absolute -inset-y-[4%] left-full w-0">
      <span className="absolute inset-y-0 -left-[64px] w-[64px] bg-gradient-to-r from-transparent to-[rgba(255,214,170,0.22)]" />
      <span className="absolute inset-y-0 -left-px w-[2px] rounded-full bg-white shadow-[0_0_10px_2px_rgba(255,220,180,0.9),0_0_36px_8px_rgba(205,105,40,0.55)]" />
    </span>
  )
}

function RestoreScene({ src }: { src: string }) {
  const ratio = useRatio(src)
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative" style={fit(ratio, 1)}>
        <Print src={src} className="absolute inset-0" imgStyle={{ filter: AGED }} />
        <Print src={src} className="bb-st-develop absolute inset-0" imgStyle={{ filter: CLEAR }} />
        <Seam />
      </div>
    </div>
  )
}

/* Where each photo starts (scattered) and ends (gathered), as translate % of its own size and a rotation. */
const GATHER: Record<number, { s: [number, number, number]; e: [number, number, number] }[]> = {
  1: [{ s: [0, 30, 0], e: [0, 0, 0] }],
  2: [
    { s: [-125, -18, -14], e: [-30, 0, -4] },
    { s: [125, 14, 12], e: [30, 3, 5] },
  ],
  3: [
    { s: [-130, -22, -14], e: [-48, 4, -6] },
    { s: [130, -16, 12], e: [48, 4, 6] },
    { s: [0, 70, 6], e: [0, -5, -1] },
  ],
  4: [
    { s: [-130, -30, -14], e: [-54, 3, -6] },
    { s: [130, -26, 12], e: [54, 5, 6] },
    { s: [-110, 60, 9], e: [-18, -5, -2] },
    { s: [110, 62, -9], e: [18, -2, 3] },
  ],
}

function PortraitScene({ images }: { images: string[] }) {
  const plan = GATHER[Math.min(4, Math.max(1, images.length))]
  return (
    <div className="absolute inset-0 grid place-items-center">
      <span aria-hidden="true" className="bb-st-glow pointer-events-none absolute size-[78%] rounded-full bg-[radial-gradient(circle,rgba(255,214,170,0.5),rgba(205,105,40,0.2)_40%,transparent_70%)]" />
      {images.slice(0, 4).map((src, i) => {
        const { s, e } = plan[i]
        const vars: Vars = {
          height: "62%",
          aspectRatio: "4 / 5",
          "--sx": `${s[0]}%`,
          "--sy": `${s[1]}%`,
          "--sr": `${s[2]}deg`,
          "--ex": `${e[0]}%`,
          "--ey": `${e[1]}%`,
          "--er": `${e[2]}deg`,
          transform: `translate(${e[0]}%, ${e[1]}%) rotate(${e[2]}deg)`,
          animationDelay: `${i * 0.12}s`,
        }
        return <Print key={`${src}-${i}`} src={src} className="bb-st-gather [grid-area:1/1]" style={vars} />
      })}
    </div>
  )
}

function AddScene({ base, person }: { base: string; person?: string }) {
  const ratio = useRatio(base)
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="bb-st-receive relative rounded-[6px] [grid-area:1/1]" style={fit(ratio, 0.86)}>
        <Print src={base} className="absolute inset-0" />
      </div>
      {person ? (
        <Print src={person} className="bb-st-join [grid-area:1/1]" style={{ height: "44%", aspectRatio: "4 / 5", opacity: 0 }} />
      ) : null}
    </div>
  )
}

function RemoveScene({ src, mask }: { src: string; mask?: string }) {
  const ratio = useRatio(src)
  const masked: React.CSSProperties | undefined = mask
    ? { maskImage: `url(${mask})`, WebkitMaskImage: `url(${mask})`, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }
    : undefined
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative" style={fit(ratio, 1)}>
        <Print src={src} className="absolute inset-0" />
        <div className="pointer-events-none absolute inset-[4px] overflow-hidden rounded-[3px] sm:inset-[5px]">
          {mask ? (
            <div className="absolute inset-0" style={masked}>
              <div className="bb-st-mend absolute inset-0 bg-[rgba(205,105,40,0.38)]" />
              <div className="bb-st-shine absolute inset-0 bg-[linear-gradient(110deg,rgba(255,240,220,0)_30%,rgba(255,244,230,0.95)_50%,rgba(255,240,220,0)_70%)] bg-[length:260%_100%]" />
            </div>
          ) : (
            <div className="bb-st-roam absolute size-[38%] rounded-full bg-[radial-gradient(circle,rgba(255,240,220,0.75),transparent_65%)]" />
          )}
        </div>
      </div>
    </div>
  )
}

function AnimateScene({ src }: { src: string }) {
  const ratio = useRatio(src)
  const frames = Array.from({ length: 10 })
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-x-0 top-0 grid h-[74%] place-items-center [perspective:900px]">
        <div className="bb-st-alive relative" style={fit(ratio, 0.74)}>
          <Print src={src} className="absolute inset-0" />
        </div>
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-x-[3%] bottom-0 h-[17%] overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_18%,black_82%,transparent)]"
      >
        <div className="bb-st-reel flex h-full w-max gap-1.5">
          {[...frames, ...frames].map((_, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={src}
              alt=""
              draggable={false}
              className="h-full w-auto shrink-0 rounded-[5px] object-cover opacity-70"
              style={{ aspectRatio: String(ratio), filter: i % 2 ? "brightness(0.85)" : "brightness(1.05)" }}
            />
          ))}
        </div>
        <span className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 rounded-full bg-white shadow-[0_0_14px_3px_rgba(205,105,40,0.6)]" />
      </div>
    </div>
  )
}

function HugScene({ images }: { images: string[] }) {
  const [a, b] = images
  const side = (src: string | undefined, dir: -1 | 1) =>
    src ? (
      <Print
        src={src}
        className={cn("[grid-area:1/1]", dir < 0 ? "bb-st-hug-l" : "bb-st-hug-r")}
        style={{ height: "68%", aspectRatio: "4 / 5", transform: `translate(${dir * 30}%, 2%) rotate(${dir * 3}deg)` }}
      />
    ) : null
  return (
    <div className="absolute inset-0 grid place-items-center">
      <span aria-hidden="true" className="bb-st-warm pointer-events-none absolute size-[64%] rounded-full bg-[radial-gradient(circle,rgba(255,200,150,0.55),rgba(205,105,40,0.22)_42%,transparent_70%)]" />
      {side(a, -1)}
      {side(b, 1)}
    </div>
  )
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`

export function GenerationStage({
  scene,
  images,
  mask,
  title,
  typical,
}: {
  scene: StageScene
  /** The family's own photos for this job, first one used for the ambient light. */
  images: (string | null | undefined)[]
  /** Remove a person: the painted area, as an image whose opaque pixels mark it. */
  mask?: string
  title: string
  /** The usual time, e.g. "usually about a minute". */
  typical?: string
}) {
  const list = images.filter((x): x is string => Boolean(x))
  const elapsed = useElapsed()
  const first = list[0]

  let body: React.ReactNode = null
  if (first) {
    if (scene === "restore") body = <RestoreScene src={first} />
    else if (scene === "portrait") body = <PortraitScene images={list} />
    else if (scene === "add") body = <AddScene base={first} person={list[1]} />
    else if (scene === "remove") body = <RemoveScene src={first} mask={mask} />
    else if (scene === "animate") body = <AnimateScene src={first} />
    else body = <HugScene images={list} />
  }

  return (
    <div
      role="status"
      className="relative flex min-h-[360px] flex-1 flex-col items-center justify-center overflow-hidden bg-[#151311] px-4 py-6 sm:min-h-[460px] sm:py-8 lg:min-h-[600px]"
    >
      {first ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={first} alt="" aria-hidden="true" className="bb-st-ambient pointer-events-none absolute inset-0 size-full scale-[1.4] object-cover opacity-50 blur-[56px] saturate-[1.25]" />
      ) : null}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_42%,rgba(21,19,17,0.15),rgba(21,19,17,0.94)_75%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.13] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />

      <div className="relative w-full max-w-[600px]" style={{ height: SCENE_H }}>
        {body}
      </div>

      <div className="relative mt-6 text-center sm:mt-8">
        <div className="text-[16px] font-medium tracking-[-0.01em] text-white sm:text-[17px]">{title}</div>
        <div className="mt-1 text-[13px] tabular-nums text-white/55">
          {clock(elapsed)}
          {typical ? ` · ${typical}` : ""}
        </div>
      </div>

      <style>{`
        .bb-st-ambient { animation: bb-st-breathe 9s ease-in-out infinite alternate; }
        @keyframes bb-st-breathe { from { transform: scale(1.4); opacity: .42; } to { transform: scale(1.55); opacity: .6; } }

        .bb-st-develop { clip-path: inset(0 100% 0 0); animation: bb-st-develop 5s cubic-bezier(.65,0,.35,1) infinite; }
        @keyframes bb-st-develop {
          0%, 6% { clip-path: inset(0 100% 0 0); opacity: 1; }
          58%, 86% { clip-path: inset(0 0 0 0); opacity: 1; }
          100% { clip-path: inset(0 0 0 0); opacity: 0; }
        }
        .bb-st-seam { animation: bb-st-seam 5s cubic-bezier(.65,0,.35,1) infinite; }
        @keyframes bb-st-seam {
          0%, 6% { left: 0%; opacity: 0; }
          9% { opacity: 1; }
          58% { left: 100%; opacity: 1; }
          64%, 100% { left: 100%; opacity: 0; }
        }

        .bb-st-gather { animation: bb-st-gather 6.4s cubic-bezier(.45,0,.2,1) infinite; }
        @keyframes bb-st-gather {
          0%, 6% { transform: translate(var(--sx), var(--sy)) rotate(var(--sr)) scale(.8); opacity: 0; }
          16% { opacity: 1; }
          52%, 84% { transform: translate(var(--ex), var(--ey)) rotate(var(--er)) scale(1); opacity: 1; }
          100% { transform: translate(var(--ex), var(--ey)) rotate(var(--er)) scale(1.04); opacity: 0; }
        }
        .bb-st-glow { opacity: 0; animation: bb-st-glow 6.4s ease-in-out infinite; }
        @keyframes bb-st-glow { 0%, 44% { opacity: 0; transform: scale(.7); } 60%, 80% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.1); } }

        .bb-st-join { animation: bb-st-join 5.6s cubic-bezier(.45,0,.2,1) infinite; }
        @keyframes bb-st-join {
          0%, 8% { transform: translate(210%, 8%) rotate(10deg); opacity: 0; }
          20% { opacity: 1; }
          58% { transform: translate(55%, 10%) rotate(1deg) scale(.82); opacity: 1; }
          72%, 100% { transform: translate(45%, 10%) scale(.66); opacity: 0; }
        }
        .bb-st-receive { animation: bb-st-receive 5.6s ease-in-out infinite; }
        @keyframes bb-st-receive {
          0%, 56% { box-shadow: 0 0 0 0 rgba(255,214,170,0); }
          70% { box-shadow: 0 0 0 3px rgba(255,236,214,.9), 0 0 60px 10px rgba(205,105,40,.5); }
          100% { box-shadow: 0 0 0 0 rgba(255,214,170,0); }
        }

        .bb-st-mend { animation: bb-st-mend 2.6s ease-in-out infinite alternate; }
        @keyframes bb-st-mend { from { opacity: .95; } to { opacity: .15; } }
        .bb-st-shine { animation: bb-st-shine 2.2s linear infinite; }
        @keyframes bb-st-shine { from { background-position: 130% 0; } to { background-position: -130% 0; } }
        .bb-st-roam { animation: bb-st-roam 7s ease-in-out infinite alternate; }
        @keyframes bb-st-roam { 0% { left: 6%; top: 10%; } 50% { left: 52%; top: 46%; } 100% { left: 24%; top: 58%; } }

        .bb-st-alive { transform-style: preserve-3d; animation: bb-st-alive 6s ease-in-out infinite alternate; }
        @keyframes bb-st-alive {
          0% { transform: rotateY(-5deg) rotateX(2deg) scale(1); }
          100% { transform: rotateY(5deg) rotateX(-1.5deg) scale(1.035); }
        }
        .bb-st-reel { animation: bb-st-reel 14s linear infinite; }
        @keyframes bb-st-reel { from { transform: translateX(0); } to { transform: translateX(-50%); } }

        .bb-st-hug-l { animation: bb-st-hug-l 6s cubic-bezier(.45,0,.2,1) infinite; }
        .bb-st-hug-r { animation: bb-st-hug-r 6s cubic-bezier(.45,0,.2,1) infinite; }
        @keyframes bb-st-hug-l {
          0%, 6% { transform: translate(-120%, 4%) rotate(-9deg); opacity: 0; }
          18% { opacity: 1; }
          55%, 86% { transform: translate(-30%, 2%) rotate(-3deg); opacity: 1; }
          100% { transform: translate(-30%, 2%) rotate(-3deg); opacity: 0; }
        }
        @keyframes bb-st-hug-r {
          0%, 6% { transform: translate(120%, 4%) rotate(9deg); opacity: 0; }
          18% { opacity: 1; }
          55%, 86% { transform: translate(30%, 2%) rotate(3deg); opacity: 1; }
          100% { transform: translate(30%, 2%) rotate(3deg); opacity: 0; }
        }
        .bb-st-warm { opacity: 0; animation: bb-st-warm 6s ease-in-out infinite; }
        @keyframes bb-st-warm { 0%, 46% { opacity: 0; transform: scale(.6); } 62%, 84% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.08); } }

        @media (prefers-reduced-motion: reduce) {
          .bb-st-ambient, .bb-st-gather, .bb-st-join, .bb-st-receive, .bb-st-mend, .bb-st-shine, .bb-st-roam,
          .bb-st-alive, .bb-st-reel, .bb-st-hug-l, .bb-st-hug-r { animation: none; }
          .bb-st-develop { animation: none; clip-path: none; }
          .bb-st-seam { display: none; }
          .bb-st-glow, .bb-st-warm { animation: none; opacity: .7; }
        }
      `}</style>
    </div>
  )
}
