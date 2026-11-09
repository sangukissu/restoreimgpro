import type { Metadata } from "next"
import { Fragment } from "react"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ChevronDown } from "lucide-react"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { CTA } from "@/components/landing/CTA"
import { COLUMN, QuietLink, SECTION } from "@/components/landing/section-head"
import { SeasonalCtaTracker } from "@/components/analytics/seasonal-cta-tracker"
import BlogCard from "@/components/blog-card"
import BlogContentRenderer from "@/components/blog-content-renderer"
import { ToolCtaLarge, ToolCtaRail, ToolCtaSlim } from "@/components/blog/tool-cta"
import ShareButton from "@/components/share-button"
import { splitArticle, toolsForPost } from "@/lib/blog-cta"
import {
  calculateReadingTime,
  decodeHtmlEntities,
  extractExcerpt,
  formatDate,
  getAllPostSlugs,
  getAllPosts,
  getPostBySlug,
  toMetaDescription,
  type WordPressPost,
} from "@/lib/wordpress"

export const revalidate = 3600
type TocItem = { id: string; text: string; level: number }

function buildToc(content: string) {
  const toc: TocItem[] = []
  const used = new Map<string, number>()
  const withIds = content.replace(/<h([2-3])([^>]*)>([\s\S]*?)<\/h\1>/gi, (match, level, attrs, inner) => {
    const existingIdMatch = attrs.match(/id="([^"]+)"/i)
    const rawText = decodeHtmlEntities(inner.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim())
    if (!rawText) return match
    let base = rawText
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
    if (!base) base = `section-${toc.length + 1}`
    const count = used.get(base) ?? 0
    used.set(base, count + 1)
    const id = existingIdMatch?.[1] || (count > 0 ? `${base}-${count + 1}` : base)
    toc.push({ id, text: rawText, level: Number(level) })
    if (existingIdMatch) return match
    const nextAttrs = attrs.trim().length > 0 ? `${attrs} id="${id}"` : ` id="${id}"`
    return `<h${level}${nextAttrs}>${inner}</h${level}>`
  })
  return { toc, content: withIds }
}
// Generate static paths for all blog posts.
// Filter out any slug that contains a fragment (#) or query (?) so we never
// pre-render or emit indexable fragment-style URLs (prevents index bloat).
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  try {
    const slugs = await getAllPostSlugs()
    return slugs
      .filter((slug) => !slug.includes('#') && !slug.includes('?') && slug.trim() === slug)
      .map((slug) => ({ slug }))
  } catch (error) {
    console.error('Error generating static params:', error)
    return []
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  try {
    const post = await getPostBySlug(slug)

    if (!post) {
      return {
        title: "Post Not Found - BringBack Blog",
        description: "The requested blog post could not be found.",
        robots: { index: false, follow: false },
      }
    }

    // WPGraphQL returns rendered HTML: titles carry entities (&#8217;) and the
    // excerpt is "<p>… [&hellip;]</p>". Search snippets need plain text.
    const seoTitle = decodeHtmlEntities(post.title)
    const seoDescription =
      toMetaDescription(post.excerpt) ||
      toMetaDescription(post.content) ||
      "Read this article on the BringBack blog."
    const ogImage = post.featuredImage?.node?.sourceUrl || "/placeholder.svg"

    return {
      // The root layout template appends " | BringBack" — adding the brand here
      // too produced "… - BringBack Blog | BringBack" in search results.
      title: seoTitle,
      description: seoDescription,
      openGraph: {
        title: seoTitle,
        description: seoDescription,
        type: "article",
        publishedTime: post.date,
        modifiedTime: post.modified,
        authors: [post.author.node.name],
        images: [{
          url: ogImage,
          width: 1200,
          height: 630,
          alt: post.featuredImage?.node?.altText || post.title,
        }],
        url: `https://bringback.pro/blog/${post.slug}`,
      },
      twitter: {
        card: "summary_large_image",
        title: seoTitle,
        description: seoDescription,
        images: [ogImage],
      },
      alternates: {
        canonical: `https://bringback.pro/blog/${post.slug}`,
      },
    }
  } catch (error) {
    console.error('Error generating metadata:', error)
    return {
      title: "Blog Post - BringBack",
      description: "Read the latest articles about photo restoration and preservation.",
      robots: { index: false, follow: false },
    }
  }
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  try {
    const post = await getPostBySlug(slug)

    if (!post) {
      notFound()
    }

    const { posts } = await getAllPosts(100)
    const [tool] = toolsForPost(post.slug, post.title)
    const others = posts.filter((item) => item.slug !== post.slug)
    const sameTopic = others.filter((item) => toolsForPost(item.slug, item.title)[0].id === tool.id)
    const related = [...sameTopic, ...others.filter((item) => !sameTopic.includes(item))].slice(0, 3)

    return <BlogPostContent post={post} related={related} />
  } catch (error) {
    console.error('Error fetching blog post:', error)
    notFound()
  }
}

function BlogPostContent({ post, related }: { post: WordPressPost; related: WordPressPost[] }) {
  const readTime = calculateReadingTime(post.content)
  const publishedDate = formatDate(post.date)
  const category = post.categories.nodes[0]?.name || "General"
  const title = decodeHtmlEntities(post.title)
  const lead = post.excerpt ? decodeHtmlEntities(extractExcerpt(post.excerpt, 220)) : ""
  const { toc, content } = buildToc(post.content)
  const sections = toc.filter((item) => item.level === 2)
  const [mainTool, secondTool] = toolsForPost(post.slug, title)
  const parts = splitArticle(content)

  const blogPostJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `https://bringback.pro/blog/${post.slug}`,
    headline: title,
    description: toMetaDescription(post.excerpt) || title,
    image: post.featuredImage?.node?.sourceUrl || 'https://bringback.pro/placeholder.svg',
    datePublished: post.date,
    dateModified: post.modified,
    author: {
      '@type': 'Organization',
      name: 'BringBack Team',
      url: 'https://bringback.pro'
    },
    publisher: {
      '@type': 'Organization',
      name: 'BringBack',
      logo: {
        '@type': 'ImageObject',
        url: 'https://bringback.pro/bringback-logo.webp'
      }
    },
    // Use URL string for mainEntityOfPage to avoid emitting a WebPage entity
    mainEntityOfPage: `https://bringback.pro/blog/${post.slug}`,
    articleSection: category,
    wordCount: post.content.split(' ').length,
    timeRequired: `PT${readTime}M`,
    inLanguage: 'en-US',
    isPartOf: {
      '@type': 'Blog',
      '@id': 'https://bringback.pro/blog',
      name: 'BringBack Blog'
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-ink selection:bg-primary">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostJsonLd) }} />
      <Navbar />
      <SeasonalCtaTracker page={`blog:${post.slug}`} />
      <main className="flex-grow">
        <article>
          <header className={`${COLUMN} pt-32 text-center sm:pt-40`}>
            <div className="mx-auto max-w-[860px]">
              <QuietLink href="/blog" className="text-[14px] text-ink-5">All articles</QuietLink>
              <h1 className="mt-5 text-balance !text-[clamp(32px,4.6vw,52px)] !leading-[1.1] !tracking-[-0.035em] text-ink">{title}</h1>
              {lead ? <div className="mx-auto mt-5 max-w-[640px] text-pretty text-[17px] leading-[1.6] text-ink-5 sm:text-[18px]">{lead}</div> : null}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[14px] tabular-nums text-ink-6">
                <span>{post.author.node.name}</span>
                <span aria-hidden="true">·</span>
                <span>{publishedDate}</span>
                <span aria-hidden="true">·</span>
                <span>{readTime}</span>
                <ShareButton title={title} url={`https://bringback.pro/blog/${post.slug}`} text={lead || `Check out this article: ${title}`} />
              </div>
            </div>
          </header>

          {post.featuredImage?.node?.sourceUrl ? (
            <div className={`${COLUMN} mt-10 sm:mt-14`}>
              <div className="mx-auto max-w-[1040px] plate-corners bg-surface-2 p-2 sm:p-2.5">
                <div className="overflow-hidden plate-corners-sm bg-surface">
                  <Image
                    src={post.featuredImage.node.sourceUrl}
                    alt={post.featuredImage.node.altText || title}
                    width={1200}
                    height={800}
                    className="h-auto w-full"
                    sizes="(max-width: 1100px) 96vw, 1020px"
                    priority
                  />
                </div>
              </div>
            </div>
          ) : null}

          <div className={`${COLUMN} mt-10 sm:mt-14`}>
            <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_272px] lg:gap-16">
              <div className="min-w-0">
                {sections.length > 1 ? (
                  <details className="group mb-8 plate-corners bg-surface-2 lg:hidden">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-[15px] font-medium text-ink [&::-webkit-details-marker]:hidden">
                      On this page
                      <ChevronDown aria-hidden="true" className="size-4 text-ink-6 transition-transform group-open:rotate-180" />
                    </summary>
                    <nav aria-label="On this page" className="flex flex-col px-5 pb-4">
                      {sections.map((item) => (
                        <a key={item.id} href={`#${item.id}`} className="py-1.5 text-[14.5px] leading-[1.4] text-ink-5 hover:text-ink">{item.text}</a>
                      ))}
                    </nav>
                  </details>
                ) : null}

                {parts.map((part, index) => (
                  <Fragment key={index}>
                    <BlogContentRenderer content={part.html} />
                    {part.ctaAfter === "main" ? <ToolCtaLarge tool={mainTool} /> : null}
                    {part.ctaAfter === "second" ? <ToolCtaSlim tool={secondTool} /> : null}
                  </Fragment>
                ))}
              </div>

              <aside className="hidden lg:block">
                <div className="sticky top-28 flex flex-col gap-6">
                  {sections.length > 1 ? (
                    <nav aria-label="On this page">
                      <div className="mb-2.5 text-[14px] font-medium text-ink">On this page</div>
                      <div className="flex max-h-[42vh] flex-col overflow-y-auto">
                        {sections.map((item) => (
                          <a key={item.id} href={`#${item.id}`} className="py-1.5 text-[14px] leading-[1.4] text-ink-6 transition-colors hover:text-ink">{item.text}</a>
                        ))}
                      </div>
                    </nav>
                  ) : null}
                  <ToolCtaRail tool={mainTool} />
                </div>
              </aside>
            </div>
          </div>
        </article>

        {related.length ? (
          <section className={SECTION}>
            <div className={COLUMN}>
              <h2 className="text-balance text-center text-ink">Keep reading</h2>
              <ul className="m-0 mt-10 grid list-none grid-cols-1 gap-3 p-0 sm:mt-14 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                {related.map((item) => (
                  <li key={item.slug}>
                    <BlogCard
                      title={decodeHtmlEntities(item.title)}
                      excerpt={decodeHtmlEntities(extractExcerpt(item.excerpt || item.content, 140))}
                      slug={item.slug}
                      publishedAt={formatDate(item.date)}
                      readTime={calculateReadingTime(item.content)}
                      category={item.categories.nodes[0]?.name || "General"}
                      image={item.featuredImage?.node?.sourceUrl || "/christmas-gift/hero-after.webp"}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        <CTA eyebrow="Try it yourself" title={[mainTool.title, "on your own photo."]} lead={mainTool.text} primaryHref={mainTool.href} primaryLabel={mainTool.label} />
      </main>
      <Footer />
    </div>
  )
}
