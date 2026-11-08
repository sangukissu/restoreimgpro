import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { FAQ } from "@/components/landing/FAQ"
import { SeasonalCtaTracker } from "@/components/analytics/seasonal-cta-tracker"
import { BODY_GAP, COLUMN, PlateCard, SECTION, SectionHead } from "@/components/landing/section-head"
import { ArrowChip, ON_PLATE, PRIMARY } from "@/components/site/plates"
import { Compare } from "@/components/ui/compare"
import { CopyMessage } from "@/components/ai-christmas-family-photo/copy-message"
import { faqAnswerText } from "@/lib/feature-faqs"
import {
  GIFT_ANSWER,
  GIFT_COLORIZE_LINE,
  GIFT_CTA_HREF,
  GIFT_FAQS,
  GIFT_FINISHING,
  GIFT_LATE_NOTE,
  GIFT_NOTE_PDF,
  GIFT_NOTE_TEXT,
  GIFT_OLD_CHRISTMAS,
  GIFT_PAGE_URL,
  GIFT_PHONE_STEPS,
  GIFT_PHOTO_IDEAS,
  isGiftPostClosed,
} from "@/lib/restore-christmas-gift-page"

// Re-rendered daily so the "post has closed" line appears on its own in December.
export const revalidate = 86400

const TITLE = "Restore an Old Family Photo as a Christmas Gift"
const DESCRIPTION =
  "Turn a faded or damaged family photo into a gift for a parent or grandparent. Compare it with the original, then print it or send it. Pay once."
const HERO_AFTER = "/torn-restored.webp"
const HERO_ALT = "Restored portrait of a couple from an old damaged family photo"

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: GIFT_PAGE_URL },
  openGraph: {
    title: `${TITLE} | BringBack`,
    description: DESCRIPTION,
    type: "website",
    url: GIFT_PAGE_URL,
    images: [{ url: HERO_AFTER, alt: HERO_ALT }],
  },
  robots: { index: true, follow: true },
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${GIFT_PAGE_URL}#faq`,
  mainEntity: GIFT_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faqAnswerText(faq.answer) },
  })),
}

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://bringback.pro" },
    { "@type": "ListItem", position: 2, name: "Old Photo Restoration", item: "https://bringback.pro/old-photo-restoration" },
    { "@type": "ListItem", position: 3, name: "Christmas Gift", item: GIFT_PAGE_URL },
  ],
}

const INLINE_LINK = "font-medium text-primary underline-offset-4 hover:underline"

function RestoreButton() {
  return <Link href={GIFT_CTA_HREF} className={PRIMARY}><span>Restore the photo</span><ArrowChip /></Link>
}

export default function Page() {
  const postClosed = isGiftPostClosed(new Date())

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background font-sans text-ink selection:bg-primary selection:text-primary-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <header className="fixed left-0 top-0 z-50 w-full bg-transparent">
        <Navbar />
      </header>

      <SeasonalCtaTracker page="christmas-restore-gift" />

      <main>
        <section className={`${SECTION} relative overflow-hidden pt-32 sm:pt-40`}>
          <div className={COLUMN}>
            <SectionHead
              as="h1"
              eyebrow="A Christmas gift"
              title={["Restore an old family photo", "as a Christmas gift."]}
              lead="A faded picture from a drawer can be the gift a parent or grandparent keeps. Restore it, check it against the original, then frame it or send it."
              action={<RestoreButton />}
            />
            <div className={`${BODY_GAP} mx-auto max-w-[920px] plate-corners bg-surface-2 p-2 sm:p-2.5`}>
              <div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface">
                <Compare
                  firstImage="/torn.webp"
                  secondImage={HERO_AFTER}
                  firstImageAlt="Old sepia portrait of a couple with tears and creases"
                  secondImageAlt={HERO_ALT}
                  firstImageClassName="object-cover"
                  secondImageClassname="object-cover"
                  className="h-full w-full"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="how-to-give-a-restored-photo" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead title={["How do you give", "a restored photo at Christmas?"]} lead={GIFT_ANSWER} />
            {postClosed ? <p className="mx-auto mt-6 max-w-xl text-center text-[16px] font-medium leading-[1.6] text-ink">{GIFT_LATE_NOTE}</p> : null}
          </div>
        </section>

        <section id="best-photos-to-give" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead title={["The photos that", "make the best gifts."]} lead="Look for the picture with the fewest copies and the most feeling." />
            <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-4`}>
              {GIFT_PHOTO_IDEAS.map((idea) => <PlateCard key={idea.title} title={idea.title} body={idea.text} />)}
            </div>
          </div>
        </section>

        <section id="old-christmas-photos" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead title={["Old Christmas photos", "are worth finding too."]} lead="A childhood Christmas is a lovely thing to hand back to someone at Christmas." />
            <div className={`${BODY_GAP} mx-auto grid max-w-[860px] gap-3 sm:gap-4 md:grid-cols-2`}>
              {GIFT_OLD_CHRISTMAS.map((item) => <PlateCard key={item.title} title={item.title} body={item.text} />)}
            </div>
          </div>
        </section>

        <section id="photograph-a-print" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead title={["No scanner?", "Use your phone."]} />
            <ol className={`${BODY_GAP} grid list-none gap-3 p-0 sm:gap-4 md:grid-cols-3`}>
              {GIFT_PHONE_STEPS.map((step, index) => <PlateCard key={step.title} as="li" n={`0${index + 1}`} title={step.title} body={step.text} />)}
            </ol>
            <p className="mt-8 text-center text-[15px] leading-relaxed text-ink-5">
              Have a scanner, or a fragile print? Read <Link href="/guides/scan-family-photos-safely" className={INLINE_LINK}>how to scan family photos safely</Link>.
            </p>
          </div>
        </section>

        <section id="restore-then-colorize" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead title={["Restore first,", "then add colour if you want it."]} lead={GIFT_COLORIZE_LINE} />
            <div className={`${BODY_GAP} mx-auto max-w-[920px] plate-corners bg-surface-2 p-2 sm:p-2.5`}>
              <div className="relative aspect-[3/2] overflow-hidden plate-corners-sm bg-surface">
                <Compare
                  firstImage="/historical-wedding-photo.webp"
                  secondImage="/historical-wedding-photo-colorized.webp"
                  firstImageAlt="Black-and-white wedding portrait from around 1900"
                  secondImageAlt="The same wedding portrait after colorizing"
                  firstImageClassName="object-cover"
                  secondImageClassname="object-cover"
                  beforeLabel="Original"
                  afterLabel="Colorized"
                  className="h-full w-full"
                />
              </div>
            </div>
            <p className="mt-6 text-center text-[15px] leading-relaxed text-ink-5">
              See how <Link href="/colorize-photos" className={INLINE_LINK}>colorizing old photos</Link> works.
            </p>
          </div>
        </section>

        <section id="finish-the-gift" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead title={["Check it, print it,", "and write the note."]} />
            <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-2`}>
              {GIFT_FINISHING.map((item) => <PlateCard key={item.title} title={item.title} body={item.text} />)}
            </div>
            <div className="mt-3 plate-corners bg-surface-2 p-6 sm:mt-4 sm:p-7">
              <h3 className="text-ink">A note to tuck in with it</h3>
              <p className="bb-copy mt-2">Print ours and sign it by hand, or copy the words into your own card.</p>
              <div className="mt-4"><a href={GIFT_NOTE_PDF} target="_blank" rel="noopener" className={ON_PLATE}>Open the printable note (PDF)</a></div>
              <div className="mt-4"><CopyMessage message={GIFT_NOTE_TEXT} label="Words for your own card" /></div>
            </div>
          </div>
        </section>

        <FAQ items={GIFT_FAQS} badge="FAQ" title={<>Questions about <span className="text-ink-6">a restored photo gift.</span></>} subtitle={null} />

        <section id="restore-your-photo" className={SECTION}>
          <div className={COLUMN}>
            <div className="plate-corners bg-surface-2 px-6 py-12 sm:px-10 sm:py-16">
              <SectionHead title={["Find the photo.", "We'll help with the rest."]} lead="One payment. Nothing renews." action={<RestoreButton />} />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
