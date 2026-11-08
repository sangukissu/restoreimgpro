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
    const observer = new IntersectionObserver((entries) => setInView(entries[0].isIntersecting), { rootMargin: "300px 0px", threshold: 0.1 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (inView) {
      if (!activeSrc) setActiveSrc(src)
      video.play().catch(() => {})
    } else video.pause()
  }, [inView, src, activeSrc])

  return <div ref={containerRef} className={className}><video ref={videoRef} src={activeSrc ?? undefined} poster={poster} loop muted playsInline preload="none" className="size-full object-cover" /></div>
}

export default function AIAnimationHero() {
  return (
    <section className={`${SECTION} relative overflow-hidden pt-32 sm:pt-40`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[540px] bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_8%,transparent)_1px,transparent_1.4px)] bg-[length:12px_12px] [mask-image:radial-gradient(ellipse_70%_65%_at_50%_20%,black,transparent_75%)]" />
      <div className={`${COLUMN} relative`}>
        <SectionHead as="h1" layout="center" eyebrow="Gentle motion for family photos" title={["AI old photo animation", "to make your memories come alive."]} lead="Turn one clear portrait into a five-second silent video with a gentle smile, blink, nod, or head movement. AI motion can change facial details, so preview the result carefully before downloading." action={<div className="flex flex-wrap justify-center gap-3"><Link href="/dashboard/animate" className={PRIMARY}><span>Animate Photo</span><ArrowChip /></Link><Link href="#styles" className={SECONDARY}><Play className="ml-0.5 size-4 fill-current" /><span>Explore Styles</span></Link></div>} />
        <SocialProof />
        <div className={`${BODY_GAP} plate-corners bg-surface-2 p-2 sm:p-2.5`}>
          <div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface sm:aspect-[3/2]"><HeroVideo src="/videos/blink-tilt-animation.mp4" poster="/video-thumbnail.webp" className="size-full" /><div className="pointer-events-none absolute bottom-5 right-5 flex items-center gap-2 rounded-full bg-ink/70 px-3 py-1 text-[12px] font-medium text-white"><span className="size-1.5 rounded-full bg-emerald-400" />Animated by BringBack AI</div></div>
        </div>
      </div>
    </section>
  )
}
