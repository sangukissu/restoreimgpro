"use client"

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, ArrowRight, Zap, CheckCircle, Plus } from 'lucide-react';
import { ComparePageData, COMPARE_CLAIM, compareLastUpdated, listComparePages } from '@/lib/comparedata';
import { Compare } from "@/components/ui/compare";
import { SiteBreadcrumb } from '@/components/seo/site-breadcrumb';
import { PRIMARY, SECONDARY, INLINE_LINK, ArrowChip } from '@/components/site/plates';

function formatDisplayDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  })
}

/** Supporting guides selected by comparison category. */
const RELATED_GUIDES: Record<
  ComparePageData["niche"],
  { href: string; title: string; blurb: string }[]
> = {
  restoration: [
    {
      href: "/guides/scan-family-photos-safely",
      title: "Scan family photos safely",
      blurb: "DPI, glare, stuck glass, and a ready-for-AI acceptance check.",
    },
    {
      href: "/guides/why-ai-changes-faces",
      title: "Why AI changes faces",
      blurb: "Identity drift risks before you print or share a restore.",
    },
    {
      href: "/guides/restore-only-vs-colorize",
      title: "Restore-only vs colorize",
      blurb: "When to keep monochrome character vs interpret color.",
    },
    {
      href: "/restoration-benchmark",
      title: "Restoration benchmark",
      blurb: "How we score identity, damage, texture, and artifacts.",
    },
  ],
  animation: [
    {
      href: "/guides/subtle-vs-exaggerated-animation",
      title: "Subtle vs exaggerated animation",
      blurb: "How to choose restrained presets and spot common motion artifacts.",
    },
    {
      href: "/guides/choose-source-photos-for-likeness",
      title: "Source photos for likeness",
      blurb: "Angle, resolution, and lighting that keep identity stable.",
    },
    {
      href: "/old-photo-restoration",
      title: "Restore before you animate",
      blurb: "Clean landmarks first so motion does not stretch damage.",
    },
    {
      href: "/ai-photo-animation",
      title: "AI photo animation",
      blurb: "Product path for restrained face motion (10 credits).",
    },
  ],
  merging: [
    {
      href: "/guides/choose-source-photos-for-likeness",
      title: "Source photos for likeness",
      blurb: "Front/three-quarter rules and the 200px face minimum.",
    },
    {
      href: "/guides/scan-family-photos-safely",
      title: "Scan family photos safely",
      blurb: "Better scans before multi-era composites.",
    },
    {
      href: "/ai-family-portrait",
      title: "AI family portrait",
      blurb: "Merge separate photos into one studio-style group.",
    },
    {
      href: "/add-person-to-photo",
      title: "Add person to photo",
      blurb: "Memorial and missing-relative inserts into an existing shot.",
    },
  ],
}

/** Renders plain text with optional markdown-style links: [label](/path) or [label](https://...) */
function RichText({
  text,
  className = "text-base sm:text-lg text-ink-5 font-normal leading-relaxed",
}: {
  text: string
  className?: string
}) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g)
  return (
    <p className={className}>
      {parts.map((part, i) => {
        const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        if (!m) return <React.Fragment key={i}>{part}</React.Fragment>
        const [, label, href] = m
        if (href.startsWith("/")) {
          return (
            <Link
              key={i}
              href={href}
              className={INLINE_LINK}
            >
              {label}
            </Link>
          )
        }
        return (
          <a
            key={i}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={INLINE_LINK}
          >
            {label}
          </a>
        )
      })}
    </p>
  )
}

export default function CompareLayout({ page }: { page: ComparePageData }) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const allCompare = listComparePages()
  const related = allCompare
    .filter((p) => p.slug !== page.slug)
    .sort((a, b) => a.competitor.localeCompare(b.competitor));
  const lastUpdated = compareLastUpdated(page)
  const hasEssays = Boolean(page.contextEssays && page.contextEssays.length > 0)
  const hasScenario = Boolean(page.scenario)
  const relatedGuides = RELATED_GUIDES[page.niche] ?? RELATED_GUIDES.restoration

  return (
    <div className="w-full text-ink">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-4 mb-4">
        <SiteBreadcrumb
          items={[
            { name: "Compare", href: "/compare" },
            { name: `vs ${page.competitor}` },
          ]}
        />
      </div>

      <section className="relative overflow-hidden border-b border-border/60 py-12 sm:py-16">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center gap-12 px-4 sm:px-6 lg:px-8">
          <div className="relative z-10 w-full text-center">
            <div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">{page.competitor} Alternative</div>
            <h1 className="mx-auto max-w-3xl text-balance text-ink">
              {page.hero.h1.split(new RegExp(`(${page.competitor} alternative)`, 'gi')).map((part, i) =>
                part.toLowerCase() === `${page.competitor.toLowerCase()} alternative` ? (
                  <span key={i} className="text-ink-6">{part}</span>
                ) : part
              )}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">{page.hero.subheadline}</p>
            <p className="mt-5 text-[13px] font-normal tabular-nums text-ink-6">
              Last updated {formatDisplayDate(lastUpdated)}
              {page.readingMinutes ? ` · ${page.readingMinutes} min read` : ""}
              {" · "}<Link href="/methodology" className={INLINE_LINK}>How we compare</Link>
            </p>
            <div className="mt-8 flex justify-center">
              <Link href={page.ctaLink} className={PRIMARY}>Try the Better Alternative<ArrowChip /></Link>
            </div>
          </div>

          <div className="relative z-10 w-full">
            {page.niche === 'restoration' && page.hero.visuals.beforeImage && page.hero.visuals.afterImage && (
              <div className="plate-corners-sm overflow-hidden shadow-md border border-border/80 max-w-lg mx-auto bg-surface">
                <Compare 
                  firstImage={page.hero.visuals.beforeImage} 
                  secondImage={page.hero.visuals.afterImage} 
                  initialSliderPercentage={50}
                />
              </div>
            )}

            {page.niche === 'animation' && page.hero.visuals.videoUrl && (
              <div className="plate-corners-sm overflow-hidden shadow-md border border-border/80 relative aspect-[4/5] max-w-sm mx-auto bg-black">
                <video 
                  src={page.hero.visuals.videoUrl}
                  poster={page.hero.visuals.posterImage}
                  autoPlay 
                  loop 
                  muted 
                  playsInline 
                  className="w-full h-full object-cover opacity-90" 
                />
                <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                  <div className="rounded-full bg-surface/90 backdrop-blur-md text-ink text-xs font-medium px-3 py-1 flex items-center gap-2 border border-border/80 shadow-xs">
                    <div className="size-2 rounded-full bg-emerald-500 animate-pulse"></div> AI Animating
                  </div>
                </div>
              </div>
            )}

            {page.niche === 'merging' && page.hero.visuals.inputImages && page.hero.visuals.outputImage && (
              <div className="plate-corners-sm bg-surface p-5 sm:p-6 shadow-md border border-border/80 max-w-xl mx-auto">
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {page.hero.visuals.inputImages.map((img, i) => (
                    <div key={i} className="aspect-square plate-corners-xs overflow-hidden relative border border-border/80 bg-surface-2">
                      <img src={img} alt="input" className="w-full h-full object-cover" />
                      <div className="absolute bottom-1 left-1 rounded bg-surface/90 backdrop-blur-md text-ink text-[9px] font-medium px-2 py-0.5 border border-border/80">IN</div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-center -mt-6 mb-4 relative z-10">
                  <div className="size-8 rounded-full bg-primary text-white flex items-center justify-center shadow-md">
                    <ArrowRight size={16} className="rotate-90" />
                  </div>
                </div>
                <div className="aspect-[16/9] plate-corners-xs overflow-hidden relative border border-border/80 bg-surface-2">
                  <img src={page.hero.visuals.outputImage} alt="output" className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3 rounded-full bg-surface/90 backdrop-blur-md text-ink text-[11px] font-medium px-2.5 py-1 border border-border/80 shadow-xs">
                    Unified AI Portrait
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* MAIN LAYOUT: TOC + Content */}
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 py-12 relative flex flex-col lg:flex-row gap-10">
        
        {/* LEFT SIDEBAR: Sticky TOC */}
        <div className="hidden lg:block w-[240px] shrink-0">
          <div className="sticky top-28 pt-2">
            <h4 className="font-medium text-ink-6 mb-4 uppercase tracking-[0.14em] text-xs">On this page</h4>
            <nav className="flex flex-col gap-2.5">
              <a href="#verdict" className="text-ink-5 font-normal hover:text-primary text-xs transition-colors">Quick verdict</a>
              {hasEssays && page.contextEssays!.map((essay) => (
                <a
                  key={essay.id}
                  href={`#${essay.id}`}
                  className="text-ink-5 font-normal hover:text-primary text-xs transition-colors"
                >
                  {essay.title}
                </a>
              ))}
              <a href="#about" className="text-ink-5 font-normal hover:text-primary text-xs transition-colors">About {page.competitor}</a>
              <a href="#why-switch" className="text-ink-5 font-normal hover:text-primary text-xs transition-colors">Why people switch</a>
              {hasScenario && (
                <a href={`#${page.scenario!.id}`} className="text-ink-5 font-normal hover:text-primary text-xs transition-colors">
                  In practice
                </a>
              )}
              <a href="#how-to-switch" className="text-ink-5 font-normal hover:text-primary text-xs transition-colors">How to switch</a>
              <a href="#matrix" className="text-ink-5 font-normal hover:text-primary text-xs transition-colors">Side-by-side comparison</a>
              <a href="#semantic-capabilities" className="text-ink-5 font-normal hover:text-primary text-xs transition-colors">Capabilities</a>
              <a href="#unique-advantage" className="text-ink-5 font-normal hover:text-primary text-xs transition-colors">Unique advantage</a>
              <a href="#which-to-choose" className="text-ink-5 font-normal hover:text-primary text-xs transition-colors">Which to pick</a>
              <a href="#final-thoughts" className="text-ink-5 font-normal hover:text-primary text-xs transition-colors">Final thoughts</a>
              <a href="#methodology" className="text-ink-5 font-normal hover:text-primary text-xs transition-colors">Methodology</a>
              <a href="#related-guides" className="text-ink-5 font-normal hover:text-primary text-xs transition-colors">Related guides</a>
              <a href="#faq" className="text-ink-5 font-normal hover:text-primary text-xs transition-colors">FAQ</a>
            </nav>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="flex-1 pb-20 min-w-0">
          
          {/* Section 2: The Mega Verdict Card */}
          <section id="verdict" className="scroll-mt-28 mb-16">
            <div className="plate-corners-sm bg-surface border border-border/80 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] overflow-hidden">
              {/* Top Verdict Box */}
              <div className="p-6 md:p-8 border-b border-border/60 bg-surface-2/60">
                <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-primary mb-3">
                  <CheckCircle size={15} /> Quick Verdict
                </div>
                <p className="text-ink text-base sm:text-lg font-normal leading-relaxed">
                  {page.verdict.text}
                </p>
              </div>
              
              {/* Two Choices Box */}
              <div className="grid md:grid-cols-2 border-b border-border/60">
                <div className="p-6 md:p-8 border-r border-border/60 relative">
                  <span className="rounded-full border border-border/80 bg-surface-2 px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-primary mb-4 inline-block shadow-xs">
                    Our Pick
                  </span>
                  <h4 className="text-xl sm:text-2xl font-medium mb-3 text-ink">{page.verdict.ourPickTitle}</h4>
                  <p className="text-ink-5 text-base sm:text-[17px] font-normal leading-relaxed">
                    {page.verdict.ourPickDesc}
                  </p>
                </div>
                <div className="p-6 md:p-8 relative bg-surface-2/30">
                  <span className="rounded-full bg-surface-3 px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-ink-5 mb-4 inline-block">
                    Alternative
                  </span>
                  <h4 className="text-xl sm:text-2xl font-medium mb-3 text-ink">{page.verdict.altPickTitle}</h4>
                  <p className="text-ink-5 text-base sm:text-[17px] font-normal leading-relaxed">
                    {page.verdict.altPickDesc}
                  </p>
                </div>
              </div>

              {/* Trust notes — no invented testimonials or ratings */}
              <div className="p-6 md:p-8 border-b border-border/60">
                <h3 className="font-medium text-ink mb-4 text-base">How we compare honestly</h3>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="flex flex-col gap-1.5">
                    <p className="text-ink font-medium text-sm">Pay once</p>
                    <p className="text-ink-5 font-normal text-sm leading-relaxed">{COMPARE_CLAIM.payOnce}</p>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <p className="text-ink font-medium text-sm">Compare before download</p>
                    <p className="text-ink-5 font-normal text-sm leading-relaxed">Side-by-side view keeps the original and edit clearly distinguished.</p>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <p className="text-ink font-medium text-sm">Method, not invented stars</p>
                    <p className="text-ink-5 font-normal text-sm leading-relaxed">
                      No fabricated ratings here. See{" "}
                      <Link href="/restoration-benchmark" className={INLINE_LINK}>
                        restoration benchmark
                      </Link>
                      {" and "}
                      <Link href="/methodology" className={INLINE_LINK}>
                        methodology
                      </Link>
                      .
                    </p>
                  </div>
                </div>
                {page.testimonials?.length > 0 && (
                  <div className="grid md:grid-cols-3 gap-6 mt-8 pt-6 border-t border-border/60">
                    {page.testimonials.map((test, i) => (
                      <div key={i} className="flex flex-col gap-2">
                        <p className="text-ink-5 font-normal text-sm italic">&ldquo;{test.quote}&rdquo;</p>
                        <span className="font-medium text-xs text-ink">{test.author}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* CTA Bar */}
              <div className="p-6 md:p-8 bg-surface-2 flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                  <h4 className="text-xl sm:text-2xl font-medium text-ink mb-1">See the difference on your own photos</h4>
                  <p className="font-normal text-sm text-ink-5">Premium quality • No watermarks • No subscriptions</p>
                </div>
                <Link href={page.ctaLink2} className={PRIMARY}>
                  Try the Better Alternative
                  <ArrowChip />
                </Link>
              </div>
            </div>
          </section>

          {/* Optional background sections */}
          {hasEssays && page.contextEssays!.map((essay) => (
            <section key={essay.id} id={essay.id} className="mb-16 scroll-mt-28">
              <h2 className="text-2xl sm:text-3xl font-medium text-ink mb-4 tracking-tight">{essay.title}</h2>
              <div className="space-y-4">
                {essay.paragraphs.map((p, i) => (
                  <RichText key={i} text={p} />
                ))}
              </div>
              {essay.subsections && essay.subsections.length > 0 && (
                <div className="mt-8 space-y-6">
                  {essay.subsections.map((sub, i) => (
                    <div key={i} className="border-l-2 border-primary/30 pl-5">
                      <h3 className="text-lg sm:text-xl font-medium text-ink mb-2">{sub.heading}</h3>
                      <RichText text={sub.text} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}

          {/* Section 3: About Competitor & Pros/Cons */}
          <section id="about" className="mb-16 scroll-mt-28">
            <h2 className="text-2xl sm:text-3xl font-medium text-ink mb-4 tracking-tight">{page.aboutCompetitor.title}</h2>
            <div className="space-y-4 mb-8">
              {page.aboutCompetitor.content.map((p, i) => (
                <RichText key={i} text={p} />
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Pros */}
              <div className="plate-corners-sm bg-surface border border-emerald-600/20 p-6 sm:p-8 shadow-xs">
                <span className="text-emerald-700 text-xs font-medium uppercase tracking-[0.14em] mb-4 inline-block">Pros</span>
                <ul className="space-y-3">
                  {page.aboutCompetitor.pros.map((pro, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-ink-5 font-normal text-sm sm:text-base leading-relaxed">
                      <span className="text-emerald-600 font-medium shrink-0 mt-0.5">+</span> {pro}
                    </li>
                  ))}
                </ul>
              </div>
              {/* Cons */}
              <div className="plate-corners-sm bg-surface border border-edge/15 p-6 sm:p-8 shadow-xs">
                <span className="text-[#8b3d2b] text-xs font-medium uppercase tracking-[0.14em] mb-4 inline-block">Cons</span>
                <ul className="space-y-3">
                  {page.aboutCompetitor.cons.map((con, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-ink-5 font-normal text-sm sm:text-base leading-relaxed">
                      <span className="text-[#8b3d2b] font-medium shrink-0 mt-0.5">-</span> {con}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Section 4: Why People Switch (Deep Dive) */}
          <section id="why-switch" className="mb-16 scroll-mt-28">
            <h2 className="text-2xl sm:text-3xl font-medium text-ink mb-4 tracking-tight">{page.whySwitch.title}</h2>
            
            <div className="space-y-4 mb-8">
              {page.whySwitch.intro.map((p, i) => (
                <RichText key={i} text={p} />
              ))}
            </div>

            <div className="space-y-6 pl-5 border-l-2 border-primary/30">
              {page.whySwitch.points.map((point, i) => (
                <div key={i}>
                  <h3 className="text-lg sm:text-xl font-medium text-ink mb-1.5">{point.title}</h3>
                  <RichText text={point.description} />
                </div>
              ))}
            </div>
          </section>

          {/* Optional real-world scenario */}
          {hasScenario && page.scenario && (
            <section id={page.scenario.id} className="mb-16 scroll-mt-28">
              <div className="plate-corners-sm border border-border/80 bg-surface p-6 md:p-8 shadow-xs">
                <span className="text-primary font-medium text-xs uppercase tracking-[0.14em] mb-2 inline-block">In practice</span>
                <h2 className="text-2xl sm:text-3xl font-medium text-ink mb-4 tracking-tight">{page.scenario.title}</h2>
                <div className="space-y-4">
                  {page.scenario.paragraphs.map((p, i) => (
                    <RichText key={i} text={p} />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Section 4.5: How to Switch / Step-by-Step */}
          <section id="how-to-switch" className="mb-16 scroll-mt-28">
            <h2 className="text-2xl sm:text-3xl font-medium text-ink mb-4 tracking-tight">{page.howToSwitch.title}</h2>
            <div className="mb-8">
              <RichText text={page.howToSwitch.description} />
            </div>
            
            <div className="grid md:grid-cols-3 gap-6 relative">
              {page.howToSwitch.steps.map((step, i) => (
                <div key={i} className="relative z-10 flex flex-col items-center text-center bg-surface p-6 sm:p-8 plate-corners-sm border border-border/80 shadow-xs">
                  <div className="size-12 rounded-full bg-surface-2 border border-border/80 text-ink flex items-center justify-center text-lg font-medium mb-4 tabular-nums shadow-xs">
                    {step.stepNumber}
                  </div>
                  <h3 className="text-lg font-medium text-ink mb-2">{step.title}</h3>
                  <RichText
                    text={step.description}
                    className="text-ink-5 font-normal leading-relaxed text-sm"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Section 5: Matrix */}
          <section id="matrix" className="mb-16 scroll-mt-28">
            <h2 className="text-2xl sm:text-3xl font-medium text-ink mb-2 tracking-tight">BringBack AI vs {page.competitor}</h2>
            <p className="text-base sm:text-lg text-ink-5 font-normal leading-relaxed mb-6 max-w-3xl">
              {page.matrix.description}
            </p>
            <div className="overflow-x-auto plate-corners-sm shadow-xs border border-border/80 bg-surface">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-border/80 bg-surface-2/60">
                    <th className="p-5 font-medium text-xs text-ink uppercase tracking-[0.12em] w-1/4">Feature</th>
                    <th className="p-5 font-medium text-xs text-ink uppercase tracking-[0.12em] w-2/5">
                      BringBack AI <span className="ml-2 rounded-full border border-border/80 bg-surface px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-primary shadow-xs">Our Pick</span>
                    </th>
                    <th className="p-5 font-medium text-xs text-ink-6 uppercase tracking-[0.12em] w-1/3">{page.competitor}</th>
                  </tr>
                </thead>
                <tbody>
                  {page.matrix.rows.map((row, i) => (
                    <tr key={i} className="border-b border-border/60 hover:bg-surface-2/40 transition-colors">
                      <td className="p-5 text-ink-5 font-normal text-sm">{row.feature}</td>
                      <td className="p-5 text-ink font-medium text-sm bg-primary/[0.03] flex items-start gap-2 h-full min-h-[70px]">
                        {row.winner === 'bringBack' && <Check size={16} className="text-primary shrink-0 mt-0.5" />} 
                        {row.bringBack}
                      </td>
                      <td className="p-5 text-ink-6 font-normal text-sm">{row.competitor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* In-Content CTA */}
          <div className="mb-16 text-center plate-corners-sm p-8 sm:p-10 border border-border/80 bg-surface-2 relative overflow-hidden">
            <h3 className="text-2xl sm:text-3xl font-medium text-ink mb-3 tracking-tight">Don&apos;t let your family&apos;s history fade away.</h3>
            <p className="text-ink-5 mb-6 font-normal text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Behind every damaged photo is a story waiting to be told again. Stop settling for tools that treat your ancestors like digital selfies. Bring them back with the respect they deserve.
            </p>
            <Link href={page.ctaLink2} className={PRIMARY}>
              Honor Your Memories Today
              <ArrowChip />
            </Link>
          </div>

          {/* Section 5.5: Semantic Capabilities */}
          <section id="semantic-capabilities" className="mb-16 scroll-mt-28">
            <div className="plate-corners-sm p-6 sm:p-8 border border-border/80 bg-surface shadow-xs">
              <h2 className="text-2xl sm:text-3xl font-medium text-ink mb-3 tracking-tight">{page.semanticCapabilities.title}</h2>
              <p className="text-base sm:text-lg text-ink-5 font-normal leading-relaxed mb-6 max-w-3xl">
                {page.semanticCapabilities.description}
              </p>
              
              <div className="grid md:grid-cols-2 gap-3.5">
                {page.semanticCapabilities.capabilities.map((cap, i) => (
                  <div key={i} className="flex items-center gap-3 bg-surface-2 border border-border/80 plate-corners-xs p-3.5">
                    <div className="size-6 rounded-full bg-surface text-primary flex items-center justify-center shrink-0 border border-border/80 shadow-xs">
                      <Check size={14} className="text-primary" />
                    </div>
                    <span className="text-ink font-medium text-sm">{cap}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section 5.6: Unique Advantage */}
          <section id="unique-advantage" className="mb-16 scroll-mt-28">
            <h2 className="text-2xl sm:text-3xl font-medium text-ink mb-3 tracking-tight">{page.uniqueAdvantage.title}</h2>
            <div className="mb-6 max-w-3xl">
              <RichText text={page.uniqueAdvantage.description} />
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              {page.uniqueAdvantage.features.map((feature, i) => (
                <div key={i} className="bg-surface border border-border/80 plate-corners-sm p-6 sm:p-8 shadow-xs">
                  <div className="size-10 rounded-full bg-surface-2 text-primary flex items-center justify-center mb-4 border border-border/80 shadow-xs">
                    <Zap size={20} className="text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-medium text-ink mb-2">{feature.heading}</h3>
                  <RichText
                    text={feature.text}
                    className="text-ink-5 font-normal leading-relaxed text-sm sm:text-base"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Section 6: Which to choose? */}
          <section id="which-to-choose" className="mb-16 scroll-mt-28">
            <h2 className="text-2xl sm:text-3xl font-medium text-ink mb-6 tracking-tight">Which one should you choose?</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {/* BringBack Box */}
              <div className="bg-surface border border-primary/30 plate-corners-sm p-6 sm:p-8 shadow-xs">
                <h4 className="text-primary font-medium uppercase tracking-[0.12em] text-xs mb-4">{page.whichToChoose.bringBackTitle}</h4>
                <ul className="space-y-3">
                  {page.whichToChoose.bringBackPoints.map((p, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-ink font-medium text-sm sm:text-base leading-relaxed">
                      <Check className="text-primary shrink-0 mt-0.5" size={17} /> {p}
                    </li>
                  ))}
                </ul>
              </div>
              {/* Competitor Box */}
              <div className="bg-surface border border-border/80 plate-corners-sm p-6 sm:p-8 shadow-xs">
                <h4 className="text-ink-6 font-medium uppercase tracking-[0.12em] text-xs mb-4">{page.whichToChoose.competitorTitle}</h4>
                <ul className="space-y-3">
                  {page.whichToChoose.competitorPoints.map((p, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-ink-5 font-normal text-sm sm:text-base leading-relaxed">
                      <Check className="text-ink-6 shrink-0 mt-0.5" size={17} /> {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Section 7: Final Thoughts */}
          <section id="final-thoughts" className="mb-16 scroll-mt-28">
            <h2 className="text-2xl sm:text-3xl font-medium text-ink mb-4 tracking-tight">{page.finalThoughts.title}</h2>
            <div className="space-y-4">
              {page.finalThoughts.content.map((p, i) => (
                <RichText key={i} text={p} />
              ))}
            </div>
          </section>

          {/* Methodology / trust */}
          <section id="methodology" className="mb-16 scroll-mt-28">
            <div className="plate-corners-sm border border-border/80 bg-surface-2 p-6 sm:p-8">
              <h2 className="text-xl sm:text-2xl font-medium text-ink mb-3 tracking-tight">
                {page.trustAndMethodology?.title || "How we compare"}
              </h2>
              <div className="mb-3">
                <RichText
                  text={page.trustAndMethodology?.content || COMPARE_CLAIM.methodologyNote}
                  className="text-ink-5 font-normal leading-relaxed text-sm sm:text-base"
                />
              </div>
              <div className="mb-3">
                <RichText
                  text={COMPARE_CLAIM.privacyShort}
                  className="text-ink-5 font-normal leading-relaxed text-sm sm:text-base"
                />
              </div>
              <p className="text-sm text-ink-6 font-normal mb-2 tabular-nums">
                {COMPARE_CLAIM.packSummary}
              </p>
              <p className="text-sm text-ink-6 font-normal tabular-nums">
                Last reviewed {formatDisplayDate(lastUpdated)}. Pricing and competitor features change — verify on their site before buying.{" "}
                <Link href="/methodology" className={INLINE_LINK}>
                  Editorial methodology
                </Link>
                {" · "}
                <Link href="/restoration-benchmark" className={INLINE_LINK}>
                  Restoration benchmark
                </Link>
                {" · "}
                <Link href="/privacy" className={INLINE_LINK}>
                  Privacy Policy
                </Link>
                {" · "}
                <Link href="/pricing" className={INLINE_LINK}>
                  Pricing
                </Link>
              </p>
            </div>
          </section>

          {/* Related guides */}
          <section id="related-guides" className="mb-16 scroll-mt-28">
            <h2 className="text-2xl sm:text-3xl font-medium text-ink mb-2 tracking-tight">Related guides</h2>
            <p className="text-ink-5 font-normal mb-6 max-w-2xl text-sm sm:text-base">
              Practical guidance for preparing source photos, reviewing results, and choosing the next step.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              {relatedGuides.map((g) => (
                <Link
                  key={g.href}
                  href={g.href}
                  className="group plate-corners-sm border border-border/80 bg-surface p-5 hover:border-primary/40 shadow-xs transition-colors"
                >
                  <h3 className="font-medium text-ink mb-1 group-hover:text-primary transition-colors text-base">{g.title}</h3>
                  <p className="text-sm text-ink-5 font-normal leading-relaxed">{g.blurb}</p>
                </Link>
              ))}
            </div>
          </section>

          <section id="faq" className="mt-16 scroll-mt-28">
            <div className="text-center">
              <div className="mb-3 text-[14px] font-medium leading-5 text-ink-6">FAQ</div>
              <h2 className="text-balance text-ink">Frequently asked <span className="text-ink-6">questions.</span></h2>
              <p className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">Everything you need to know about switching from {page.competitor} to BringBack AI.</p>
            </div>
            <div className="mx-auto mt-12 flex max-w-[860px] flex-col gap-2.5">
              {page.faqs.map((faq, i) => (
                <div key={faq.q} className="plate-corners bg-surface-2">
                  <h3 className="m-0">
                    <button
                      type="button"
                      aria-expanded={openFaqIndex === i}
                      aria-controls={`compare-faq-${i}`}
                      onClick={() => setOpenFaqIndex(openFaqIndex === i ? null : i)}
                      className="flex w-full items-center justify-between gap-4 rounded-[inherit] px-5 py-5 text-left text-[16px] font-medium text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35 sm:px-6 sm:text-[17px]"
                    >
                      {faq.q}
                      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-ink-5 shadow-[var(--plate-shadow)]">
                        <Plus size={14} className={`transition-transform duration-200 ${openFaqIndex === i ? "rotate-45" : ""}`} />
                      </span>
                    </button>
                  </h3>
                  <div id={`compare-faq-${i}`} className={`grid transition-[grid-template-rows] duration-200 ${openFaqIndex === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <RichText text={faq.a} className="max-w-3xl px-5 pb-6 text-[15px] leading-[1.6] text-ink-5 sm:px-6" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* More comparisons hub links */}
          <section id="more-comparisons" className="mt-16 scroll-mt-28 border-t border-border/80 pt-10">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-medium text-ink tracking-tight">More comparisons</h2>
                <p className="mt-1 text-ink-5 font-normal text-sm sm:text-base">
                  Explore every BringBack alternative page.
                </p>
              </div>
              <Link
                href="/compare"
                className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline text-sm"
              >
                Full comparison hub <ArrowRight size={15} />
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {related.map((p) => (
                <Link
                  key={p.slug}
                  href={p.href}
                  className="plate-corners-xs border border-border/80 bg-surface px-4 py-2.5 text-xs sm:text-sm font-medium text-ink hover:border-primary/40 hover:text-primary transition-colors shadow-xs"
                >
                  vs {p.competitor}
                </Link>
              ))}
            </div>
            {related.length === 0 && (
              <Link href="/compare" className="text-sm font-medium text-primary">
                View all comparisons
              </Link>
            )}
          </section>

        </div>
      </div>

      {/* FLOATING CTA: Bottom Conversion Point */}
      <div className="fixed bottom-0 left-0 right-0 bg-surface/90 backdrop-blur-xl border-t border-border/80 p-3 sm:p-4 z-40 flex items-center justify-between shadow-lg lg:bottom-6 lg:left-6 lg:right-auto lg:w-[340px] lg:plate-corners-sm lg:border lg:flex-col lg:gap-3">
        <div className="text-sm font-medium text-ink hidden lg:block text-center">Your family&apos;s legacy is waiting.</div>
        <Link href={page.ctaLink} className="w-full">
          <button className="w-full inline-flex h-11 select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#2a1408)] bg-[color-mix(in_srgb,var(--primary)_92%,#2a1408)] px-5 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(42,20,8,0.35),0_1px_2px_rgba(42,20,8,0.14)] hover:bg-primary transition-all">
            Bring Them Back Today <ArrowRight size={17} />
          </button>
        </Link>
      </div>

    </div>
  );
}
