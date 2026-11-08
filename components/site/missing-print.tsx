"use client"

import React, { useEffect, useRef } from "react"
import Link from "next/link"
import { ArrowChip, FOCUS, ON_PLATE, PRIMARY } from "@/components/site/plates"

/*
 * The 404 page. "404" is set in small chips, like the pixels of a print, in the page's ink with a few cognac ones.
 * Every few seconds it comes apart from one edge and drifts like dust, then settles back. Chips near the pointer
 * (or a finger) scatter and spring home. No photo, no chrome: one quiet screen and the way back.
 */

type Chip = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; p: number; r1: number; r2: number; r3: number; accent: boolean }

const bell = (v: number) => {
  const s = Math.sin(Math.PI * Math.min(1, Math.max(0, v)))
  return s * s
}

function seeded(seed: number) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function useDustDigits(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let cancelled = false
    let raf = 0
    let visible = true
    let W = 0
    let H = 0
    let dpr = 1
    let cs = 6
    let chips: Chip[] = []
    let ink = "#262422"
    let accent = "#c46a2f"
    const pointer = { x: 0, y: 0, on: false }
    const start = performance.now()
    let last = start

    const build = () => {
      W = canvas.clientWidth
      H = canvas.clientHeight
      if (!W || !H) return
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ink = getComputedStyle(canvas).color || ink
      accent = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() || accent

      // Set "404" in the site's face, as large as the box allows, then read which chips it covers.
      const g = document.createElement("canvas")
      g.width = Math.ceil(W)
      g.height = Math.ceil(H)
      const gg = g.getContext("2d", { willReadFrequently: true })!
      const family = getComputedStyle(document.body).fontFamily || "sans-serif"
      let size = H * 0.98
      gg.font = `600 ${size}px ${family}`
      const wide = gg.measureText("404").width
      if (wide > W * 0.9) size *= (W * 0.9) / wide
      gg.font = `600 ${size}px ${family}`
      gg.textAlign = "center"
      gg.textBaseline = "middle"
      gg.lineJoin = "round"
      gg.lineWidth = size * 0.05
      gg.fillText("404", W / 2, H * 0.53)
      gg.strokeText("404", W / 2, H * 0.53)
      const data = gg.getImageData(0, 0, g.width, g.height).data

      cs = Math.max(4, Math.min(9, Math.round(size / 26)))
      const rand = seeded(404)
      const next: Chip[] = []
      let minX = W
      let maxX = 0
      for (let y = 0; y < H; y += cs) {
        for (let x = 0; x < W; x += cs) {
          const sx = Math.min(g.width - 1, Math.round(x + cs / 2))
          const sy = Math.min(g.height - 1, Math.round(y + cs / 2))
          if (data[(sy * g.width + sx) * 4 + 3] < 128) continue
          const r2 = rand()
          next.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, p: 0, r1: rand(), r2, r3: rand(), accent: r2 < 0.08 })
          minX = Math.min(minX, x)
          maxX = Math.max(maxX, x)
        }
      }
      for (const c of next) c.p = (c.hx - minX) / (maxX - minX || 1)
      chips = next
    }

    const paint = (t: number, dt: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const u = t % 7.5
      const reach = Math.max(W, H) * 0.5
      const R = Math.max(70, cs * 16)
      const s = cs * 0.8
      const o = (cs - s) / 2

      for (const c of chips) {
        // The dust wave: from the left edge, lifting up and to the right, then home again.
        let tx = c.hx
        let ty = c.hy
        let scale = 1
        let A = 0
        if (!reduce) {
          const local = u - (1.4 + c.p * 1.5 + c.r1 * 0.35)
          const F = 2.3 + c.r2 * 0.6
          if (local > 0 && local < F) {
            const g = local / F
            A = bell(Math.pow(g, 0.8))
            const mag = (0.18 + c.r3 * 0.45) * reach
            const sw = Math.sin(g * Math.PI * 2 + c.r1 * 6.28) * (10 + c.r2 * 26)
            tx += (0.72 * mag - 0.69 * sw) * A
            ty += (-0.69 * mag - 0.72 * sw) * A
            scale = 1 - 0.55 * A
          }
        }
        if (reduce) {
          c.x = tx
          c.y = ty
        } else {
          // A spring toward where the chip should be, and a push away from the pointer.
          let ax = (tx - c.x) * 90 - c.vx * 16
          let ay = (ty - c.y) * 90 - c.vy * 16
          if (pointer.on) {
            const dx = c.x + cs / 2 - pointer.x
            const dy = c.y + cs / 2 - pointer.y
            const d = Math.hypot(dx, dy)
            if (d < R && d > 0.001) {
              const f = (1 - d / R) ** 2 * 5200
              ax += (dx / d) * f
              ay += (dy / d) * f
            }
          }
          c.vx += ax * dt
          c.vy += ay * dt
          c.x += c.vx * dt
          c.y += c.vy * dt
        }
        const moved = Math.min(1, Math.hypot(c.x - c.hx, c.y - c.hy) / (cs * 6))
        ctx.fillStyle = c.accent || A > 0.35 || moved > 0.6 ? accent : ink
        ctx.globalAlpha = (c.accent ? 1 : 0.96) * (0.88 + 0.12 * Math.sin(t * 1.3 + c.r2 * 6.28)) * (1 - 0.25 * A)
        const sc = scale * s
        ctx.fillRect(c.x + o + (s - sc) / 2, c.y + o + (s - sc) / 2, sc, sc)
      }
      ctx.globalAlpha = 1
    }

    const frame = (now: number) => {
      const dt = Math.min(1 / 30, (now - last) / 1000)
      last = now
      paint((now - start) / 1000, dt)
      raf = visible ? requestAnimationFrame(frame) : 0
    }
    const kick = () => {
      if (!raf && !cancelled && !reduce && chips.length) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }

    const ready = document.fonts?.ready ?? Promise.resolve()
    ready
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return
        build()
        if (reduce) paint(0, 0)
        else kick()
      })

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
      pointer.on = pointer.x > -80 && pointer.y > -80 && pointer.x < r.width + 80 && pointer.y < r.height + 80
    }
    // A finger lifting off lets the chips settle; a mouse keeps pushing until it leaves the page.
    const up = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") pointer.on = false
    }
    const leave = () => {
      pointer.on = false
    }
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerdown", move, { passive: true })
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
    document.documentElement.addEventListener("pointerleave", leave)

    let timer = 0
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        build()
        if (reduce) paint(0, 0)
        else kick()
      }, 120)
    })
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) kick()
    })
    io.observe(canvas)

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerdown", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      document.documentElement.removeEventListener("pointerleave", leave)
      ro.disconnect()
      io.disconnect()
    }
  }, [canvasRef])
}

export function NotFoundHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useDustDigits(canvasRef)

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-surface text-ink">
      <header className="relative mx-auto flex h-14 w-full max-w-[1120px] items-center px-4 sm:h-16 sm:px-6">
        <Link href="/" className={`flex items-center gap-2.5 rounded-full ${FOCUS}`} aria-label="BringBack home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/bringback-logo.webp" alt="" width={28} height={28} className="size-7 rounded-full" />
          <span className="text-[16px] font-medium tracking-[-0.02em]">BringBack</span>
        </Link>
      </header>

      <div className="relative flex flex-1 flex-col items-center justify-center px-4 pb-14 sm:pb-20">
        <canvas ref={canvasRef} role="img" aria-label="404" className="block h-[clamp(150px,30vh,280px)] w-full max-w-[720px] text-ink" />

        <h1 className="mt-8 max-w-[30ch] text-balance text-center !text-[clamp(22px,3vw,28px)] !leading-[1.25] !tracking-[-0.025em] text-ink sm:mt-10">
          This page is missing. <span className="text-ink-6">The link may be old, or the address mistyped.</span>
        </h1>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className={PRIMARY}>
            Back to the homepage
            <ArrowChip />
          </Link>
          <Link href="/old-photo-restoration" className={ON_PLATE}>
            Restore a photo
          </Link>
        </div>
      </div>
    </main>
  )
}
