"use client"

import Image from "next/image"
import Link from "next/link"
import { Play } from "lucide-react"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { PRIMARY, SECONDARY, ArrowChip } from "@/components/site/plates"
import { SocialProof } from "@/components/site/social-proof"

export function DenoiseHero() {
  return (
    <section className={`${SECTION} relative overflow-hidden pt-32 sm:pt-40`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[540px] bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_8%,transparent)_1px,transparent_1.4px)] bg-[length:12px_12px] [mask-image:radial-gradient(ellipse_70%_65%_at_50%_20%,black,transparent_75%)]" />
      <div className={`${COLUMN} relative`}>
        <SectionHead as="h1" layout="center" eyebrow="AI denoise & sharpen" title={["Unblur & sharpen", "old photos."]} lead="Remove film grain, reduce digital noise, and recover clearer facial details from soft or blurry family photos with AI." action={<div className="flex flex-wrap justify-center gap-3"><Link href="/dashboard/restore" className={PRIMARY}><span>Sharpen Your Photo</span><ArrowChip /></Link><Link href="#showcase" className={SECONDARY}><Play className="size-3.5 fill-current" /><span>See examples</span></Link></div>} />
        <SocialProof />
        <div className={`${BODY_GAP} plate-corners bg-surface-2 p-2 sm:p-2.5`}>
          <div className="grid aspect-[4/3] grid-cols-2 overflow-hidden plate-corners-sm bg-surface sm:aspect-[3/2]">
            <div className="relative"><Image src="/blurred-lady.webp" alt="Blurry old portrait before AI sharpening" fill priority className="object-cover object-center" sizes="(max-width: 1200px) 46vw, 568px" /><span className="absolute bottom-4 left-4 rounded-full bg-ink/70 px-3 py-1 text-[12px] font-medium text-white">Before</span></div>
            <div className="relative"><Image src="/unblurred-lady.webp" alt="Clear old portrait after AI sharpening" fill priority className="object-cover object-center" sizes="(max-width: 1200px) 46vw, 568px" /><span className="absolute bottom-4 right-4 rounded-full bg-primary px-3 py-1 text-[12px] font-medium text-primary-foreground">After</span></div>
          </div>
        </div>
      </div>
    </section>
  )
}
