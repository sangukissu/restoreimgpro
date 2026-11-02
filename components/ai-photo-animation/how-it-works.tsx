"use client";

import React, { useEffect, useRef, useState } from "react";
import { Sparkles, Scan, Film, Check, ShieldCheck } from "lucide-react";
import { SECTION, COLUMN, BODY_GAP, CARD_VISUAL, PlateCard, SectionHead } from "@/components/landing/section-head";
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing";

const PRINT =
  "overflow-hidden rounded-[4px] bg-white p-[5px] shadow-[0_18px_36px_-16px_rgb(38_36_34/0.5),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]";
const PRINT_SIZE = "relative aspect-[4/3] w-[82%]";

const STILL_PHOTO = "/torn-restored.webp";
const VIDEO_CLIP = "/videos/warm-gaze.mp4";
const VIDEO_POSTER = "/videos/thumbs/warm-gaze.webp";

function UploadScene() {
  const behind = [
    { src: "/faded.webp", cls: "bb-fan-l" },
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
          <div className="relative size-full overflow-hidden rounded-[2px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={STILL_PHOTO}
              alt="Archival portrait scan ready for animation"
              loading="lazy"
              className="size-full object-cover"
            />

            {/* Facial Landmark Tracking Bracket */}
            <div className="absolute left-[20%] top-[12%] size-[34%] rounded-lg border border-white/60 shadow-[0_0_12px_rgba(0,0,0,0.3)]">
              {/* Corner brackets */}
              <span className="absolute -left-1 -top-1 size-2.5 border-l-2 border-t-2 border-primary" />
              <span className="absolute -right-1 -top-1 size-2.5 border-r-2 border-t-2 border-primary" />
              <span className="absolute -bottom-1 -left-1 size-2.5 border-b-2 border-l-2 border-primary" />
              <span className="absolute -bottom-1 -right-1 size-2.5 border-b-2 border-r-2 border-primary" />
            </div>

            {/* Status Pill */}
            <div className="absolute bottom-2 left-2 z-10 flex items-center gap-1.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Face Detected · 300 DPI</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PresetScene() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className={`${PRINT_SIZE} ${PRINT}`}>
        <div className="relative size-full overflow-hidden rounded-[2px]">
          {/* Base Still Photo */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={STILL_PHOTO}
            alt="Preset selection preview"
            loading="lazy"
            className="size-full object-cover brightness-[0.92]"
          />

          {/* Tactile Motion Style Selector Floating Tray */}
          <div className="absolute inset-x-2 top-2 z-10 flex flex-col gap-1 rounded-xl bg-ink/80 p-2 text-white shadow-lg backdrop-blur-md border border-white/10">
            <div className="flex items-center justify-between text-[10px] font-medium text-white/80 pb-1 border-b border-white/10">
              <span className="flex items-center gap-1">
                <Sparkles className="size-3 text-primary" />
                <span>Motion Preset</span>
              </span>
              <span className="font-mono text-primary text-[9.5px]">Restrained</span>
            </div>

            {/* Preset Options */}
            <div className="grid grid-cols-3 gap-1 pt-0.5 text-[9.5px]">
              <div className="rounded-md bg-primary px-1.5 py-1 text-center font-semibold text-white shadow-xs">
                Warm Gaze
              </div>
              <div className="rounded-md bg-white/10 px-1.5 py-1 text-center text-white/70">
                Gentle Smile
              </div>
              <div className="rounded-md bg-white/10 px-1.5 py-1 text-center text-white/70">
                Soft Nod
              </div>
            </div>
          </div>

          {/* Likeness Protection Badge */}
          <div className="absolute bottom-2 left-2 right-2 z-10 flex items-center justify-between rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md border border-white/10">
            <span className="flex items-center gap-1">
              <ShieldCheck className="size-3 text-emerald-400" />
              <span>Facial Likeness Locked</span>
            </span>
            <span className="font-mono text-[9px] text-white/60">0% Deepfake Warp</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function VideoResultScene({ play }: { play: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (play) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [play]);

  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className={`${PRINT_SIZE} ${PRINT}`}>
        <div className="relative size-full overflow-hidden rounded-[2px] bg-black">
          <video
            ref={ref}
            className="size-full object-cover"
            src={VIDEO_CLIP}
            poster={VIDEO_POSTER}
            preload="none"
            loop
            muted
            playsInline
            aria-label="Restored archival portrait animated with Warm Gaze preset"
          />

          {/* Top Video Tag */}
          <span className="pointer-events-none absolute top-2 left-2 flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md border border-white/10">
            <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>5s Silent Video</span>
          </span>

          {/* Duration Badge */}
          <span className="pointer-events-none absolute top-2 right-2 font-mono text-[9.5px] text-white/90 bg-black/50 px-2 py-0.5 rounded-full border border-white/10">
            00:05
          </span>

          {/* Bottom Download Spec Badge */}
          <div className="pointer-events-none absolute bottom-2 left-2 right-2 flex items-center justify-between rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md border border-white/10">
            <span className="flex items-center gap-1">
              <Film className="size-3 text-primary" />
              <span>1080p MP4</span>
            </span>
            <span className="font-mono text-[9.5px] text-white/80">10 credits</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const ANIMATION_STEPS = [
  {
    n: "01",
    title: "Upload a clear still portrait",
    body: "Scan your print flat or photograph it in even daylight. JPG, PNG and WebP files up to 10 MB work. A clear, front-facing portrait gives the motion engine the most faithful facial reference.",
  },
  {
    n: "02",
    title: "Select a respectful motion preset",
    body: "Choose from nine restrained styles—such as Warm Gaze, Gentle Smile, or Subtle Blink. Movement is deliberately restrained to protect genuine bone structure, eyelid crease, and authentic likeness.",
  },
  {
    n: "03",
    title: "Review every frame & download",
    body: "Watch your five-second silent video in your private dashboard before downloading the high-definition MP4. Each animation costs 10 credits, and generated clips never expire from your account.",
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
          eyebrow="From portrait to motion"
          title={["How do you animate", "an old photo with AI?"]}
          lead={`Upload one clear portrait and choose a motion preset. BringBack creates a five-second silent video to review and download. Each animation uses ${FEATURE_CREDIT_COSTS.animate.credits} credits.`}
        />

        <ol
          ref={rowRef}
          data-visible={visible ? "true" : "false"}
          className={`bb-hiw ${BODY_GAP} grid list-none gap-3 p-0 sm:gap-4 md:grid-cols-3`}
        >
          {ANIMATION_STEPS.map((step, i) => (
            <PlateCard
              as="li"
              key={step.n}
              n={step.n}
              title={step.title}
              body={step.body}
              visual={
                <div className={`${CARD_VISUAL} h-[300px] bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_7%,transparent)_1px,transparent_1.4px)] bg-[length:12px_12px] sm:h-[320px]`}>
                  {i === 0 ? (
                    <UploadScene />
                  ) : i === 1 ? (
                    <PresetScene />
                  ) : (
                    <VideoResultScene play={visible} />
                  )}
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
        @media (prefers-reduced-motion: reduce) {
          .bb-fan-l { transform: translate(-12%, 6%) rotate(-8deg); transition: none; }
          .bb-fan-r { transform: translate(12%, -4%) rotate(7deg); transition: none; }
        }
      `}</style>
    </section>
  );
}
