"use client"

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Download, Loader2, Play, Sparkles, Trash2, X } from "lucide-react"

/*
 * My Media. Photos keep their own shape (nothing cropped off the top of a head), laid out in columns and grouped
 * by month, with one quiet line under each. Everything you can do with a photo lives in the viewer, which grows out
 * of the photo you tap: big labelled buttons, swipe or arrow keys between items, swipe down or Esc to close.
 */

export type MediaItem = {
  key: string
  id: string
  kind: "photo" | "video"
  type: string
  label: string
  created_at: string
  /** Ready-to-load URL, or null while it's still being made. */
  src: string | null
  failed?: boolean
  downloadName: string
  deletable: boolean
  /** Family portraits: the touch-up page for this one, for when someone doesn't look like themselves. */
  touchUpHref?: string
}

const EASE = "cubic-bezier(0.32,0.72,0,1)"
const FOCUS = "outline-none focus-visible:ring-[3px] focus-visible:ring-primary/40"
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

const shortDate = (iso: string) => {
  const d = new Date(iso)
  const same = d.getFullYear() === new Date().getFullYear()
  return d.toLocaleDateString("en-GB", same ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" })
}
const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
const monthKey = (iso: string) => {
  const d = new Date(iso)
  return `${d.getFullYear()}-${d.getMonth()}`
}
const monthLabel = (iso: string) => {
  const d = new Date(iso)
  const now = new Date()
  if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()) return "This month"
  return d.toLocaleDateString("en-GB", d.getFullYear() === now.getFullYear() ? { month: "long" } : { month: "long", year: "numeric" })
}

/** How many columns fit: two on a phone, up to four on a wide screen. */
function useColumns(ref: React.RefObject<HTMLElement | null>) {
  const [n, setN] = useState(2)
  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const set = (w: number) => setN(w < 560 ? 2 : w < 900 ? 3 : 4)
    set(el.clientWidth)
    const ro = new ResizeObserver(([e]) => set(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return n
}

/* ── tiles ─────────────────────────────────────────────────────────────── */

function Tile({
  item,
  hidden,
  onOpen,
  onDownload,
  register,
  onRatio,
}: {
  item: MediaItem
  hidden: boolean
  onOpen: (item: MediaItem, el: HTMLElement) => void
  onDownload: (item: MediaItem) => void
  register: (key: string, el: HTMLElement | null) => void
  onRatio: (key: string, ratio: number) => void
}) {
  const [ratio, setRatio] = useState<number | null>(null)
  const [loaded, setLoaded] = useState(false)
  const mediaRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const ready = Boolean(item.src)

  const took = useCallback(
    (w: number, h: number) => {
      if (w && h) {
        setRatio(w / h)
        onRatio(item.key, w / h)
      }
      setLoaded(true)
    },
    [item.key, onRatio],
  )
  // A photo already in the cache can finish loading before React is listening, so check once on mount.
  useEffect(() => {
    const im = imgRef.current
    if (im?.complete && im.naturalWidth) took(im.naturalWidth, im.naturalHeight)
    const v = videoRef.current
    if (v && v.readyState >= 1) took(v.videoWidth, v.videoHeight)
  }, [took, item.src])

  useEffect(() => {
    register(item.key, mediaRef.current)
    return () => register(item.key, null)
  }, [item.key, register])

  const media = !ready ? (
    <div className="grid aspect-[4/5] place-items-center bg-surface-2 px-3 text-center text-[13px] text-ink-6">
      {item.failed ? (
        "Couldn't be made"
      ) : (
        <span className="flex flex-col items-center gap-2">
          <Loader2 className="size-5 animate-spin text-ink-7" />
          Still being made
        </span>
      )}
      {!item.failed ? <span aria-hidden="true" className="bb-mm-sheen pointer-events-none absolute inset-0" /> : null}
    </div>
  ) : item.kind === "video" ? (
    <video
      ref={videoRef}
      src={`${item.src}#t=0.1`}
      muted
      playsInline
      loop
      preload="metadata"
      onLoadedMetadata={(e) => took(e.currentTarget.videoWidth, e.currentTarget.videoHeight)}
      className={`block w-full bg-surface-2 object-cover transition-[opacity,scale] duration-700 group-hover:scale-[1.02] ${loaded ? "opacity-100" : "opacity-0"}`}
      style={{ aspectRatio: ratio ? String(ratio) : "4 / 5", transitionTimingFunction: EASE }}
    />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src={item.src!}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      onLoad={(e) => took(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
      className={`block w-full bg-surface-2 object-cover transition-[opacity,scale] duration-700 group-hover:scale-[1.02] ${loaded ? "opacity-100" : "opacity-0"}`}
      style={{ aspectRatio: ratio ? String(ratio) : "4 / 5", transitionTimingFunction: EASE }}
    />
  )

  return (
    <li className="relative">
      <button
        type="button"
        disabled={!ready}
        onClick={() => mediaRef.current && onOpen(item, mediaRef.current)}
        onMouseEnter={() => videoRef.current?.play().catch(() => undefined)}
        onMouseLeave={() => {
          const v = videoRef.current
          if (v) {
            v.pause()
            v.currentTime = 0.1
          }
        }}
        aria-label={ready ? `Open ${item.label.toLowerCase()} from ${longDate(item.created_at)}` : `${item.label}, still being made`}
        className={`group block w-full rounded-[16px] text-left disabled:cursor-default ${FOCUS}`}
      >
        <div
          ref={mediaRef}
          className={`relative overflow-hidden rounded-[14px] bg-surface-2 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)] transition-opacity duration-150 ${hidden ? "opacity-0" : "opacity-100"}`}
        >
          {media}
          {ready && item.kind === "video" ? (
            <span className="pointer-events-none absolute bottom-2.5 left-2.5 flex h-7 items-center gap-1.5 rounded-full bg-black/55 pl-2 pr-2.5 text-[12px] font-medium text-white backdrop-blur-md">
              <Play className="size-3 fill-current" strokeWidth={0} />
              Video
            </span>
          ) : null}
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-2 px-1">
          <span className="truncate text-[13.5px] font-medium text-ink">{item.label}</span>
          <span className="shrink-0 text-[12.5px] tabular-nums text-ink-6">{shortDate(item.created_at)}</span>
        </div>
      </button>

      {/* A quick download for mouse users; on touch it lives in the viewer, one tap away. */}
      {ready ? (
        <button
          type="button"
          onClick={() => onDownload(item)}
          aria-label={`Download ${item.label.toLowerCase()}`}
          title="Download"
          className={`absolute right-2 top-2 hidden size-9 place-items-center rounded-full bg-white/90 text-[#262422] opacity-0 shadow-[0_2px_8px_rgba(0,0,0,0.18)] backdrop-blur transition-[opacity,scale] duration-200 hover:bg-white active:scale-95 focus-visible:opacity-100 [@media(hover:hover)]:grid [li:hover_&]:opacity-100 ${FOCUS}`}
        >
          <Download className="size-4" strokeWidth={2} />
        </button>
      ) : null}
    </li>
  )
}

/* ── viewer ────────────────────────────────────────────────────────────── */

function Viewer({
  items,
  startKey,
  from,
  ratios,
  tileFor,
  onShowing,
  onClose,
  onDownload,
  onDelete,
}: {
  items: MediaItem[]
  startKey: string
  from: DOMRect | null
  ratios: Map<string, number>
  tileFor: (key: string) => HTMLElement | null
  onShowing: (key: string | null) => void
  onClose: () => void
  onDownload: (item: MediaItem) => void
  onDelete: (item: MediaItem) => Promise<boolean>
}) {
  const [key, setKey] = useState(startKey)
  const [vp, setVp] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const mediaRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLDivElement>(null)
  const chromeRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const closing = useRef(false)
  const dir = useRef(0)
  const opened = useRef(false)

  const idx = items.findIndex((i) => i.key === key)
  const item = idx >= 0 ? items[idx] : null
  const prev = idx > 0 ? items[idx - 1] : null
  const next = idx >= 0 && idx < items.length - 1 ? items[idx + 1] : null

  useEffect(() => {
    const onResize = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])

  useEffect(() => {
    onShowing(key)
    setConfirming(false)
  }, [key, onShowing])

  // The media's box on screen: as large as fits between the top and bottom bars, in its own shape.
  const small = vp.w < 640
  const top = small ? 64 : 76
  const bottom = small ? 108 : 112
  const side = small ? 12 : 40
  const ratio = (item && ratios.get(item.key)) || (item?.kind === "video" ? 16 / 9 : 4 / 5)
  const availW = Math.max(100, vp.w - side * 2)
  const availH = Math.max(100, vp.h - top - bottom)
  let bw = availW
  let bh = bw / ratio
  if (bh > availH) {
    bh = availH
    bw = bh * ratio
  }
  const box = { left: (vp.w - bw) / 2, top: top + (availH - bh) / 2, w: bw, h: bh }

  const finish = useCallback(() => {
    onShowing(null)
    onClose()
  }, [onClose, onShowing])

  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    const el = mediaRef.current
    const drag = dragRef.current
    const target = item ? tileFor(item.key)?.getBoundingClientRect() : undefined
    const cur = el?.getBoundingClientRect()
    if (drag) drag.style.transform = ""
    const runs: Animation[] = []
    const onScreen = target && target.width > 0 && target.bottom > 0 && target.top < window.innerHeight
    if (el && cur && target && onScreen) {
      // Fly back into the photo it came from, from wherever a drag left it.
      const s0 = cur.width / box.w
      const s1 = target.width / box.w
      runs.push(
        el.animate(
          [
            { transform: `translate(${cur.left - box.left}px, ${cur.top - box.top}px) scale(${s0})`, borderRadius: `${10 / s0}px` },
            { transform: `translate(${target.left - box.left}px, ${target.top - box.top}px) scale(${s1})`, borderRadius: `${14 / s1}px` },
          ],
          { duration: 380, easing: EASE, fill: "forwards" },
        ),
      )
    } else if (el) {
      runs.push(el.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(0.96)" }], { duration: 220, easing: EASE, fill: "forwards" }))
    }
    const back = backRef.current
    if (back) runs.push(back.animate([{ opacity: getComputedStyle(back).opacity }, { opacity: 0 }], { duration: 320, easing: EASE, fill: "forwards" }))
    chromeRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" })
    Promise.all(runs.map((a) => a.finished.catch(() => undefined))).then(finish)
  }, [box.h, box.left, box.top, box.w, finish, item, tileFor])

  const go = useCallback(
    (step: 1 | -1) => {
      const target = step > 0 ? next : prev
      if (!target || closing.current) return
      dir.current = step
      setKey(target.key)
    },
    [next, prev],
  )

  // Arrival: the first item grows out of its tile, later ones slide in from the side they came from.
  useIsoLayoutEffect(() => {
    const el = mediaRef.current
    if (!el) return
    if (!opened.current) {
      opened.current = true
      backRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: EASE })
      chromeRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 120, easing: EASE, fill: "backwards" })
      if (from) {
        const s = from.width / box.w
        el.animate(
          [
            { transform: `translate(${from.left - box.left}px, ${from.top - box.top}px) scale(${s})`, borderRadius: `${14 / s}px` },
            { transform: "none", borderRadius: "10px" },
          ],
          { duration: 460, easing: EASE },
        )
      } else {
        el.animate([{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: EASE })
      }
      return
    }
    if (dir.current) {
      el.animate([{ opacity: 0, transform: `translateX(${dir.current * 56}px) scale(0.98)` }, { opacity: 1, transform: "none" }], { duration: 340, easing: EASE })
      dir.current = 0
    }
  }, [key])

  // An item that disappears from under the viewer (deleted elsewhere) closes it.
  useEffect(() => {
    if (!item && !closing.current) finish()
  }, [item, finish])

  // Keys, focus and a still page behind.
  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null
    closeRef.current?.focus({ preventScroll: true })
    const html = document.documentElement
    const overflow = html.style.overflow
    html.style.overflow = "hidden"
    return () => {
      html.style.overflow = overflow
      prevFocus?.focus?.({ preventScroll: true })
    }
  }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (confirming) setConfirming(false)
        else close()
      } else if (e.key === "ArrowRight") go(1)
      else if (e.key === "ArrowLeft") go(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [close, confirming, go])

  // Warm the neighbours so stepping through never waits.
  useEffect(() => {
    for (const n of [prev, next]) if (n?.src && n.kind === "photo") new Image().src = n.src
  }, [prev, next])

  // Swipe: sideways to step, down to close. The video keeps its own controls, so drags start outside it.
  const gesture = useRef<{ id: number; x: number; y: number; t: number; lock: "x" | "y" | null; dx: number; dy: number } | null>(null)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("video, button")) return
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), lock: null, dx: 0, dy: 0 }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const g = gesture.current
    const drag = dragRef.current
    if (!g || g.id !== e.pointerId || !drag) return
    g.dx = e.clientX - g.x
    g.dy = e.clientY - g.y
    if (!g.lock && Math.hypot(g.dx, g.dy) > 8) {
      g.lock = Math.abs(g.dx) > Math.abs(g.dy) ? "x" : "y"
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    }
    if (g.lock === "x") {
      const edge = (g.dx > 0 && !prev) || (g.dx < 0 && !next)
      drag.style.transform = `translateX(${edge ? g.dx * 0.3 : g.dx}px)`
    } else if (g.lock === "y") {
      const dy = Math.max(0, g.dy)
      drag.style.transform = `translate(${g.dx * 0.25}px, ${dy}px) scale(${1 - Math.min(dy / 1800, 0.14)})`
      if (backRef.current) backRef.current.style.opacity = String(1 - Math.min(dy / 520, 0.65))
    }
  }
  const settle = () => {
    const drag = dragRef.current
    if (!drag || !drag.style.transform) return
    drag.animate([{ transform: drag.style.transform }, { transform: "none" }], { duration: 280, easing: EASE })
    drag.style.transform = ""
    if (backRef.current) {
      backRef.current.animate([{ opacity: backRef.current.style.opacity || "1" }, { opacity: 1 }], { duration: 280, easing: EASE })
      backRef.current.style.opacity = ""
    }
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const g = gesture.current
    gesture.current = null
    if (!g || g.id !== e.pointerId) return
    const speed = (g.lock === "x" ? Math.abs(g.dx) : g.dy) / Math.max(1, performance.now() - g.t)
    if (g.lock === "x" && (Math.abs(g.dx) > 70 || speed > 0.5) && (g.dx < 0 ? next : prev)) {
      if (dragRef.current) dragRef.current.style.transform = ""
      go(g.dx < 0 ? 1 : -1)
    } else if (g.lock === "y" && (g.dy > 110 || speed > 0.6)) {
      close()
    } else if (!g.lock && !(e.target as HTMLElement).closest("[data-media]")) {
      close()
    } else {
      settle()
    }
  }

  const remove = async () => {
    if (!item || busy) return
    const after = next?.key ?? prev?.key ?? null
    setBusy(true)
    const ok = await onDelete(item)
    setBusy(false)
    setConfirming(false)
    if (!ok) return
    if (after) {
      dir.current = 1
      setKey(after)
    } else {
      closing.current = true
      finish()
    }
  }

  if (!item) return null
  const counter = `${idx + 1} of ${items.length}`
  const BTN = `inline-flex h-11 select-none items-center justify-center gap-2 rounded-full px-5 text-[15px] font-medium transition-[background-color,scale] duration-150 active:scale-[0.97] disabled:opacity-50 ${FOCUS}`
  const ROUND = `grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-white transition-[background-color,scale,opacity] duration-150 hover:bg-white/[0.18] active:scale-95 disabled:pointer-events-none disabled:opacity-30 ${FOCUS}`

  return (
    <div role="dialog" aria-modal="true" aria-label={`${item.label}, ${counter}`} className="fixed inset-0 z-[60] touch-none select-none text-white">
      <div ref={backRef} className="absolute inset-0 bg-[#0f0e0d]/[0.96] backdrop-blur-xl" />

      <div className="absolute inset-0" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={settle}>
        <div ref={dragRef} className="absolute inset-0 will-change-transform">
          <div
            ref={mediaRef}
            data-media
            className="absolute overflow-hidden rounded-[10px] bg-white/[0.04] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]"
            style={{ left: box.left, top: box.top, width: box.w, height: box.h, transformOrigin: "0 0" }}
          >
            {item.kind === "video" ? (
              <video key={item.key} src={item.src!} controls autoPlay playsInline className="block size-full bg-black object-contain" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={item.key} src={item.src!} alt={`${item.label} from ${longDate(item.created_at)}`} draggable={false} className="block size-full object-contain" />
            )}
          </div>
        </div>
      </div>

      <div ref={chromeRef} className="pointer-events-none absolute inset-0">
        <div className="pointer-events-auto absolute inset-x-0 top-0 flex items-center gap-3 px-3 pt-[max(10px,env(safe-area-inset-top))] sm:px-6 sm:pt-4" style={{ height: top }}>
          <div className="min-w-0 flex-1 pl-1">
            <div className="truncate text-[15px] font-medium">{item.label}</div>
            <div className="truncate text-[12.5px] text-white/55">
              {longDate(item.created_at)} <span className="text-white/35">·</span> <span className="tabular-nums">{counter}</span>
            </div>
          </div>
          <button ref={closeRef} type="button" onClick={close} aria-label="Close" className={ROUND}>
            <X className="size-5" strokeWidth={2} />
          </button>
        </div>

        <div
          className="pointer-events-auto absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 px-3 pb-[max(14px,env(safe-area-inset-bottom))] sm:gap-3"
          style={{ height: bottom }}
        >
          {confirming ? (
            <div className="flex w-full max-w-[460px] flex-wrap items-center justify-center gap-x-3 gap-y-2.5 rounded-[26px] bg-white/[0.08] p-2.5 pl-4">
              <span className="flex-1 text-[14px] leading-tight text-white/85">Delete this photo? This can&apos;t be undone.</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setConfirming(false)} disabled={busy} className={`${BTN} bg-white/10 text-white hover:bg-white/[0.16]`}>
                  Cancel
                </button>
                <button type="button" onClick={remove} disabled={busy} className={`${BTN} bg-[#d6453b] text-white hover:bg-[#c23c33]`}>
                  {busy ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <>
              <button type="button" onClick={() => go(-1)} disabled={!prev} aria-label="Previous" className={ROUND}>
                <ChevronLeft className="size-5" strokeWidth={2} />
              </button>
              <button type="button" onClick={() => onDownload(item)} className={`${BTN} bg-white text-[#1f1d1b] hover:bg-[#f2efea]`}>
                <Download className="size-[18px]" strokeWidth={2} />
                Download
              </button>
              {item.touchUpHref ? (
                <Link href={item.touchUpHref} className={`${BTN} bg-white/10 text-white hover:bg-white/[0.16]`}>
                  <Sparkles className="size-[18px]" strokeWidth={2} />
                  <span className="hidden min-[400px]:inline">Touch up</span>
                </Link>
              ) : null}
              {item.deletable ? (
                <button type="button" onClick={() => setConfirming(true)} className={`${BTN} bg-white/10 text-white hover:bg-white/[0.16]`}>
                  <Trash2 className="size-[18px]" strokeWidth={2} />
                  <span className="hidden min-[400px]:inline">Delete</span>
                </button>
              ) : null}
              <button type="button" onClick={() => go(1)} disabled={!next} aria-label="Next" className={ROUND}>
                <ChevronRight className="size-5" strokeWidth={2} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/* ── gallery ───────────────────────────────────────────────────────────── */

export function MediaGallery({
  items,
  onDownload,
  onDelete,
}: {
  items: MediaItem[]
  onDownload: (item: MediaItem) => void
  onDelete: (item: MediaItem) => Promise<boolean>
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const cols = useColumns(rootRef)
  const tiles = useRef(new Map<string, HTMLElement>())
  const ratios = useRef(new Map<string, number>())
  const [open, setOpen] = useState<{ key: string; from: DOMRect | null } | null>(null)
  const [showing, setShowing] = useState<string | null>(null)

  const viewable = useMemo(() => items.filter((i) => i.src), [items])
  const groups = useMemo(() => {
    const out: { key: string; label: string; items: MediaItem[] }[] = []
    for (const it of items) {
      const k = monthKey(it.created_at)
      const last = out[out.length - 1]
      if (last && last.key === k) last.items.push(it)
      else out.push({ key: k, label: monthLabel(it.created_at), items: [it] })
    }
    return out
  }, [items])

  const register = useCallback((key: string, el: HTMLElement | null) => {
    if (el) tiles.current.set(key, el)
    else tiles.current.delete(key)
  }, [])
  const onRatio = useCallback((key: string, r: number) => {
    ratios.current.set(key, r)
  }, [])
  const tileFor = useCallback((key: string) => tiles.current.get(key) ?? null, [])
  const onOpen = useCallback((item: MediaItem, el: HTMLElement) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    setOpen({ key: item.key, from: reduce ? null : el.getBoundingClientRect() })
  }, [])
  const onClose = useCallback(() => setOpen(null), [])

  return (
    <div ref={rootRef} className="mt-6 sm:mt-8">
      {groups.map((g) => {
        // Items go across the columns in turn, so the newest read left to right along the top row.
        const columns: MediaItem[][] = Array.from({ length: cols }, () => [])
        g.items.forEach((it, i) => columns[i % cols].push(it))
        return (
          <section key={g.key} className="mb-9 sm:mb-12">
            <div className="mb-3.5 flex items-baseline gap-2 px-1 sm:mb-4">
              <span className="text-[16px] font-medium tracking-[-0.01em] text-ink sm:text-[17px]">{g.label}</span>
              <span className="text-[13px] tabular-nums text-ink-6">{g.items.length}</span>
            </div>
            <div className="flex items-start gap-2.5 sm:gap-4">
              {columns.map((col, ci) => (
                <ul key={ci} className="m-0 flex min-w-0 flex-1 list-none flex-col gap-4 p-0 sm:gap-5">
                  {col.map((it) => (
                    <Tile
                      key={it.key}
                      item={it}
                      hidden={showing === it.key}
                      onOpen={onOpen}
                      onDownload={onDownload}
                      register={register}
                      onRatio={onRatio}
                    />
                  ))}
                </ul>
              ))}
            </div>
          </section>
        )
      })}

      {open ? (
        <Viewer
          items={viewable}
          startKey={open.key}
          from={open.from}
          ratios={ratios.current}
          tileFor={tileFor}
          onShowing={setShowing}
          onClose={onClose}
          onDownload={onDownload}
          onDelete={onDelete}
        />
      ) : null}

      <style>{`
        .bb-mm-sheen { background: linear-gradient(100deg, transparent 30%, rgb(255 255 255 / .45) 50%, transparent 70%); background-size: 250% 100%; animation: bb-mm-sheen 1.8s ease-in-out infinite; }
        @keyframes bb-mm-sheen { from { background-position: 120% 0; } to { background-position: -120% 0; } }
        @media (prefers-reduced-motion: reduce) { .bb-mm-sheen { animation: none; display: none; } }
      `}</style>
    </div>
  )
}
