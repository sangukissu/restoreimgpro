import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { FAQ } from "@/components/landing/FAQ"
import { SeasonalCtaTracker } from "@/components/analytics/seasonal-cta-tracker"
import { BODY_GAP, CARD_VISUAL, COLUMN, PlateCard, QuietLink, SECTION, SectionHead } from "@/components/landing/section-head"
import { ArrowChip, ON_PLATE, PRIMARY } from "@/components/site/plates"
import { CompareVisual, PhotoVisual } from "@/components/site/photo-plate"
import { faqAnswerText } from "@/lib/feature-faqs"
import Image from "next/image"
import {
  MEMORIAL_ANSWER,
  MEMORIAL_BEFORE_YOU_START,
  MEMORIAL_CARD_HREF,
  MEMORIAL_CARD_WORDS,
  MEMORIAL_CONSIDER,
  MEMORIAL_CTA_HREF,
  MEMORIAL_EXAMPLE,
  MEMORIAL_FAQS,
  MEMORIAL_GUIDE_HREF,
  MEMORIAL_KEEPSAKES,
  MEMORIAL_NO_GROUP,
  MEMORIAL_OTHER_WAYS,
  MEMORIAL_PAGE_URL,
  MEMORIAL_PHOTO_TIPS,
  MEMORIAL_PORTRAIT_HREF,
  MEMORIAL_PRICE,
  MEMORIAL_RESTORE_TIP,
  MEMORIAL_STEPS,
  MEMORIAL_WAYS,
} from "@/lib/christmas-memorial-page"

const TITLE = "Add a Deceased Loved One to a Christmas Photo"
const DESCRIPTION =
  "Add a deceased loved one to your Christmas family photo, using pictures you already have. A gentle, clearly AI-made keepsake. Pay once, from $4.99."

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

function StartButton({ label = "Add them to a photo" }: { label?: string }) {
  return (
    <Link href={MEMORIAL_CTA_HREF} className={PRIMARY}>
      <span>{label}</span>
      <ArrowChip />
    </Link>
  )
}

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
              title={["Add a deceased loved one", "to your Christmas family photo."]}
              lead="The first Christmas without someone can be very hard, and so can the tenth. If it would mean something to have them in this year's picture, you can make one from photos you already have."
              action={<StartButton />}
            />
            <div className={`${BODY_GAP} mx-auto max-w-[980px] plate-corners bg-surface-2 p-2 sm:p-2.5`}>
              <CompareVisual
                before={MEMORIAL_EXAMPLE.before}
                after={MEMORIAL_EXAMPLE.after}
                beforeAlt={MEMORIAL_EXAMPLE.beforeAlt}
                afterAlt={MEMORIAL_EXAMPLE.afterAlt}
                beforeLabel="Your photo"
                afterLabel="With her included"
              />
            </div>
            <div className="mt-4 text-center text-[14px] text-ink-6">An AI-made example. Your picture will depend on the photos you use.</div>
          </div>
        </section>

        <section id="how-to-include-them" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead eyebrow="How it works" title={["Three steps to include them", "in this year's Christmas photo."]} lead={MEMORIAL_ANSWER} />
            <ol className={`${BODY_GAP} m-0 grid list-none gap-3 p-0 sm:gap-4 md:grid-cols-3`}>
              {MEMORIAL_STEPS.map((step, index) => (
                <PlateCard
                  key={step.title}
                  as="li"
                  n={`0${index + 1}`}
                  title={step.title}
                  body={step.text}
                  visual={<PhotoVisual src={step.image} alt={step.alt} position={"position" in step ? step.position : undefined} />}
                />
              ))}
            </ol>
            <div className="mt-8 flex justify-center">
              <QuietLink href={MEMORIAL_GUIDE_HREF}>Read the full step-by-step guide</QuietLink>
            </div>
          </div>
        </section>

        <section id="ways-to-include-them" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead eyebrow="Where they belong" title={["Where to place them", "so it looks natural."]} lead="Only you know what would feel right. The last one needs nothing from us." />
            <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-3`}>
              {MEMORIAL_WAYS.map((way) => (
                <PlateCard key={way.title} title={way.title} body={way.text} visual={<PhotoVisual src={way.image} alt={way.alt} />} />
              ))}
            </div>
          </div>
        </section>

        <section id="choosing-their-photo" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead eyebrow="Choosing their photo" title={["Which photo of them", "gives the best result?"]} lead="The photo you choose matters more than anything else. It doesn't need to be recent or perfect." />
            <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-3`}>
              {MEMORIAL_PHOTO_TIPS.map((tip) => (
                <PlateCard key={tip.title} title={tip.title} body={tip.text} visual={<PhotoVisual src={tip.image} alt={tip.alt} position={tip.position} />} />
              ))}
              <PlateCard
                title={MEMORIAL_RESTORE_TIP.title}
                body={MEMORIAL_RESTORE_TIP.text}
                visual={
                  <CompareVisual
                    before={MEMORIAL_RESTORE_TIP.before}
                    after={MEMORIAL_RESTORE_TIP.after}
                    beforeAlt={MEMORIAL_RESTORE_TIP.beforeAlt}
                    afterAlt={MEMORIAL_RESTORE_TIP.afterAlt}
                  />
                }
                footer={<QuietLink href="/old-photo-restoration">Restore their photo first</QuietLink>}
              />
            </div>
          </div>
        </section>

        <section id="no-photo-together" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead eyebrow="No group photo?" title={["Your family isn't", "in one photo this year?"]} />
            <div className={`${BODY_GAP} mx-auto max-w-[980px]`}>
              <PlateCard
                title={MEMORIAL_NO_GROUP.title}
                body={MEMORIAL_NO_GROUP.text}
                visual={<PhotoVisual src={MEMORIAL_NO_GROUP.image} alt={MEMORIAL_NO_GROUP.alt} sizes="(max-width: 1024px) 92vw, 960px" aspect="aspect-[16/10]" position="50% 30%" />}
                footer={
                  <Link href={MEMORIAL_PORTRAIT_HREF} className={ON_PLATE}>
                    Make a family portrait
                  </Link>
                }
              />
            </div>
          </div>
        </section>

        <section id="christmas-keepsakes" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead eyebrow="After you've made it" title={["Turn the picture", "into a Christmas keepsake."]} lead="You download one image file, then use it however you like. We don't print or post anything ourselves." />
            <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-3`}>
              {MEMORIAL_KEEPSAKES.map((item) => (
                <PlateCard
                  key={item.title}
                  title={item.title}
                  body={item.text}
                  visual={
                    "isCard" in item ? (
                      <div className={`${CARD_VISUAL} flex aspect-[4/3] items-center justify-center py-4`}>
                        <Image src={item.image} alt={item.alt} width={720} height={1008} sizes="170px" className="h-full w-auto rounded-[3px] shadow-[0_14px_30px_-12px_rgba(30,20,10,0.45)]" />
                      </div>
                    ) : (
                      <PhotoVisual src={item.image} alt={item.alt} />
                    )
                  }
                  footer={"href" in item ? <QuietLink href={item.href}>{item.linkLabel}</QuietLink> : undefined}
                />
              ))}
            </div>
          </div>
        </section>

        <section id="before-you-start" className={SECTION}>
          <div className={COLUMN}>
            <div className="plate-corners bg-surface-2 px-6 py-12 sm:px-12 sm:py-16">
              <div className="mx-auto max-w-2xl text-center">
                <h2 className="text-balance text-ink">Before you start</h2>
                <p className="bb-copy mx-auto mt-4 max-w-xl">{MEMORIAL_BEFORE_YOU_START}</p>
              </div>
              <div className="mx-auto mt-10 grid max-w-[980px] gap-8 sm:mt-12 md:grid-cols-3">
                {MEMORIAL_CONSIDER.map((item) => (
                  <div key={item.title}>
                    <h3 className="text-ink">{item.title}</h3>
                    <p className="bb-copy bb-copy-sm mt-2">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="other-ways" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead eyebrow="Without AI" title={["Other ways to remember them", "at Christmas."]} lead="You may not want a picture this year, or at all. These are just as good." />
            <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-4`}>
              {MEMORIAL_OTHER_WAYS.map((way) => (
                <PlateCard key={way.title} title={way.title} body={way.text} visual={<PhotoVisual src={way.image} alt={way.alt} sizes="(max-width: 768px) 92vw, 280px" />} />
              ))}
            </div>
          </div>
        </section>

        <section id="words-for-a-card" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead eyebrow="In loving memory" title={["Words for a card,", "if you want them."]} lead="Choose what fits you, change them, or use none." />
            <ul className={`${BODY_GAP} mx-auto grid max-w-[860px] list-none gap-3 p-0 sm:grid-cols-2 sm:gap-4`}>
              {MEMORIAL_CARD_WORDS.map((line) => (
                <li key={line} className="plate-corners bg-surface-2 px-6 py-5 text-center text-[16px] leading-[1.5] text-ink">
                  {line}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex justify-center">
              <QuietLink href={MEMORIAL_CARD_HREF}>Put them on a free Christmas card</QuietLink>
            </div>
          </div>
        </section>

        <FAQ items={MEMORIAL_FAQS} badge="Questions" title={<>Questions you <span className="text-ink-6">may have.</span></>} subtitle={null} />

        <section id="start" className={SECTION}>
          <div className={COLUMN}>
            <div className="plate-corners bg-surface-2 px-6 py-12 sm:px-10 sm:py-16">
              <SectionHead
                eyebrow="When you're ready"
                title={["Include them", "in this year's picture."]}
                lead={MEMORIAL_PRICE}
                action={
                  <div className="flex flex-col items-center gap-4">
                    <StartButton label="Start with a photo you love" />
                    <QuietLink href="#other-ways">Not ready? See other ways to remember them</QuietLink>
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
