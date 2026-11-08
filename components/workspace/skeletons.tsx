import React from "react"
import { cn } from "@/lib/utils"

/*
 * What a dashboard page looks like while it loads: the same shapes as the page that's coming, in the page's own
 * parchment, with one soft sheen travelling across them. They fade in only if the wait is noticeable, so a quick
 * page never flashes a placeholder. Under reduced motion the sheen stays still.
 */

const STYLE = `
  .bb-sk-in { animation: bb-sk-in .4s cubic-bezier(.32,.72,0,1) .15s both; }
  @keyframes bb-sk-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
  .bb-sk {
    background-color: var(--surface-2);
    background-image: linear-gradient(100deg, transparent 20%, color-mix(in srgb, var(--surface) 75%, transparent) 50%, transparent 80%);
    background-size: 220% 100%;
    background-attachment: fixed;
    animation: bb-sk-sheen 1.9s cubic-bezier(.45,0,.25,1) infinite;
  }
  .bb-sk-on-plate { background-color: var(--surface-3); }
  @keyframes bb-sk-sheen { from { background-position: 130% 0; } to { background-position: -30% 0; } }
  @media (prefers-reduced-motion: reduce) {
    .bb-sk-in, .bb-sk { animation: none; }
  }
`

/** One placeholder shape. Shapes share a fixed sheen, so a single wave of light crosses the whole page. */
export function Bone({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <div aria-hidden="true" className={cn("bb-sk rounded-full", className)} style={style} />
}

function Frame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-label={label} className="bb-sk-in">
      <span className="sr-only">{label}</span>
      {children}
      <style>{STYLE}</style>
    </div>
  )
}

/** A tool page: the parchment workspace, a large canvas, and the steps beside it. */
export function WorkspaceSkeleton() {
  return (
    <Frame label="Loading">
      <div className="mx-auto w-full max-w-[1120px] px-2 pt-2 sm:px-6 sm:pt-6">
        <div className="grid gap-1 rounded-[22px] bg-surface-2 p-1 sm:gap-2 sm:rounded-[30px] sm:p-2 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="relative grid min-h-[300px] place-items-center overflow-hidden rounded-[18px] bg-surface shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)] sm:min-h-[460px] sm:rounded-[24px] lg:min-h-[600px]">
            <div className="flex flex-col items-center gap-3">
              <Bone className="size-12 !rounded-[16px]" />
              <Bone className="h-3.5 w-40" />
              <Bone className="h-3 w-28" />
            </div>
          </div>
          <div className="flex flex-col gap-5 px-2 pb-2 pt-4 sm:px-4 lg:px-3">
            <div className="hidden flex-col gap-2 lg:flex">
              <Bone className="bb-sk-on-plate h-5 w-40" />
              <Bone className="bb-sk-on-plate h-3.5 w-56" />
            </div>
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-start gap-3">
                <Bone className="bb-sk-on-plate size-7 shrink-0" />
                <div className="flex flex-1 flex-col gap-2 pt-1">
                  <Bone className="bb-sk-on-plate h-3.5" style={{ width: `${[58, 46, 52][i]}%` }} />
                  <Bone className="bb-sk-on-plate h-3" style={{ width: `${[82, 74, 68][i]}%` }} />
                </div>
              </div>
            ))}
            <Bone className="bb-sk-on-plate mt-auto h-12 w-full" />
          </div>
        </div>
      </div>
    </Frame>
  )
}

/* Photo shapes for the gallery placeholder: mixed, like a real family archive. */
const SHAPES = [0.8, 1.33, 1, 0.75, 1.5, 0.8, 1.2, 1, 0.75, 1.33, 0.9, 1.25]

/** My Media: the title, the filter, and photo-shaped tiles in columns. */
export function GallerySkeleton() {
  const column = (offset: number, cls?: string) => (
    <div className={cn("flex min-w-0 flex-1 flex-col gap-4 sm:gap-5", cls)}>
      {[0, 1, 2].map((i) => {
        const r = SHAPES[(offset + i * 4) % SHAPES.length]
        return (
          <div key={i}>
            <Bone className="w-full !rounded-[14px]" style={{ aspectRatio: String(r) }} />
            <div className="mt-2.5 flex justify-between gap-3 px-1">
              <Bone className="h-3 w-2/5" />
              <Bone className="h-3 w-10" />
            </div>
          </div>
        )
      })}
    </div>
  )
  return (
    <Frame label="Loading your media">
      <div className="mx-auto w-full max-w-[1120px] px-3 pt-5 sm:px-6 sm:pt-8">
        <div className="flex items-end justify-between gap-6">
          <Bone className="h-8 w-56 sm:h-9" />
          <Bone className="h-9 w-24" />
        </div>
        <Bone className="mt-5 h-12 w-[260px]" />
        <Bone className="mb-4 mt-8 h-4 w-28" />
        <div className="flex items-start gap-2.5 sm:gap-4">
          {column(0)}
          {column(1)}
          {column(2, "hidden min-[560px]:flex")}
          {column(3, "hidden min-[900px]:flex")}
        </div>
      </div>
    </Frame>
  )
}

/** Any other dashboard page: a title and one parchment block. */
export function PlainSkeleton() {
  return (
    <Frame label="Loading">
      <div className="mx-auto w-full max-w-[1120px] px-3 pt-5 sm:px-6 sm:pt-8">
        <Bone className="h-8 w-60 sm:h-9" />
        <Bone className="mt-3 h-3.5 w-80 max-w-full" />
        <div className="mt-8 rounded-[24px] bg-surface-2 p-2 sm:rounded-[30px]">
          <div className="flex min-h-[320px] flex-col gap-3 rounded-[18px] bg-surface p-5 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)] sm:rounded-[24px] sm:p-7">
            <Bone className="h-4 w-1/3" />
            <Bone className="h-3 w-2/3" />
            <Bone className="h-3 w-1/2" />
          </div>
        </div>
      </div>
    </Frame>
  )
}
