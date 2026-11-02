"use client";

import React, { useEffect, useRef, useState } from "react";
import { SECTION, COLUMN, BODY_GAP, CARD_VISUAL, PlateCard, SectionHead } from "./section-head";

/* The three steps follow ONE photo: the black-and-white family print on top of
   the stack, the same print restoring under the seam, then that restoration
   animated. Prints rest on the plate; no UI cards. */

const PRINT =
  "overflow-hidden rounded-[4px] bg-white p-[5px] shadow-[0_18px_36px_-16px_rgb(38_36_34/0.5),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]";
/** Every step shows the print at the same size, so the eye follows one photo across. */
const PRINT_SIZE = "relative aspect-[4/3] w-[78%]";

const ORIGINAL = "/vintage-family-portraits.webp";
const RESTORED = "/vintage-family-portraits-colorized.webp";

function UploadScene() {
  const behind = [
    { src: "/water-damaged.webp", cls: "bb-fan-l" },
    { src: "/historical-wedding-photo.webp", cls: "bb-fan-r" },
  ];
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className={PRINT_SIZE}>
        {behind.map((p) => (
          <div key={p.src} className={`absolute inset-0 ${PRINT} ${p.cls}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt="" loading="lazy" className="size-full rounded-[2px] object-cover" />
          </div>
        ))}
        <div className={`absolute inset-0 ${PRINT} bb-fan-top`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ORIGINAL}
            alt="A scratched black-and-white photo of a family at Christmas, ready to upload"
            loading="lazy"
            className="size-full rounded-[2px] object-cover"
          />
        </div>
      </div>
    </div>
  );
}

function RestoreScene() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className={`${PRINT_SIZE} ${PRINT}`}>
        <div className="relative size-full overflow-hidden rounded-[2px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ORIGINAL} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={RESTORED}
            alt="The same family photo restored and colorized"
            loading="lazy"
            className="bb-hiw-wipe absolute inset-0 size-full object-cover"
          />
          <span className="bb-hiw-seam absolute inset-y-0 w-[2px] bg-primary shadow-[0_0_14px_rgb(205_105_40/0.7)]" />
        </div>
      </div>
    </div>
  );
}

function ResultScene({ play }: { play: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (play) v.play().catch(() => {});
    else v.pause();
  }, [play]);
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className={`${PRINT_SIZE} ${PRINT}`}>
        <div className="relative size-full overflow-hidden rounded-[2px] bg-black">
          <video
            ref={ref}
            className="absolute inset-0 size-full object-cover"
            src="/videos/video-animation1.mp4"
            poster="/videos/thumbs/video-animation1.webp"
            preload="none"
            loop
            muted
            playsInline
            aria-label="The restored family photo, animated with Smile + Wave"
          />
          <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-black/50 px-2.5 py-1 text-[10.5px] font-medium text-white backdrop-blur-md">
            Smile + Wave
          </span>
        </div>
      </div>
    </div>
  );
}

const STEPS = [
  {
    n: "01",
    title: "Upload a scan or a phone photo",
    body: "Photograph the print flat in daylight or use a scanner. JPG, PNG and WebP files up to 10 MB work, and you can add up to five photos at once and crop each one first.",
  },
  {
    n: "02",
    title: "Restore in about a minute",
    body: "Tears, creases, stains and fading are repaired and faces are sharpened. Natural colour is added unless you switch on Preserve original colors. You can leave the page while it works.",
  },
  {
    n: "03",
    title: "Compare, download, animate",
    body: "Drag the line across each face to check it against the original before you save. Then download the full-resolution PNG or turn it into a short video.",
  },
];

export const HowItWorks: React.FC = () => {
  const rowRef = useRef<HTMLOListElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="how-it-works" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          layout="center"
          eyebrow="How it works"
          title={["Three steps.", "No editing skills needed."]}
          lead="If you can attach a photo to an email, you can restore one."
        />

        <ol
          ref={rowRef}
          data-visible={visible ? "true" : "false"}
          className={`bb-hiw ${BODY_GAP} grid list-none gap-3 p-0 sm:gap-4 md:grid-cols-3`}
        >
          {STEPS.map((step, i) => (
            <PlateCard
              as="li"
              key={step.n}
              n={step.n}
              title={step.title}
              body={step.body}
              visual={
                <div className={`${CARD_VISUAL} h-[300px] bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_7%,transparent)_1px,transparent_1.4px)] bg-[length:12px_12px] sm:h-[320px]`}>
                  {i === 0 ? <UploadScene /> : i === 1 ? <RestoreScene /> : <ResultScene play={visible} />}
                </div>
              }
            />
          ))}
        </ol>
      </div>

      <style>{`
        .bb-fan-l, .bb-fan-r, .bb-fan-top { transition: transform 900ms cubic-bezier(0.22, 1, 0.36, 1); }
        .bb-fan-top { transform: rotate(-1.5deg); }
        .bb-hiw[data-visible="true"] .bb-fan-l { transform: translate(-12%, 6%) rotate(-8deg); }
        .bb-hiw[data-visible="true"] .bb-fan-r { transform: translate(12%, -4%) rotate(7deg); }
        .bb-hiw-wipe { clip-path: inset(0 100% 0 0); animation: bb-hiw-wipe 5s cubic-bezier(0.65, 0, 0.35, 1) infinite paused; }
        .bb-hiw-seam { left: 0; opacity: 0; animation: bb-hiw-seam 5s cubic-bezier(0.65, 0, 0.35, 1) infinite paused; }
        .bb-hiw[data-visible="true"] .bb-hiw-wipe, .bb-hiw[data-visible="true"] .bb-hiw-seam { animation-play-state: running; }
        @keyframes bb-hiw-wipe {
          0%, 12% { clip-path: inset(0 100% 0 0); }
          48%, 88% { clip-path: inset(0 0 0 0); opacity: 1; }
          97% { clip-path: inset(0 0 0 0); opacity: 0; }
          100% { clip-path: inset(0 100% 0 0); opacity: 0; }
        }
        @keyframes bb-hiw-seam {
          0%, 12% { left: 0%; opacity: 0; }
          14% { opacity: 1; }
          48% { left: calc(100% - 2px); opacity: 1; }
          52%, 100% { left: calc(100% - 2px); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .bb-fan-l { transform: translate(-12%, 6%) rotate(-8deg); transition: none; }
          .bb-fan-r { transform: translate(12%, -4%) rotate(7deg); transition: none; }
          .bb-hiw-wipe { animation: none; clip-path: none; }
          .bb-hiw-seam { display: none; }
        }
      `}</style>
    </section>
  );
};
