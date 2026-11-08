import Link from "next/link"
import { Play } from "lucide-react"
import Image from "next/image"
import { FamilyPortraitStyleShowcase } from "@/components/ai-family-portrait/style-showcase"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { PRIMARY, SECONDARY, ArrowChip } from "@/components/site/plates"
import { SocialProof } from "@/components/site/social-proof"

export default function AIAnimationHero() {
  return (
    <section className={`${SECTION} relative overflow-hidden pt-32 sm:pt-40`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[700px] bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_8%,transparent)_1px,transparent_1.4px)] bg-[length:12px_12px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black,transparent_75%)]" />
      <div className={`${COLUMN} relative`}>
        <SectionHead as="h1" layout="center" eyebrow="Family Photo AI" title={["AI family portrait generator", "from separate photos."]} lead="Upload up to 8 family reference photos, choose from 24 curated portrait themes, and include the people and pets who belong in the scene. BringBack creates one new shared portrait rather than a pasted collage." action={<div className="flex flex-wrap justify-center gap-3"><Link href="/dashboard/family-portrait" className={PRIMARY}><span>Create Family Photo</span><ArrowChip /></Link><Link href="#how-it-works" className={SECONDARY}><Play className="size-3.5 fill-current" /><span>See How It Works</span></Link></div>} />
        <p className="mt-5 text-center text-[14.5px] text-ink-5">Works for up to 8 people in total. In bigger groups AI distorts faces.</p>
        <SocialProof />
        <div className={`${BODY_GAP} plate-corners bg-surface-2 p-2 sm:p-2.5`}><div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface sm:aspect-[3/2]"><Image src="/family-portrait.png" alt="Four family members brought together from separate photos in one unified studio portrait" fill sizes="(max-width: 1200px) 92vw, 1136px" className="object-cover object-center" priority /></div></div>
        <p className="mt-6 text-center text-[15px] text-ink-5">Making this year&apos;s card? <Link href="/ai-christmas-family-photo" className="font-medium text-primary underline-offset-4 hover:underline">Create a Christmas family photo →</Link></p>
        <FamilyPortraitStyleShowcase />
      </div>
    </section>
  )
}
