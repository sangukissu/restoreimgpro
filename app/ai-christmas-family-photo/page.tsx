import type { Metadata } from "next"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { Pricing } from "@/components/landing/Pricing"
import { SeasonalCtaTracker } from "@/components/analytics/seasonal-cta-tracker"
import { ProductCrossSell } from "@/components/seo/product-cross-sell"
import FamilyPortraitFAQ from "@/components/ai-family-portrait/faq"
import { ChristmasHero } from "@/components/ai-christmas-family-photo/hero"
import { SeparatePhotosExample } from "@/components/ai-christmas-family-photo/separate-photos-example"
import { WhoItsFor } from "@/components/ai-christmas-family-photo/who-its-for"
import { ChristmasSettings } from "@/components/ai-christmas-family-photo/christmas-settings"
import { ChristmasHowItWorks } from "@/components/ai-christmas-family-photo/how-it-works"
import { ChooseMethod } from "@/components/ai-christmas-family-photo/choose-method"
import { ChristmasCardGuide } from "@/components/ai-christmas-family-photo/card-guide"
import { ChristmasFinalCTA } from "@/components/ai-christmas-family-photo/final-cta"
import { ChristmasFreeAI } from "@/components/ai-christmas-family-photo/free-ai"
import {
  CHRISTMAS_FAQS,
  CHRISTMAS_HERO_IMAGE,
  CHRISTMAS_PAGE_URL,
  CHRISTMAS_SETTINGS,
} from "@/lib/christmas-family-photo"
import { faqAnswerText } from "@/lib/feature-faqs"
import { FEATURE_CREDIT_COSTS, STARTER_PLAN } from "@/lib/pricing"
import { ProofSection } from "@/components/proof/proof-section"

// Every title, heading and anchor on this page carries "Christmas": the generic
// family-portrait terms belong to /ai-family-portrait. See lib/christmas-family-photo.ts.
const TITLE = "AI Christmas Family Photo From Separate Photos"
const DESCRIPTION =
  "Put everyone in one Christmas family photo, even if you live apart. Upload separate photos of up to 8 people and pets. Pay once, no subscription."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "ai christmas family photo generator",
    "christmas family photo from separate photos",
    "christmas family portrait generator",
    "combine family photos for christmas",
    "christmas card from separate family photos",
  ],
  alternates: { canonical: CHRISTMAS_PAGE_URL },
  openGraph: {
    title: `${TITLE} | BringBack`,
    description: DESCRIPTION,
    type: "website",
    url: CHRISTMAS_PAGE_URL,
    images: [{ url: CHRISTMAS_HERO_IMAGE.src, alt: CHRISTMAS_HERO_IMAGE.alt }],
  },
  robots: { index: true, follow: true },
}

const webAppJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": `${CHRISTMAS_PAGE_URL}#webapp`,
  name: "BringBack AI Christmas Family Photo Generator",
  description:
    "Create one Christmas family photo from up to 8 separate photos, with Christmas, winter and cozy living-room scenes, people and pet counts, clothing control and card-ready canvas shapes.",
  url: CHRISTMAS_PAGE_URL,
  applicationCategory: "PhotoEditingApplication",
  operatingSystem: "Web",
  featureList: [
    "Combine up to 8 separate photos into one Christmas family photo",
    "Up to 8 people and pets in total",
    ...CHRISTMAS_SETTINGS.map((s) => `${s.name} scene`),
    "Coordinate outfits with the scene or keep original clothing",
    "1:1, 3:4, 4:3 and 16:9 canvas shapes",
  ],
  offers: {
    "@type": "Offer",
    url: "https://bringback.pro/pricing",
    priceCurrency: "USD",
    price: STARTER_PLAN.priceUsd.toFixed(2),
    description: `${STARTER_PLAN.credits} credits, enough for ${Math.floor(
      STARTER_PLAN.credits / FEATURE_CREDIT_COSTS.familyPortrait.credits
    )} Christmas family photos.`,
  },
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${CHRISTMAS_PAGE_URL}#faq`,
  mainEntity: CHRISTMAS_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faqAnswerText(faq.answer) },
  })),
}

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://bringback.pro" },
    { "@type": "ListItem", position: 2, name: "AI Family Portrait", item: "https://bringback.pro/ai-family-portrait" },
    { "@type": "ListItem", position: 3, name: "Christmas Family Photo", item: CHRISTMAS_PAGE_URL },
  ],
}

export default function Page() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background font-sans text-ink selection:bg-primary selection:text-primary-foreground transition-colors duration-200">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <header className="fixed left-0 top-0 z-50 w-full bg-transparent">
        <Navbar />
      </header>

      <SeasonalCtaTracker page="christmas-family-photo" />

      <main>
        {/* 1. Hero: H1 + Christmas CTA (wizard opens on the Christmas Holiday theme) */}
        <ChristmasHero />
        {/* 2. Direct answer + separate photos → one photo */}
        <SeparatePhotosExample />
        {/* 3. Families who can't be in one room */}
        <WhoItsFor />
        {/* 4. Christmas Holiday / Winter Snow Day / Cozy Living Room */}
        <ChristmasSettings />
        {/* 5. Steps + copy-paste photo request for relatives */}
        <ChristmasHowItWorks />

        <ProofSection tool="family-portrait" note="This run used the Golden Beach setting. The Christmas settings work the same way." />
        {/* 6. Honest routing to Add Person / memorial / year-round portrait */}
        <ChooseMethod />
        {/* 7. Card shapes, paper sizes, timeline, checklist, greetings, posting dates */}
        <ChristmasCardGuide />
        {/* 8. Pricing */}
        <Pricing />
        {/* 9. Can free AI do this */}
        <ChristmasFreeAI />
        {/* 10. FAQ */}
        <FamilyPortraitFAQ
          faqs={CHRISTMAS_FAQS}
          intro={
            <>
              Practical answers about making a{" "}
              <strong className="font-medium text-ink">Christmas family photo</strong> from
              separate photos: people, pets, printing and pricing.
            </>
          }
        />
        {/* 11. Cross-sell */}
        <ProductCrossSell />
        {/* 12. Final CTA */}
        <ChristmasFinalCTA />
      </main>

      <Footer />
    </div>
  )
}
