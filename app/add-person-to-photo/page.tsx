import type { Metadata } from "next"
import { Navbar } from "@/components/landing/Navbar"
import { AddPersonHero } from "@/components/add-person/hero"
import { AddPersonRealExamples } from "@/components/add-person/real-examples"
import { AddPersonHowItWorks } from "@/components/add-person/how-it-works"
import { AddPersonGuide } from "@/components/add-person/guide"
import { AddPersonHarmonizationGuide } from "@/components/add-person/harmonization-guide"
import { AddPersonComparison } from "@/components/add-person/comparison"
import { AddPersonFAQ } from "@/components/add-person/faq"
import { ADD_PERSON_FAQS } from "@/lib/feature-faqs"
import { Pricing } from "@/components/landing/Pricing"
import { ProductCrossSell } from "@/components/seo/product-cross-sell"
import { CTA } from "@/components/landing/CTA"
import { Footer } from "@/components/landing/Footer"

import { schemaOffers } from "@/lib/pricing"
import { ProofSection } from "@/components/proof/proof-section"

export const metadata: Metadata = {
  title: "Add a Person to a Photo with AI",
  description:
    "Add one person to an existing family, group, wedding, or event photo. Choose placement and BringBack matches lighting, scale, perspective, color, and shadows.",
  keywords: [
    "add person to photo",
    "add someone to group photo",
    "insert person into existing photo",
    "add missing person to family photo",
    "add absent relative to group photo",
    "how to add a person to a photo",
    "ai add person to photo",
    "add person to picture online",
  ],
  alternates: {
    canonical: "https://bringback.pro/add-person-to-photo",
  },
  openGraph: {
    title: "Add a Person to a Photo with AI | BringBack",
    description:
      "Add one person to an existing family, group, wedding, or event photo with AI matched lighting, scale, perspective, and shadows.",
    url: "https://bringback.pro/add-person-to-photo",
    siteName: "BringBack",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Add a person to family photo before and after composite",
      },
    ],
  },
  robots: { index: true, follow: true },
}

const webAppJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": "https://bringback.pro/add-person-to-photo#webapp",
  name: "BringBack Add a Person to Photo AI",
  description:
    "Add one person to an existing family, group, wedding, or event photo with AI matched lighting, scale, perspective, and shadows.",
  url: "https://bringback.pro/add-person-to-photo",
  applicationCategory: "PhotoEditingApplication",
  operatingSystem: "Web",
  offers: schemaOffers(),
}

const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Add a Person to a Family Photo",
  description: "Learn how to add a missing person into an existing family or group photo using AI in 4 simple steps.",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Upload Your Group Photo",
      text: "Select the main family, wedding, or reunion snapshot where you want to add someone.",
      url: "https://bringback.pro/add-person-to-photo#how-it-works",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Upload the Person's Photo",
      text: "Choose a clear reference photo of the missing friend, relative, or colleague.",
      url: "https://bringback.pro/add-person-to-photo#how-it-works",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Position & Adjust (Optional)",
      text: "Specify where they should stand or sit (e.g. next to the bride or on the living room sofa).",
      url: "https://bringback.pro/add-person-to-photo#how-it-works",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Download Your Family Memory",
      text: "Review the result side-by-side in your dashboard and download high-res print quality.",
      url: "https://bringback.pro/add-person-to-photo#how-it-works",
    },
  ],
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: ADD_PERSON_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
}

export default function AddPersonToPhotoPage() {
  return (
    <div className="min-h-screen bg-background text-ink font-sans selection:bg-primary selection:text-primary-foreground relative overflow-x-hidden transition-colors duration-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="fixed top-0 left-0 w-full z-50 bg-transparent">
        <Navbar />
      </header>

      <main>
        {/* 1. Hero */}
        <AddPersonHero />
        {/* 2. Real Before & After Photo Case Studies */}
        <AddPersonRealExamples />
        {/* 3. 4-Step How It Works Workflow (Featured-Snippet Target) */}
        <AddPersonHowItWorks />

        <ProofSection tool="add-person" schema />
        {/* 4. Human-First Guide & Best Source Tips */}
        <AddPersonGuide />
        {/* What we match so an added person looks natural */}
        <AddPersonHarmonizationGuide />
        {/* 6. Competitor Comparison Matrix */}
        <AddPersonComparison />
        {/* 7. Pricing */}
        <Pricing />
        {/* 8. FAQ */}
        <AddPersonFAQ />
        {/* 9. Product Cross Sell */}
        <ProductCrossSell excludeHref="/add-person-to-photo" />
        {/* 10. CTA Banner */}
        <CTA />
      </main>

      <Footer />
    </div>
  )
}
