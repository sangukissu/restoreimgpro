"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { HeroWorkspace, WORKSPACE_TOOLS } from "./hero-workspace";
import { COLUMN, QuietLink } from "./section-head";
import { PRIMARY, ON_PLATE, ArrowChip } from "@/components/site/plates";
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing";
import { trackEvent } from "@/lib/analytics";

type ToolTab = {
  id: string;
  caption: string;
  cost: string;
  href: string;
  linkLabel: string;
};

const credits = (n: number) => `${n} credit${n === 1 ? "" : "s"}`;

const TABS: ToolTab[] = [
  {
    id: "restore",
    caption: "A creased 1956 print. Cracks, stains and the missing corner rebuilt; faces kept as they were.",
    cost: credits(FEATURE_CREDIT_COSTS.restore.credits),
    href: "/old-photo-restoration",
    linkLabel: "Restore a photo",
  },
  {
    id: "colorize",
    caption: "A black-and-white Christmas at home, given colour that fits the decade instead of a filter.",
    cost: credits(FEATURE_CREDIT_COSTS.colorize.credits),
    href: "/colorize-photos",
    linkLabel: "Colorize a photo",
  },
  {
    id: "portrait",
    caption: "Four photos taken years apart, joined into one portrait with matching light.",
    cost: credits(FEATURE_CREDIT_COSTS.familyPortrait.credits),
    href: "/ai-family-portrait",
    linkLabel: "Create a family portrait",
  },
  {
    id: "animate",
    caption: "A restored wedding portrait, given a smile and a glance around the room. Subtle enough to feel like them.",
    cost: credits(FEATURE_CREDIT_COSTS.animate.credits),
    href: "/ai-photo-animation",
    linkLabel: "Animate a photo",
  },
];

const PRELOAD = [
  "/vintage-family-portraits.webp",
  "/vintage-family-portraits-colorized.webp",
  "/separate-family-portrait-combined.jpg",
  "/videos/thumbs/smile-and-look.webp",
];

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
  const [active, setActive] = useState(TABS[0].id);
  const tab = TABS.find((t) => t.id === active) ?? TABS[0];

  // Warm the other tabs' media once the page has settled, so switching never flashes empty.
  useEffect(() => {
    const warm = () => PRELOAD.forEach((src) => (new Image().src = src));
    if (document.readyState === "complete") warm();
    else window.addEventListener("load", warm, { once: true });
    return () => window.removeEventListener("load", warm);
  }, []);

  return (
    <section className="relative w-full overflow-hidden pb-10 pt-32 sm:pb-16 sm:pt-40">
      {/* Halftone screen, the way old prints were printed; fades out toward the headline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[760px] bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_10%,transparent)_1px,transparent_1.5px)] bg-[length:10px_10px] [mask-image:radial-gradient(ellipse_75%_70%_at_50%_35%,transparent_25%,black_70%,transparent_100%)]"
      />

      <div className={`${COLUMN} relative text-center`}>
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
          <Link
            href="/old-photo-restoration"
            onClick={() => trackEvent("cta_click", { section: "hero", label: "restore_photos" })}
            className={PRIMARY}
          >
            Restore a photo
            <ArrowChip />
          </Link>
        </div>

        <div className="mt-5 text-[13.5px] leading-5 text-ink-6">
          <span className="tabular-nums">3,100+</span> family archives restored · credits never expire
        </div>
      </div>

      {/* Product stage: one tool at a time */}
      <div className={`${COLUMN} relative mt-14 sm:mt-20`}>
        <div className="mx-auto max-w-[1100px]">
          <div className="no-scrollbar -mx-4 flex overflow-x-auto px-4 sm:mx-0 sm:justify-center sm:px-0">
            <div role="tablist" aria-label="BringBack tools" className="inline-flex shrink-0 gap-1 rounded-full bg-surface-2 p-1">
              {WORKSPACE_TOOLS.map((t) => {
                const selected = t.id === active;
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    id={`hero-tab-${t.id}`}
                    aria-selected={selected}
                    aria-controls="hero-stage"
                    onClick={() => {
                      setActive(t.id);
                      trackEvent("hero_tab", { tab: t.id });
                    }}
                    className={`inline-flex h-9 select-none items-center gap-2 whitespace-nowrap rounded-full px-4 text-[14px] font-medium outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-[3px] focus-visible:ring-primary/35 ${
                      selected
                        ? "bg-surface text-ink shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.07)]"
                        : "text-ink-5 hover:text-ink"
                    }`}
                  >
                    <Icon className={`size-4 ${selected ? "text-ink" : "text-ink-7"}`} strokeWidth={1.75} />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative mt-4 plate-corners bg-surface-2 p-2 sm:mt-5 sm:p-2.5">
            <div
              id="hero-stage"
              role="tabpanel"
              aria-labelledby={`hero-tab-${tab.id}`}
              className="relative h-[440px] overflow-hidden plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] sm:h-[560px] lg:h-[620px]"
            >
              <HeroWorkspace active={tab.id} />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <div className="max-w-xl text-pretty text-left text-[14.5px] leading-[1.55] text-ink-5">
              {tab.caption} <span className="whitespace-nowrap tabular-nums text-ink-7">· {tab.cost}</span>
            </div>
            <QuietLink href={tab.href} className="shrink-0">
              {tab.linkLabel}
            </QuietLink>
          </div>
        </div>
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
