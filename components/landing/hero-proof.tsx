"use client"

import React, { useEffect, useState } from "react"
import { QuietLink } from "./section-head"
import { trackEvent } from "@/lib/analytics"
import { ProofPlayer } from "@/components/proof/proof-player"
import { PROOF_VIDEOS, formatClock, formatWait, type ProofToolId } from "@/lib/proof-videos"

type Tab = { id: ProofToolId; label: string; caption: string; href: string; linkLabel: string }

const TABS: Tab[] = [
  {
    id: "restore",
    label: "Restore",
    caption: "A torn, creased photo of a young couple, repaired and given natural colour.",
    href: "/old-photo-restoration",
    linkLabel: "Restore a photo",
  },
  {
    id: "family-portrait",
    label: "Family portrait",
    caption: "Three separate photos joined into one family portrait, in a setting they chose.",
    href: "/ai-family-portrait",
    linkLabel: "Create a family portrait",
  },
  {
    id: "add-person",
    label: "Add a person",
    caption: "A grandmother added to a family photo she wasn't there for.",
    href: "/add-person-to-photo",
    linkLabel: "Add a person",
  },
  {
    id: "remove-person",
    label: "Remove a person",
    caption: "A stranger painted out of a travel photo, and the background rebuilt behind them.",
    href: "/remove-person-from-photo",
    linkLabel: "Remove a person",
  },
  {
    id: "animate",
    label: "Animate",
    caption: "An old portrait given a gentle smile, with a face that stays his own.",
    href: "/ai-photo-animation",
    linkLabel: "Animate a photo",
  },
]

/**
 * The homepage's product stage: a real, recorded run of each tool. Plays muted when it scrolls into view,
 * then moves on to the next tool when one ends, so a visitor who just watches sees the whole product.
 */
export function HeroProof() {
  const [active, setActive] = useState(0)
  const [progress, setProgress] = useState(0)
  // After the first video, each tool starts at once; sound carries over once the viewer has turned it on.
  const [touched, setTouched] = useState(false)
  const [muted, setMuted] = useState(true)
  const [tour, setTour] = useState(true)

  const tab = TABS[active]
  const video = PROOF_VIDEOS[tab.id]

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setTour(false)
    // Warm the other posters once the page has settled, so switching never flashes empty.
    const warm = () => TABS.forEach((t) => (new Image().src = PROOF_VIDEOS[t.id].poster))
    if (document.readyState === "complete") warm()
    else window.addEventListener("load", warm, { once: true })
    return () => window.removeEventListener("load", warm)
  }, [])

  const select = (i: number, how: "tab" | "auto") => {
    setActive(i)
    setProgress(0)
    setTouched(true)
    if (how === "tab") trackEvent("hero_tab", { tab: TABS[i].id })
  }

  return (
    <div className="mx-auto max-w-[1100px]">
      <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">
        <div id="hero-stage" role="tabpanel" aria-labelledby={`hero-tab-${tab.id}`}>
          <ProofPlayer
            key={tab.id}
            video={video}
            placement="home_hero"
            autoPlay={touched ? "now" : "inview"}
            sound={touched && !muted}
            onMutedChange={setMuted}
            onTime={(t) => setProgress(Math.min(1, t / video.duration))}
            onEnded={() => {
              setProgress(1)
              if (tour) window.setTimeout(() => select((active + 1) % TABS.length, "auto"), 900)
            }}
          />
        </div>

        {/* The playlist: one real run per tool */}
        <div
          role="tablist"
          aria-label="Watch each tool"
          className="no-scrollbar -mx-2 mt-2 grid snap-x auto-cols-[minmax(168px,1fr)] grid-flow-col gap-1.5 overflow-x-auto px-2 sm:mx-0 sm:mt-2.5 sm:grid-flow-row sm:grid-cols-5 sm:px-0"
        >
          {TABS.map((t, i) => {
            const selected = i === active
            const v = PROOF_VIDEOS[t.id]
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`hero-tab-${t.id}`}
                aria-selected={selected}
                aria-controls="hero-stage"
                onClick={() => select(i, "tab")}
                className={`group relative flex snap-start items-center gap-2.5 overflow-hidden rounded-[14px] p-1.5 pr-3 text-left outline-none transition-[background-color,box-shadow] duration-150 focus-visible:ring-[3px] focus-visible:ring-primary/35 ${
                  selected
                    ? "bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.07)]"
                    : "hover:bg-surface-3"
                }`}
              >
                <span className="relative block h-[38px] w-[60px] shrink-0 overflow-hidden rounded-[9px] bg-surface-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={v.poster} alt="" loading="lazy" className="size-full object-cover" />
                  {selected ? (
                    <span className="absolute inset-0 grid place-items-center bg-black/30" aria-hidden="true">
                      <span className="flex h-3 items-end gap-[2px]">
                        <span className="bb-eq w-[3px] rounded-full bg-white" />
                        <span className="bb-eq w-[3px] rounded-full bg-white [animation-delay:-0.3s]" />
                        <span className="bb-eq w-[3px] rounded-full bg-white [animation-delay:-0.6s]" />
                      </span>
                    </span>
                  ) : null}
                </span>
                <span className="min-w-0">
                  <span className={`block truncate text-[13.5px] font-medium leading-tight ${selected ? "text-ink" : "text-ink-4"}`}>
                    {t.label}
                  </span>
                  <span className="mt-0.5 block text-[12px] tabular-nums text-ink-6">
                    {formatClock(v.duration)} · {v.credits} credit{v.credits === 1 ? "" : "s"}
                  </span>
                </span>
                {selected ? (
                  <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-[2px] overflow-hidden rounded-full bg-ink/[0.06]">
                    <span className="block h-full bg-primary" style={{ width: `${progress * 100}%` }} />
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 px-1 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
        <div className="max-w-xl text-pretty text-left text-[14.5px] leading-[1.55] text-ink-5">
          {tab.caption}
          <span className="mt-1 block text-[13px] text-ink-7">
            {video.check
              ? `A real run, nothing staged. Only the waits are sped up (the photo check took ${formatWait(video.check.realWait)}, the portrait ${formatWait(video.realWait)}).`
              : `A real run, nothing staged. Only the wait is sped up (${video.speed}×, it took ${formatWait(video.realWait)}).`}{" "}
            <span className="whitespace-nowrap tabular-nums">
              {video.credits} credit{video.credits === 1 ? "" : "s"}
            </span>
          </span>
        </div>
        <QuietLink href={tab.href} className="shrink-0">
          {tab.linkLabel}
        </QuietLink>
      </div>
      <style>{`
        .bb-eq { height: 40%; animation: bb-eq 0.9s ease-in-out infinite alternate; }
        @keyframes bb-eq { from { height: 30%; } to { height: 100%; } }
        @media (prefers-reduced-motion: reduce) { .bb-eq { animation: none; height: 70%; } }
      `}</style>
    </div>
  )
}
