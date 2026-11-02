"use client";

import React, { useEffect, useRef, useState } from "react";
import { SECTION, COLUMN, BODY_GAP, CARD_VISUAL, PlateCard, SectionHead } from "@/components/landing/section-head";
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing";

const PRINT =
  "overflow-hidden rounded-[4px] bg-white p-[5px] shadow-[0_18px_36px_-16px_rgb(38_36_34/0.5),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]";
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
            alt="A scratched black-and-white photo of a family, ready to upload"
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

function CompareScene() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className={`${PRINT_SIZE} ${PRINT}`}>
        <div className="relative size-full overflow-hidden rounded-[2px]">
          {/* Left half: Original */}
          <div className="absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ORIGINAL} alt="Original damaged scan" loading="lazy" className="size-full object-cover" />
          </div>
          {/* Right half: Restored (clipped to 50%) */}
          <div className="absolute inset-0 [clip-path:inset(0_0_0_50%)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={RESTORED} alt="The restored photo" loading="lazy" className="size-full object-cover" />
          </div>
          {/* Divider line and handle at 50% */}
          <div className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-white shadow-[0_0_8px_rgba(0,0,0,0.35)]">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex size-6 items-center justify-center rounded-full bg-white text-ink shadow-md">
              <svg className="size-3 text-ink-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 18-6-6 6-6" />
                <path d="m15 6 6 6-6 6" />
              </svg>
            </div>
          </div>
          {/* Badges */}
          <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
            Original
          </span>
          <span className="absolute bottom-2 right-2 rounded-full bg-primary/90 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
            Archival 4K
          </span>
        </div>
      </div>
    </div>
  );
}

const RESTORE_STEPS = [
  {
    n: "01",
    title: "Upload scan or smartphone photo",
    body: "Scan your print flat in daylight or take a clear photo on your phone. JPG, PNG and WebP files up to 10 MB work. Clear scans provide the best starting clarity for damage repair.",
  },
  {
    n: "02",
    title: "AI repairs damage & revives color",
    body: "Scratches, tears, water stains, and soft blur are repaired in about 30 seconds. Choose restore-only to preserve original sepia/B&W tone, or restore and colorize for natural color.",
  },
  {
    n: "03",
    title: "Compare every face & download 4K",
    body: "Drag the comparison line across each face to inspect hair, clothing, and facial features against the original. Download the full-resolution archival 4K print ready for wall framing or sharing.",
  },
];

export function HowItWorks() {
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
          eyebrow="The restoration workflow"
          title={["How do you restore", "an old photo?"]}
          lead={`Scan or photograph the print flat in even light, upload the clearest file, and choose restore-only or restore and colorize. Review every face before downloading. Each restoration uses ${FEATURE_CREDIT_COSTS.restore.credits} credit.`}
        />

        <ol
          ref={rowRef}
          data-visible={visible ? "true" : "false"}
          className={`bb-hiw ${BODY_GAP} grid list-none gap-3 p-0 sm:gap-4 md:grid-cols-3`}
        >
          {RESTORE_STEPS.map((step, i) => (
            <PlateCard
              as="li"
              key={step.n}
              n={step.n}
              title={step.title}
              body={step.body}
              visual={
                <div className={`${CARD_VISUAL} h-[280px] bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_7%,transparent)_1px,transparent_1.4px)] bg-[length:12px_12px] sm:h-[300px]`}>
                  {i === 0 ? <UploadScene /> : i === 1 ? <RestoreScene /> : <CompareScene />}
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
}
