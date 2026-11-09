"use client"

import React, { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { buildPainter, loadImage, type Painter, type SceneKind } from "./stage-particles"

/*
 * What fills the canvas while a tool is working. The family's own photo is cut into small chips that come apart
 * and go back together, and each tool acts out what it does with them (see stage-particles.ts):
 *
 *   restore   the faded print blows apart from one edge and lands back clear
 *   portrait  separate prints swirl into one shared print
 *   add       the person's photo streams into the family photo and settles there
 *   remove    the painted area lifts off as dust and the gap fills in from around it
 *   animate   the photo breathes with depth while a wave of light runs through it
 *   hug       the two photos unravel, wrap round each other and meet
 *
 * Text is kept to a title and an honest clock: time so far and the usual time. No percentages, no phases.
 * Under reduced motion the scene is drawn once, at its finished state.
 */

export type StageScene = SceneKind

/** Height of the scene area. The canvas covers the whole stage so chips can fly past it. */
const SCENE_H = "clamp(200px, 40vh, 380px)"

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

/** Seconds since `since` (a job picked up again after a reload keeps its real age), or since mount. */
function useElapsed(since?: string) {
  const [seconds, setSeconds] = useState(0)
  const startRef = useRef(0)
  useEffect(() => {
    const from = since ? Date.parse(since) : NaN
    const candidate = Number.isFinite(from) && from <= Date.now() ? from : Date.now()
    // A job's start time can arrive after the clock began. Only ever move it earlier, so it never jumps back to 0:00.
    const start = startRef.current ? Math.min(startRef.current, candidate) : candidate
    startRef.current = start
    const tick = () => setSeconds(Math.max(0, Math.floor((Date.now() - start) / 1000)))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [since])
  return seconds
}

/** Runs the particle scene on `canvas`, sized to `stage`, with the photos placed inside `box`. */
function useParticles(
  stageRef: React.RefObject<HTMLDivElement | null>,
  boxRef: React.RefObject<HTMLDivElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  scene: SceneKind,
  srcs: string[],
  mask?: string,
) {
  const [ready, setReady] = useState(false)
  const key = srcs.join("\n")

  useEffect(() => {
    const stage = stageRef.current
    const box = boxRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!stage || !box || !canvas || !ctx || !key) return

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let cancelled = false
    let raf = 0
    let timer = 0
    let painter: Painter | null = null
    let imgs: HTMLImageElement[] = []
    let maskImg: HTMLImageElement | null = null
    let W = 0
    let H = 0
    let dpr = 1
    const start = performance.now()

    const paint = (t: number) => {
      if (!painter) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      painter.draw(ctx, t)
    }

    const layout = () => {
      if (cancelled || !imgs.length) return
      W = stage.clientWidth
      H = stage.clientHeight
      if (!W || !H) return
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      try {
        painter = buildPainter(scene, {
          W,
          H,
          dpr,
          region: { x: box.offsetLeft, y: box.offsetTop, w: box.offsetWidth, h: box.offsetHeight },
          imgs,
          mask: maskImg,
          small: W < 520,
        })
      } catch {
        painter = null
        return
      }
      setReady(true)
      if (reduce) paint(painter.rest)
    }

    const frame = (now: number) => {
      paint((now - start) / 1000)
      raf = requestAnimationFrame(frame)
    }

    Promise.all([Promise.all(key.split("\n").map(loadImage)), mask ? loadImage(mask) : Promise.resolve(null)]).then(([loaded, m]) => {
      if (cancelled) return
      imgs = loaded.filter((x): x is HTMLImageElement => Boolean(x))
      maskImg = m
      layout()
      if (!reduce) raf = requestAnimationFrame(frame)
    })

    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(layout, 120)
    })
    ro.observe(stage)

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
      ro.disconnect()
    }
  }, [stageRef, boxRef, canvasRef, scene, key, mask])

  return ready
}

/**
 * Keeps the photos the scene started with. A photo's address changes mid-job, from the local preview
 * to the uploaded copy, and treating that as a new photo stopped the scene to download and rebuild it.
 * It only takes a new list for another scene, or when more photos turn up than it had.
 */
function useHeldImages(scene: SceneKind, images: string[]) {
  const [held, setHeld] = useState({ scene, images })
  if (held.scene !== scene || images.length > held.images.length) {
    setHeld({ scene, images })
    return images
  }
  return held.images
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`

export function GenerationStage({
  scene,
  images,
  mask,
  title,
  typical,
  startedAt,
}: {
  /** When the job began, so the clock stays true after a reload. Defaults to when the stage appeared. */
  startedAt?: string
  scene: StageScene
  /** The family's own photos for this job, first one used for the ambient light. */
  images: (string | null | undefined)[]
  /** Remove a person: the painted area, as an image whose opaque pixels mark it. */
  mask?: string
  title: string
  /** The usual time, e.g. "usually about a minute". */
  typical?: string
}) {
  const list = useHeldImages(
    scene,
    images.filter((x): x is string => Boolean(x)),
  )
  const elapsed = useElapsed(startedAt)
  const first = list[0]
  const stageRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ready = useParticles(stageRef, boxRef, canvasRef, scene, list, mask)

  return (
    <div
      ref={stageRef}
      role="status"
      className="relative flex min-h-[360px] flex-1 flex-col items-center justify-center overflow-hidden bg-[#151311] px-4 py-6 sm:min-h-[460px] sm:py-8 lg:min-h-[600px]"
    >
      {first ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={first} alt="" aria-hidden="true" className="bb-st-ambient pointer-events-none absolute inset-0 size-full scale-[1.4] object-cover opacity-50 blur-[56px] saturate-[1.25]" />
      ) : null}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_42%,rgba(21,19,17,0.15),rgba(21,19,17,0.94)_75%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.13] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn("pointer-events-none absolute inset-0 size-full transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
      />

      {/* Where the photos sit. Empty: the canvas draws into its place. */}
      <div ref={boxRef} aria-hidden="true" className="relative w-full max-w-[600px]" style={{ height: SCENE_H }} />

      <div className="relative mt-6 text-center sm:mt-8">
        <div className="bb-st-title text-[16px] font-medium tracking-[-0.01em] text-white sm:text-[17px]">{title}</div>
        <div className="mt-1 text-[13px] tabular-nums text-white/55">
          {clock(elapsed)}
          {typical ? ` · ${typical}` : ""}
        </div>
      </div>

      <style>{`
        .bb-st-ambient { animation: bb-st-breathe 9s ease-in-out infinite alternate; }
        @keyframes bb-st-breathe { from { transform: scale(1.4); opacity: .42; } to { transform: scale(1.55); opacity: .6; } }

        .bb-st-title {
          background: linear-gradient(100deg, rgba(255,255,255,.62) 0%, rgba(255,255,255,.62) 38%, #fff 47%, #ffe2c6 50%, #fff 53%, rgba(255,255,255,.62) 62%, rgba(255,255,255,.62) 100%);
          background-size: 250% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: bb-st-shimmer 3.2s cubic-bezier(.45,0,.25,1) infinite;
        }
        @keyframes bb-st-shimmer { from { background-position: 100% 0; } to { background-position: 0% 0; } }

        @media (prefers-reduced-motion: reduce) {
          .bb-st-ambient { animation: none; }
          .bb-st-title { animation: none; background: none; color: #fff; }
        }
      `}</style>
    </div>
  )
}
