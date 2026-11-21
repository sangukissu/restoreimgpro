import type { Metadata } from "next"
import { hreflangAlternates } from "@/lib/countrypages"
import { Navbar } from "@/components/landing/Navbar"
import Hero from "@/components/ai-photo-animation/hero"
import { HowItWorks } from "@/components/ai-photo-animation/how-it-works"
import StylesGrid from "@/components/ai-photo-animation/styles-grid"
import { RestoreBeforeAnimate } from "@/components/ai-photo-animation/restore-before-animate"
import { AIAnimationUseCases } from "@/components/ai-photo-animation/use-cases"
import { AnimationComparisonStrip } from "@/components/ai-photo-animation/comparison-strip"
import Features from "@/components/ai-photo-animation/features"
import FAQ from "@/components/ai-photo-animation/faq"
import { Pricing } from "@/components/landing/Pricing"
import { ProductCrossSell } from "@/components/seo/product-cross-sell"
import { SeasonalNote } from "@/components/site/seasonal-note"
import { CTA } from "@/components/landing/CTA"
import { Footer } from "@/components/landing/Footer"
import { FEATURE_CREDIT_COSTS, PRO_PLAN } from "@/lib/pricing"
import { ANIMATION_HERO_VIDEO, ANIMATION_STYLE_VIDEOS } from "@/lib/animation-videos"
import { ANIMATION_FAQS, faqAnswerText } from "@/lib/feature-faqs"
import { ProofSection } from "@/components/proof/proof-section"

const PAGE_URL = "https://bringback.pro/ai-photo-animation"

export const metadata: Metadata = {
  title: "AI Photo Animation: Bring Old Photos to Life & Move",
  description:
    "Bring old family photos to life with natural smiles, blinks, and gentle movement. Restore & animate portraits in your browser — pay once, no subscription.",
  keywords: [
    "ai photo animation",
    "animate old photos",
    "bring old photos to life",
    "bring photos to life ai",
    "make old photos move",
    "make old photos smile",
    "old photo animation",
    "animate family photos",
  ],
  alternates: {
    canonical: PAGE_URL,
    // Reciprocal hreflang with the localized animation pages (de, ru).
    languages: hreflangAlternates("animation"),
  },
  openGraph: {
    title: "AI Photo Animation — Bring Old Photos to Life | BringBack",
    description:
      "Make old family photos move, blink, and smile naturally in your browser. Nine restrained motion presets, restore-first workflow, pay once with no subscription.",
    url: PAGE_URL,
    siteName: "BringBack",
    type: "website",
    images: [
      {
        url: "/video-thumbnail.webp",
        width: 1302,
        height: 915,
        alt: "AI photo animation preview bringing an old family portrait to life",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Photo Animation — Bring Old Photos to Life | BringBack",
    description:
      "Animate old family photos with gentle smiles, blinks, and subtle head movement right in your browser. Pay once — no subscription.",
    images: ["/video-thumbnail.webp"],
  },
  robots: { index: true, follow: true },
}

const webAppJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": `${PAGE_URL}#webapp`,
  name: "BringBack AI Photo Animation",
  description:
    "Bring old family photos to life in your browser with nine restrained facial-motion presets and a built-in restore-before-animate workflow.",
  url: PAGE_URL,
  applicationCategory: "PhotoEditingApplication",
  operatingSystem: "Web",
  screenshot: "https://bringback.pro/video-thumbnail.webp",
  featureList: [
    "Nine restrained facial-motion presets (Gentle Smile, Warm Gaze, Subtle Blink + Head Tilt, Soft Nod, and more)",
    "Restore damaged, faded, or black-and-white prints before animating",
    "Watermark-free 5-second silent HD MP4 downloads ready for Aura, Skylight, and Frameo digital frames",
    "Browser-based web app on iPhone, Android, Mac, and Windows with no install required",
    "Pay-once credit packs with no monthly or annual subscription",
  ],
  offers: {
    "@type": "Offer",
    name: "BringBack Value Pack (Photo Animation)",
    url: "https://bringback.pro/pricing",
    priceCurrency: "USD",
    price: PRO_PLAN.priceUsd.toFixed(2),
    description: `${PRO_PLAN.credits} credits — covers up to ${Math.floor(PRO_PLAN.credits / FEATURE_CREDIT_COSTS.animate.credits)} AI photo animations (${FEATURE_CREDIT_COSTS.animate.credits} credits each).`,
  },
}

// The sample clips this page plays. Declared here (not on the homepage) so
// Google attributes the animation videos to the animation page.
const videoJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { ...ANIMATION_HERO_VIDEO, id: "hero" },
    ...ANIMATION_STYLE_VIDEOS.map((video) => ({
      ...video,
      id: video.src.replace(/^\/videos\/|\.mp4$/g, ""),
      name: `${video.name} — AI photo animation example`,
    })),
  ].map((video) => ({
    "@type": "VideoObject",
    "@id": `${PAGE_URL}#video-${video.id}`,
    name: video.name,
    description: video.description,
    thumbnailUrl: `https://bringback.pro${video.thumbnail}`,
    contentUrl: `https://bringback.pro${video.src}`,
    uploadDate: video.uploadDate,
    duration: video.duration,
    isFamilyFriendly: true,
    publisher: { "@id": "https://bringback.pro/#organization" },
  })),
}

const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  "@id": `${PAGE_URL}#how-it-works`,
  name: "How Do You Animate an Old Photo with AI?",
  description:
    "Upload one clear portrait, pick a restrained motion preset, generate a five-second silent MP4 video, and review it before downloading.",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Upload a Clear Still Portrait",
      text: "Scan your print flat or photograph it in even daylight. JPG, PNG and WebP files up to 10 MB work. Restore torn, faded, or blurry prints first for the cleanest facial reference.",
      url: `${PAGE_URL}#how-it-works`,
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Select a Respectful Motion Preset",
      text: "Choose from nine restrained styles—such as Warm Gaze, Gentle Smile, Peaceful Presence, or Subtle Blink + Head Tilt—to protect natural bone structure and authentic likeness.",
      url: `${PAGE_URL}#styles`,
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Review Every Frame & Download MP4",
      text: "Watch your five-second silent video in your private dashboard before downloading the watermark-free HD MP4. Each animation costs 10 credits, and credits never expire.",
      url: `${PAGE_URL}#how-it-works`,
    },
  ],
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${PAGE_URL}#faq`,
  mainEntity: ANIMATION_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faqAnswerText(faq.answer),
    },
  })),
}

export default function AIPhotoAnimationPage() {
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }}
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
        <Hero />
        {/* 2. How It Works — question H2 + direct answer */}
        <HowItWorks />
        {/* 3. Real Recorded Run Proof */}
        <ProofSection tool="animate" schema />
        {/* 4. Nine Motion Styles Grid */}
        <StylesGrid />
        {/* 5. Restore Before Animating + Photo Selection Checklist */}
        <RestoreBeforeAnimate />
        {/* 6. Family Storytelling & Memorial Use Cases */}
        <AIAnimationUseCases />
        {/* 7. Pay-Once vs. Subscription Comparison */}
        <AnimationComparisonStrip />
        {/* 8. Seasonal Digital-Frame Gift Bridge */}
        <SeasonalNote
          title={["Gifting a digital photo frame", "this Christmas?"]}
          body="Preload a few restored and subtly animated old family portraits onto an Aura, Skylight, or Frameo frame before wrapping. Most video-capable frames play short MP4 clips; check that your frame model plays video first."
          links={[
            { href: "/restore-old-photo-christmas-gift", label: "Restore an old photo as a Christmas gift" },
            { href: "/blog/christmas-gifts-from-old-family-photos", label: "12 Christmas gifts you can make from old family photos" },
          ]}
        />
        {/* 9. Core Principles */}
        <Features />
        {/* 10. Pricing — animation-focused pack math */}
        <Pricing focus="animation" />
        {/* 11. FAQ */}
        <FAQ />
        {/* 12. Product Cross Sell */}
        <ProductCrossSell excludeHref="/ai-photo-animation" />
        {/* 13. Closing CTA */}
        <CTA
          eyebrow="Bring a portrait to life"
          title={["Watch an old photo", "smile once more."]}
          lead="Restore damaged prints for 1 credit, then animate a clear portrait for 10 credits. Pay once — no monthly subscription, and credits never expire."
          primaryHref="/dashboard/animate"
          primaryLabel="Animate a photo"
        />
      </main>

      <Footer />
    </div>
  )
}
