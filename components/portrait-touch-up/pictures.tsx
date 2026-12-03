"use client"

import { useState } from "react"
import { Check } from "lucide-react"
import type { HeadBox } from "@/lib/family-portrait/close-up"
import { cn } from "@/lib/utils"
import { FOCUS } from "@/components/workspace/kit"

/*
 * The pictures in the touch-up canvas: a portrait or photo at its own shape, with tappable rings over the heads.
 */

export type Ring = { head: HeadBox; label?: string; selected?: boolean; pulsing?: boolean }

/** A picture fitted to the canvas without cropping, as tall as the canvas allows. */
export function Fitted({ src, alt, ratio, children, onPlace, className }: {
  src: string
  alt: string
  ratio: number | null
  children?: React.ReactNode
  /** When set, a tap on the picture (not on a ring) places a mark there, in 0-1000 units. */
  onPlace?: (x: number, y: number) => void
  className?: string
}) {
  const [measured, setMeasured] = useState<number | null>(null)
  const r = ratio ?? measured ?? 4 / 3
  return (
    <div className={cn("flex flex-1 items-center justify-center p-1.5 sm:p-4", className)}>
      <div className="relative w-full" style={{ aspectRatio: r, maxWidth: `min(100%, calc(560px * ${r}))` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          draggable={false}
          onLoad={(e) => setMeasured(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight || null)}
          onClick={(e) => {
            if (!onPlace) return
            const box = e.currentTarget.getBoundingClientRect()
            onPlace(((e.clientX - box.left) / box.width) * 1000, ((e.clientY - box.top) / box.height) * 1000)
          }}
          className={cn("absolute inset-0 size-full rounded-[16px] object-cover select-none", onPlace && "cursor-crosshair")}
        />
        {children}
      </div>
    </div>
  )
}

/** Rings over heads, placed in percentages so they follow the picture at any size. */
export function Rings({ rings, onToggle }: { rings: Ring[]; onToggle?: (index: number) => void }) {
  return (
    <>
      {rings.map((ring, i) => {
        const [t, l, b, r] = ring.head
        const style = { top: `${t / 10}%`, left: `${l / 10}%`, width: `${(r - l) / 10}%`, height: `${(b - t) / 10}%` }
        const body = (
          <>
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-0 rounded-[50%] transition-[box-shadow,background-color] duration-200",
                ring.selected
                  ? "bg-primary/10 shadow-[0_0_0_3px_var(--primary),0_0_0_6px_rgb(255_255_255/0.75)]"
                  : "shadow-[0_0_0_2px_rgb(255_255_255/0.9),0_0_0_3.5px_rgb(0_0_0/0.25)] group-hover:shadow-[0_0_0_3px_rgb(255_255_255),0_0_0_5px_rgb(0_0_0/0.3)]",
                ring.pulsing && "animate-pulse"
              )}
            />
            {ring.label || ring.selected ? (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -top-2.5 left-1/2 grid h-6 min-w-6 -translate-x-1/2 place-items-center rounded-full px-1.5 text-[12px] font-semibold tabular-nums shadow-sm",
                  ring.selected ? "bg-primary text-white" : "bg-white text-ink"
                )}
              >
                {ring.selected && !ring.label ? <Check className="size-3.5" strokeWidth={3} /> : ring.label}
              </span>
            ) : null}
          </>
        )
        return onToggle ? (
          <button
            key={i}
            type="button"
            onClick={() => onToggle(i)}
            aria-pressed={!!ring.selected}
            aria-label={`Person ${i + 1}${ring.selected ? ", marked" : ""}`}
            style={style}
            className={cn("group absolute rounded-[50%]", FOCUS)}
          >
            {body}
          </button>
        ) : (
          <span key={i} style={style} className="pointer-events-none absolute">
            {body}
          </span>
        )
      })}
    </>
  )
}

/** A picture with a soft sweep across it while something is being made. */
export function Working({ src, ratio, rings }: { src: string; ratio: number | null; rings: Ring[] }) {
  return (
    <Fitted src={src} alt="Your portrait while it's being touched up" ratio={ratio}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[16px]">
        <div className="absolute inset-y-0 -left-1/2 w-1/2 animate-[touchup-sweep_2.4s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/25 to-transparent motion-reduce:hidden" />
      </div>
      <Rings rings={rings.map((r) => ({ ...r, selected: true, pulsing: true }))} />
      <style>{`@keyframes touchup-sweep{0%{transform:translateX(0)}100%{transform:translateX(400%)}}`}</style>
    </Fitted>
  )
}
