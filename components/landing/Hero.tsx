"use client";

import React from "react";
import Link from "next/link";
import { HeroProof } from "./hero-proof";
import { COLUMN } from "./section-head";
import { PRIMARY, ON_PLATE, ArrowChip } from "@/components/site/plates";
import { trackEvent } from "@/lib/analytics";
import { SANTA_CAMERA_PAGE_PATH, isSantaSeasonOpen } from "@/lib/santa-camera";
import { Snowfall } from "@/components/snowfall";

/** Until the end of Christmas Day the hero's second button offers the free card maker instead of the examples. */
const CHRISTMAS_CARD_ENDS = Date.parse("2026-12-26T08:00:00Z");
const SEASON_PILL =
  "inline-flex max-w-full items-center gap-2 rounded-full bg-surface-2 px-3.5 py-1.5 text-[13.5px] text-ink-4 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.08)] outline-none transition-colors hover:bg-surface-3 focus-visible:ring-[3px] focus-visible:ring-primary/35";

const FACES = [
  { src: "/torn-restored.webp", pos: "72% 26%" },
  { src: "/grandma.png", pos: "50% 22%" },
  { src: "/colorized-military-photo.webp", pos: "50% 30%" },
];

/** A face inside the headline that restores itself: the page's idea in one glance. */
function HeadlineTile() {
  return (
    <span
      aria-hidden="true"
      className="relative mx-[0.06em] inline-block size-[0.92em] -translate-y-[0.06em] overflow-hidden rounded-[0.2em] bg-surface-2 align-middle shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.10)]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/torn.webp" alt="" className="absolute inset-0 size-full object-cover object-[72%_28%]" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/torn-restored.webp"
        alt=""
        className="bb-tile-after absolute inset-0 size-full object-cover object-[72%_28%]"
      />
      <span className="bb-tile-seam absolute inset-y-0 w-[2px] bg-primary" />
    </span>
  );
}

export const Hero: React.FC = () => {
  const christmas = Date.now() < CHRISTMAS_CARD_ENDS;
  // Until Christmas Day ends, snow falls around the two buttons and settles on them; a tap knocks it off.
  const snowy = (button: React.ReactElement) =>
    christmas ? (
      <Snowfall keepFalling intensity={0.9}>
        {button}
      </Snowfall>
    ) : (
      button
    );
  return (
    <section className="relative w-full overflow-hidden pb-10 pt-32 sm:pb-16 sm:pt-40">
      {/* Halftone screen, the way old prints were printed; fades out toward the headline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[760px] bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_10%,transparent)_1px,transparent_1.5px)] bg-[length:10px_10px] [mask-image:radial-gradient(ellipse_75%_70%_at_50%_35%,transparent_25%,black_70%,transparent_100%)]"
      />

      <div className={`${COLUMN} relative text-center`}>
        {isSantaSeasonOpen() ? (
          <div className="mb-6 flex justify-center">
            <Link
              href={SANTA_CAMERA_PAGE_PATH}
              onClick={() => trackEvent("cta_click", { section: "hero", label: "santa_camera_bar" })}
              className={SEASON_PILL}
            >
              <span className="font-medium text-primary">New</span>
              <span className="truncate">Catch Santa on camera in your room</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        ) : null}
        <h1 className="mx-auto max-w-[17ch] text-balance text-ink sm:max-w-none">
          Bring <HeadlineTile /> old family photos
          <br className="hidden sm:inline" />{" "}
          <span className="underline decoration-primary decoration-dashed decoration-[0.05em] underline-offset-[0.16em]">
            back to life
          </span>
        </h1>

        <div className="mx-auto mt-6 max-w-[36rem] text-pretty text-[16px] leading-[1.6] text-ink-5 sm:text-[18px]">
          Restore torn, faded and water-damaged prints, reunite relatives in one portrait, and add gentle motion to
          the faces you miss. Pay once. No subscription.
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {christmas ? (
            snowy(
              <Link
                href="/christmas-card-maker"
                onClick={() => trackEvent("cta_click", { section: "hero", label: "christmas_card" })}
                className={ON_PLATE}
              >
                Create your Christmas card
              </Link>
            )
          ) : (
            <Link
              href="/examples"
              onClick={() => trackEvent("cta_click", { section: "hero", label: "examples" })}
              className={`${ON_PLATE} pr-2`}
            >
              See real restorations
              <span className="flex -space-x-2" aria-hidden="true">
                {FACES.map((f) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={f.src}
                    src={f.src}
                    alt=""
                    style={{ objectPosition: f.pos }}
                    className="size-7 rounded-full object-cover ring-2 ring-surface"
                  />
                ))}
              </span>
            </Link>
          )}
          {snowy(
            <Link
              href="/login"
              onClick={() => trackEvent("cta_click", { section: "hero", label: "restore_photos" })}
              className={PRIMARY}
            >
              Restore a photo
              <ArrowChip />
            </Link>
          )}
        </div>

        <div className="mt-5 text-[13.5px] leading-5 text-ink-6">
          <span className="tabular-nums">3,100+</span> family archives restored · credits never expire
        </div>
      </div>

      {/* Product stage: a real, recorded run of each tool */}
      <div className={`${COLUMN} relative mt-14 sm:mt-20`}>
        <HeroProof />
      </div>

      <style>{`
        .bb-tile-after { animation: bb-tile-wipe 5.2s cubic-bezier(0.65, 0, 0.35, 1) infinite; }
        .bb-tile-seam { animation: bb-tile-seam 5.2s cubic-bezier(0.65, 0, 0.35, 1) infinite; }
        @keyframes bb-tile-wipe {
          0%, 22% { clip-path: inset(0 100% 0 0); }
          42%, 88% { clip-path: inset(0 0 0 0); opacity: 1; }
          96% { clip-path: inset(0 0 0 0); opacity: 0; }
          100% { clip-path: inset(0 100% 0 0); opacity: 0; }
        }
        @keyframes bb-tile-seam {
          0%, 22% { left: 0%; opacity: 0; }
          24% { opacity: 1; }
          42% { left: calc(100% - 2px); opacity: 1; }
          46%, 100% { left: calc(100% - 2px); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .bb-tile-after { animation: none; clip-path: none; }
          .bb-tile-seam { display: none; }
        }
      `}</style>
    </section>
  );
};
