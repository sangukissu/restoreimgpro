import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { FAQ } from "@/components/landing/FAQ"
import { SeasonalCtaTracker } from "@/components/analytics/seasonal-cta-tracker"
import { BODY_GAP, CARD_VISUAL, COLUMN, PlateCard, QuietLink, SECTION, SectionHead } from "@/components/landing/section-head"
import { ArrowChip, ON_PLATE, PRIMARY } from "@/components/site/plates"
import { CompareVisual, PhotoVisual } from "@/components/site/photo-plate"
import { CopyMessage } from "@/components/ai-christmas-family-photo/copy-message"
import { faqAnswerText } from "@/lib/feature-faqs"
import {
  GIFT_ANSWER,
  GIFT_COLORIZE,
  GIFT_COST,
  GIFT_CTA_HREF,
  GIFT_FAQS,
  GIFT_FRAME,
  GIFT_HERO,
  GIFT_IDEAS,
  GIFT_LATE,
  GIFT_LATE_NOTE,
  GIFT_NOTE_PDF,
  GIFT_NOTE_TEXT,
  GIFT_OLD_CHRISTMAS,
  GIFT_PAGE_URL,
  GIFT_PHONE_STEPS,
  GIFT_STEPS,
  isGiftPostClosed,
} from "@/lib/restore-christmas-gift-page"

// Re-rendered daily so the "post has closed" line appears on its own in December.
export const revalidate = 86400

const TITLE = "Restore an Old Family Photo as a Christmas Gift"
const DESCRIPTION =
  "Turn a faded or damaged family photo into a Christmas gift for a parent or grandparent. Restore it in a minute, then print, frame or send it. Pay once, from $4.99."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: GIFT_PAGE_URL },
  openGraph: {
    title: `${TITLE} | BringBack`,
    description: DESCRIPTION,
    type: "website",
    url: GIFT_PAGE_URL,
    images: [{ url: GIFT_HERO.after, alt: GIFT_HERO.afterAlt }],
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

const INLINE_LINK = "font-medium text-ink underline decoration-edge/25 decoration-dashed underline-offset-4 hover:decoration-edge/60"

function RestoreButton() {
  return (
    <Link href={GIFT_CTA_HREF} className={PRIMARY}>
      <span>Restore the photo</span>
      <ArrowChip />
    </Link>
  )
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
              eyebrow="A Christmas gift nobody else will give"
              title={["Restore an old family photo", "as a Christmas gift."]}
              lead="The cracked picture in a drawer can be the present a parent or grandparent keeps out all year. Restore it in about a minute, then frame it or send it."
              action={<RestoreButton />}
            />
            <div className={`${BODY_GAP} mx-auto max-w-[980px] plate-corners bg-surface-2 p-2 sm:p-2.5`}>
              <CompareVisual before={GIFT_HERO.before} after={GIFT_HERO.after} beforeAlt={GIFT_HERO.beforeAlt} afterAlt={GIFT_HERO.afterAlt} />
            </div>
            <div className="mt-4 text-center text-[14px] text-ink-6">AI-made examples. Your result will depend on the photo you use.</div>
            {postClosed ? <div className="mx-auto mt-6 max-w-xl text-center text-[16px] font-medium leading-[1.6] text-ink">{GIFT_LATE_NOTE}</div> : null}
          </div>
        </section>

        <section id="how-to-give-a-restored-photo" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead eyebrow="How it works" title={["How to give a restored photo", "at Christmas."]} lead={GIFT_ANSWER} />
            <ol className={`${BODY_GAP} m-0 grid list-none gap-3 p-0 sm:gap-4 md:grid-cols-3`}>
              <PlateCard as="li" n="01" title={GIFT_STEPS.find.title} body={GIFT_STEPS.find.text} visual={<PhotoVisual src={GIFT_STEPS.find.image} alt={GIFT_STEPS.find.alt} />} />
              <PlateCard
                as="li"
                n="02"
                title={GIFT_STEPS.restore.title}
                body={GIFT_STEPS.restore.text}
                visual={<CompareVisual before={GIFT_STEPS.restore.before} after={GIFT_STEPS.restore.after} beforeAlt={GIFT_STEPS.restore.beforeAlt} afterAlt={GIFT_STEPS.restore.afterAlt} />}
              />
              <PlateCard as="li" n="03" title={GIFT_STEPS.give.title} body={GIFT_STEPS.give.text} visual={<PhotoVisual src={GIFT_STEPS.give.image} alt={GIFT_STEPS.give.alt} />} />
            </ol>
          </div>
        </section>

        <section id="best-photos-to-give" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead eyebrow="Gift ideas" title={["Restored photo gifts", "for the people you love."]} lead="Look for the picture with the fewest copies and the most feeling. Drag the line on each one." />
            <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-2`}>
              {GIFT_IDEAS.map((idea) => (
                <PlateCard
                  key={idea.title}
                  title={idea.title}
                  body={idea.text}
                  visual={<CompareVisual before={idea.before} after={idea.after} beforeAlt={idea.beforeAlt} afterAlt={idea.afterAlt} />}
                />
              ))}
            </div>
          </div>
        </section>

        <section id="old-christmas-photos" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead eyebrow="Old Christmas photos" title={["A childhood Christmas,", "in the colours it really was."]} lead="There's something lovely about handing someone a Christmas morning from fifty years ago, at Christmas." />
            <div className={`${BODY_GAP} mx-auto max-w-[980px] overflow-hidden plate-corners bg-surface-2`}>
              <div className="p-2 sm:p-2.5">
                <CompareVisual before={GIFT_OLD_CHRISTMAS.before} after={GIFT_OLD_CHRISTMAS.after} beforeAlt={GIFT_OLD_CHRISTMAS.beforeAlt} afterAlt={GIFT_OLD_CHRISTMAS.afterAlt} />
              </div>
              <div className="grid gap-6 px-5 pb-7 pt-4 sm:px-6 md:grid-cols-2">
                {GIFT_OLD_CHRISTMAS.points.map((point) => (
                  <div key={point.title}>
                    <h3 className="text-ink">{point.title}</h3>
                    <p className="bb-copy bb-copy-sm mt-2">{point.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="photograph-a-print" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead eyebrow="No scanner needed" title={["Don't have a scanner?", "Use your phone."]} lead="You can often do this without the person noticing the photo has left its album." />
            <ol className={`${BODY_GAP} m-0 grid list-none gap-3 p-0 sm:gap-4 md:grid-cols-3`}>
              {GIFT_PHONE_STEPS.map((step, index) => (
                <PlateCard key={step.title} as="li" n={`0${index + 1}`} title={step.title} body={step.text} visual={<PhotoVisual src={step.image} alt={step.alt} />} />
              ))}
            </ol>
            <div className="mt-8 text-center text-[15px] leading-relaxed text-ink-5">
              Have a scanner, or a fragile print? Read <Link href="/guides/scan-family-photos-safely" className={INLINE_LINK}>how to scan family photos safely</Link>.
            </div>
          </div>
        </section>

        <section id="restore-then-colorize" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead eyebrow="Colour" title={["Black and white,", "or the colours they remember."]} lead={GIFT_COLORIZE.line} />
            <div className={`${BODY_GAP} mx-auto max-w-[980px] plate-corners bg-surface-2 p-2 sm:p-2.5`}>
              <CompareVisual before={GIFT_COLORIZE.before} after={GIFT_COLORIZE.after} beforeAlt={GIFT_COLORIZE.beforeAlt} afterAlt={GIFT_COLORIZE.afterAlt} beforeLabel="Original" afterLabel="Colorized" />
            </div>
            <div className="mt-8 flex justify-center">
              <QuietLink href="/colorize-photos">See how colorizing works</QuietLink>
            </div>
          </div>
        </section>

        <section id="finish-the-gift" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead eyebrow="The finishing touches" title={["Frame it,", "and write the note."]} />
            <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-2`}>
              <PlateCard title={GIFT_FRAME.title} body={GIFT_FRAME.text} visual={<PhotoVisual src={GIFT_FRAME.image} alt={GIFT_FRAME.alt} sizes="(max-width: 768px) 92vw, 580px" />} />
              <PlateCard
                title="A note to tuck in with it"
                body="Print ours and sign it by hand, or copy the words into your own card. A line about where you found the photo means a lot."
                visual={
                  <div className={`${CARD_VISUAL} grid aspect-[4/3] place-items-center bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_7%,transparent)_1px,transparent_1.4px)] bg-[length:12px_12px] px-8`}>
                    <div className="w-full max-w-[320px] rounded-[4px] bg-white px-7 py-9 text-center text-[17px] leading-[1.55] text-[#3b3530] shadow-[0_18px_36px_-16px_rgb(38_36_34/0.5),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                      {GIFT_NOTE_TEXT}
                    </div>
                  </div>
                }
                footer={
                  <div className="flex flex-col items-start gap-4">
                    <a href={GIFT_NOTE_PDF} target="_blank" rel="noopener" className={ON_PLATE}>Open the printable note (PDF)</a>
                    <CopyMessage message={GIFT_NOTE_TEXT} label="Words for your own card" />
                  </div>
                }
              />
            </div>
          </div>
        </section>

        <section id="last-minute-gift" className={SECTION}>
          <div className={COLUMN}>
            <div className="plate-corners bg-surface-2 px-6 py-12 sm:px-10 sm:py-16">
              <SectionHead
                eyebrow="Last-minute Christmas gift"
                title={GIFT_LATE.title}
                lead={GIFT_LATE.text}
                action={
                  <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
                    <QuietLink href="/christmas-card-maker">Or put it on a free Christmas card</QuietLink>
                    <QuietLink href="/ai-photo-animation">Or animate the restored portrait for a digital frame</QuietLink>
                  </div>
                }
              />
            </div>
          </div>
        </section>

        <FAQ items={GIFT_FAQS} badge="FAQ" title={<>Questions about <span className="text-ink-6">a restored photo gift.</span></>} subtitle={null} />

        <section id="restore-your-photo" className={SECTION}>
          <div className={COLUMN}>
            <div className="plate-corners bg-surface-2 px-6 py-12 sm:px-10 sm:py-16">
              <SectionHead eyebrow="Start with one photo" title={["Find the photo.", "We'll help with the rest."]} lead={GIFT_COST} action={<RestoreButton />} />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
