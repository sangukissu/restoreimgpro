"use client"

import Link from "next/link"
import { Play, Star } from "lucide-react"
import { DASHBOARD_CTA } from "@/lib/site-copy"
import { SiteBreadcrumb } from "@/components/seo/site-breadcrumb"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { PRIMARY, SECONDARY, ArrowChip } from "@/components/site/plates"

export function AddPersonHero() {
  return (
    <section className={`${SECTION} relative overflow-hidden pt-32 sm:pt-40`}>
      <div className={COLUMN}>
        <div className="mb-8"><SiteBreadcrumb items={[{ name: "Add Person to Photo" }]} /></div>
        <SectionHead as="h1" layout="center" eyebrow="Multi-photo compositing" title={["Add a person to an existing photo", "with AI."]} lead="Add one person to an existing family, group, wedding, or event photo. Choose placement and BringBack matches lighting, scale, perspective, color, and shadows." action={<div className="flex flex-wrap justify-center gap-3"><Link href={DASHBOARD_CTA.addPerson} className={PRIMARY}><span>Add Person to Photo</span><ArrowChip /></Link><Link href="#how-it-works" className={SECONDARY}><span>See How It Works</span><Play className="ml-0.5 size-4 fill-current" /></Link></div>} />
        <p className="mt-5 text-center text-[14.5px] text-ink-5">Works for up to 8 people in total. In bigger groups AI distorts faces.</p>
        <div className="mt-8 flex items-center justify-center gap-5">
          <div className="relative h-11 w-[128px]">{[1, 2, 3].map((i, index) => <div key={i} className={`absolute top-0 size-11 overflow-hidden rounded-full border-2 border-background ${index === 0 ? "left-0 z-30" : index === 1 ? "left-7 z-20" : "left-14 z-10"}`}><img src={["/avatar1.webp", "/avatar2.webp", "/avatar3.webp"][index]} alt="Real BringBack restoration result" className="size-full object-cover" width={44} height={44} /></div>)}<div className="absolute left-[84px] top-0 z-40 grid size-11 place-items-center rounded-full bg-surface-3 text-[11px] font-medium tabular-nums text-ink ring-2 ring-background">3.1K+</div></div>
          <div><div className="mb-1 flex gap-0.5">{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={13} className="fill-amber-500 text-amber-500" />)}</div><span className="text-[12px] font-medium text-ink-6">Trusted by 3.1K+ Families</span></div>
        </div>
        <div className={`${BODY_GAP} plate-corners bg-surface-2 p-2 sm:p-2.5`}>
          <div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface sm:aspect-[3/2]"><img src="/add-person.webp" alt="Add person to family photo workflow illustration" className="size-full object-cover" /></div>
        </div>
      </div>
    </section>
  )
}
