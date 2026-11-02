import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { PageHero } from "@/components/site/page-hero"
import { INLINE_LINK } from "@/components/site/plates"
import { POSITIONING, BRAND } from "@/lib/site-copy"

export const metadata: Metadata = {
  title: "About BringBack — family photo preservation",
  description: "BringBack is a family-photo preservation workspace: restore damage, reunite people, add subtle motion, and keep stories private. Pay once — no subscription.",
  alternates: { canonical: "/about" },
  openGraph: { title: "About BringBack", description: POSITIONING.supportingPromise, url: "https://bringback.pro/about", type: "website" },
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <Navbar />
      <main>
        <PageHero eyebrow="About BringBack" title={["Built for the people", "you never want to forget."]} lead={POSITIONING.category} note="Preservation first. Realistic reconstruction. No invented testimonials." />
        <div className="mx-auto w-full max-w-[1200px] px-4 pb-20 sm:px-6 sm:pb-28 lg:px-8">
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            <section className="plate-corners bg-surface-2 p-6 sm:p-8">
              <div className="mb-5 text-[13px] font-medium text-ink-6">01 · Our purpose</div>
              <h2 className="!text-[26px] !leading-8">What we build</h2>
              <p className="bb-copy mt-4">{POSITIONING.publicPromise} {POSITIONING.supportingPromise}</p>
            </section>
            <section className="plate-corners bg-surface-2 p-6 sm:p-8">
              <div className="mb-5 text-[13px] font-medium text-ink-6">02 · Our people</div>
              <h2 className="!text-[26px] !leading-8">Who it is for</h2>
              <p className="bb-copy mt-4">Family archivists and gift-makers: adult children preserving parents&apos; photos, genealogy hobbyists, memorial and reunion projects, and anyone with a box of fragile prints. The central fear we design for is not megapixels—it is <em>&quot;Will this tool change the person I remember?&quot;</em></p>
            </section>
          </div>
          <div className="mt-3 grid gap-3 sm:mt-4 sm:grid-cols-3 sm:gap-4">
            <section className="plate-corners bg-surface-2 p-6 sm:p-7">
              <h2 className="!text-[22px] !leading-7">How we price</h2>
              <p className="bb-copy bb-copy-sm mt-3">Pay-once credit packs starting at <span className="tabular-nums">$4.99</span>. No forced subscription. Credits never expire. Exact feature costs are listed on <Link href="/pricing" className={INLINE_LINK}>Pricing</Link>.</p>
            </section>
            <section className="plate-corners bg-surface-2 p-6 sm:p-7">
              <h2 className="!text-[22px] !leading-7">Trust &amp; reviews</h2>
              <p className="bb-copy bb-copy-sm mt-3">We do not invent star ratings or user counts on marketing pages. Public third-party reviews may appear on <a href={BRAND.trustpilot} className={INLINE_LINK} target="_blank" rel="noopener noreferrer">Trustpilot</a>. See our <Link href="/editorial-policy" className={INLINE_LINK}>editorial policy</Link>, <Link href="/methodology" className={INLINE_LINK}>methodology</Link>, and <Link href="/restoration-benchmark" className={INLINE_LINK}>restoration benchmark</Link>.</p>
            </section>
            <section className="plate-corners bg-surface-2 p-6 sm:p-7">
              <h2 className="!text-[22px] !leading-7">Contact</h2>
              <p className="bb-copy bb-copy-sm mt-3">Questions about a photo, an order, or how BringBack works? Email <a href={`mailto:${BRAND.supportEmail}`} className={INLINE_LINK}>{BRAND.supportEmail}</a>.</p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
