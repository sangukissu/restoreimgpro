import React from "react";
import { Lock } from "lucide-react";
import { SECTION, COLUMN, BODY_GAP, CARD_VISUAL, PlateCard, SectionHead } from "./section-head";
import { InViewCompare } from "./in-view-compare";

/* What BringBack promises about the original. Each card shows the thing it
   promises: the comparison slider, the colour choice, rebuilt detail and My Media. */

/** Same 3:2 frame as the Restoration cards. */
const VISUAL = "aspect-[3/2]";

function Tag({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`pointer-events-none absolute top-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md ${className}`}>
      {children}
    </span>
  );
}

function ColourChoice() {
  return (
    <div className={`grid grid-cols-2 gap-2 ${VISUAL}`}>
      {[
        { src: "/old-school-photo.webp", tag: "Kept black and white", alt: "Black-and-white photo of three children laughing" },
        { src: "/colorized-school-photo.webp", tag: "Colour added", alt: "The same photo of three children with natural colour" },
      ].map((p) => (
        <div key={p.src} className={`${CARD_VISUAL} h-full`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.src} alt={p.alt} loading="lazy" className="absolute inset-0 size-full object-cover object-[50%_50%]" />
          <Tag className="left-3">{p.tag}</Tag>
        </div>
      ))}
    </div>
  );
}

const MEDIA = [
  "/torn-restored.webp",
  "/vintage-family-portraits-colorized.webp",
  "/water-damage-restored.webp",
  "/ripped-restored.webp",
  "/fade-restored.webp",
  "/old-image3-restored-colorized.webp",
  "/historical-wedding-photo-colorized.webp",
  "/childhood-memories-colorized.webp",
];

/** A small My Media frame: the one place results are kept. */
function MyMedia() {
  return (
    <div className={`${CARD_VISUAL} flex flex-col ${VISUAL}`}>
      <div className="flex h-11 shrink-0 items-center justify-between px-4 text-[12.5px] shadow-[inset_0_-1px_0_rgb(var(--edge-rgb)/0.06)]">
        <span className="font-medium text-ink">My Media</span>
        <span className="inline-flex items-center gap-1.5 text-ink-6">
          <Lock className="size-3.5" strokeWidth={2} />
          Private to your account
        </span>
      </div>
      <ul className="m-0 grid min-h-0 flex-1 list-none grid-cols-4 grid-rows-2 gap-2 p-3">
        {MEDIA.map((src) => (
          <li key={src} className="relative overflow-hidden rounded-[10px] bg-surface-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          </li>
        ))}
      </ul>
    </div>
  );
}

const PRINCIPLES = [
  {
    title: "The original stays the reference",
    body: "Every result opens beside the photo you uploaded, with a line you can drag across each face. You decide whether it still looks like them before you download.",
    visual: (
      <InViewCompare
        before="/blurred-lady.webp"
        after="/unblurred-lady.webp"
        beforeAlt="Blurred portrait of a woman"
        afterAlt="The same portrait of a woman, sharpened"
        pos="50% 30%"
        className={VISUAL}
      />
    ),
  },
  {
    title: "Colour only when you want it",
    body: "Switch on Preserve original colors and a black-and-white or sepia print is repaired without being colorized. Leave it off for natural colour.",
    visual: <ColourChoice />,
  },
  {
    title: "Honest about missing detail",
    body: "When a face is badly faded or blurred, detail has to be rebuilt. We say so plainly, and the comparison shows you exactly what changed.",
    visual: (
      <InViewCompare
        before="/blurred.webp"
        after="/blurred-restored.webp"
        beforeAlt="Badly faded photo of two girls"
        afterAlt="The same two girls with their faces rebuilt"
        pos="50% 40%"
        className={VISUAL}
      />
    ),
  },
  {
    title: "Your photos stay yours",
    body: "Results stay in My Media while you use your account, and the photos you upload are deleted after 30 days. Your family photos are not used to train general-purpose AI models.",
    visual: <MyMedia />,
  },
];

export const WhyUs: React.FC = () => {
  return (
    <section id="why-us" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          layout="center"
          eyebrow="Our principles"
          title={["Restored,", "not replaced."]}
          lead="A restoration should look like the day the photo was taken, not like a new person. These are the rules every BringBack result follows."
        />

        <ol className={`${BODY_GAP} grid list-none gap-3 p-0 sm:gap-4 md:grid-cols-2`}>
          {PRINCIPLES.map((p, i) => (
            <PlateCard as="li" key={p.title} n={`0${i + 1}`} title={p.title} body={p.body} visual={p.visual} />
          ))}
        </ol>
      </div>
    </section>
  );
};
