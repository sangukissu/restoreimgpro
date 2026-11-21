import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { appData } from "@/lib/appdata"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { MarketingFeaturePage } from "@/components/pages/marketing-feature-page"
import { PRO_PLAN } from "@/lib/pricing"

export async function generateStaticParams() {
  return Object.keys(appData).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const page = appData[slug]
  if (!page) return {}

  const socialTitle = `${page.meta.title} | BringBack`
  const ogImage = page.meta.ogImage || "/video-thumbnail.webp"
  return {
    title: page.meta.title,
    description: page.meta.description,
    keywords: page.meta.keywords.join(", "),
    openGraph: {
      title: socialTitle,
      description: page.meta.description,
      type: "website",
      url: `https://bringback.pro${page.slug}`,
      siteName: "BringBack",
      locale: "en_US",
      images: [
        {
          url: ogImage,
          alt: page.meta.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: page.meta.description,
      images: [ogImage],
    },
    alternates: { canonical: `https://bringback.pro${page.slug}` },
  }
}

export default async function AppPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = appData[slug]
  if (!page) notFound()

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `https://bringback.pro${page.slug}#webapp`,
        name: page.meta.title,
        description: page.meta.description,
        url: `https://bringback.pro${page.slug}`,
        applicationCategory: "PhotoEditingApplication",
        operatingSystem: "Web",
        inLanguage: "en-US",
        browserRequirements: "Requires JavaScript. Requires HTML5.",
        offers: {
          "@type": "Offer",
          name: "BringBack Value Pack",
          url: "https://bringback.pro/pricing",
          priceCurrency: "USD",
          price: PRO_PLAN.priceUsd.toFixed(2),
          availability: "https://schema.org/OnlineOnly",
        },
      },
      ...(page.faq?.length
        ? [{
            "@type": "FAQPage",
            "@id": `https://bringback.pro${page.slug}#faq`,
            mainEntity: page.faq.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer },
            })),
          }]
        : []),
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="min-h-screen bg-background text-ink">
        <Navbar />
        <main className="pb-20">
          <MarketingFeaturePage page={page} variant="app" />
        </main>
        <Footer />
      </div>
    </>
  )
}
