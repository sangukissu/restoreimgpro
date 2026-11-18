"use client"

import React, { useRef, useState } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { trackEvent } from "@/lib/analytics"
import { PRIMARY, ArrowChip } from "@/components/site/plates"
import { SECTION, COLUMN, BODY_GAP, SectionHead } from "@/components/landing/section-head"
import { PROOF_VIDEOS, formatClock, formatWait, proofVideoJsonLd, type ProofToolId } from "@/lib/proof-videos"
import { ProofPlayer, type ProofPlayerHandle } from "./proof-player"

type Props = {
  tool: ProofToolId
  /** Emit the VideoObject only on the one page that should rank for this video. */
  schema?: boolean
  /** A line under the facts, e.g. that the Christmas settings work the same way. */
  note?: React.ReactNode
  ctaLabel?: string
  className?: string
}

const RECORDED = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })

/**
 * "Watch a real run": the tool's proof video with its steps beside it as chapters. Clicking a step jumps
 * the video there; the step that is playing is lit, so the list doubles as the video's outline.
 */
export function ProofSection({ tool, schema = false, note, ctaLabel = "Try it on your photo", className }: Props) {
  const video = PROOF_VIDEOS[tool]
  const player = useRef<ProofPlayerHandle>(null)
  const [time, setTime] = useState(0)
  const current = video.chapters.reduce((acc, c, i) => (time >= c.at - 0.05 ? i : acc), 0)

  return (
    <section id="real-run" className={cn(SECTION, className)}>
      {schema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(proofVideoJsonLd(video)) }} />
      ) : null}
      <div className={COLUMN}>
        <SectionHead
          layout="split"
          title={["Watch a real run,", "start to finish."]}
          lead={
            video.check
              ? "Recorded on BringBack with real photos and real credits. Nothing is staged. Only the waits are sped up, and the video says so while they happen."
              : "Recorded on BringBack with a real photo and real credits. Nothing is staged. Only the wait is sped up, and the video says so while it happens."
          }
        />

        <div className={`${BODY_GAP} grid gap-4 lg:grid-cols-12 lg:gap-6`}>
          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5 lg:col-span-8">
            <ProofPlayer ref={player} video={video} placement="tool_page" onTime={setTime} />
          </div>

          <div className="flex flex-col lg:col-span-4">
            <ol className="m-0 grid list-none gap-1 p-0" aria-label="Steps in this video">
              {video.chapters.map((c, i) => {
                const next = video.chapters[i + 1]?.at ?? video.duration
                const fill = i < current ? 1 : i === current ? Math.min(1, Math.max(0, (time - c.at) / (next - c.at))) : 0
                const isWait = c.at <= video.fast[0] && next >= video.fast[1]
                const check = video.check && c.at <= video.check.fast[0] && next >= video.check.fast[1] ? video.check : null
                return (
                  <li key={c.at}>
                    <button
                      type="button"
                      onClick={() => {
                        player.current?.seek(c.at)
                        trackEvent("proof_video", { action: "chapter", tool, placement: "tool_page", chapter: i + 1 })
                      }}
                      aria-current={i === current ? "step" : undefined}
                      className={cn(
                        "group relative flex w-full items-center gap-3 overflow-hidden rounded-[14px] px-3.5 py-3 text-left outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-primary/35",
                        i === current
                          ? "bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.07)]"
                          : "hover:bg-surface-2"
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-7 shrink-0 place-items-center rounded-full text-[12.5px] font-medium tabular-nums transition-colors",
                          i < current ? "bg-primary text-white" : i === current ? "bg-ink text-surface" : "bg-surface-3 text-ink-6"
                        )}
                      >
                        {i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block text-[15px] font-medium leading-snug", i === current ? "text-ink" : "text-ink-4")}>
                          {c.label}
                        </span>
                        {isWait ? (
                          <span className="block text-[12.5px] text-ink-6">
                            Sped up {video.speed}× · really {formatWait(video.realWait)}
                          </span>
                        ) : check ? (
                          <span className="block text-[12.5px] text-ink-6">
                            Sped up {check.speed}× · really {formatWait(check.realWait)}
                          </span>
                        ) : null}
                      </span>
                      <span className="text-[12.5px] tabular-nums text-ink-7">{formatClock(c.at)}</span>
                      {i === current ? (
                        <span aria-hidden="true" className="absolute inset-x-3.5 bottom-0 h-[2px] overflow-hidden rounded-full bg-ink/[0.06]">
                          <span className="block h-full bg-primary" style={{ width: `${fill * 100}%` }} />
                        </span>
                      ) : null}
                    </button>
                  </li>
                )
              })}
            </ol>

            <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-edge/[0.07] px-1 pt-5 lg:mt-auto">
              <div>
                <dt className="text-[12px] text-ink-7">Cost</dt>
                <dd className="m-0 text-[14.5px] font-medium tabular-nums text-ink">
                  {video.credits} credit{video.credits === 1 ? "" : "s"}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-ink-7">Real wait</dt>
                <dd className="m-0 text-[14.5px] font-medium tabular-nums text-ink">{formatWait(video.realWait)}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-ink-7">Recorded</dt>
                <dd className="m-0 text-[14.5px] font-medium tabular-nums text-ink">{RECORDED(video.recorded)}</dd>
              </div>
            </dl>
            {note ? <p className="mb-0 mt-4 px-1 text-[13.5px] leading-[1.5] text-ink-6">{note}</p> : null}

            <Link
              href={video.href}
              onClick={() => trackEvent("cta_click", { section: "proof_video", label: tool })}
              className={`${PRIMARY} mt-5 w-full justify-between`}
            >
              {ctaLabel}
              <ArrowChip />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
