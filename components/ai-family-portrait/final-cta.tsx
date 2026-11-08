import Link from "next/link"
import { SECTION, COLUMN, CARD_VISUAL, SectionHead } from "@/components/landing/section-head"
import { PRIMARY, ON_PLATE, ArrowChip } from "@/components/site/plates"
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing"

const TILES = [
  { src: "/family-portrait-styles/wildflower-meadow.webp", alt: "Family in a sunlit wildflower meadow portrait" },
  { src: "/family-portrait-styles/winter-snow-day.webp", alt: "Family in winter clothing beside a snowman" },
  { src: "/family-portrait.png", alt: "Family portrait composed from separate photos in a studio" },
  { src: "/family-portrait-styles/rooftop-evening.webp", alt: "Family on a rooftop under string lights at twilight" },
  { src: "/family-portrait-styles/boho-meadow.webp", alt: "Family in earth tones in a bohemian meadow" },
]

export function FamilyPortraitFinalCTA() {
  return (
    <section id="create-family-portrait" className={SECTION}>
      <div className={COLUMN}>
        <div className="plate-corners bg-surface-2 px-5 pb-5 pt-12 sm:px-10 sm:pb-10 sm:pt-16 lg:px-14">
          <SectionHead
            layout="center"
            eyebrow="Start with one family"
            title={["Everyone you love,", "in one portrait."]}
            lead={`A family portrait costs ${FEATURE_CREDIT_COSTS.familyPortrait.credits} credits, credits never expire, and you review every face against your photos before you download.`}
          />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/dashboard/family-portrait" className={PRIMARY}>
              <span>Create a family portrait</span>
              <ArrowChip />
            </Link>
            <Link href="/pricing" className={ON_PLATE}>See credit packs</Link>
          </div>
          <ul className="m-0 mt-12 grid list-none grid-cols-3 gap-2 p-0 sm:mt-14 sm:gap-2.5 md:grid-cols-5">
            {TILES.map((t, i) => (
              <li key={t.src} className={`${CARD_VISUAL} aspect-[4/3] ${i > 2 ? "hidden md:block" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.src} alt={t.alt} loading="lazy" className="absolute inset-0 size-full object-cover" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
