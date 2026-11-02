"use client"

import Link from "next/link"
import { Compare } from "@/components/ui/compare"
import { COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { PRIMARY, ArrowChip } from "@/components/site/plates"

export function AIAnimationCrossSell() {
  return (
    <section className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="A clearer starting point" title={["Restore before", "you animate."]} lead="Get clearer facial expressions with AI enhancement." layout="center" />
        <div className="mt-12 grid items-center gap-8 sm:mt-16 lg:grid-cols-2 lg:gap-12">
          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5 lg:order-2">
            <div className="relative h-[360px] w-full overflow-hidden plate-corners-sm bg-surface sm:h-[480px]">
              <Compare firstImage="/faded.webp" secondImage="/fade-restored.webp" firstImageClassName="object-cover w-full h-full" secondImageClassname="object-cover w-full h-full" className="w-full h-full" slideMode="hover" showHandlebar={true} firstImageAlt="Faded source portrait before restoration" secondImageAlt="Restored source portrait ready for animation" />
              <div className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-ink/70 px-3 py-1 text-[11px] font-medium text-white">Blurry Source</div>
              <div className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-primary/90 px-3 py-1 text-[11px] font-medium text-white">Restored Source</div>
            </div>
          </div>
          <div className="lg:order-1">
            <p className="text-[16px] leading-[1.7] text-ink-5">AI animation relies on facial landmarks (eyes, nose, mouth). If your old photo is blurry or scratched, the animation might look distorted. For the most realistic results, we recommend using our AI Photo Restorer first to unblur the face and remove scratches. A sharper source image equals a smoother, more lifelike animation.</p>
            <Link href="/old-photo-restoration" className={`${PRIMARY} mt-8`}><span>Restore & Animate Now</span><ArrowChip /></Link>
          </div>
        </div>
      </div>
    </section>
  )
}
