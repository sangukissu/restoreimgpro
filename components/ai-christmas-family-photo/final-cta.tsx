import Image from "next/image"
import Link from "next/link"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { PRIMARY, ArrowChip } from "@/components/site/plates"
import { CHRISTMAS_CTA_HREF, CHRISTMAS_EXAMPLE } from "@/lib/christmas-family-photo"
import { SANTA_CAMERA_PAGE_PATH, isSantaSeasonOpen } from "@/lib/santa-camera"

export function ChristmasFinalCTA() {
  return (
    <section id="create-christmas-family-photo" className={SECTION}>
      <div className={COLUMN}>
        <div className="plate-corners bg-surface-2 px-6 py-12 sm:px-10 sm:py-16">
          <SectionHead layout="center" eyebrow="Christmas Family Photo" title={["Everyone on", "this year's card."]} lead="Collect one photo from each person, pick a Christmas scene, and create a family photo you can print, post and send." action={<div className="flex flex-col items-center gap-3"><Link href={CHRISTMAS_CTA_HREF} className={PRIMARY}><span>Make our Christmas photo</span><ArrowChip /></Link><span className="text-[14px] text-ink-6">One payment. Nothing renews.</span></div>} />
          <div className={`${BODY_GAP} relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface sm:aspect-[3/2]`}><Image src={CHRISTMAS_EXAMPLE.output.src} alt={CHRISTMAS_EXAMPLE.output.alt} fill sizes="(max-width: 1200px) 92vw, 1100px" className="object-cover" /></div>
          {isSantaSeasonOpen() ? (
            <p className="mt-6 text-center text-[14.5px] text-ink-5">
              Little ones at home?{" "}
              <Link href={SANTA_CAMERA_PAGE_PATH} className="font-medium text-ink underline decoration-primary/50 underline-offset-[3px] hover:decoration-primary">
                Catch Santa on camera in your own room
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
