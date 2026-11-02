"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PRIMARY, ON_PLATE, ArrowChip } from "@/components/site/plates";
import { SECTION, COLUMN, CARD_VISUAL, SectionHead } from "./section-head";
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing";
import { trackEvent } from "@/lib/analytics";

/* The closing pays off the seam: a row of real prints from the shoebox, each one
   restoring in turn. Phones show the first three. */
const PRINTS = [
  { before: "/torn.webp", after: "/torn-restored.webp", alt: "A creased 1950s portrait of a couple, restored", pos: "60% 35%" },
  { before: "/old-image3.webp", after: "/old-image3-restored-colorized.webp", alt: "A 1962 family photo at home, restored in colour", pos: "50% 45%" },
  { before: "/faded.webp", after: "/fade-restored.webp", alt: "A faded family photo on a porch, restored", pos: "50% 55%" },
  { before: "/yellowandfaded.webp", after: "/yellowandfaded-restored.webp", alt: "A yellowed, cracked photo of four relatives, restored", pos: "50% 40%" },
  { before: "/historical-wedding-photo.webp", after: "/historical-wedding-photo-colorized.webp", alt: "An early wedding portrait, colorized", pos: "50% 35%" },
];

export type CTAProps = {
  eyebrow?: string;
  title?: readonly [string, string];
  lead?: string;
  primaryHref?: string;
  primaryLabel?: string;
};

export const CTA: React.FC<CTAProps> = ({
  eyebrow = "Start with one print",
  title = ["Every photo in the shoebox", "can come back."],
  lead = `Restoring a photo costs ${FEATURE_CREDIT_COSTS.restore.credits} credit, credits never expire, and you see the result beside the original before you download.`,
  primaryHref = "/old-photo-restoration",
  primaryLabel = "Restore a photo",
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="start" className={SECTION}>
      <div className={COLUMN}>
        {/* One rounded plate holds the whole call to action. */}
        <div className="plate-corners bg-surface-2 px-5 pb-5 pt-12 sm:px-10 sm:pb-10 sm:pt-16 lg:px-14">
          <SectionHead
            layout="center"
            eyebrow={eyebrow}
            title={title}
            lead={lead}
          />

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={primaryHref}
              onClick={() => trackEvent("cta_click", { section: "bottom_cta", label: "restore_photos" })}
              className={PRIMARY}
            >
              {primaryLabel}
              <ArrowChip />
            </Link>
            <Link href="/pricing" className={ON_PLATE}>
              See credit packs
            </Link>
          </div>

          <div ref={ref} data-visible={visible ? "true" : "false"} className="bb-shoebox mt-12 sm:mt-14">
            <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:gap-2.5 md:grid-cols-5">
              {PRINTS.map((p, i) => (
                <li key={p.before} className={`${CARD_VISUAL} aspect-[4/5] ${i > 2 ? "hidden md:block" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.before} alt="" loading="lazy" style={{ objectPosition: p.pos }} className="absolute inset-0 size-full object-cover" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.after}
                    alt={p.alt}
                    loading="lazy"
                    style={{ objectPosition: p.pos, animationDelay: `${i * 1.1}s` }}
                    className="bb-shoebox-after absolute inset-0 size-full object-cover"
                  />
                  <span
                    aria-hidden="true"
                    style={{ animationDelay: `${i * 1.1}s` }}
                    className="bb-shoebox-seam absolute inset-y-0 w-[2px] bg-primary shadow-[0_0_14px_rgb(205_105_40/0.7)]"
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <style>{`
        .bb-shoebox-after { clip-path: inset(0 100% 0 0); animation: bb-shoebox-wipe 10s cubic-bezier(0.65, 0, 0.35, 1) infinite paused; }
        .bb-shoebox-seam { left: 0; opacity: 0; animation: bb-shoebox-seam 10s cubic-bezier(0.65, 0, 0.35, 1) infinite paused; }
        .bb-shoebox[data-visible="true"] .bb-shoebox-after,
        .bb-shoebox[data-visible="true"] .bb-shoebox-seam { animation-play-state: running; }
        @keyframes bb-shoebox-wipe {
          0%, 4% { clip-path: inset(0 100% 0 0); opacity: 1; }
          18%, 86% { clip-path: inset(0 0 0 0); opacity: 1; }
          95% { clip-path: inset(0 0 0 0); opacity: 0; }
          100% { clip-path: inset(0 100% 0 0); opacity: 0; }
        }
        @keyframes bb-shoebox-seam {
          0%, 4% { left: 0%; opacity: 0; }
          5% { opacity: 1; }
          18% { left: calc(100% - 2px); opacity: 1; }
          20%, 100% { left: calc(100% - 2px); opacity: 0; }
        }
      `}</style>
    </section>
  );
};
