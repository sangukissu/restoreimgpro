import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { SiteBreadcrumb } from "@/components/seo/site-breadcrumb"
import {
  COMPARE_NICHE_LABELS,
  listComparePages,
  listComparePagesByNiche,
  type CompareNiche,
} from "@/lib/comparedata"
import { ArrowRight } from "lucide-react"
import { PRIMARY, SECONDARY, ArrowChip, INLINE_LINK } from "@/components/site/plates"

export const metadata: Metadata = {
  title: "BringBack vs other photo tools — full comparison hub",
  description:
    "Compare BringBack to Remini, MyHeritage, PixReunion, VanceAI, and more. One-time credits, family photo restoration, animation, and reunite tools — no forced subscription.",
  alternates: { canonical: "/compare" },
  openGraph: {
    title: "Compare BringBack to other photo tools",
    description:
      "Browse every BringBack vs competitor comparison for restoration, animation, and family portrait tools.",
    url: "https://bringback.pro/compare",
    type: "website",
    siteName: "BringBack",
  },
  robots: { index: true, follow: true },
}

const NICHE_ORDER: CompareNiche[] = ["restoration", "animation", "merging"]

export default function CompareHubPage() {
  const byNiche = listComparePagesByNiche()
  const all = listComparePages()

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "BringBack comparison hub",
    description:
      "Comparisons of BringBack with other photo restoration, animation, and family portrait tools.",
    url: "https://bringback.pro/compare",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: all.length,
      itemListElement: all.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `BringBack vs ${p.competitor}`,
        url: `https://bringback.pro${p.href}`,
      })),
    },
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-ink selection:bg-primary">
      <Navbar />
      <main className="pt-28 pb-20 flex-grow">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="mb-4">
            <SiteBreadcrumb items={[{ name: "Compare" }]} />
          </div>

          <div className="mb-12 text-center sm:mb-16">
            <div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">Comparisons</div>
            <h1 className="mx-auto max-w-2xl text-balance text-ink">BringBack vs other photo tools</h1>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">
              Looking for a Remini alternative, a MyHeritage photo tool without a genealogy package,
              or a simpler way to restore and reunite family photos? Browse every comparison below.
              BringBack is pay-once credits — no forced subscription.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/old-photo-restoration"
                className={PRIMARY}
              >
                Try restoration
                <ArrowChip />
              </Link>
              <Link
                href="/pricing"
                className={SECONDARY}
              >
                Pricing
              </Link>
            </div>
          </div>

          <p className="mt-8 text-xs font-medium uppercase tracking-[0.12em] text-ink-6 tabular-nums">
            {all.length} comparisons · jump to a section or pick a tool
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {NICHE_ORDER.map((niche) => (
              <a
                key={niche}
                href={`#${niche}`}
                className="rounded-full border border-border/80 bg-surface px-3.5 py-1 text-xs font-medium uppercase tracking-[0.12em] text-ink-5 hover:border-primary/40 hover:text-primary transition-colors shadow-xs"
              >
                {COMPARE_NICHE_LABELS[niche]}
              </a>
            ))}
            <a
              href="#all-tools"
              className="rounded-full bg-surface-2 border border-border/80 text-ink px-3.5 py-1 text-xs font-medium uppercase tracking-[0.12em] hover:bg-surface-3 transition-colors shadow-xs"
            >
              A–Z list
            </a>
          </div>

          <div className="mt-10 space-y-10">
            {NICHE_ORDER.map((niche) => {
              const pages = byNiche[niche]
              if (!pages.length) return null
              return (
                <section key={niche} id={niche} className="scroll-mt-24">
                  <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">
                    <div className="px-3 pt-3 pb-2 flex items-baseline justify-between">
                      <h2 className="text-xl sm:text-2xl font-medium tracking-tight text-ink">
                        {COMPARE_NICHE_LABELS[niche]}
                      </h2>
                      <p className="text-xs text-ink-6 font-normal tabular-nums">
                        {pages.length} tool{pages.length === 1 ? "" : "s"}
                      </p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2 sm:gap-2.5">
                      {pages.map((page) => (
                        <Link
                          key={page.slug}
                          href={page.href}
                          className="group plate-corners-sm bg-surface p-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] hover:shadow-md transition-shadow flex flex-col justify-between"
                        >
                          <div>
                            <div className="text-xs font-medium uppercase tracking-[0.12em] text-primary mb-2">
                              Alternative
                            </div>
                            <h3 className="text-lg sm:text-xl font-medium text-ink group-hover:text-primary transition-colors flex items-center justify-between gap-2">
                              <span>BringBack vs {page.competitor}</span>
                              <ArrowRight
                                size={16}
                                className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-primary shrink-0"
                              />
                            </h3>
                            <p className="mt-2 text-sm text-ink-5 font-normal leading-relaxed line-clamp-3">
                              {page.description}
                            </p>
                          </div>
                          <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.12em] text-ink group-hover:text-primary transition-colors">
                            Read comparison →
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </section>
              )
            })}
          </div>

          <section id="all-tools" className="mt-14 scroll-mt-24">
            <h2 className="text-xl sm:text-2xl font-medium tracking-tight mb-4 text-ink">All tools (A–Z)</h2>
            <div className="flex flex-wrap gap-2">
              {[...all]
                .sort((a, b) => a.competitor.localeCompare(b.competitor))
                .map((page) => (
                  <Link
                    key={page.slug}
                    href={page.href}
                    className="plate-corners-xs border border-border/80 bg-surface px-4 py-2 text-xs sm:text-sm font-medium text-ink hover:border-primary/40 hover:text-primary transition-colors shadow-xs"
                  >
                    vs {page.competitor}
                  </Link>
                ))}
            </div>
          </section>

          <div className="mt-14 plate-corners-sm bg-surface-2 p-6 sm:p-8 border border-border/80">
            <h2 className="text-xl sm:text-2xl font-medium tracking-tight mb-3 text-ink">
              What makes BringBack different
            </h2>
            <ul className="space-y-2 text-ink-5 font-normal text-sm sm:text-base leading-relaxed">
              <li>Pay-once credit packs from $4.99 — no forced subscription</li>
              <li>Original-first restore (keep B&amp;W/sepia or colorize only when you choose)</li>
              <li>Side-by-side comparison before download</li>
              <li>Restore → reunite → animate in one workspace</li>
            </ul>
            <div className="mt-5">
              <Link
                href="/features"
                className={INLINE_LINK}
              >
                See all features →
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

