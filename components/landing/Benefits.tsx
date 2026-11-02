import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SECTION, COLUMN, BODY_GAP, CARD_VISUAL, PlateCard, SectionHead } from "./section-head";
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing";

const credits = (n: number) => `${n} credit${n === 1 ? "" : "s"}`;

type Tool = {
  name: string;
  body: string;
  cost: string;
  href: string;
  thumb: string;
  pos: string;
  zoom?: { scale: number; origin: string };
};

const TOOLS: Tool[] = [
  {
    name: "Old photo restoration",
    body: "Tears, scratches, stains and fading repaired, with or without added colour.",
    cost: credits(FEATURE_CREDIT_COSTS.restore.credits),
    href: "/old-photo-restoration",
    thumb: "/torn-restored.webp",
    pos: "60% 30%",
  },
  {
    name: "Colorize",
    body: "Black-and-white prints given natural colour that suits the scene.",
    cost: credits(FEATURE_CREDIT_COSTS.colorize.credits),
    href: "/colorize-photos",
    thumb: "/historical-wedding-photo-colorized.webp",
    pos: "50% 30%",
  },
  {
    name: "Denoise and sharpen",
    body: "Grain, noise and soft focus cleaned from scans and old prints.",
    cost: credits(FEATURE_CREDIT_COSTS.denoise.credits),
    href: "/denoise-photos",
    thumb: "/after-noise-removal.webp",
    pos: "50% 30%",
  },
  {
    name: "Family portrait",
    body: "Separate photos of each person joined into one group portrait.",
    cost: credits(FEATURE_CREDIT_COSTS.familyPortrait.credits),
    href: "/ai-family-portrait",
    thumb: "/separate-family-portrait-combined.jpg",
    pos: "50% 30%",
  },
  {
    name: "Add a person",
    body: "Bring someone who was missing into an existing family photo.",
    cost: credits(FEATURE_CREDIT_COSTS.addPerson.credits),
    href: "/add-person-to-photo",
    thumb: "/complete-family-photo-with-girl.webp",
    pos: "50% 40%",
  },
  {
    name: "Remove a person",
    body: "Lift a stranger out of the frame and rebuild the background.",
    cost: credits(FEATURE_CREDIT_COSTS.removePerson.credits),
    href: "/remove-person-from-photo",
    thumb: "/remove-person.webp",
    pos: "80% 50%",
  },
  {
    name: "Photo animation",
    body: "A blink, a smile or a turn of the head, in nine gentle styles.",
    cost: credits(FEATURE_CREDIT_COSTS.animate.credits),
    href: "/ai-photo-animation",
    thumb: "/videos/thumbs/smile-and-look.webp",
    pos: "50% 35%",
  },
  {
    name: "Nostalgic Hug",
    body: "You and someone you lost, together in one short video.",
    cost: credits(FEATURE_CREDIT_COSTS.nostalgicHug.credits),
    href: "/dashboard/nostalgic-hug",
    // A still from the real hug video, the same one the YouTube facade shows.
    thumb: "https://i.ytimg.com/vi/Y0rdFdDdd10/sddefault.jpg",
    pos: "50% 50%",
    // YouTube letterboxes the 16:9 frame inside a 4:3 still; zoom past the bars.
    zoom: { scale: 1.36, origin: "50% 50%" },
  },
];

export const Benefits: React.FC = () => {
  return (
    <section id="benefits" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          layout="center"
          eyebrow="Every tool"
          title={["One archive for the whole family,", "priced per photo."]}
          lead="Credits work across every tool and never expire. You always see the cost before you start."
        />

        <ul className={`${BODY_GAP} grid list-none gap-3 p-0 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4`}>
          {TOOLS.map((t) => (
            <li key={t.name} className="flex">
              <Link
                href={t.href}
                className="group flex w-full rounded-[var(--plate-radius,28px)] outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35"
              >
                <PlateCard
                  className="w-full transition-colors duration-150 group-hover:bg-surface-3"
                  title={t.name}
                  body={t.body}
                  visual={
                    <div className={`${CARD_VISUAL} aspect-[16/9] sm:aspect-[4/3]`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={t.thumb}
                        alt=""
                        loading="lazy"
                        style={{
                          objectPosition: t.pos,
                          ...(t.zoom ? { scale: String(t.zoom.scale), transformOrigin: t.zoom.origin } : null),
                        }}
                        className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                      />
                    </div>
                  }
                  footer={
                    <span className="flex items-center justify-between text-[13.5px] font-medium tabular-nums text-ink-5">
                      {t.cost}
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4 text-ink-8 transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:text-ink"
                        strokeWidth={1.75}
                      />
                    </span>
                  }
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
