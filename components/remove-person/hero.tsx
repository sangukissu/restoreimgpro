"use client"

import React from "react"
import Link from "next/link"
import { ShieldCheck, Sparkles, Wand2 } from "lucide-react"
import { DASHBOARD_CTA } from "@/lib/site-copy"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { PRIMARY, SECONDARY, ArrowChip } from "@/components/site/plates"

export function RemovePersonHero() {
  return (
    <section className={`${SECTION} relative overflow-hidden pt-32 sm:pt-40`}>
      <div className={COLUMN}>
        <SectionHead as="h1" layout="center" eyebrow="Generative object removal" title={["Remove unwanted people from family photos", "with generative inpainting."]} lead="Erase photobombers, strangers, or unwanted figures from your family photos. BringBack reconstructs the surrounding background architecture, foliage, and textures without leaving smudges." action={<div className="flex flex-wrap justify-center gap-3"><Link href={DASHBOARD_CTA.removePerson} className={PRIMARY}><span>Remove Person Now</span><ArrowChip /></Link><Link href="/pricing" className={SECONDARY}><span className="tabular-nums">2 Credits Per Run</span></Link></div>} />
        <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-[13px] font-medium text-ink-6"><span className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" />100% Private & Secure</span><span className="flex items-center gap-2"><Wand2 className="size-4 text-primary" />Generative Inpainting</span><span className="flex items-center gap-2"><Sparkles className="size-4 text-primary" />Side-by-Side Review</span></div>
        <div className={`${BODY_GAP} plate-corners bg-surface-2 p-2 sm:p-2.5`}><div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface sm:aspect-[3/2]"><img src="/remove-person.webp" alt="Remove person from photo workflow illustration" className="size-full object-cover" /></div></div>
      </div>
    </section>
  )
}
