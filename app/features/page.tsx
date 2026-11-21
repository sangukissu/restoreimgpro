import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { PageHero } from "@/components/site/page-hero"
import { PRIMARY, SECONDARY, ArrowChip } from "@/components/site/plates"
import { FEATURE_CREDIT_COSTS, formatCredits } from "@/lib/pricing"
import { DASHBOARD_CTA, POSITIONING } from "@/lib/site-copy"
import urlPolicy from "@/config/url-policy.json"

export const metadata: Metadata = {
  title: "Features — Family Photo Preservation Tools",
  description: "Restore damage, reunite people, add subtle motion, and preserve stories. See credit costs and open each BringBack tool.",
  alternates: { canonical: "/features" },
  openGraph: { title: "BringBack Features", description: POSITIONING.publicPromise, url: "https://bringback.pro/features" },
}

const FEATURES = [
  { title: "Old photo restoration", href: "/old-photo-restoration", dashboard: DASHBOARD_CTA.restore, cost: FEATURE_CREDIT_COSTS.restore.credits, blurb: "Repair scratches, tears, fading, and blur while choosing restore-only or restore + colorize.", image: "/torn-restored.webp", position: "60% 30%" },
  { title: "AI photo animation", href: "/ai-photo-animation", dashboard: DASHBOARD_CTA.animate, cost: FEATURE_CREDIT_COSTS.animate.credits, blurb: "Add a subtle smile or gentle movement to a clear portrait.", image: "/videos/thumbs/smile-and-look.webp", position: "50% 35%" },
  { title: "AI family portrait", href: "/ai-family-portrait", dashboard: DASHBOARD_CTA.familyPortrait, cost: FEATURE_CREDIT_COSTS.familyPortrait.credits, blurb: "Combine separate photos into one natural group portrait.", image: "/separate-family-portrait-combined.jpg", position: "50% 30%" },
  { title: "Add person to photo", href: "/add-person-to-photo", dashboard: DASHBOARD_CTA.addPerson, cost: FEATURE_CREDIT_COSTS.addPerson.credits, blurb: "Insert a person into an existing group, wedding, or family photo.", image: "/complete-family-photo-with-girl.webp", position: "50% 40%" },
  { title: "Remove person from photo", href: "/remove-person-from-photo", dashboard: DASHBOARD_CTA.removePerson, cost: FEATURE_CREDIT_COSTS.removePerson.credits, blurb: "Remove an unwanted person and rebuild the background.", image: "/remove-person.webp", position: "80% 50%" },
  { title: "Colorize photos", href: "/colorize-photos", dashboard: DASHBOARD_CTA.restore, cost: FEATURE_CREDIT_COSTS.colorize.credits, blurb: "Optional colorization when you explicitly want color, not for every restore.", image: "/historical-wedding-photo-colorized.webp", position: "50% 30%" },
  { title: "Denoise photos", href: "/denoise-photos", dashboard: DASHBOARD_CTA.restore, cost: FEATURE_CREDIT_COSTS.denoise.credits, blurb: "Reduce grain and scan noise on old or digital photos.", image: "/after-noise-removal.webp", position: "50% 30%" },
]

const USE_CASE_PAGES = [
  { href: "/features/add-deceased-loved-one-to-photo", label: "Add a deceased loved one to a photo" },
  { href: "/features/animate-deceased-loved-one-photo", label: "Animate a photo of a deceased loved one" },
  { href: "/app/back-to-life-photo-app", label: "Back to life photo app" },
].filter((p) => !(p.href in urlPolicy.retiredKeywordPaths))

export default function FeaturesHubPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <Navbar />
      <main>
        <PageHero
          eyebrow="The preservation workspace"
          title={["Every family-photo tool,", "one calm workspace."]}
          lead={<>{POSITIONING.supportingPromise} Credits never expire. Pay once—no subscription required.</>}
          actions={<><Link href="/old-photo-restoration" className={PRIMARY}>Explore restoration <ArrowChip /></Link><Link href="/compare" className={SECONDARY}>Compare tools <ArrowRight className="size-4" /></Link><Link href="/pricing" className={SECONDARY}>Pricing</Link></>}
          note="One credit balance works across every tool. See the exact cost before you start."
        />

        <section className="pb-16 sm:pb-24">
          <div className="mx-auto grid w-full max-w-[1200px] gap-3 px-4 sm:grid-cols-2 sm:gap-4 sm:px-6 lg:grid-cols-3 lg:px-8">
            {FEATURES.map((f) => (
              <article key={f.href} className="group flex flex-col overflow-hidden plate-corners bg-surface-2">
                <Link href={f.href} className="block p-2 outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35 sm:p-2.5">
                  <div className="relative aspect-[16/10] overflow-hidden plate-corners-sm bg-surface">
                    <img src={f.image} alt="" style={{ objectPosition: f.position }} className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035] motion-reduce:transition-none" />
                  </div>
                </Link>
                <div className="flex flex-1 flex-col px-5 pb-6 pt-3 sm:px-6 sm:pb-7">
                  <div className="mb-2 text-[13px] font-medium tabular-nums text-ink-6">{f.cost === 0 ? "Family pack · free to edit" : formatCredits(f.cost)}</div>
                  <h2 className="!text-[20px] !leading-7 text-ink">{f.title}</h2>
                  <p className="bb-copy bb-copy-sm mt-2 flex-1">{f.blurb}</p>
                  <div className="mt-5 flex items-center justify-between gap-4 border-t border-edge/10 pt-4">
                    <Link href={f.href} className="inline-flex items-center gap-1.5 text-[14px] font-medium text-ink underline decoration-edge/25 decoration-dashed underline-offset-4 hover:decoration-edge/60">Learn more <ArrowRight className="size-3.5" /></Link>
                    <Link href={f.dashboard} className="text-[13.5px] font-medium text-ink-5 transition-colors hover:text-ink">Open tool</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="pb-20 sm:pb-28">
          <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="mb-3 text-[14px] font-medium text-ink-6">Specific use cases</div>
              <h2 className="mx-auto max-w-2xl text-balance">Guidance for the photos <span className="text-ink-6">that matter most.</span></h2>
              <p className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">Detailed walkthroughs for the situations people ask about most.</p>
            </div>
            <ul className="mx-auto mt-12 grid max-w-[860px] list-none gap-3 p-0 sm:mt-16">
              {USE_CASE_PAGES.map((p) => <li key={p.href}><Link href={p.href} className="group flex items-center justify-between gap-4 plate-corners bg-surface-2 px-5 py-5 text-[15px] font-medium text-ink transition-colors hover:bg-surface-3 sm:px-6">{p.label}<ArrowRight className="size-4 shrink-0 text-ink-7 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" /></Link></li>)}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
