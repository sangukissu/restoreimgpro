import Image from "next/image"
import Link from "next/link"
import { Check } from "lucide-react"
import { CHRISTMAS_CTA_HREF, CHRISTMAS_HERO_IMAGE } from "@/lib/christmas-family-photo"
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { PRIMARY, SECONDARY, ArrowChip } from "@/components/site/plates"

const FACTS = ["Up to 8 people and pets in total, from separate photos", "Christmas Holiday, Winter Snow Day and Cozy Living Room settings", `${FEATURE_CREDIT_COSTS.familyPortrait.credits} credits per photo, pay once, no subscription`]

export function ChristmasHero() {
  return (
    <section className={`${SECTION} relative overflow-hidden pt-32 sm:pt-40`}>
      <div className={COLUMN}>
        <SectionHead as="h1" layout="center" eyebrow="Christmas Family Photo" title={["One Christmas family photo,", "even when you can't all be in the same room."]} lead="Family spread across cities this year? Upload one photo of each person and BringBack creates one Christmas family photo with everyone by the tree, in the same light, ready for this year's card." action={<div className="flex flex-wrap justify-center gap-3"><Link href={CHRISTMAS_CTA_HREF} className={PRIMARY}><span>Make our Christmas photo</span><ArrowChip /></Link><Link href="#how-it-works" className={SECONDARY}><span>See how it works</span></Link></div>} />
        <p className="mt-4 text-center text-[14px] text-ink-6">One payment. Nothing renews.</p>
        <ul className="mx-auto mt-8 flex w-fit flex-col gap-3">{FACTS.map((fact) => <li key={fact} className="flex items-start gap-3 text-[14px] font-medium text-ink-5"><span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-surface-2 text-primary"><Check className="size-3" strokeWidth={2.5} /></span><span className="tabular-nums">{fact}</span></li>)}</ul>
        <div className={`${BODY_GAP} plate-corners bg-surface-2 p-2 sm:p-2.5`}><div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface sm:aspect-[3/2]"><Image src={CHRISTMAS_HERO_IMAGE.src} alt={CHRISTMAS_HERO_IMAGE.alt} fill sizes="(max-width: 1200px) 92vw, 1136px" className="object-cover object-center" priority /></div></div>
      </div>
    </section>
  )
}
