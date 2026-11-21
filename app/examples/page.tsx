import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { InViewCompare } from "@/components/landing/in-view-compare"
import { QuietLink } from "@/components/landing/section-head"
import { PageHero } from "@/components/site/page-hero"
import { PRIMARY, SECONDARY, ArrowChip } from "@/components/site/plates"

export const metadata: Metadata = {
  title: "Restoration examples — before and after family photos",
  description: "Real BringBack demo repairs: scratches, tears, water damage, fade, and blur. Each example notes the damage type and mode. Results vary by input.",
  alternates: { canonical: "/examples" },
  openGraph: { title: "Restoration examples | BringBack", description: "Before/after demo repairs for common family-photo damage.", url: "https://bringback.pro/examples", siteName: "BringBack", type: "website", images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "BringBack restoration examples" }] },
  robots: { index: true, follow: true },
}

type Example = { id: string; title: string; damage: string; mode: string; note: string; before: string; after: string }
const EXAMPLES: Example[] = [
  { id: "tears", title: "Torn print", damage: "Tears / missing edge", mode: "Restore only (illustrative)", note: "AI fills gaps from surrounding texture. Large missing faces may look reconstructed.", before: "/ripped.webp", after: "/ripped-restored.webp" },
  { id: "scratches", title: "Scratched surface", damage: "Scratches & creases", mode: "Restore only (illustrative)", note: "Surface marks are reduced; fine facial identity still depends on what remains underneath.", before: "/scratched.webp", after: "/scratched-restored.webp" },
  { id: "water", title: "Water damage", damage: "Stains / water marks", mode: "Restore only (illustrative)", note: "Stain removal invents texture where the print is gone. Always compare to the original.", before: "/water-damaged.webp", after: "/water-damage-restored.webp" },
  { id: "fade", title: "Faded / yellowed", damage: "Fade & yellowing", mode: "Restore only (illustrative)", note: "Tonality recovery is not a guarantee of original darkroom color.", before: "/yellowandfaded.webp", after: "/yellowandfaded-restored.webp" },
  { id: "blur", title: "Soft / blurry face", damage: "Blur", mode: "Restore only (illustrative)", note: "Sharpening can reconstruct facial detail. Treat as plausible, not recovered forensic detail.", before: "/blurred.webp", after: "/blurred-restored.webp" },
  { id: "colorize", title: "Optional colorize", damage: "Black & white", mode: "Restore + colorize (illustrative)", note: "Color is an AI interpretation. Prefer restore-only when black-and-white is the memory.", before: "/childhood-memories-black-and-white.webp", after: "/childhood-memories-colorized.webp" },
]

export default function ExamplesPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <Navbar />
      <main>
        <PageHero
          eyebrow="Real product examples"
          title={["Look closely.", "Compare every repair."]}
          lead="These are product demos using owned sample images—not anonymous customer testimonials. Your results depend on scan quality and damage. Drag the line to inspect each original and restoration."
          actions={<><Link href="/dashboard/restore" className={PRIMARY}>Restore your photo <ArrowChip /></Link><Link href="/old-photo-restoration" className={SECONDARY}>How restoration works</Link></>}
          note="Always compare side-by-side before you print or share."
        />
        <section className="pb-16 sm:pb-24">
          <div className="mx-auto grid w-full max-w-[1200px] gap-3 px-4 sm:gap-4 sm:px-6 md:grid-cols-2 lg:px-8">
            {EXAMPLES.map((ex) => (
              <article key={ex.id} id={ex.id} className="flex scroll-mt-28 flex-col overflow-hidden plate-corners bg-surface-2">
                <div className="p-2 sm:p-2.5"><InViewCompare before={ex.before} after={ex.after} beforeAlt={`${ex.title} before restoration`} afterAlt={`${ex.title} after restoration`} className="aspect-[3/2]" /></div>
                <div className="px-5 pb-6 pt-3 sm:px-6 sm:pb-7">
                  <div className="mb-2 text-[12.5px] font-medium text-ink-6">{ex.damage} <span className="text-ink-8">·</span> {ex.mode}</div>
                  <h2 className="!text-[22px] !leading-7 text-ink">{ex.title}</h2>
                  <p className="bb-copy bb-copy-sm mt-2">{ex.note}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4">
            <QuietLink href="/ai-family-portrait">To reunite people across separate photos, see AI family portrait</QuietLink>
            <QuietLink href="/ai-photo-animation#styles">To watch old portraits move gently, explore 9 AI photo animation styles</QuietLink>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
