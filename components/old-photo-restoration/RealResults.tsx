import React from "react";
import Link from "next/link";
import { SECTION, COLUMN, BODY_GAP, SectionHead, SectionFoot } from "@/components/landing/section-head";
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing";

/**
 * Before/after case studies built from BringBack demo outputs in /public
 * (the same set /restoration-benchmark scores).
 * Every note below was written by inspecting the image pair itself: what was
 * repaired, and what was reconstructed or changed and should be checked. Two
 * of the four deliberately show limits — that is the point of the section.
 */
type CaseStudy = {
  id: string;
  tag: string;
  title: string;
  mode: "Restore only" | "Restore + colorize";
  isLimit?: boolean;
  before: { src: string; width: number; height: number; alt: string };
  after: { src: string; width: number; height: number; alt: string };
  repaired: string;
  check: string;
  link?: { href: string; label: string };
};

const CASE_STUDIES: CaseStudy[] = [
  {
    id: "cracked-portrait",
    tag: "Case Study // 01",
    title: "Cracked, chipped sepia portrait of a couple",
    mode: "Restore + colorize",
    before: {
      src: "/torn.webp",
      width: 1328,
      height: 942,
      alt: "Old sepia portrait of a couple with crack lines across both faces and chips of missing emulsion",
    },
    after: {
      src: "/torn-restored.webp",
      width: 1330,
      height: 942,
      alt: "The same couple portrait restored, with cracks and missing chips repaired and color added",
    },
    repaired:
      "A network of cracks across both faces and jackets, plus chips of missing emulsion at the top edge and below the man's collar, were filled. Facial structure, hairstyles, the necklace, and the tie survived intact.",
    check:
      "The sky, foliage, and clothing colors are interpreted, not recovered. The area under the large chip near the jacket was reconstructed from its surroundings.",
  },
  {
    id: "faded-group",
    tag: "Case Study // 02",
    title: "Faded, stained family group on a porch",
    mode: "Restore + colorize",
    before: {
      src: "/faded.webp",
      width: 1184,
      height: 864,
      alt: "Faded sepia photo of a family of six on a porch with a large water stain and a missing chip over one child",
    },
    after: {
      src: "/fade-restored.webp",
      width: 1184,
      height: 880,
      alt: "The same family group restored and colorized, with the stain removed and the missing area rebuilt",
    },
    repaired:
      "Heavy fading, a large water stain across the doorway, corner wear, and a missing chip over the child on the right were repaired. All six faces were kept recognizable.",
    check:
      "With six people, each face occupies a small part of the frame, so zoom in on every face. The green lawn and trees on the right are AI interpretation; the original background there is unreadable.",
  },
  {
    id: "tiny-scan",
    tag: "Case Study // 03",
    title: "Dark, cracked snapshot from a tiny scan",
    mode: "Restore + colorize",
    isLimit: true,
    before: {
      src: "/under-exposed.webp",
      width: 259,
      height: 194,
      alt: "Small, dark, cracked snapshot of five children, only 259 pixels wide",
    },
    after: {
      src: "/under-exposed-restored.webp",
      width: 1184,
      height: 880,
      alt: "The children's snapshot brightened and enlarged, with some crack lines still visible",
    },
    repaired:
      "Exposure, contrast, and color were lifted, and the image was enlarged more than four times from a 259-pixel-wide source.",
    check:
      "This is where AI struggles. Fine cracks across the lower half are still visible, and with so few source pixels the boy on the left came out looking older than in the original. A larger rescan of the print would give the model far more to work with.",
    link: { href: "/guides/why-ai-changes-faces", label: "Why AI changes faces" },
  },
  {
    id: "early-digital",
    tag: "Case Study // 04",
    title: "Early digital-camera photo: noise and low resolution",
    mode: "Restore only",
    isLimit: true,
    before: {
      src: "/old-digi-camera.webp",
      width: 467,
      height: 263,
      alt: "Low-resolution, noisy early digital-camera photo of a woman holding a compact camera",
    },
    after: {
      src: "/restored-old-digi.webp",
      width: 1392,
      height: 752,
      alt: "The same digital photo restored at about three times the resolution with sensor noise removed",
    },
    repaired:
      "Sensor noise and compression softness were removed, and the photo was enlarged about three times, from 467 to 1392 pixels wide. Old digital photos need restoring too.",
    check:
      "The eyes now look toward the camera instead of to the side, an expression change the original did not have. Compare eye direction, hair, and skin texture before keeping a result.",
    link: { href: "/denoise-photos", label: "Denoise & unblur photos" },
  },
];

export function RealResults() {
  return (
    <section id="real-results" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          layout="center"
          eyebrow="Archival Case Studies"
          title={["Old photo restoration", "before and after."]}
          lead={
            <>
              Four BringBack outputs, including two where AI falls short. Each note says what was repaired and what was reconstructed, so you know what to check on your own photo. A restoration like these uses {FEATURE_CREDIT_COSTS.restore.credits} credit.
            </>
          }
        />

        <div className={`${BODY_GAP} grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-stretch`}>
          {CASE_STUDIES.map((study) => (
            <article
              key={study.id}
              className="relative isolate flex flex-col overflow-hidden plate-corners border border-edge/[0.06] bg-surface-2"
            >
              {/* Visual Frame: Padded inset directly inside the card */}
              <div className="p-2 sm:p-2.5">
                <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                  {/* Before Image */}
                  <div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface-3">
                    <img
                      src={study.before.src}
                      alt={study.before.alt}
                      width={study.before.width}
                      height={study.before.height}
                      decoding="async"
                      className="size-full object-cover"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-ink/75 backdrop-blur-md text-[10.5px] font-medium tracking-wide uppercase text-white shadow-xs">
                      <span>Original</span>
                      <span className="hidden sm:inline tabular-nums text-white/70"> · {study.before.width}×{study.before.height}</span>
                    </div>
                  </div>

                  {/* After Image */}
                  <div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface-3">
                    <img
                      src={study.after.src}
                      alt={study.after.alt}
                      width={study.after.width}
                      height={study.after.height}
                      decoding="async"
                      className="size-full object-cover"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-primary/90 backdrop-blur-md text-[10.5px] font-medium tracking-wide uppercase text-white shadow-xs">
                      <span>Restored</span>
                      <span className="hidden sm:inline tabular-nums text-white/80"> · {study.after.width}×{study.after.height}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content Area: Direct editorial flow without nested card boxes */}
              <div className="flex flex-1 flex-col px-5 pb-6 pt-3 sm:px-6 sm:pb-7 sm:pt-4">
                <header className="flex items-center justify-between gap-3">
                  <span className="text-[12.5px] font-mono font-medium tabular-nums text-ink-7">
                    {study.tag}
                  </span>
                  <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-ink-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                    {study.mode}
                  </span>
                </header>

                <h3 className="text-ink text-[19px] sm:text-[21px] font-medium tracking-tight mt-3 mb-4 leading-snug">
                  {study.title}
                </h3>

                <div className="h-px bg-edge/[0.06] mb-4" />

                {/* Repaired Detail Note */}
                <div>
                  <div className="flex items-center gap-1.5 font-medium text-ink text-[12.5px] tracking-tight mb-1">
                    <span className="size-1.5 rounded-full bg-emerald-500 inline-block" />
                    Repaired Detail
                  </div>
                  <p className="bb-copy bb-copy-sm mt-1 max-w-[46rem] text-ink-5">
                    {study.repaired}
                  </p>
                </div>

                <div className="my-4 h-px bg-edge/[0.06]" />

                {/* Check Before You Keep It Note */}
                <div className="mt-auto">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 font-medium text-ink text-[12.5px] tracking-tight">
                      <span className="size-1.5 rounded-full bg-primary inline-block" />
                      Check Before You Keep It
                    </div>
                    {study.isLimit && (
                      <span className="text-[10.5px] font-mono uppercase tracking-wider text-primary font-medium">
                        // AI Limit
                      </span>
                    )}
                  </div>
                  <p className="bb-copy bb-copy-sm mt-1 max-w-[46rem] text-ink-5">
                    {study.check}
                  </p>
                  {study.link && (
                    <div className="mt-2.5">
                      <Link
                        href={study.link.href}
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-primary hover:text-ink transition-colors"
                      >
                        <span>{study.link.label}</span>
                        <span>→</span>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        <SectionFoot
          note={
            <>
              Want to see how we evaluate models objectively? Our restoration benchmark scores identity, damage repair, and invented detail across diverse historical prints.
            </>
          }
          href="/restoration-benchmark"
          label="Explore our restoration benchmark & methodology"
        />
      </div>
    </section>
  );
}
