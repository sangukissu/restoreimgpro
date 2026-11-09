import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { CTA } from "@/components/landing/CTA"
import { BODY_GAP, COLUMN, PlateCard, SECTION, SectionHead } from "@/components/landing/section-head"
import { ArrowChip, PRIMARY_SM } from "@/components/site/plates"
import { CompareVisual, PhotoVisual } from "@/components/site/photo-plate"
import { SeasonalCtaTracker } from "@/components/analytics/seasonal-cta-tracker"
import { OfflineBanner } from "@/components/network-status"
import BlogCard from "@/components/blog-card"
import { BLOG_INDEX_TOOLS } from "@/lib/blog-cta"
import { calculateReadingTime, decodeHtmlEntities, extractExcerpt, formatDate, getAllPosts, type WordPressPost } from "@/lib/wordpress"

const TITLE = "Blog: Photo Restoration Tips & Stories"
const DESCRIPTION = "Learn about photo restoration, preservation tips, and read inspiring stories of memories brought back to life."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: "index, follow",
  alternates: { canonical: "/blog" },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website", url: "https://bringback.pro/blog" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
}

/** How many posts sit above the tools, so the newest stay first and the tools are seen. */
const POSTS_BEFORE_TOOLS = 6

function toCard(post: WordPressPost) {
  return {
    title: decodeHtmlEntities(post.title),
    excerpt: decodeHtmlEntities(post.excerpt ? extractExcerpt(post.excerpt, 160) : extractExcerpt(post.content, 160)),
    slug: post.slug,
    publishedAt: formatDate(post.date),
    readTime: calculateReadingTime(post.content),
    category: post.categories.nodes[0]?.name || "General",
    image: post.featuredImage?.node?.sourceUrl || "/christmas-gift/hero-after.webp",
  }
}

const GRID = "m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3"

function Head() {
  return (
    <SectionHead
      as="h1"
      eyebrow="Stories and guides"
      title={["How to save, restore and share", "your family's photos."]}
      lead="Plain advice on old prints, scanning, restoring and including the whole family, from the people who make BringBack."
    />
  )
}

async function BlogContent() {
  const { posts } = await getAllPosts(100)
  const cards = posts.map(toCard)
  const [featured, ...rest] = cards
  const above = rest.slice(0, POSTS_BEFORE_TOOLS)
  const below = rest.slice(POSTS_BEFORE_TOOLS)

  if (!featured) {
    return <div className={`${BODY_GAP} plate-corners bg-surface-2 px-6 py-20 text-center text-[16px] text-ink-5`}>No articles to show right now. Please try again in a moment.</div>
  }

  return (
    <>
      <div className={BODY_GAP}>
        <BlogCard {...featured} featured />
      </div>

      <ul className={`mt-3 sm:mt-4 ${GRID}`}>
        {above.map((post) => (
          <li key={post.slug}>
            <BlogCard {...post} />
          </li>
        ))}
      </ul>

      <div className="py-16 sm:py-24">
        <SectionHead eyebrow="Reading about it?" title={["Try it on", "one of your own photos."]} lead="Every tool is pay once, with nothing to renew." />
        <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-3`}>
          {BLOG_INDEX_TOOLS.map((tool) => (
            <PlateCard
              key={tool.id}
              title={tool.title}
              body={tool.text}
              visual={tool.compare ? <CompareVisual {...tool.compare} /> : <PhotoVisual src={tool.image} alt={tool.alt} />}
              footer={
                <Link href={tool.href} className={PRIMARY_SM}>
                  <span>{tool.label}</span>
                  <ArrowChip small />
                </Link>
              }
            />
          ))}
        </div>
      </div>

      {below.length ? (
        <>
          <h2 className="text-balance text-center text-ink">More guides</h2>
          <ul className={`${BODY_GAP} ${GRID}`}>
            {below.map((post) => (
              <li key={post.slug}>
                <BlogCard {...post} />
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </>
  )
}

function Loading() {
  return (
    <div className={`${BODY_GAP} ${GRID}`}>
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="h-[380px] animate-pulse plate-corners bg-surface-2" />
      ))}
    </div>
  )
}

export default function BlogPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-ink selection:bg-primary">
      <Navbar />
      <SeasonalCtaTracker page="blog-index" />
      <main className="flex-grow">
        <section className={`${SECTION} pt-32 sm:pt-40`}>
          <div className={COLUMN}>
            <OfflineBanner />
            <Head />
            <Suspense fallback={<Loading />}>
              <BlogContent />
            </Suspense>
          </div>
        </section>
        <CTA />
      </main>
      <Footer />
    </div>
  )
}
