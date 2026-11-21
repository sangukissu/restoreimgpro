import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { FAQ } from "@/components/landing/FAQ"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { ArrowChip, PRIMARY, SECONDARY } from "@/components/site/plates"
import { faqAnswerText, type FAQItem } from "@/lib/feature-faqs"
import { FEATURE_CREDIT_COSTS, PRO_PLAN } from "@/lib/pricing"
import { SANTA_CAMERA_PAGE_URL, SANTA_CAMERA_PATH, isSantaSeasonOpen } from "@/lib/santa-camera"

// Season-dependent copy (open / closed), so render on request rather than once at build.
export const dynamic = "force-dynamic"

const COST = FEATURE_CREDIT_COSTS.santaCamera.credits
const TITLE = "Santa Caught on Camera in Your Own Living Room"
const DESCRIPTION =
  "Turn one photo of your room into an 8-second night-vision security camera video of Santa leaving a gift by your tree. Your real room, nothing added. Ready in about a minute."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "santa caught on camera",
    "santa caught on camera in my house",
    "santa security camera footage",
    "santa cam video of my house",
    "proof santa was here",
  ],
  alternates: { canonical: SANTA_CAMERA_PAGE_URL },
  openGraph: {
    title: `${TITLE} | BringBack`,
    description: DESCRIPTION,
    type: "website",
    url: SANTA_CAMERA_PAGE_URL,
    images: [{ url: "/santa-camera/living-room-after.webp", alt: "Night-vision camera frame of a living room with Santa by the tree" }],
  },
  robots: { index: true, follow: true },
}

const FAQS: FAQItem[] = [
  {
    question: "Is this real camera footage?",
    answer:
      "No. It's made with AI from your photo, for parents. Your children see Santa in their own room, on what looks like a home security camera.",
  },
  {
    question: "Do I need a security camera?",
    answer: "No. One phone photo of the room is all it needs.",
  },
  {
    question: "Will it change my room?",
    answer:
      "Only the lighting: it becomes night vision. Your furniture, tree and decorations stay where they are, and nothing is added. Santa comes in through a doorway or from the edge of the picture that's already there.",
  },
  {
    question: "What photo works best?",
    answer: [
      "Stand in a corner and hold your phone up high, the way a camera on the wall would see the room.",
      "Get the Christmas tree in the shot.",
      "Daytime or evening is fine. Any evening once the tree is up works, so you don't have to wait for Christmas Eve.",
    ],
  },
  {
    question: "How long does it take?",
    answer: "Usually about a minute. You can leave the page; the video is saved in My Media.",
  },
  {
    question: "What if it doesn't look right?",
    answer: `Every clip comes with one free redo from the same photo. If a clip fails, your ${COST} credits come back automatically.`,
  },
  {
    question: "What does it cost?",
    answer: `${COST} credits per clip, pay once, no subscription. The ${PRO_PLAN.priceDisplay} ${PRO_PLAN.name} has ${PRO_PLAN.credits} credits: one Santa clip, with ${PRO_PLAN.credits - COST} credits left for restoring old photos or a Christmas family photo.`,
  },
  {
    question: "What do I get?",
    answer:
      "An 8-second video with sound, with the camera's room name, a ticking clock and the date 25 December on screen. It plays on any phone; save it to Photos or send it in WhatsApp or Messages.",
  },
  {
    question: "What happens to my photo?",
    answer:
      "Your room photo is deleted after 30 days. Your clip stays in My Media while you use your account. Your photos are not used to train general-purpose AI models.",
  },
]

const STEPS = [
  { n: "01", title: "Take one photo of the room", body: "From a high corner, with the tree in it. Daytime is fine." },
  { n: "02", title: "We add Santa", body: "Your room turns to night vision. Santa walks in, leaves a gift, says shh to the camera and goes." },
  { n: "03", title: "Show them in the morning", body: "Download the clip and play it on your phone on Christmas morning." },
]

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SANTA_CAMERA_PAGE_URL}#faq`,
  mainEntity: FAQS.map((faq) => ({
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
    { "@type": "ListItem", position: 2, name: "Santa Camera", item: SANTA_CAMERA_PAGE_URL },
  ],
}

function Cta({ open }: { open: boolean }) {
  if (!open) {
    return (
      <Link href="/ai-christmas-family-photo" className={SECONDARY}>
        Make a Christmas family photo instead
      </Link>
    )
  }
  return (
    <Link href={SANTA_CAMERA_PATH} className={PRIMARY}>
      <span>Catch Santa on camera</span>
      <ArrowChip />
    </Link>
  )
}

export default function Page() {
  const open = isSantaSeasonOpen()
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background font-sans text-ink selection:bg-primary selection:text-primary-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <header className="fixed left-0 top-0 z-50 w-full bg-transparent">
        <Navbar />
      </header>

      <main>
        <section className={`${SECTION} pt-32 sm:pt-40`}>
          <div className={COLUMN}>
            <SectionHead
              as="h1"
              layout="center"
              eyebrow="Santa Camera"
              title={["Santa, caught on camera", "in your own living room."]}
              lead="They don't believe Santa came? Show them. One photo of your room becomes a night-vision security camera video of Santa leaving a gift by your tree."
              action={<Cta open={open} />}
            />

            <div className={`${BODY_GAP} mx-auto grid max-w-[980px] items-center gap-4 sm:grid-cols-2 sm:gap-6`}>
              <figure className="m-0">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-surface-2 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]">
                  <Image
                    src="/santa-camera/living-room-before.webp"
                    alt="An ordinary living room photo with a Christmas tree"
                    fill
                    sizes="(min-width: 640px) 480px, 100vw"
                    className="object-cover"
                    priority
                  />
                </div>
                <figcaption className="mt-2 text-center text-[13.5px] text-ink-6">Your photo</figcaption>
              </figure>
              <figure className="m-0">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-black shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]">
                  {/* The real 16-frame clip from this room, as an animated WebP (plain img: it must not be re-encoded to a still). */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/santa-camera/living-room-clip.webp"
                    alt="The same room as night-vision camera footage: Santa sets a gift down by the tree, then walks out past the fireplace"
                    width={354}
                    height={260}
                    loading="eager"
                    decoding="async"
                    className="absolute inset-0 size-full object-cover"
                  />
                </div>
                <figcaption className="mt-2 text-center text-[13.5px] text-ink-6">The clip made from that photo</figcaption>
              </figure>
            </div>
            <p className="mx-auto mt-6 max-w-xl text-center text-[14px] leading-[1.55] text-ink-6">
              {COST} credits per clip, with one free redo. Made with AI, for parents{open ? ". Available until 25 December." : "."}
            </p>
          </div>
        </section>

        <section className={`${SECTION} bg-surface-2`}>
          <div className={COLUMN}>
            <SectionHead layout="center" eyebrow="How it works" title={["Three steps,", "about five minutes."]} />
            <ol className={`${BODY_GAP} m-0 grid list-none gap-4 p-0 sm:grid-cols-3`}>
              {STEPS.map((step) => (
                <li key={step.n} className="rounded-[18px] bg-surface p-5 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)] sm:p-6">
                  <div className="font-mono text-[13px] text-primary">{step.n}</div>
                  <div className="mt-3 text-[17px] font-medium tracking-[-0.015em] text-ink">{step.title}</div>
                  <div className="mt-1.5 text-[14.5px] leading-[1.55] text-ink-5">{step.body}</div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <FAQ
          items={FAQS}
          badge="FAQ"
          title={
            <>
              Questions about <span className="text-ink-6">Santa Camera.</span>
            </>
          }
          subtitle="What it is, what photo to take, and what it costs."
        />

        <section className={SECTION}>
          <div className={`${COLUMN} text-center`}>
            <SectionHead layout="center" title={["Leave them a clip", "they'll talk about all year."]} action={<Cta open={open} />} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
