import type { Metadata } from "next"
import { Navbar } from '@/components/landing/Navbar';
import { Footer } from '@/components/landing/Footer';
import BlogContentRenderer from "@/components/blog-content-renderer"
import ShareButton from "@/components/share-button"
import { Calendar, Clock, ArrowLeft, User, ChevronDown } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { getPostBySlug, getAllPostSlugs, formatDate, calculateReadingTime, toMetaDescription, type WordPressPost } from "@/lib/wordpress"
import { notFound } from "next/navigation"
import Image from "next/image"
import { CTA } from '@/components/landing/CTA';
export const revalidate = 3600
type TocItem = { id: string; text: string; level: number }

function decodeHtmlEntities(value: string) {
  return value.replace(/&(#x?[0-9a-fA-F]+|\w+);/g, (match, code) => {
    if (code.startsWith("#x")) {
      const parsed = parseInt(code.slice(2), 16)
      return Number.isNaN(parsed) ? match : String.fromCharCode(parsed)
    }
    if (code.startsWith("#")) {
      const parsed = parseInt(code.slice(1), 10)
      return Number.isNaN(parsed) ? match : String.fromCharCode(parsed)
    }
    const named: Record<string, string> = {
      amp: "&",
      lt: "<",
      gt: ">",
      quot: "\"",
      apos: "'",
      nbsp: " "
    }
    return named[code] ?? match
  })
}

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

    return <BlogPostContent post={post} />
  } catch (error) {
    console.error('Error fetching blog post:', error)
    notFound()
  }
}

function BlogPostContent({ post }: { post: WordPressPost }) {
  const readTime = calculateReadingTime(post.content)
  const publishedDate = formatDate(post.date)
  const category = post.categories.nodes[0]?.name || "General"
  const { toc, content } = buildToc(post.content)

  const blogPostJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `https://bringback.pro/blog/${post.slug}`,
    headline: decodeHtmlEntities(post.title),
    description: toMetaDescription(post.excerpt) || decodeHtmlEntities(post.title),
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
    <div className="min-h-screen flex flex-col bg-background text-ink selection:bg-primary">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostJsonLd) }}
      />
      <Navbar />
      <main className="pt-28 pb-16 flex-grow">

        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">

          {/* Back Link */}
          <div className="mb-6">
            <Link href="/blog" className="inline-flex items-center text-xs font-medium text-ink-6 hover:text-ink transition-colors uppercase tracking-[0.14em]">
              <ArrowLeft className="size-3.5 mr-2" />
              Back to Blog
            </Link>
          </div>

          {/* Article Container */}
          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">

            {/* Inner White Paper */}
            <div className="plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] overflow-hidden">

              {/* Hero Section */}
              <div className="relative py-6 sm:py-10 px-4 sm:px-12 lg:px-20 border-b border-border/60">
                <div className="max-w-4xl mx-auto">

                  {/* Meta Tags */}
                  <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-ink-6 mb-4 uppercase tracking-wide tabular-nums">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface-2 px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-primary shadow-xs">
                      {category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="size-3.5" />
                      <span>{publishedDate}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="size-3.5" />
                      <span>{readTime}</span>
                    </div>
                  </div>

                  {/* Title */}
                  <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-medium text-ink leading-[1.08] tracking-tight mb-4">
                    {post.title}
                  </h1>

                  {/* Excerpt */}
                  {post.excerpt && (
                    <div 
                      className="text-base sm:text-lg text-ink-5 leading-relaxed mb-4 italic font-normal" 
                      dangerouslySetInnerHTML={{ __html: post.excerpt }} 
                      suppressHydrationWarning 
                    />
                  )}

                  {/* Author & Share */}
                  <div className="flex sm:items-center justify-between gap-6 pt-4 border-t border-border/60">
                    <div className="flex items-center gap-3.5">
                      {post.author.node.avatar?.url ? (
                        <Image
                          src={post.author.node.avatar.url}
                          alt={post.author.node.name}
                          width={44}
                          height={44}
                          className="rounded-full border border-border/80"
                        />
                      ) : (
                        <div className="size-11 bg-surface-2 rounded-full flex items-center justify-center border border-border/80">
                          <User className="size-5 text-ink-6" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-ink text-base leading-none">{post.author.node.name}</p>
                        <p className="text-xs text-ink-6 font-normal mt-1">Author</p>
                      </div>
                    </div>

                    <ShareButton
                      title={post.title}
                      url={`https://bringback.pro/blog/${post.slug}`}
                      text={post.excerpt || `Check out this article: ${post.title}`}
                    />
                  </div>

                </div>
              </div>

              {/* Featured Image */}
              {post.featuredImage?.node?.sourceUrl && (
                <div className="w-full flex justify-center px-4 sm:px-8 pt-8">
                  <div className="relative w-full max-w-[1200px] bg-surface-2 plate-corners-xs overflow-hidden">
                    <Image
                      src={post.featuredImage.node.sourceUrl}
                      alt={post.featuredImage.node.altText || post.title}
                      width={1200}
                      height={800}
                      className="w-full h-auto object-cover"
                      sizes="(max-width: 1200px) 100vw, 1200px"
                      priority
                    />
                  </div>
                </div>
              )}

              {/* Article Content */}
              <div className="px-4 sm:px-8 lg:px-20 py-12">
                <div className="max-w-5xl mx-auto">
                  <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-10">
                    {toc.length > 1 && (
                      <div className="lg:sticky lg:top-28 h-fit">
                        <details open className="group plate-corners-xs border border-border/80 bg-surface shadow-xs">
                          <summary className="flex items-center justify-between gap-3 cursor-pointer list-none px-5 py-3.5 text-xs font-medium text-ink-6 uppercase tracking-[0.14em] [&::-webkit-details-marker]:hidden">
                            On this page
                            <ChevronDown aria-hidden="true" className="size-3.5 text-ink-6 transition-transform group-open:rotate-180" />
                          </summary>
                          <div className="px-3 pb-4">
                            <nav className="flex flex-col">
                              {toc.map((item, index) => (
                                <a
                                  key={item.id}
                                  href={`#${item.id}`}
                                  className={`flex items-start gap-2.5 rounded-lg px-2 py-1 text-xs font-normal transition-colors ${item.level === 3 ? 'ml-3 text-ink-6 hover:text-primary' : 'text-ink-5 hover:text-primary hover:bg-surface-2'}`}
                                >
                                  <span className="font-mono text-ink-6 tabular-nums shrink-0 pt-0.5">{String(index + 1).padStart(2, "0")}</span>
                                  <span className="leading-snug">{item.text}</span>
                                </a>
                              ))}
                            </nav>
                          </div>
                        </details>
                      </div>
                    )}
                    <div>
                      <BlogContentRenderer content={content} className="prose-lg prose-headings:font-medium prose-headings:text-ink prose-p:text-ink-5 prose-p:font-normal prose-a:text-ink prose-a:underline prose-a:decoration-edge/25 prose-a:decoration-dashed hover:prose-a:decoration-edge/60 prose-img:plate-corners-sm" />
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>

        <div className="mt-16">
          <CTA />
        </div>
      </main>
      <Footer />
    </div>
  )
}

