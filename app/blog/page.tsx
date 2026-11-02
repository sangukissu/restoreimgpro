import type { Metadata } from "next"
import { Navbar } from '@/components/landing/Navbar';
import { Footer } from '@/components/landing/Footer';
import BlogCard from "@/components/blog-card"
import Link from "next/link"
import { OfflineBanner } from "@/components/network-status"
import { CTA } from '@/components/landing/CTA';

import { Button } from "@/components/ui/button"
import { getAllPosts, formatDate, calculateReadingTime, extractExcerpt, type WordPressPost } from "@/lib/wordpress"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Blog - BringBack | Photo Restoration Tips & Stories",
  description:
    "Learn about photo restoration, preservation tips, and read inspiring stories of memories brought back to life.",
  robots: "index, follow",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "Blog - BringBack | Photo Restoration Tips & Stories",
    description: "Learn about photo restoration, preservation tips, and read inspiring stories of memories brought back to life.",
    type: "website",
    url: "https://bringback.pro/blog",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog - BringBack | Photo Restoration Tips & Stories",
    description: "Learn about photo restoration, preservation tips, and read inspiring stories of memories brought back to life.",
  },
}

// Transform WordPress post to blog card format
function transformWordPressPost(post: WordPressPost, index: number) {
  return {
    title: post.title,
    excerpt: post.excerpt ? extractExcerpt(post.excerpt, 160) : extractExcerpt(post.content, 160),
    slug: post.slug,
    publishedAt: formatDate(post.date),
    readTime: calculateReadingTime(post.content),
    category: post.categories.nodes[0]?.name || "General",
    image: post.featuredImage?.node?.sourceUrl || "/placeholder.svg?height=400&width=600&text=Blog+Post",
    featured: index === 0, // First post is featured
    author: post.author.node.name,
  }
}



async function BlogContent() {
  try {
    const { posts } = await getAllPosts(20) // Fetch 20 posts
    const blogPosts = posts.map(transformWordPressPost)

    return (
      <BlogPageContent blogPosts={blogPosts} />
    )
  } catch (error) {
    console.error('Error fetching blog posts:', error)
    // Fallback to empty state
    return (
      <BlogPageContent blogPosts={[]} />
    )
  }
}

function BlogPageContent({ blogPosts }: { blogPosts: any[] }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-ink selection:bg-primary">
      <Navbar />

      <main className="pt-32 pb-20 flex-grow">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          {/* Offline Banner */}
          <OfflineBanner />

          <div className="mb-12 text-center sm:mb-16">
            <div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">Stories &amp; Guides</div>
            <h1 className="mx-auto max-w-2xl text-balance text-ink">Stories &amp; <span className="text-ink-6">Restoration Tips.</span></h1>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">Learn about photo restoration, preservation tips, and read inspiring stories of memories brought back to life.</p>
          </div>

          {/* Blog Grid Container */}
          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2.5">
              {blogPosts.length > 0 ? (
                blogPosts.map((post) => (
                  <BlogCard
                    key={post.slug}
                    title={post.title}
                    excerpt={post.excerpt}
                    slug={post.slug}
                    publishedAt={post.publishedAt}
                    readTime={post.readTime}
                    category={post.category}
                    image={post.image}
                  />
                ))
              ) : (
                <div className="col-span-full text-center py-24 plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                  <p className="text-ink-5 text-lg font-medium">No blog posts available at the moment.</p>
                  <p className="text-ink-6 text-sm mt-2">Please check your internet connection and try again.</p>
                </div>
              )}
            </div>
          </div>

          {/* Load More Button - Only show if more than 8 posts */}
          {blogPosts.length > 8 && (
            <div className="text-center mt-12">
              <button className="inline-flex h-11 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full bg-surface-3 px-8 text-[15px] font-medium text-ink transition-colors hover:bg-surface-4 active:translate-y-px active:scale-[0.98]">
                Load More Posts
              </button>
            </div>
          )}
        </div>

        <div className="mt-16">
          <CTA />
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default function BlogPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col bg-background text-ink">
        <Navbar />
        <main className="pt-24 pb-16 flex-grow">
          <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h1 className="text-3xl md:text-5xl font-medium tracking-tight text-ink mb-4">
                Photo Restoration Blog
              </h1>
              <p className="text-lg text-ink-5 font-normal max-w-2xl mx-auto">
                Loading latest articles...
              </p>
            </div>
            <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2.5">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-surface plate-corners-sm animate-pulse h-96"></div>
                ))}
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    }>
      <BlogContent />
    </Suspense>
  )
}

