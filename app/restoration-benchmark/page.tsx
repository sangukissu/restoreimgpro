import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { SiteBreadcrumb } from "@/components/seo/site-breadcrumb"
import { ProductCrossSell } from "@/components/seo/product-cross-sell"
import { INLINE_LINK } from "@/components/site/plates"

export const metadata: Metadata = {
  title: "Photo Restoration Quality Benchmark: Identity Drift & Scoring Rubric | BringBack",
  description:
    "BringBack’s restoration quality rubric for identity drift, damage repair, texture, unwanted colorization, and artifacts, with owned demos, examples, limitations, and a changelog.",
  alternates: { canonical: "/restoration-benchmark" },
  openGraph: {
    title: "Restoration quality benchmark | BringBack",
    description:
      "How we score BringBack restoration outputs: identity drift, damage repair, texture, colorization, artifacts—with demo cases.",
    url: "https://bringback.pro/restoration-benchmark",
    type: "website",
  },
  robots: { index: true, follow: true },
}

const DEMO_ROWS = [
  {
    id: "tears",
    input: "Torn print (demo asset)",
    mode: "Restore only",
    before: "/ripped.webp",
    after: "/ripped-restored.webp",
    notes: {
      identity: "Face mostly intact; edge reconstruction invents texture outside the tear.",
      damage: "Tear line reduced; large missing paper is filled, not recovered.",
      texture: "Paper grain partially preserved.",
      color: "No forced colorization.",
      artifacts: "Possible soft blend at fill boundaries.",
    },
  },
  {
    id: "water",
    input: "Water-stained print (demo asset)",
    mode: "Restore only",
    before: "/water-damaged.webp",
    after: "/water-damage-restored.webp",
    notes: {
      identity: "Depends on how much face remains under stain.",
      damage: "Stain area reconstructed from context.",
      texture: "May smooth heavily damaged patches.",
      color: "No forced colorization.",
      artifacts: "Invented detail in wiped regions.",
    },
  },
  {
    id: "fade",
    input: "Yellowed / faded print (demo asset)",
    mode: "Restore only",
    before: "/yellowandfaded.webp",
    after: "/yellowandfaded-restored.webp",
    notes: {
      identity: "Usually stable when structure remains.",
      damage: "Tonality recovery; not original darkroom truth.",
      texture: "Grain may reduce with aggressive cleanup.",
      color: "No forced colorization.",
      artifacts: "Possible contrast shift.",
    },
  },
  {
    id: "colorize",
    input: "B&W childhood photo (demo asset)",
    mode: "Restore + colorize",
    before: "/childhood-memories-black-and-white.webp",
    after: "/childhood-memories-colorized.webp",
    notes: {
      identity: "Color can change perceived age/look of skin and clothes.",
      damage: "N/A — colorization focus.",
      texture: "May look smoother than monochrome original.",
      color: "Interpretation only — not historical proof.",
      artifacts: "Color bleed possible on edges.",
    },
  },
]

export default function RestorationBenchmarkPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: "BringBack photo restoration quality benchmark",
    datePublished: "2026-07-19",
    dateModified: "2026-08-12",
    author: { "@type": "Organization", name: "BringBack", url: "https://bringback.pro" },
    publisher: { "@type": "Organization", name: "BringBack", url: "https://bringback.pro" },
    description:
      "Scoring rubric and owned demos for AI photo restoration: identity drift, damage repair, texture, unwanted colorization, artifacts.",
    mainEntityOfPage: "https://bringback.pro/restoration-benchmark",
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-ink selection:bg-primary">
      <Navbar />
      <main className="pt-28 pb-10 flex-grow">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <div className="max-w-[960px] mx-auto px-4 sm:px-6">
          <div className="mb-4">
            <SiteBreadcrumb
              items={[
                { name: "Guides", href: "/guides" },
                { name: "Restoration benchmark" },
              ]}
            />
          </div>

          <div className="mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface-2 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-primary mb-4 shadow-xs">
              Quality Rubric
            </div>
            <h1 className="text-[clamp(32px,5vw,50px)] font-medium tracking-tight text-ink leading-[1.08]">
              Photo restoration quality benchmark
            </h1>
            <p className="mt-3 text-sm text-ink-6 font-normal tabular-nums">
              Published 19 July 2026 · Last updated 12 August 2026
            </p>
            <p className="mt-6 text-[17px] sm:text-[18px] text-ink-5 font-normal leading-relaxed">
              This page explains how we evaluate BringBack restoration demos made from images we own.
              Research standards for competitor comparisons are documented separately in our{" "}
              <Link href="/methodology" className={INLINE_LINK}>
                methodology
              </Link>
              . The demo rows do not compare multiple vendors and cannot establish historical color accuracy.
            </p>
          </div>

          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5 space-y-2 sm:space-y-2.5">
            <div className="plate-corners-sm bg-surface p-6 sm:p-10 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] space-y-10 text-ink-5 font-normal text-[15.5px] leading-relaxed">
              <section className="space-y-4">
                <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">Quality dimension glossary</h2>
                <dl className="space-y-4">
                  <div>
                    <dt className="font-medium text-ink">Identity drift</dt>
                    <dd className="mt-1 text-ink-5">
                      The restored face no longer matches the person in the input—for example, age,
                      expression, eye shape, or jawline changes. Compare the result with the source before printing or sharing.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-medium text-ink">Damage repair</dt>
                    <dd className="mt-1 text-ink-5">
                      The extent to which scratches, tears, stains, and fading are reduced. Content added
                      to a missing area is a plausible reconstruction, not recovered evidence.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-medium text-ink">Texture preservation</dt>
                    <dd className="mt-1 text-ink-5">
                      Whether useful paper or film texture remains without turning skin into an unnaturally smooth surface.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-medium text-ink">Unwanted colorization</dt>
                    <dd className="mt-1 text-ink-5">
                      Whether restore-only adds color that was not requested. Colorize mode is an interpretation,
                      not proof of the original dyes or scene colors.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-medium text-ink">Artifacts</dt>
                    <dd className="mt-1 text-ink-5">
                      Warping, double edges, mushy regions, color bleed, seam lines at fill boundaries.
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="space-y-4 pt-6 border-t border-border/60">
                <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">Evaluation dimensions (rubric)</h2>
                <ol className="list-decimal pl-6 space-y-3 leading-relaxed">
                  <li>
                    <strong className="font-medium text-ink">Identity drift</strong> — Does the person still look like the input face, or
                    did the model invent a different one?
                  </li>
                  <li>
                    <strong className="font-medium text-ink">Damage repair</strong> — Scratches, tears, stains, fade: improved, partial,
                    or failed?
                  </li>
                  <li>
                    <strong className="font-medium text-ink">Texture preservation</strong> — Paper grain / film character kept vs plastic
                    smoothing.
                  </li>
                  <li>
                    <strong className="font-medium text-ink">Unwanted colorization</strong> — Did restore-only keep monochrome/sepia, or
                    bleed color?
                  </li>
                  <li>
                    <strong className="font-medium text-ink">Visible artifacts</strong> — Warping, double edges, mushy skin, color bleed.
                  </li>
                </ol>
              </section>

              <section className="space-y-4 pt-6 border-t border-border/60">
                <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">Sample &amp; method</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Demo set: owned product samples representing common family-print damage.</li>
                  <li>Modes tested: restore-only and restore+colorize where relevant.</li>
                  <li>Every row shows input and output, including known failure modes in notes.</li>
                  <li>Opinion (what “looks good”) is separated from observable notes above.</li>
                  <li>
                    When the production model/pipeline changes, we will date the update on this page
                    rather than silently rewriting scores.
                  </li>
                </ul>
                <p className="mt-2 text-ink-5">
                  We do <strong className="font-medium text-ink">not</strong> publish fabricated multi-competitor lab tests. Public
                  pricing and workflow differences vs tools like Remini or MyHeritage are discussed on
                  comparison pages without invented sample sizes.
                </p>
              </section>
            </div>

            <section className="pt-2">
              <h2 className="text-xl sm:text-2xl font-medium text-ink px-2 py-4 tracking-tight">Demo cases (owned assets)</h2>
              <div className="space-y-2.5">
                {DEMO_ROWS.map((row) => (
                  <article
                    key={row.id}
                    className="plate-corners-sm bg-surface p-5 sm:p-7 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg sm:text-xl font-medium text-ink">{row.input}</h3>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface-2 px-2.5 py-0.5 text-xs font-medium uppercase tracking-[0.12em] text-primary shadow-xs">
                        Mode: {row.mode}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <figure className="plate-corners-xs overflow-hidden bg-surface-2">
                        <img
                          src={row.before}
                          alt={`${row.id} before`}
                          className="w-full h-40 sm:h-52 object-cover"
                        />
                        <figcaption className="text-center text-[11px] font-medium uppercase tracking-wider py-1 text-ink-6">
                          Input
                        </figcaption>
                      </figure>
                      <figure className="plate-corners-xs overflow-hidden bg-surface-2">
                        <img
                          src={row.after}
                          alt={`${row.id} after`}
                          className="w-full h-40 sm:h-52 object-cover"
                        />
                        <figcaption className="text-center text-[11px] font-medium uppercase tracking-wider py-1 text-ink-6">
                          Result
                        </figcaption>
                      </figure>
                    </div>
                    <dl className="mt-5 grid sm:grid-cols-2 gap-3 text-sm">
                      <div>
                        <dt className="font-medium text-ink">Identity</dt>
                        <dd className="text-ink-5 font-normal mt-0.5">{row.notes.identity}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-ink">Damage repair</dt>
                        <dd className="text-ink-5 font-normal mt-0.5">{row.notes.damage}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-ink">Texture</dt>
                        <dd className="text-ink-5 font-normal mt-0.5">{row.notes.texture}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-ink">Colorization</dt>
                        <dd className="text-ink-5 font-normal mt-0.5">{row.notes.color}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="font-medium text-ink">Artifacts</dt>
                        <dd className="text-ink-5 font-normal mt-0.5">{row.notes.artifacts}</dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>
            </section>

            <div className="plate-corners-sm bg-surface p-6 sm:p-10 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] space-y-4 text-ink-5 font-normal text-[15.5px] leading-relaxed">
              <section className="space-y-3">
                <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">Limitations — what this page is not</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Not a promise that every family photo will match these demos</li>
                  <li>Not forensic recovery of missing faces</li>
                  <li>Not proof of original film dye colors</li>
                  <li>Not a substitute for a paper conservator on unique physical objects</li>
                  <li>Not a controlled comparison of multiple restoration products</li>
                  <li>Not the place for full competitor pricing/privacy editorial rules (see methodology)</li>
                </ul>
                <p className="pt-4">
                  Related:{" "}
                  <Link href="/methodology" className={INLINE_LINK}>
                    Methodology (claims &amp; research protocol)
                  </Link>
                  ,{" "}
                  <Link href="/guides/restore-only-vs-colorize" className={INLINE_LINK}>
                    Restore-only vs colorize
                  </Link>
                  ,{" "}
                  <Link href="/examples" className={INLINE_LINK}>
                    Examples
                  </Link>
                  ,{" "}
                  <Link href="/old-photo-restoration" className={INLINE_LINK}>
                    Old photo restoration
                  </Link>
                  .
                </p>
              </section>
            </div>
          </div>
        </div>
        <div className="mt-14">
          <ProductCrossSell excludeHref="/restoration-benchmark" />
        </div>
      </main>
      <Footer />
    </div>
  )
}

