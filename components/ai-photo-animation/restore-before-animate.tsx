"use client"

import React, { useEffect, useRef } from "react"
import Link from "next/link"
import { CheckCircle2, XCircle } from "lucide-react"
import { BODY_GAP, COLUMN, QuietLink, SECTION, SectionHead } from "@/components/landing/section-head"
import { CompareVisual } from "@/components/site/photo-plate"
import { INLINE_LINK } from "@/components/site/plates"

const DOS = [
  {
    title: "Restore torn, faded, or blurry prints first",
    desc: "Run a 1-credit restoration pass before animating so scratches and creases do not stretch across the face when motion starts.",
  },
  {
    title: "Pick a clear, front-facing portrait",
    desc: "Visible eyes, nose bridge, and mouth contours give the motion engine stable facial landmarks and keep identity recognizable.",
  },
  {
    title: "Match the preset to the original expression",
    desc: "Use Peaceful Presence, Soft Nod, or Subtle Blink + Head Tilt on formal portraits, and Gentle Smile or Warm Gaze on warmer snapshots.",
  },
  {
    title: "Crop closer on group snapshots",
    desc: "When animating one grandparent from a crowded print, crop around their head and shoulders so the face fills more of the frame.",
  },
]

const DONTS = [
  {
    title: "Avoid animating heavy cracks across eyes or lips",
    desc: "Missing emulsion or deep fold lines across the face force the model to guess movement over damaged pixels.",
  },
  {
    title: "Skip extreme side profiles or covered faces",
    desc: "Hands, hats casting deep eye shadows, sunglasses, or sharp 90-degree profiles limit natural blink and gaze motion.",
  },
  {
    title: "Avoid exaggerated presets on solemn memorials",
    desc: "Forced waves or wide open-mouth smiles can invent generic teeth and feel out of place on formal wartime or funeral portraits.",
  },
  {
    title: "Do not rely on tiny, pixelated crops",
    desc: "A face smaller than ~150 pixels across lacks enough real detail to animate cleanly without drifting away from the person.",
  },
]

export function RestoreBeforeAnimate() {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = containerRef.current
    const v = videoRef.current
    if (!el || !v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.25 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section id="restore-before-animate" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          layout="center"
          eyebrow="The golden rule"
          title={["Can AI animate old,", "blurry, or damaged photos?"]}
          lead="Yes—but restoring damaged prints before animating makes the single biggest difference in realism. Repairing creases, blur, and fading first (1 credit) gives the motion model crisp facial landmarks so the animated face stays true to the person you remember."
        />

        {/* Visual two-step stage: restore first, then animate */}
        <div
          ref={containerRef}
          className={`${BODY_GAP} grid gap-3 sm:gap-4 lg:grid-cols-2`}
        >
          <article className="flex flex-col overflow-hidden plate-corners border border-edge/[0.06] bg-surface-2 p-2 sm:p-2.5">
            <CompareVisual
              before="/torn.webp"
              after="/torn-restored.webp"
              beforeAlt="Damaged and creased vintage portrait before restoration"
              afterAlt="Restored vintage portrait ready for photo animation"
              beforeLabel="Damaged print"
              afterLabel="Restored still"
            />
            <div className="px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
              <div className="mb-1.5 text-[12.5px] font-medium tabular-nums text-ink-6">
                Step 1 · 1 credit
              </div>
              <h3 className="text-ink">Repair creases, blur, and fading first</h3>
              <p className="bb-copy bb-copy-sm mt-1.5">
                Start with{" "}
                <Link href="/old-photo-restoration" className={INLINE_LINK}>
                  old photo restoration
                </Link>{" "}
                (restore-only or with natural color) so eyes and facial contours are clean before adding motion.
              </p>
            </div>
          </article>

          <article className="flex flex-col overflow-hidden plate-corners border border-edge/[0.06] bg-surface-2 p-2 sm:p-2.5">
            <div className="relative aspect-[4/3] w-full overflow-hidden plate-corners-sm bg-surface">
              <video
                ref={videoRef}
                src="/videos/warm-gaze.mp4"
                poster="/videos/thumbs/warm-gaze.webp"
                preload="none"
                loop
                muted
                playsInline
                aria-label="Restored 1950s couple portrait brought to life with the Warm Gaze animation preset"
                className="absolute inset-0 size-full object-cover"
              />
              <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-ink/75 px-3 py-1 text-[11.5px] font-medium text-white backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                <span>Warm Gaze · Restored then animated</span>
              </span>
            </div>
            <div className="px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
              <div className="mb-1.5 text-[12.5px] font-medium tabular-nums text-ink-6">
                Step 2 · 10 credits
              </div>
              <h3 className="text-ink">Add restrained facial movement</h3>
              <p className="bb-copy bb-copy-sm mt-1.5">
                Upload the restored still into Photo Animation to create a smooth five-second MP4 with natural blinking
                and steady borders.
              </p>
            </div>
          </article>
        </div>

        {/* Photo selection guidelines */}
        <div className="mt-4 grid gap-3 sm:mt-5 sm:gap-4 md:grid-cols-2">
          <article className="plate-corners border border-edge/[0.06] bg-surface-2 p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-full bg-surface text-primary shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                <CheckCircle2 className="size-4" strokeWidth={1.8} />
              </span>
              <div>
                <h3 className="text-ink">Photos that animate best</h3>
                <p className="text-[13px] text-ink-6">Clear facial landmarks keep likeness steady</p>
              </div>
            </div>
            <ul className="m-0 list-none space-y-4 p-0">
              {DOS.map((item) => (
                <li key={item.title} className="plate-corners-sm bg-surface p-4 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.05)]">
                  <p className="text-[14.5px] font-medium text-ink">{item.title}</p>
                  <p className="mt-1 text-[13.5px] leading-[1.55] text-ink-5">{item.desc}</p>
                </li>
              ))}
            </ul>
          </article>

          <article className="plate-corners border border-edge/[0.06] bg-surface-2 p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-full bg-surface text-ink-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                <XCircle className="size-4" strokeWidth={1.8} />
              </span>
              <div>
                <h3 className="text-ink">Common pitfalls to avoid</h3>
                <p className="text-[13px] text-ink-6">What causes warping or identity drift</p>
              </div>
            </div>
            <ul className="m-0 list-none space-y-4 p-0">
              {DONTS.map((item) => (
                <li key={item.title} className="plate-corners-sm bg-surface p-4 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.05)]">
                  <p className="text-[14.5px] font-medium text-ink">{item.title}</p>
                  <p className="mt-1 text-[13.5px] leading-[1.55] text-ink-5">{item.desc}</p>
                </li>
              ))}
            </ul>
          </article>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
          <QuietLink href="/guides/subtle-vs-exaggerated-animation">Read subtle vs. exaggerated animation guide</QuietLink>
          <QuietLink href="/guides/why-ai-changes-faces">Why AI changes faces &amp; how to check likeness</QuietLink>
        </div>
      </div>
    </section>
  )
}
