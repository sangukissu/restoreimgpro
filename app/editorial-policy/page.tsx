import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { BRAND } from "@/lib/site-copy"
import { INLINE_LINK } from "@/components/site/plates"

export const metadata: Metadata = {
  title: "Editorial policy",
  description:
    "How BringBack writes product claims, examples, comparisons, and privacy language. No invented testimonials or unverifiable benchmarks.",
  alternates: { canonical: "/editorial-policy" },
  openGraph: {
    title: "Editorial policy | BringBack",
    description: "Standards for honest product and content claims on bringback.pro.",
    url: "https://bringback.pro/editorial-policy",
    type: "website",
  },
}

export default function EditorialPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-ink selection:bg-primary">
      <Navbar />
      <main className="pt-28 pb-20 flex-grow">
        <div className="max-w-[860px] mx-auto px-4 sm:px-6">
          <div className="mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface-2 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-primary mb-4 shadow-xs">
              Standards
            </div>
            <h1 className="text-[clamp(32px,5vw,50px)] font-medium tracking-tight text-ink leading-[1.08]">
              Editorial policy
            </h1>
            <p className="mt-3 text-sm text-ink-6 font-normal tabular-nums">
              Last updated: July 19, 2026
            </p>
          </div>

          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">
            <div className="plate-corners-sm bg-surface p-6 sm:p-10 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] space-y-8 text-ink-5 font-normal text-[15.5px] leading-relaxed">
              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">Purpose</h2>
                <p>
                  This page describes how we write public product and content claims so families can
                  trust what they read before uploading irreplaceable photos.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">We do not invent</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Customer testimonials, names, or star ratings without a real source</li>
                  <li>User counts, revenue figures, or “families served” without a defined metric</li>
                  <li>Competitor test scores or “winner” tables without documented methods</li>
                  <li>Privacy promises (e.g. “deleted in 30 minutes”) the pipeline does not meet</li>
                  <li>Claims of historical color accuracy, “proprietary engines,” or blanket 8K quality</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">Product claims</h2>
                <p>
                  Credit costs, plan prices, and feature availability must match production checkout and
                  the shared pricing source of truth. If the Starter pack cannot fund an action, we say so.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">Examples &amp; demos</h2>
                <p>
                  Demo images are labeled as product examples unless we have consent to publish a real
                  customer case with input condition, mode, and limitations. See{" "}
                  <Link href="/examples" className={INLINE_LINK}>
                    /examples
                  </Link>
                  .
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">Comparisons</h2>
                <p>
                  Competitor pages should only stay indexable when based on genuine hands-on testing with
                  dated evidence. Unverified comparison URLs may be noindexed until rebuilt.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">Corrections</h2>
                <p>
                  If you find an outdated price, credit cost, or privacy claim, email{" "}
                  <a href={`mailto:${BRAND.supportEmail}`} className={INLINE_LINK}>
                    {BRAND.supportEmail}
                  </a>
                  .
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

