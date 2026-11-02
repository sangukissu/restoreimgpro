import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BookOpen, Sparkles, ScanLine, Users } from "lucide-react"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { PageHero } from "@/components/site/page-hero"

export const metadata: Metadata = {
  title: "Guides — restore, reunite, animate, preserve",
  description: "Practical guides for family photo projects: scanning safely, restore-only vs colorize, and identity drift.",
  alternates: { canonical: "/guides" },
}

const CLUSTERS = [
  { title: "Restore Faithfully", number: "01", icon: ScanLine, links: [
    { href: "/guides/scan-family-photos-safely", title: "Scan a Family Photo Without Damaging It", blurb: "Flatbed scans, smartphone macro captures, glass glare prevention, and stuck-photo handling." },
    { href: "/guides/restore-only-vs-colorize", title: "Restore-Only vs. AI Colorize", blurb: "How to choose when preserving black-and-white chemical character vs modern color synthesis." },
    { href: "/guides/why-ai-changes-faces", title: "Why AI Changes Faces & Identity Drift", blurb: "Facial reconstruction vs true recovery, landmark loss functions, and identity protection tips." },
    { href: "/restoration-benchmark", title: "Restoration Benchmark & Methodology", blurb: "Empirical scoring methodology and real test case benchmarks with limitations shown." },
  ] },
  { title: "Reunite Loved Ones", number: "02", icon: Users, links: [
    { href: "/ai-family-portrait", title: "AI Family Portrait Generator", blurb: "Combine separate individual portraits into one cohesive, studio-quality group photo." },
    { href: "/add-person-to-photo", title: "Add Deceased Loved One to Photo AI", blurb: "Seamlessly insert a missing relative or passed loved one into a family snapshot." },
    { href: "/guides/choose-source-photos-for-likeness", title: "Choose Source Photos That Preserve Likeness", blurb: "Lighting, resolution thresholds, and facial angles that help neural models capture identity." },
  ] },
  { title: "Add Respectful Motion", number: "03", icon: Sparkles, links: [
    { href: "/ai-photo-animation", title: "Subtle Photo Animation Generator", blurb: "Bring ancestors to life with natural facial movements, gentle blinks, and warm smiles." },
    { href: "/guides/subtle-vs-exaggerated-animation", title: "Subtle vs. Exaggerated Motion", blurb: "Why soft micro-expressions preserve dignity while theatrical motion causes uncanny artifacts." },
  ] },
  { title: "Preserve the Story", number: "04", icon: BookOpen, links: [
    { href: "/guides/family-photo-metadata-checklist", title: "Archival Metadata & Naming Checklist", blurb: "Document full names, dates, locations, provenance, and back-of-photo inscriptions." },
  ] },
]

export default function GuidesHubPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <Navbar />
      <main>
        <PageHero eyebrow="The preservation library" title={["Care for the photo.", "Keep the story intact."]} lead="In-depth technical guides for family historians, archivists, and memory preservers. Learn how to scan, restore, reunite, and digitize your family heritage safely." note={`${CLUSTERS.reduce((sum, cluster) => sum + cluster.links.length, 0)} practical guides · clear limitations · no guesswork presented as fact`} />
        <div className="mx-auto max-w-[1200px] space-y-4 px-4 pb-24 sm:px-6 lg:px-8">
          {CLUSTERS.map((cluster) => {
            const Icon = cluster.icon
            return (
              <section key={cluster.title} className="plate-corners bg-surface-2 p-2 sm:p-2.5">
                <div className="flex items-center gap-3 px-4 pb-4 pt-4 sm:px-5">
                  <span className="grid size-9 place-items-center rounded-full bg-surface text-ink-6 shadow-[var(--plate-shadow)]"><Icon className="size-4" strokeWidth={1.75} /></span>
                  <h2 className="!text-[24px] !leading-8">{cluster.title}</h2>
                  <span className="ml-auto text-[13px] tabular-nums text-ink-7">{cluster.number}</span>
                </div>
                <div className="grid gap-2 sm:gap-2.5 md:grid-cols-2">
                  {cluster.links.map((link) => (
                    <Link key={link.href} href={link.href} className="group flex min-h-[190px] flex-col plate-corners-sm bg-surface p-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] outline-none transition-colors hover:bg-surface-2 focus-visible:ring-[3px] focus-visible:ring-primary/35 sm:p-7">
                      <div className="flex items-start justify-between gap-5"><h3 className="!text-[19px] !leading-6">{link.title}</h3><ArrowRight className="mt-1 size-4 shrink-0 text-ink-7 transition-[transform,color] group-hover:translate-x-0.5 group-hover:text-ink" /></div>
                      <p className="bb-copy bb-copy-sm mt-3 flex-1">{link.blurb}</p>
                      <span className="mt-5 text-[13px] font-medium text-ink-6 underline decoration-edge/20 decoration-dashed underline-offset-4 group-hover:text-ink">Read guide</span>
                    </Link>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </main>
      <Footer />
    </div>
  )
}
