"use client"

import Link from "next/link"
import { Play } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { SocialProof } from "@/components/site/social-proof"
import { PRIMARY, SECONDARY, ArrowChip } from "@/components/site/plates"

function HeroVideo({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [activeSrc, setActiveSrc] = useState<string | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new IntersectionObserver((entries) => setInView(entries[0].isIntersecting), {
      rootMargin: "300px 0px",
      threshold: 0.1,
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (inView) {
      if (!activeSrc) setActiveSrc(src)
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, [inView, src, activeSrc])

  return (
    <div ref={containerRef} className={className}>
      <video
        ref={videoRef}
        src={activeSrc ?? undefined}
        poster={poster}
        loop
        muted
        playsInline
        preload="none"
        aria-label="An old family portrait animated with a gentle blink and subtle head tilt"
        className="size-full object-cover"
      />
    </div>
  )
}

export default function AIAnimationHero() {
  return (
    <section className={`${SECTION} relative overflow-hidden pt-32 sm:pt-40`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_8%,transparent)_1px,transparent_1.4px)] bg-[length:12px_12px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black,transparent_75%)]"
      />
      <div className={`${COLUMN} relative`}>
        <SectionHead
          as="h1"
          layout="center"
          eyebrow="AI photo animation"
          title={["Bring old photos to life", "with AI photo animation."]}
          lead="Make old family photos move, blink, and smile naturally right in your browser. Turn one still portrait into a lifelike five-second video with nine restrained motion presets—restore damaged prints first, pay once, no subscription."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/dashboard/animate" className={PRIMARY}>
                <span>Animate a photo</span>
                <ArrowChip />
              </Link>
              <Link href="#styles" className={SECONDARY}>
                <Play className="ml-0.5 size-3.5 fill-current" />
                <span>Explore 9 styles</span>
              </Link>
            </div>
          }
        />

        <p className="mt-5 text-center text-[14.5px] text-ink-5">
          Works best on one clear, front-facing portrait. Always preview the clip against your original before sharing.
        </p>

        <SocialProof />

        <div className={`${BODY_GAP} plate-corners bg-surface-2 p-2 sm:p-2.5`}>
          <div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface sm:aspect-[3/2]">
            <HeroVideo
              src="/videos/blink-tilt-animation.mp4"
              poster="/video-thumbnail.webp"
              className="size-full"
            />
            <div className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-ink/75 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              <span>Subtle Blink + Head Tilt · 5s MP4</span>
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-[15px] text-ink-5">
          Animating from your phone without an app store download?{" "}
          <Link
            href="/app/back-to-life-photo-app"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Use our browser back-to-life photo app →
          </Link>
        </p>
      </div>
    </section>
  )
}
