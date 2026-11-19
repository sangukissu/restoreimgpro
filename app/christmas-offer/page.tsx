import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { FAQ } from "@/components/landing/FAQ"
import { SeasonalCtaTracker } from "@/components/analytics/seasonal-cta-tracker"
import { Pricing } from "@/components/landing/Pricing"
import { BODY_GAP, COLUMN, PlateCard, QuietLink, SECTION, SectionHead } from "@/components/landing/section-head"
import { ArrowChip, PRIMARY } from "@/components/site/plates"
import { CHRISTMAS_OFFER, CHRISTMAS_OFFER_PAGE_URL } from "@/lib/christmas-offer"
import {
  CHRISTMAS_PACK_ENDS_LABEL,
  CHRISTMAS_PLAN,
  FAMILY_PLAN,
  FEATURE_CREDIT_COSTS,
  PRO_PLAN,
  STARTER_PLAN,
  isChristmasPackOnSale,
} from "@/lib/pricing"
import type { FAQItem } from "@/lib/feature-faqs"

const TITLE = "BringBack Christmas Offer on Pay-Once Photo Credits"
const DESCRIPTION =
  "This year's Christmas offer on BringBack's pay-once credits for family portraits and photo restoration. No subscription, nothing renews."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: CHRISTMAS_OFFER_PAGE_URL },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website", url: CHRISTMAS_OFFER_PAGE_URL },
  robots: CHRISTMAS_OFFER ? { index: true, follow: true } : { index: false, follow: true },
}

// Rebuilt hourly, so the page notices the Christmas Pack's end date without a deploy.
export const revalidate = 3600

const portrait = FEATURE_CREDIT_COSTS.familyPortrait.credits
const restore = FEATURE_CREDIT_COSTS.restore.credits

const CHRISTMAS_FIT = {
  title: `Everyone on your list: ${CHRISTMAS_PLAN.name}`,
  text: `${CHRISTMAS_PLAN.priceDisplay} for ${CHRISTMAS_PLAN.credits} credits, which is up to ${Math.floor(CHRISTMAS_PLAN.credits / portrait)} family portraits. On sale until ${CHRISTMAS_PACK_ENDS_LABEL}.`,
}

const PACK_FIT = [
  {
    title: `A few old photos: ${STARTER_PLAN.name}`,
    text: `${STARTER_PLAN.priceDisplay} for ${STARTER_PLAN.credits} credits, which is up to ${Math.floor(STARTER_PLAN.credits / restore)} restorations or ${Math.floor(STARTER_PLAN.credits / portrait)} family portraits.`,
  },
  {
    title: `This year's family photo: ${PRO_PLAN.name}`,
    text: `${PRO_PLAN.priceDisplay} for ${PRO_PLAN.credits} credits, which is up to ${Math.floor(PRO_PLAN.credits / portrait)} family portraits, so there is room to try again.`,
  },
  {
    title: `A whole album: ${FAMILY_PLAN.name}`,
    text: `${FAMILY_PLAN.priceDisplay} for ${FAMILY_PLAN.credits} credits, which is up to ${Math.floor(FAMILY_PLAN.credits / portrait)} family portraits or ${Math.floor(FAMILY_PLAN.credits / restore)} restorations.`,
  },
]

const FAQS: FAQItem[] = [
  { question: "Is it a subscription?", answer: "No. You pay once, and nothing renews." },
  { question: "Can I use credits on any tool?", answer: "Yes. Costs are listed for each tool." },
  { question: "Do credits expire?", answer: "No, your credits stay on your account." },
  ...(CHRISTMAS_OFFER ? [{ question: "What happens after the offer?", answer: CHRISTMAS_OFFER.afterOffer }] : []),
]

export default function Page() {
  const offer = isChristmasPackOnSale() ? CHRISTMAS_OFFER : null
  const packFit = offer ? [...PACK_FIT, CHRISTMAS_FIT] : PACK_FIT
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background font-sans text-ink selection:bg-primary selection:text-primary-foreground">
      <header className="fixed left-0 top-0 z-50 w-full bg-transparent">
        <Navbar />
      </header>

      <SeasonalCtaTracker page="christmas-offer" />

      <main>
        <section className={`${SECTION} relative overflow-hidden pt-32 sm:pt-40`}>
          <div className={COLUMN}>
            {offer ? (
              <SectionHead
                as="h1"
                eyebrow="Christmas offer"
                title={["This year's", "Christmas offer."]}
                lead={offer.summary}
                action={<Link href={offer.ctaHref} className={PRIMARY}><span>{offer.ctaLabel}</span><ArrowChip /></Link>}
              />
            ) : (
              <SectionHead
                as="h1"
                eyebrow="Christmas offer"
                title={["This year's", "Christmas offer."]}
                lead={
                  CHRISTMAS_OFFER
                    ? "This year's Christmas Pack ended on 24 December. These are our regular credit packs at their regular prices. You pay once, and nothing renews."
                    : "We haven't announced a Christmas offer yet. These are our regular credit packs at their regular prices. You pay once, and nothing renews."
                }
              />
            )}
          </div>
        </section>

        <Pricing />

        <section id="which-pack" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead title={["Which pack", "suits you?"]} />
            <div className={`${BODY_GAP} grid gap-3 sm:gap-4 ${packFit.length > 3 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
              {packFit.map((pack) => <PlateCard key={pack.title} title={pack.title} body={pack.text} />)}
            </div>
            <div className="mt-8 flex flex-col items-center gap-3">
              <QuietLink href="/ai-christmas-family-photo">Make a Christmas family photo</QuietLink>
              <QuietLink href="/restore-old-photo-christmas-gift">Restore an old photo as a gift</QuietLink>
            </div>
          </div>
        </section>

        {offer ? (
          <section id="terms" className={SECTION}>
            <div className={COLUMN}>
              <SectionHead title={["Offer", "terms."]} />
              <ul className={`${BODY_GAP} mx-auto max-w-[760px] list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink-5`}>
                {offer.terms.map((term) => <li key={term}>{term}</li>)}
              </ul>
            </div>
          </section>
        ) : null}

        <FAQ items={FAQS} badge="FAQ" title={<>Questions about <span className="text-ink-6">credits.</span></>} subtitle={null} />
      </main>

      <Footer />
    </div>
  )
}
