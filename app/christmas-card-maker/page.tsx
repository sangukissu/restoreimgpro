import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { FAQ } from "@/components/landing/FAQ"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { ArrowChip, PRIMARY } from "@/components/site/plates"
import { CardStudioLoader } from "@/components/christmas-card/studio-loader"
import { catalogEntry, cardPreviewSrc } from "@/lib/christmas-card/catalog"
import {
  CARD_FAQS,
  CARD_MAKER_ANSWER,
  CARD_MAKER_DESCRIPTION,
  CARD_MAKER_TITLE,
  CARD_MAKER_URL,
  CARD_OCCASIONS,
  CARD_STEPS,
} from "@/lib/christmas-card/seo-copy"
import { faqAnswerText } from "@/lib/feature-faqs"

/**
 * The owner is testing this page before it goes public. To launch: set this to true,
 * add the URL to app/sitemap.ts, and link to it from the Christmas page and footer.
 */
const OPEN_TO_SEARCH = false

export const metadata: Metadata = {
  title: CARD_MAKER_TITLE,
  description: CARD_MAKER_DESCRIPTION,
  alternates: { canonical: CARD_MAKER_URL },
  robots: { index: OPEN_TO_SEARCH, follow: OPEN_TO_SEARCH },
  openGraph: {
    title: `${CARD_MAKER_TITLE} | BringBack`,
    description: CARD_MAKER_DESCRIPTION,
    type: "website",
    url: CARD_MAKER_URL,
    images: [{ url: "/christmas-cards/og.jpg", width: 1200, height: 630, alt: "Christmas cards made from family photos" }],
  },
}

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${CARD_MAKER_URL}#app`,
    name: "BringBack Christmas Card Maker",
    description: CARD_MAKER_DESCRIPTION,
    url: CARD_MAKER_URL,
    applicationCategory: "DesignApplication",
    operatingSystem: "Web",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${CARD_MAKER_URL}#faq`,
    mainEntity: CARD_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faqAnswerText(faq.answer) },
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://bringback.pro" },
      { "@type": "ListItem", position: 2, name: "Christmas Card Maker", item: CARD_MAKER_URL },
    ],
  },
]

export default function ChristmasCardMakerPage() {
  return (
    <div className="relative min-h-screen bg-background font-sans text-ink selection:bg-primary selection:text-primary-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <header className="fixed left-0 top-0 z-50 w-full bg-transparent">
        <Navbar />
      </header>

      <main>
        <section className="w-full px-0 pb-6 pt-28 sm:pb-9 sm:pt-36">
          <div className={COLUMN}>
            <SectionHead
              as="h1"
              layout="center"
              eyebrow="Free Christmas card maker"
              title={["Make a Christmas card", "from your own family photo."]}
              lead="Add one photo and see your family on 17 original designs. Change the words, then print it or send it on WhatsApp. It's free, with no sign-up."
            />
          </div>
        </section>

        <CardStudioLoader />

        <section id="how-it-works" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead layout="center" eyebrow="How it works" title={["From one photo", "to a card in the post."]} lead={CARD_MAKER_ANSWER} />
            <ol className={`${BODY_GAP} m-0 grid list-none grid-cols-1 gap-3 p-0 sm:gap-4 md:grid-cols-3`}>
              {CARD_STEPS.map((step, index) => (
                <li key={step.title} className="plate-corners bg-surface-2 p-2 sm:p-2.5">
                  <div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface">
                    <Image src={step.image} alt={step.alt} fill sizes="(max-width: 768px) 92vw, 380px" className="object-cover" />
                  </div>
                  <div className="px-4 pb-5 pt-5">
                    <div className="mb-2 text-[13px] tabular-nums text-ink-7">0{index + 1}</div>
                    <h3>{step.title}</h3>
                    <p className="bb-copy bb-copy-sm mt-2.5">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="christmas-card-ideas" className={SECTION}>
          <div className={COLUMN}>
            <SectionHead
              layout="center"
              eyebrow="Christmas card ideas"
              title={["A card for the Christmas", "you're actually having."]}
              lead="Most Christmas cards assume everyone is home, it's snowing and nobody is missing. These are made for how families really are."
            />
            <ul className={`${BODY_GAP} m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3`}>
              {CARD_OCCASIONS.map((occasion) => {
                const card = catalogEntry(occasion.id)
                return (
                  <li key={occasion.id} className="plate-corners bg-surface-2 p-2 sm:p-2.5">
                    <div className="flex justify-center overflow-hidden plate-corners-sm bg-surface px-10 py-8">
                      <Image
                        src={cardPreviewSrc(occasion.id)}
                        alt={`${card.name} Christmas card`}
                        width={720}
                        height={1008}
                        sizes="(max-width: 640px) 70vw, 280px"
                        className="h-auto w-full max-w-[250px] rounded-[4px] shadow-[0_14px_30px_-12px_rgba(30,20,10,0.45)]"
                      />
                    </div>
                    <div className="px-4 pb-5 pt-5">
                      <h3>{occasion.title}</h3>
                      <p className="bb-copy bb-copy-sm mt-2.5">{occasion.text}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>

        <FAQ
          items={CARD_FAQS}
          badge="FAQ"
          title={<>Questions about <span className="text-ink-6">your Christmas card.</span></>}
          subtitle="Printing, privacy, photos and what it costs."
        />

        <section className={SECTION}>
          <div className={COLUMN}>
            <div className="plate-corners bg-surface-2 px-6 py-12 sm:px-10 sm:py-16">
              <SectionHead
                layout="center"
                eyebrow="Christmas family photo"
                title={["Not everyone", "in the same photo?"]}
                lead="Collect one photo from each person and BringBack creates one Christmas family photo with everybody in it. Then put it on your card."
                action={
                  <div className="flex justify-center">
                    <Link href="/ai-christmas-family-photo" className={PRIMARY}>
                      <span>Make a family photo</span>
                      <ArrowChip />
                    </Link>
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
