import type { Metadata } from "next"
import { Navbar } from "@/components/landing/Navbar"
import { Hero } from "@/components/old-photo-restoration/Hero"
import { DamageTypes } from "@/components/old-photo-restoration/DamageTypes"
import { HowItWorks } from "@/components/old-photo-restoration/HowItWorks"
import { RealResults } from "@/components/old-photo-restoration/RealResults"
import { RestorationGuide } from "@/components/old-photo-restoration/RestorationGuide"
import { Benefits } from "@/components/landing/Benefits"
import { PhotoAnimation } from "@/components/landing/PhotoAnimation"
import { Pricing } from "@/components/landing/Pricing"
import { CustomerReviews } from "@/components/landing/CustomerReviews"
import { Comparison } from "@/components/old-photo-restoration/Comparison"
import { FAQ } from "@/components/old-photo-restoration/FAQ"
import { CTA } from "@/components/landing/CTA"
import { Footer } from "@/components/landing/Footer"
import { FEATURE_CREDIT_COSTS, STARTER_PLAN } from "@/lib/pricing"
import { hreflangAlternates } from "@/lib/countrypages"
import { ProofSection } from "@/components/proof/proof-section"

export const metadata: Metadata = {
  title: "AI Old Photo Restoration Online | Fix Scratches & Fading",
  description:
    "Restore scratched, torn, faded, and water-damaged old family photos with AI. Keep original sepia/B&W or colorize. Compare before downloading. 1 credit per photo.",
  keywords: [
    "old photo restoration ai",
    "how to restore old photos",
    "fix scratched photo online",
    "repair torn family picture",
    "unblur old photo ai",
  ],
  alternates: {
    canonical: "https://bringback.pro/old-photo-restoration",
    // Reciprocal hreflang with the localized restoration pages (es, pt-BR).
    languages: hreflangAlternates("restoration"),
  },
  openGraph: {
    title: "AI Old Photo Restoration | BringBack",
    description:
      "Repair torn, faded, and scratched family photos while reviewing reconstructed facial and image details against the original.",
    url: "https://bringback.pro/old-photo-restoration",
    siteName: "BringBack",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Old photo restoration before and after",
      },
    ],
  },
  robots: { index: true, follow: true },
}

const webAppJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": "https://bringback.pro/old-photo-restoration#webapp",
  name: "BringBack AI Old Photo Restoration",
  description:
    "Generate a repaired digital version of a scratched, torn, stained, blurred, or faded family photograph.",
  url: "https://bringback.pro/old-photo-restoration",
  applicationCategory: "PhotoEditingApplication",
  operatingSystem: "Web",
  offers: {
    "@type": "Offer",
    name: "Restoration Credit Pack",
    url: "https://bringback.pro/pricing",
    priceCurrency: "USD",
    price: STARTER_PLAN.priceUsd.toFixed(2),
    description: `${STARTER_PLAN.credits} credits — covers ${Math.floor(STARTER_PLAN.credits / FEATURE_CREDIT_COSTS.restore.credits)} photo restorations.`,
  },
}

const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How Do You Restore an Old Photo?",
  description: "Upload an old family photo, choose restore-only or restore and colorize, generate a repair, and compare it before downloading.",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Upload Scan or Smartphone Photo",
      text: "Scan your print flat in daylight or take a clear photo on your phone. JPG, PNG and WebP files up to 10 MB work.",
      url: "https://bringback.pro/old-photo-restoration#how-it-works",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "AI Repairs Damage & Revives Color",
      text: "Scratches, tears, water stains, and soft blur are repaired in about 30 seconds. Choose restore-only to keep original B&W/sepia, or restore and colorize.",
      url: "https://bringback.pro/old-photo-restoration#how-it-works",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Compare Every Face & Download 4K",
      text: "Drag the comparison line to inspect hair, clothing, and facial features against the original before downloading the 4K print.",
      url: "https://bringback.pro/old-photo-restoration#how-it-works",
    },
  ],
}

export default function OldPhotoRestorationPage() {
  return (
    <div className="min-h-screen bg-background text-ink font-sans selection:bg-primary selection:text-white relative overflow-x-hidden transition-colors">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />

      <header className="fixed top-0 left-0 w-full z-50 bg-transparent">
        <Navbar />
      </header>

      <main>
        {/* 1. Hero */}
        <Hero />
        {/* 2. Interactive Damage Types Showcase */}
        <DamageTypes />
        {/* 3. 3-Step How It Works (Visual Showcase) */}
        <HowItWorks />

        <ProofSection tool="restore" schema />
        {/* 4. Real before/after case studies — what was repaired, what to check */}
        <RealResults />
        {/* 5. Deep Technical Restoration Guide */}
        <RestorationGuide />
        {/* 6. Benefits Grid */}
        <Benefits />
        {/* 7. Photo Animation Feature */}
        <PhotoAnimation />
        {/* 8. Pricing */}
        <CustomerReviews />
        <Pricing />
        {/* 9. Competitor Comparison */}
        <Comparison />
        {/* 10. FAQ */}
        <FAQ />
        {/* 11. CTA */}
        <CTA />
      </main>

      <Footer />
    </div>
  )
}
