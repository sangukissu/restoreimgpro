"use client"

import Link from "next/link"
import { ArrowRight, BookOpen, Clapperboard, Frame, Heart, Scroll } from "lucide-react"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { INLINE_LINK } from "@/components/site/plates"

const USE_CASES = [
  {
    icon: Scroll,
    title: "Genealogy & ancestry archives",
    description:
      "Put natural movement behind a name on your family tree. Watching a restored 1920s great-grandparent blink or soften into a smile connects younger relatives to family history far more than a static census scan.",
  },
  {
    icon: Heart,
    title: "Memorial tributes & keepsakes",
    description:
      "Create a quiet, dignified five-second clip for a private family keepsake or anniversary remembrance. Start with Peaceful Presence or Subtle Blink + Head Tilt so the movement stays respectful.",
    href: "/features/animate-deceased-loved-one-photo",
    linkLabel: "Memorial animation guide",
  },
  {
    icon: Frame,
    title: "Digital picture frames & gifts",
    description:
      "Export a watermark-free MP4 and preload it onto an Aura, Skylight, or Frameo digital frame for parents or grandparents. Restrained motion loops cleanly on a living-room shelf without feeling distracting.",
  },
  {
    icon: Clapperboard,
    title: "Family slideshows & reunions",
    description:
      "Weave animated childhood and wedding portraits into 50th anniversary videos, holiday family group chats, and milestone tributes without learning complex video editing software.",
  },
  {
    icon: BookOpen,
    title: "Oral histories & documentaries",
    description:
      "Add restrained human presence to family documentaries, heritage school projects, and archival storytelling while keeping borders and backgrounds steady.",
  },
]

const GUIDANCE = [
  {
    quote:
      "Choose the smallest motion that fits the original expression—a soft blink or gentle smile usually preserves likeness far better than a wide wave or dramatic head turn.",
    author: "Motion choice",
    context: "Avoid uncanny valley",
  },
  {
    quote:
      "Repair cracks, water stains, and blur before animating. Motion stretches whatever damage is already on the print, so a 1-credit restore pass noticeably improves the final video.",
    author: "Restore → animate",
    context: "Best workflow",
  },
  {
    quote:
      "Always watch the clip beside the original photograph before sharing with family. If an eye, tooth, or expression shifts too far, keep the restored still or try a quieter preset.",
    author: "Likeness check",
    context: "Honest limits",
  },
]

export function AIAnimationUseCases() {
  return (
    <section id="use-cases" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          eyebrow="Family storytelling"
          title={["Ways families bring", "old photos to life."]}
          lead="Use a short, silent moving portrait where gentle motion adds genuine warmth to the memory."
          layout="center"
        />

        <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3`}>
          {USE_CASES.map((item) => {
            const Icon = item.icon
            return (
              <article
                key={item.title}
                className="flex flex-col plate-corners border border-edge/[0.06] bg-surface-2 p-6 sm:p-7"
              >
                <span className="mb-6 grid size-10 place-items-center rounded-full bg-surface text-primary shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                  <Icon className="size-4" strokeWidth={1.75} />
                </span>
                <h3 className="text-ink">{item.title}</h3>
                <p className="bb-copy bb-copy-sm mt-2.5 flex-1">{item.description}</p>
                {item.href ? (
                  <div className="mt-5 pt-4 border-t border-edge/[0.06]">
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-ink transition-colors hover:text-primary"
                    >
                      <span>{item.linkLabel}</span>
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                ) : null}
              </article>
            )
          })}
        </div>

        <div className="mt-14 sm:mt-16">
          <div className="text-center">
            <h3 className="text-ink">How to keep old photo animations natural and respectful</h3>
            <p className="mx-auto mt-2 max-w-xl text-[14.5px] leading-[1.6] text-ink-5">
              Need help choosing a preset for a solemn portrait or digital frame? Read our{" "}
              <Link href="/guides/subtle-vs-exaggerated-animation" className={INLINE_LINK}>
                subtle vs. exaggerated animation guide
              </Link>
              .
            </p>
          </div>
          <div className="mt-7 grid gap-3 sm:gap-4 md:grid-cols-3">
            {GUIDANCE.map((item) => (
              <article
                key={item.author}
                className="flex flex-col plate-corners border border-edge/[0.06] bg-surface-2 p-6 sm:p-7"
              >
                <p className="text-[14.5px] leading-[1.6] text-ink-5">{item.quote}</p>
                <div className="mt-auto pt-5 text-[13px] text-ink-6">
                  <span className="font-medium text-ink">{item.author}</span>
                  <span className="mx-2">·</span>
                  <span>{item.context}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
