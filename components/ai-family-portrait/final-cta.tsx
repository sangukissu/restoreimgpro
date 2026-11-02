import Image from "next/image"
import Link from "next/link"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { PRIMARY, ArrowChip } from "@/components/site/plates"

export function FamilyPortraitFinalCTA() {
  return (
    <section id="create-family-portrait" className={SECTION}>
      <div className={COLUMN}>
        <div className="plate-corners bg-surface-2 px-6 py-12 sm:px-10 sm:py-16">
          <SectionHead layout="center" eyebrow="Family Photo AI" title={["Ready to bring everyone", "into one portrait?"]} lead={<>Upload separate photos and create one shared set of <strong className="font-medium text-ink">AI family photos</strong> you can download and print.</>} action={<Link href="/dashboard/family-portrait" className={PRIMARY}><span>Create Your Family Portrait</span><ArrowChip /></Link>} />
          <div className={`${BODY_GAP} relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface sm:aspect-[3/2]`}><Image src="/family-portrait.png" alt="Family brought together in one shared AI portrait" fill sizes="(max-width: 1200px) 92vw, 1100px" className="object-cover" /></div>
        </div>
      </div>
    </section>
  )
}
