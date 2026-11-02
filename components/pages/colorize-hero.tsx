"use client"

import Link from "next/link"
import { Play } from "lucide-react"
import { HeroVideoDialog } from "@/components/ui/hero-video-dialog"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { PRIMARY, SECONDARY, ArrowChip } from "@/components/site/plates"

export default function ColorizeHero() {
  return (
    <section className={`${SECTION} relative overflow-hidden pt-32 sm:pt-40`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[540px] bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_8%,transparent)_1px,transparent_1.4px)] bg-[length:12px_12px] [mask-image:radial-gradient(ellipse_70%_65%_at_50%_20%,black,transparent_75%)]" />
      <div className={`${COLUMN} relative`}>
        <SectionHead as="h1" layout="center" eyebrow="AI photo colorization" title={["Bring black & white photos", "to life."]} lead="Transform your vintage black and white photos into stunning color images. Intelligent colorization, simple process, and a lifetime of colorful memories." action={<div className="flex flex-wrap justify-center gap-3"><Link href="/dashboard/colorize" className={PRIMARY}><span>Colorize Photo</span><ArrowChip /></Link><Link href="#how-it-works" className={SECONDARY}><Play className="ml-0.5 size-4 fill-current" /><span>How it Works</span></Link></div>} />
        <div className={`${BODY_GAP} plate-corners bg-surface-2 p-2 sm:p-2.5`}>
          <div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface sm:aspect-[3/2]">
            <HeroVideoDialog animationStyle="from-center" videoSrc="https://youtu.be/YcexFcxi2xY" thumbnailSrc="/bw-to-colorize.webp" thumbnailAlt="Photo restoration demo video" priority className="size-full object-cover" />
            <div className="pointer-events-none absolute bottom-5 right-5 flex items-center gap-2 rounded-full bg-ink/70 px-3 py-1 text-[12px] font-medium text-white"><span className="size-1.5 rounded-full bg-emerald-400" />Colorized by BringBack AI</div>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-xl text-center"><div className="text-[13px] font-medium text-ink-6">Optional colorize · not forced on restore</div><p className="mt-2 text-[14px] leading-[1.55] text-ink-6">AI color is an interpretation, not historical proof. Prefer restore-only when black-and-white is the memory.</p></div>
      </div>
    </section>
  )
}
