import Link from "next/link"
import { Play, Star } from "lucide-react"
import Image from "next/image"
import { FamilyPortraitStyleShowcase } from "@/components/ai-family-portrait/style-showcase"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { PRIMARY, SECONDARY, ArrowChip } from "@/components/site/plates"

export default function AIAnimationHero() {
  return (
    <section className={`${SECTION} relative overflow-hidden pt-32 sm:pt-40`}>
      <div className={COLUMN}>
        <SectionHead as="h1" layout="center" eyebrow="Family Photo AI" title={["AI family portrait generator", "from separate photos."]} lead="Upload up to 8 family reference photos, choose from 24 curated portrait themes, and include the people and pets who belong in the scene. BringBack creates one new shared portrait rather than a pasted collage." action={<div className="flex flex-wrap justify-center gap-3"><Link href="/dashboard/family-portrait" className={PRIMARY}><span>Create Family Photo</span><ArrowChip /></Link><Link href="#how-it-works" className={SECONDARY}><span>See How It Works</span><Play className="ml-0.5 size-4 fill-current" /></Link></div>} />
        <p className="mt-6 text-center text-[15px] font-medium text-ink-5">Making this year&apos;s card? <Link href="/ai-christmas-family-photo" className="text-primary underline-offset-4 hover:underline">Create a Christmas family photo from separate photos →</Link></p>
        <div className="mt-8 flex items-center justify-center gap-5">
          <div className="relative h-11 w-[128px]">{[1, 2, 3].map((i, index) => <div key={i} className={`absolute top-0 size-11 overflow-hidden rounded-full border-2 border-background ${index === 0 ? "left-0 z-30" : index === 1 ? "left-7 z-20" : "left-14 z-10"}`}><img src={["/avatar1.webp", "/avatar2.webp", "/avatar3.webp"][index]} alt="Real BringBack restoration result" className="size-full object-cover" width={44} height={44} /></div>)}<div className="absolute left-[84px] top-0 z-40 grid size-11 place-items-center rounded-full bg-surface-3 text-[11px] font-medium tabular-nums text-ink ring-2 ring-background">3.1K+</div></div>
          <div><div className="mb-1 flex gap-0.5">{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={13} className="fill-amber-500 text-amber-500" />)}</div><span className="text-[12px] font-medium text-ink-6">Trusted by 3.1K+ Families</span></div>
        </div>
        <div className={`${BODY_GAP} plate-corners bg-surface-2 p-2 sm:p-2.5`}><div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface sm:aspect-[3/2]"><Image src="/family-portrait.png" alt="Four family members brought together from separate photos in one unified studio portrait" fill sizes="(max-width: 1200px) 92vw, 1136px" className="object-cover object-center" priority /></div></div>
        <FamilyPortraitStyleShowcase />
      </div>
    </section>
  )
}
