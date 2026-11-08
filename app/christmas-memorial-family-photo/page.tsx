import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { FAQ } from "@/components/landing/FAQ"
import { SeasonalCtaTracker } from "@/components/analytics/seasonal-cta-tracker"
import { BODY_GAP, COLUMN, PlateCard, QuietLink, SECTION, SectionHead } from "@/components/landing/section-head"
import { ArrowChip, PRIMARY } from "@/components/site/plates"
import { Compare } from "@/components/ui/compare"
import { faqAnswerText } from "@/lib/feature-faqs"
import {
  MEMORIAL_ADVICE_GUIDE,
  MEMORIAL_ANSWER,
  MEMORIAL_BEFORE_YOU_START,
  MEMORIAL_CARD_WORDS,
  MEMORIAL_CTA_HREF,
  MEMORIAL_EXAMPLE,
  MEMORIAL_FAITH_WORDS,
  MEMORIAL_FAQS,
  MEMORIAL_OPENING,
  MEMORIAL_OTHER_WAYS,
  MEMORIAL_PAGE_URL,
  MEMORIAL_PRICE,
  MEMORIAL_PRIVACY,
  MEMORIAL_QUIET_WAYS,
  MEMORIAL_SHARING,
  MEMORIAL_STEPS,
  MEMORIAL_WHAT_IT_IS,
} from "@/lib/christmas-memorial-page"

const TITLE = "Add a Deceased Loved One to a Christmas Photo"
const DESCRIPTION =
  "A gentle way to make a Christmas keepsake that includes someone who has died, using photos you already have. Clearly an AI-made image."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: MEMORIAL_PAGE_URL },
  openGraph: {
    title: `${TITLE} | BringBack`,
    description: DESCRIPTION,
    type: "website",
    url: MEMORIAL_PAGE_URL,
    images: [{ url: MEMORIAL_EXAMPLE.after, alt: MEMORIAL_EXAMPLE.afterAlt }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${TITLE} | BringBack`,
    description: DESCRIPTION,
    images: [MEMORIAL_EXAMPLE.after],
  },
  robots: { index: true, follow: true },
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${MEMORIAL_PAGE_URL}#faq`,
  mainEntity: MEMORIAL_FAQS.map((faq) => ({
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
    { "@type": "ListItem", position: 2, name: "Add a Deceased Loved One to a Photo", item: "https://bringback.pro/features/add-deceased-loved-one-to-photo" },
    { "@type": "ListItem", position: 3, name: "Christmas", item: MEMORIAL_PAGE_URL },
  ],
}

const INLINE_LINK = "font-medium text-primary underline-offset-4 hover:underline"
const NOT_READY_LABEL = "Not ready? Read kind ways to remember someone at Christmas"

export default function Page() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background font-sans text-ink selection:bg-primary selection:text-primary-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <header className="fixed left-0 top-0 z-50 w-full bg-transparent">
        <Navbar />
      </header>

      <SeasonalCtaTracker page="christmas-memorial" />

      <main>
        <section className={`${SECTION} relative overflow-hidden pt-32 sm:pt-40`}>
          <div className={COLUMN}>
            <SectionHead
              as="h1"
              eyebrow="Remembering someone at Christmas"
              title={["A Christmas family picture", "that includes someone you miss."]}
              lead={MEMORIAL_OPENING}
            />
            <div className={`${BODY_GAP} mx-auto max-w-[920px] plate-corners bg-surface-2 p-2 sm:p-2.5`}>
              <div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface">
                <Compare
                  firstImage={MEMORIAL_EXAMPLE.before}
                  secondImage={MEMORIAL_EXAMPLE.after}
                  firstImageAlt={MEMORIAL_EXAMPLE.beforeAlt}
                  secondImageAlt={MEMORIAL_EXAMPLE.afterAlt}
                  firstImageClassName="object-cover"
                  secondImageClassname="object-cover"
                  beforeLabel="Your photo"
                  afterLabel="With them included"
                  className="h-full w-full"
                />
              </div>
            </div>
            <p className="mt-4 text-center text-[14px] text-ink-6">An AI-made example. Your picture will depend on the photos you use.</p>
          </div>
        </section>

        <section id="how-to-include-them" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead title={["How can you include someone", "who has died in a Christmas picture?"]} lead={MEMORIAL_ANSWER} />
          </div>
        </section>

        <section id="before-you-start" className={SECTION}>
          <div className={COLUMN}>
            <div className="mx-auto max-w-[760px] plate-corners bg-surface-2 px-6 py-12 text-center sm:px-12">
              <h2 className="text-ink">Before you start</h2>
              <p className="bb-copy mx-auto mt-4 max-w-xl">{MEMORIAL_BEFORE_YOU_START}</p>
            </div>
          </div>
        </section>

        <section id="three-quiet-ways" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead title={["Three quiet ways", "to include them."]} lead="Only you know what would feel right. The first needs nothing from us." />
            <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-3`}>
              {MEMORIAL_QUIET_WAYS.map((way) => <PlateCard key={way.title} title={way.title} body={way.text} />)}
            </div>
          </div>
        </section>

        <section id="other-ways" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead title={["Other ways to remember them,", "with no AI at all."]} lead="You may not want a picture this year, or at all. These are just as good." />
            <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-4`}>
              {MEMORIAL_OTHER_WAYS.map((way) => <PlateCard key={way.title} title={way.title} body={way.text} />)}
            </div>
            {MEMORIAL_ADVICE_GUIDE ? (
              <div className="mt-8 text-center"><QuietLink href={MEMORIAL_ADVICE_GUIDE}>Read more about remembering someone at Christmas</QuietLink></div>
            ) : null}
          </div>
        </section>

        <section id="how-it-works" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead title={["How the picture", "is made."]} />
            <ol className={`${BODY_GAP} grid list-none gap-3 p-0 sm:gap-4 md:grid-cols-3`}>
              {MEMORIAL_STEPS.map((step, index) => <PlateCard key={step.title} as="li" n={`0${index + 1}`} title={step.title} body={step.text} />)}
            </ol>
            <p className="mt-8 text-center text-[15px] leading-relaxed text-ink-5">
              More on choosing photos:{" "}
              <Link href="/features/add-deceased-loved-one-to-photo" className={INLINE_LINK}>add a deceased loved one to a photo</Link>
              {" "}and{" "}
              <Link href="/old-photo-restoration" className={INLINE_LINK}>restore their photo first</Link>.
            </p>
          </div>
        </section>

        <section id="what-this-is" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead title={["What this is,", "and what it is not."]} />
            <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-3`}>
              <PlateCard title="A picture, not a moment" body={MEMORIAL_WHAT_IT_IS} />
              <PlateCard title="Your photos" body={MEMORIAL_PRIVACY} />
              <PlateCard title="Sharing it" body={MEMORIAL_SHARING} />
            </div>
          </div>
        </section>

        <section id="words-for-a-card" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead title={["Words for a card,", "if you want them."]} lead="Choose what fits you, change them, or use none." />
            <div className={`${BODY_GAP} mx-auto grid max-w-[860px] gap-3 sm:gap-4 md:grid-cols-2`}>
              <div className="plate-corners bg-surface-2 p-6 sm:p-7">
                <ul className="space-y-3">{MEMORIAL_CARD_WORDS.map((line) => <li key={line} className="text-[15.5px] leading-relaxed text-ink">{line}</li>)}</ul>
              </div>
              <div className="plate-corners bg-surface-2 p-6 sm:p-7">
                <h3 className="text-ink">If your family shares a faith</h3>
                <ul className="mt-3 space-y-3">{MEMORIAL_FAITH_WORDS.map((line) => <li key={line} className="text-[15.5px] leading-relaxed text-ink">{line}</li>)}</ul>
              </div>
            </div>
          </div>
        </section>

        <FAQ items={MEMORIAL_FAQS} badge="Questions" title={<>Questions you <span className="text-ink-6">may have.</span></>} subtitle={null} />

        <section id="start" className={SECTION}>
          <div className={COLUMN}>
            <div className="plate-corners bg-surface-2 px-6 py-12 sm:px-10 sm:py-16">
              <SectionHead
                title={["When you're ready,", "if you're ready."]}
                lead={MEMORIAL_PRICE}
                action={
                  <div className="flex flex-col items-center gap-4">
                    <Link href={MEMORIAL_CTA_HREF} className={PRIMARY}><span>Start with a photo you love</span><ArrowChip /></Link>
                    <QuietLink href={MEMORIAL_ADVICE_GUIDE ?? "#other-ways"}>{NOT_READY_LABEL}</QuietLink>
                  </div>
                }
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
