import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { SiteBreadcrumb } from "@/components/seo/site-breadcrumb"
import { BRAND } from "@/lib/site-copy"
import { INLINE_LINK } from "@/components/site/plates"

export const metadata: Metadata = {
  title: "How We Compare Photo Restoration Tools & Write Public Claims | Methodology",
  description:
    "How BringBack researches photo-tool comparisons, verifies pricing and privacy claims, records updates, and separates editorial research from restoration output testing.",
  alternates: { canonical: "/methodology" },
  openGraph: {
    title: "Comparison & claims methodology | BringBack",
    description:
      "How we research competitors, verify pricing, and write public claims for AI photo restoration comparisons.",
    url: "https://bringback.pro/methodology",
    type: "website",
  },
}

export default function MethodologyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-ink selection:bg-primary">
      <Navbar />
      <main className="pt-28 pb-20 flex-grow">
        <div className="max-w-[860px] mx-auto px-4 sm:px-6">
          <div className="mb-4">
            <SiteBreadcrumb items={[{ name: "About", href: "/about" }, { name: "Methodology" }]} />
          </div>

          <div className="mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface-2 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-primary mb-4 shadow-xs">
              Research
            </div>
            <h1 className="text-[clamp(32px,5vw,50px)] font-medium tracking-tight text-ink leading-[1.08]">
              How we research comparisons and write public claims
            </h1>
            <p className="mt-3 text-sm text-ink-6 font-normal tabular-nums">
              Last updated: August 12, 2026
            </p>
            <p className="mt-6 text-[17px] sm:text-[18px] text-ink-5 font-normal leading-relaxed">
              This page explains how we research tools, verify public facts, write comparisons, and
              correct outdated information. Restoration output is evaluated separately on the{" "}
              <Link href="/restoration-benchmark" className={INLINE_LINK}>
                restoration benchmark
              </Link>
              , which defines identity drift, damage repair, and demo rows on owned assets.
            </p>
          </div>

          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">
            <div className="plate-corners-sm bg-surface p-6 sm:p-10 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] space-y-10 text-ink-5 font-normal text-[15.5px] leading-relaxed">
              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">
                  What this methodology covers
                </h2>
                <p>
                  It covers competitor research, pricing checks, privacy language, evidence standards,
                  review dates, and corrections. Product output scoring and before/after demo notes are
                  maintained on the benchmark page so factual research and visual evaluation remain distinct.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">
                  Comparison research protocol
                </h2>
                <ol className="list-decimal pl-6 space-y-3">
                  <li>
                    <strong className="font-medium text-ink">Define the user&apos;s task.</strong> File repair vs visual restore,
                    multi-tool suite vs specialist, API platform vs consumer studio, generator vs
                    photoreal portrait—state the job first.
                  </li>
                  <li>
                    <strong className="font-medium text-ink">Read primary public sources.</strong> Pricing pages, FAQs, tool docs, privacy
                    policies. Prefer operator-published numbers over third-party blogs.
                  </li>
                  <li>
                    <strong className="font-medium text-ink">Date the review.</strong> Comparison pages show a last-updated date. Competitor
                    prices change; readers are told to verify before buying.
                  </li>
                  <li>
                    <strong className="font-medium text-ink">Admit competitor wins.</strong> Every serious comparison includes when the
                    other product is the better pick (API, corrupt files, style packs, etc.).
                  </li>
                  <li>
                    <strong className="font-medium text-ink">Describe the evidence accurately.</strong> A review of public pages is not a
                    controlled product test. Hands-on notes use owned images and state the limits of the sample.
                  </li>
                </ol>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">
                  How we handle public claims
                </h2>
                <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 my-4">
                  <div className="plate-corners-sm border border-emerald-600/20 bg-surface p-5 shadow-xs">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="size-2 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
                      <h3 className="font-medium text-ink text-base">Claims we can publish</h3>
                    </div>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-ink-5 font-normal">
                      <li>Published pricing and credit rules (with “verify live”)</li>
                      <li>Product shape / intended user differences</li>
                      <li>Observable outcomes (plastic skin, identity drift, openable vs corrupt file)</li>
                      <li>BringBack production costs from{" "}
                        <Link href="/pricing" className={INLINE_LINK}>pricing</Link>
                      </li>
                      <li>Links to methodology, benchmark, privacy, editorial policy</li>
                    </ul>
                  </div>
                  <div className="plate-corners-sm border border-edge/15 bg-surface p-5 shadow-xs">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="size-2 rounded-full bg-[#8b3d2b] shrink-0" aria-hidden="true" />
                      <h3 className="font-medium text-ink text-base">Claims we do not publish</h3>
                    </div>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-ink-5 font-normal">
                      <li>Star ratings, user counts, or test volumes without a verifiable source</li>
                      <li>Privacy promises the pipeline does not meet (e.g. blanket “deleted in 30 minutes”)</li>
                      <li>Per-use prices that cannot be reproduced from the current public packs</li>
                      <li>Unsourced “users often complain” as evidence</li>
                      <li>Claiming competitor model architectures we cannot verify</li>
                      <li>Implying a competitor is “unsafe” without their published policy language</li>
                    </ul>
                  </div>
                </div>
                <p className="mt-4 text-sm">
                  Full marketing rules:{" "}
                  <Link href="/editorial-policy" className={INLINE_LINK}>
                    editorial policy
                  </Link>
                  .
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">
                  Pricing verification rules
                </h2>
                <ul className="list-disc pl-6 space-y-2 tabular-nums">
                  <li>
                    BringBack packs must match production: Starter $4.99 / 4 credits, Value $9.99 / 20,
                    Family $21.99 / 60; restore = 1 credit; family portrait = 2; animation = 10.
                  </li>
                  <li>
                    When unit pricing is useful, show the calculation. The Family Pack currently works
                    out to about <strong className="font-medium text-ink">$0.37 per one-credit restoration</strong> ($21.99 ÷ 60).
                  </li>
                  <li>
                    Competitor prices are quoted as “publicly listed as of [date]” with currency caveats
                    when locales differ.
                  </li>
                  <li>If a competitor price is not public, we write “we could not verify.”</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">
                  Privacy language rules
                </h2>
                <p>
                  Public copy must match{" "}
                  <Link href="/privacy" className={INLINE_LINK}>
                    Privacy Policy
                  </Link>
                  : processing for the requested feature; uploads deleted after 30 days; results kept in
                  My Media while the account is used, and deleted a week after an email once it has gone
                  3 months without a visit; no general-purpose model training on family photos. We do
                  not claim zero retention.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">
                  Product evaluation (pointer only)
                </h2>
                <p>
                  Restoration quality dimensions—identity drift, damage repair, texture, unwanted
                  colorization, artifacts—and owned demo rows are defined on the{" "}
                  <Link href="/restoration-benchmark" className={INLINE_LINK}>
                    restoration benchmark
                  </Link>
                  . Comparison pages may link there; they should not restate the full rubric.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">
                  Preservation guidance sources
                </h2>
                <p className="mb-3">
                  When we mention safe digitization or physical handling, we stick to safety-first
                  guidance and primary sources such as:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <a
                      href="https://www.archives.gov/preservation/family-archives/digitizing"
                      className={INLINE_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      US National Archives — digitizing family papers and photographs
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.digitizationguidelines.gov/guidelines/digitize-technical.html"
                      className={INLINE_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      FADGI technical guidelines
                    </a>
                  </li>
                </ul>
                <p className="mt-3">
                  We do not offer professional paper conservation advice beyond those safety-first
                  references.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">Update cadence</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Frequently visited comparison pages: review when competitor pricing or our packs change, and schedule a periodic check at least quarterly.</li>
                  <li>Guides: update when product credit costs, workflow, or safety guidance changes.</li>
                  <li>Benchmark demos: date the page when production models change.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">Using this work as a source</h2>
                <p>
                  This methodology can support statements about our research standards. The{" "}
                  <Link href="/restoration-benchmark" className={INLINE_LINK}>
                    restoration benchmark
                  </Link>{" "}
                  contains scoring definitions and owned demos, while dated comparison pages record
                  product and pricing observations. When referencing a page, include BringBack, the page
                  URL, and an access date. Corrections:{" "}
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

