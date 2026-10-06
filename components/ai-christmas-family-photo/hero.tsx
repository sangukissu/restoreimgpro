import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"
import { SectionLabel } from "@/components/ai-christmas-family-photo/section-label"
import { CHRISTMAS_CTA_HREF, CHRISTMAS_HERO_IMAGE } from "@/lib/christmas-family-photo"
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing"

const FACTS = [
  "Up to 8 separate photos, 12 people and 5 pets",
  "Christmas Holiday, Winter Snow Day and Cozy Living Room settings",
  `${FEATURE_CREDIT_COSTS.familyPortrait.credits} credits per photo, pay once, no subscription`,
]

export function ChristmasHero() {
  return (
    <section className="relative mx-auto w-full max-w-[1320px] px-4 pb-16 pt-32 sm:px-8 sm:pt-36">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col items-start lg:col-span-6">
          <SectionLabel>Christmas Family Photo</SectionLabel>

          <h1 className="mb-6 max-w-2xl text-[2.7rem] font-[850] leading-[0.98] tracking-tighter text-brand-black sm:text-[3.5rem] lg:text-[3.75rem] xl:text-[4rem]">
            AI Christmas Family Photo Generator <br className="hidden sm:block" />
            <span className="text-gray-400">from Separate Photos</span>
          </h1>

          <p className="mb-8 max-w-xl text-lg font-medium leading-relaxed text-gray-600 sm:text-xl">
            Family spread across cities this year? Upload one photo of each person and BringBack
            creates one Christmas family photo with everyone by the tree, in the same light,
            ready for this year&apos;s card.
          </p>

          <ul className="mb-10 space-y-3">
            {FACTS.map((fact) => (
              <li key={fact} className="flex items-start gap-3 text-base font-semibold text-brand-black">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-orange/10 text-brand-orange">
                  <Check className="h-4 w-4" strokeWidth={3} />
                </span>
                {fact}
              </li>
            ))}
          </ul>

          <div className="flex w-full flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
            <Link
              href={CHRISTMAS_CTA_HREF}
              className="group inline-flex items-center gap-4 rounded-full bg-brand-orange py-2 pl-7 pr-2 text-white shadow-[0_20px_40px_-12px_rgba(255,77,0,0.6)] transition-transform duration-300 hover:scale-105"
            >
              <span className="text-base font-bold tracking-tight sm:text-lg">Create a Christmas Family Photo</span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-black transition-transform duration-300 group-hover:rotate-45 sm:h-11 sm:w-11">
                <ArrowRight className="h-5 w-5 text-brand-orange" strokeWidth={2.5} />
              </span>
            </Link>
            <Link
              href="#how-it-works"
              className="inline-flex items-center rounded-full bg-white px-7 py-4 text-base font-bold text-brand-black ring-1 ring-black/5 transition-colors hover:bg-gray-50 sm:text-lg"
            >
              See how it works
            </Link>
          </div>
        </div>

        <div className="flex w-full items-center justify-center lg:col-span-6">
          <div className="w-full rounded-[2rem] bg-brand-surface p-2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.55rem] bg-gray-100">
              <Image
                src={CHRISTMAS_HERO_IMAGE.src}
                alt={CHRISTMAS_HERO_IMAGE.alt}
                fill
                sizes="(max-width: 1024px) 92vw, 48vw"
                className="object-cover object-center"
                priority
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
