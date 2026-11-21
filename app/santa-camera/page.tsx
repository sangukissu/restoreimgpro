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
const SITE = "https://bringback.pro"

// Search intent: parents looking for "santa caught on camera" footage of their own home, usually because a child
// has started to doubt. Title and H1 carry the main phrase; the page answers the doubts kids actually voice.
const TITLE = "Santa Caught on Camera in Your House: Personalized Video"
const DESCRIPTION =
  "Your kid says Santa isn't real? Turn one photo of your living room into a night-vision security camera video of Santa leaving a gift by your tree. Ready in about a minute."

const MEDIA = {
  photo: "/santa-camera/room-photo.webp",
  video: "/santa-camera/living-room-santa.mp4",
  poster: "/santa-camera/living-room-santa-poster.webp",
}

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "santa caught on camera",
    "santa caught on camera in my house",
    "personalized santa video",
    "santa caught on security camera",
    "santa caught on ring camera",
    "santa cam video",
    "proof santa was here",
    "make santa appear in your house video",
    "video of santa in my living room",
  ],
  alternates: { canonical: SANTA_CAMERA_PAGE_URL },
  openGraph: {
    title: "“Santa isn’t real.” Show them the camera footage.",
    description: DESCRIPTION,
    type: "website",
    url: SANTA_CAMERA_PAGE_URL,
    images: [{ url: MEDIA.poster, width: 832, height: 480, alt: "Night-vision security camera view of a living room on Christmas night" }],
  },
  robots: { index: true, follow: true },
}

/** What kids actually say when they start to doubt, and what the video answers. */
const DOUBTS = [
  { says: "“Santa isn’t real. It’s you and Dad.”", answer: "Then who's that on the living room camera at 2:14 AM?" },
  { says: "“How does he get in? We don't even have a chimney.”", answer: "He walks in the way anyone would. It's all on the camera." },
  { says: "“Leo at school says Santa is fake.”", answer: "Leo didn't get footage. Your kid did." },
]

const STEPS = [
  { n: "01", title: "Take one photo of your living room", body: "From a high corner, with the tree in it. Any evening once the tree is up." },
  { n: "02", title: "We turn it into camera footage", body: "Your room goes night vision. Santa walks in, leaves a gift by the tree, says “shh” to the camera and leaves." },
  { n: "03", title: "Play it on Christmas morning", body: "Download the video or send it to your phone. Then watch their face." },
]

const GETS = [
  "An 8-second video with sound, in your real room. Nothing is added or moved.",
  "Night-vision security camera look, with “CAM 01”, a ticking clock and 25 December on screen.",
  "Plays on any phone. Save it to Photos or send it in WhatsApp or Messages.",
  "Ready in about a minute, with one free redo if it isn't right.",
]

const FAQS: FAQItem[] = [
  {
    question: "How do I get a video of Santa in my house?",
    answer:
      "Take one photo of the room with your tree, upload it, and pick the room's name. In about a minute you get an 8-second night-vision security camera video of Santa in that room, leaving a gift by your tree.",
  },
  {
    question: "Is this real camera footage?",
    answer:
      "No. It's made with AI from your photo, for parents. Your children see Santa in their own room, on what looks like a home security camera.",
  },
  {
    question: "Do I need a Ring or other security camera?",
    answer: "No. One phone photo of the room is all it needs. The video looks like it came from a camera on the wall.",
  },
  {
    question: "We don't have a chimney. Does that matter?",
    answer:
      "No. Santa walks in through a doorway or from the far side of the room that's already in your photo. Nothing is added to your room.",
  },
  {
    question: "What photo works best?",
    answer: [
      "Stand in a corner and hold your phone up high, the way a camera on the wall would see the room.",
      "Get the Christmas tree in the shot.",
      "Daytime or evening is fine; we turn it into night vision. You don't have to wait for Christmas Eve.",
    ],
  },
  {
    question: "How long does it take?",
    answer: "Usually about a minute. You can leave the page; the video is saved in My Media.",
  },
  {
    question: "What if it doesn't look right?",
    answer: `Every video comes with one free redo from the same photo. If one fails, your ${COST} credits come back automatically.`,
  },
  {
    question: "What does it cost?",
    answer: `${COST} credits per video, pay once, no subscription. The ${PRO_PLAN.priceDisplay} ${PRO_PLAN.name} has ${PRO_PLAN.credits} credits: one Santa video, with ${PRO_PLAN.credits - COST} credits left for restoring old photos or a Christmas family photo.`,
  },
  {
    question: "What happens to my photo?",
    answer:
      "Your room photo is deleted after 30 days. Your video stays in My Media while you use your account. Your photos are not used to train general-purpose AI models.",
  },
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

const videoJsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  "@id": `${SANTA_CAMERA_PAGE_URL}#example`,
  name: "Santa caught on camera in a family's living room",
  description:
    "Example of a personalized Santa video: a night-vision security camera view of a real living room, with Santa leaving a gift by the tree at 2:14 AM on 25 December.",
  thumbnailUrl: `${SITE}${MEDIA.poster}`,
  contentUrl: `${SITE}${MEDIA.video}`,
  uploadDate: "2026-11-21",
  duration: "PT8S",
}

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE },
    { "@type": "ListItem", position: 2, name: "Santa Caught on Camera", item: SANTA_CAMERA_PAGE_URL },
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
      <span>Catch Santa in your house</span>
      <ArrowChip />
    </Link>
  )
}

export default function Page() {
  const open = isSantaSeasonOpen()
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background font-sans text-ink selection:bg-primary selection:text-primary-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }} />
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
              eyebrow="Santa caught on camera"
              title={["“Santa isn’t real.”", "Show them Santa caught on camera in your house."]}
              lead="Every kid gets there: the questions, the side-eye, “I know it’s just you.” Upload one photo of your living room and get a night-vision security camera video of Santa in your own house, leaving a gift by your tree at 2:14 AM."
              action={<Cta open={open} />}
            />

            <div className={`${BODY_GAP} mx-auto grid max-w-[1040px] items-start gap-5 sm:grid-cols-2 sm:gap-6`}>
              <figure className="m-0">
                <div className="relative aspect-video overflow-hidden rounded-[18px] bg-surface-2 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]">
                  <Image
                    src={MEDIA.photo}
                    alt="A parent's phone photo of their living room with a lit Christmas tree, sofa and brick fireplace"
                    fill
                    sizes="(min-width: 640px) 520px, 100vw"
                    className="object-cover"
                    priority
                  />
                </div>
                <figcaption className="mt-2 text-center text-[13.5px] text-ink-6">The photo you take, any evening</figcaption>
              </figure>
              <figure className="m-0">
                <div className="relative aspect-video overflow-hidden rounded-[18px] bg-black shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]">
                  <video
                    src={MEDIA.video}
                    poster={MEDIA.poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label="The same living room on a night-vision security camera: Santa walks in, leaves a gift and puts a finger to his lips"
                    className="absolute inset-0 size-full object-cover"
                  />
                </div>
                <figcaption className="mt-2 text-center text-[13.5px] text-ink-6">What they see on Christmas morning</figcaption>
              </figure>
            </div>
            <p className="mx-auto mt-6 max-w-xl text-center text-[14px] leading-[1.55] text-ink-6">
              {COST} credits per video, with one free redo. Made with AI, for parents{open ? ". Available until 25 December." : "."}
            </p>
          </div>
        </section>

        <section className={`${SECTION} bg-surface-2`}>
          <div className={COLUMN}>
            <SectionHead
              layout="center"
              eyebrow="Sound familiar?"
              title={["The year they start asking", "is the year you need proof."]}
              lead="Somewhere between six and nine, the doubts start. One video from your own living room answers them better than any story."
            />
            <ul className={`${BODY_GAP} m-0 grid list-none gap-4 p-0 sm:grid-cols-3`}>
              {DOUBTS.map((doubt) => (
                <li key={doubt.says} className="rounded-[18px] bg-surface p-5 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)] sm:p-6">
                  <div className="text-[17px] font-medium leading-[1.4] tracking-[-0.015em] text-ink">{doubt.says}</div>
                  <div className="mt-2 text-[14.5px] leading-[1.55] text-ink-5">{doubt.answer}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={SECTION}>
          <div className={COLUMN}>
            <SectionHead layout="center" eyebrow="How it works" title={["Santa in your house,", "in about a minute."]} />
            <ol className={`${BODY_GAP} m-0 grid list-none gap-4 p-0 sm:grid-cols-3`}>
              {STEPS.map((step) => (
                <li key={step.n} className="rounded-[18px] bg-surface-2 p-5 sm:p-6">
                  <div className="font-mono text-[13px] text-primary">{step.n}</div>
                  <div className="mt-3 text-[17px] font-medium tracking-[-0.015em] text-ink">{step.title}</div>
                  <div className="mt-1.5 text-[14.5px] leading-[1.55] text-ink-5">{step.body}</div>
                </li>
              ))}
            </ol>
            <ul className="mx-auto mt-10 grid max-w-[760px] list-none gap-2.5 p-0 sm:mt-12">
              {GETS.map((line) => (
                <li key={line} className="flex gap-3 text-[15px] leading-[1.55] text-ink-4">
                  <span aria-hidden="true" className="mt-[9px] size-1.5 shrink-0 rounded-full bg-primary" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <FAQ
          items={FAQS}
          badge="FAQ"
          title={
            <>
              Santa caught on camera: <span className="text-ink-6">your questions.</span>
            </>
          }
          subtitle="How it works, what photo to take, and what it costs."
        />

        <section className={SECTION}>
          <div className={`${COLUMN} text-center`}>
            <SectionHead
              layout="center"
              title={["Give them one more year", "of believing."]}
              lead="One photo tonight. One video they'll replay all Christmas morning."
              action={<Cta open={open} />}
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
