import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { featuresData } from "@/lib/featuresdata"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { SiteBreadcrumb } from "@/components/seo/site-breadcrumb"
import { MarketingFeaturePage } from "@/components/pages/marketing-feature-page"
import { COLUMN } from "@/components/landing/section-head"
import { schemaOffers } from "@/lib/pricing"
import urlPolicy from "@/config/url-policy.json"

export async function generateStaticParams() {
  return Object.keys(featuresData)
    .filter(
      (slug) =>
        !(`/features/${slug}` in urlPolicy.retiredKeywordPaths) &&
        !(urlPolicy.gone410Paths || []).includes(`/features/${slug}`)
    )
    .map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const page = featuresData[slug]

  if (
    !page ||
    `/features/${slug}` in urlPolicy.retiredKeywordPaths ||
    (urlPolicy.gone410Paths || []).includes(`/features/${slug}`)
  ) {
    return {}
  }

  const socialTitle = `${page.meta.title} | BringBack`
  const outputSrc = page.qualityAnalysis?.visuals.output.src
  const ogImage =
    page.meta.ogImage ||
    (outputSrc && !outputSrc.endsWith(".mp4") ? outputSrc : undefined) ||
    "/video-thumbnail.webp"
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

export default async function FeaturesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = featuresData[slug]

  if (
    !page ||
    `/features/${slug}` in urlPolicy.retiredKeywordPaths ||
    (urlPolicy.gone410Paths || []).includes(`/features/${slug}`)
  ) {
    notFound()
  }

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
        offers: schemaOffers(),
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

  const breadcrumbItems = page.parentBreadcrumb
    ? [page.parentBreadcrumb, { name: page.meta.title }]
    : [{ name: "Features", href: "/features" }, { name: page.meta.title }]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="min-h-screen bg-background text-ink">
        <Navbar />
        <main className="pb-20">
          <div className={`${COLUMN} pt-24 sm:pt-28`}>
            <SiteBreadcrumb items={breadcrumbItems} />
          </div>
          <MarketingFeaturePage page={page} variant="feature" />
        </main>
        <Footer />
      </div>
    </>
  )
}
