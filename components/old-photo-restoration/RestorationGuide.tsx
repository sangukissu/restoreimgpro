import React from "react";
import Link from "next/link";
import { Camera, Check, ShieldAlert, Sparkles, ScanLine, ArrowRight } from "lucide-react";
import { SECTION, COLUMN, BODY_GAP, SectionHead, SectionFoot } from "@/components/landing/section-head";
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing";

export function RestorationGuide() {
  return (
    <section id="restoration-guide" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          layout="center"
          eyebrow="Restoration Modes"
          title={["Two clear paths.", "You control the color."]}
          lead="Choose whether to preserve the authentic silver-halide or sepia chemistry of your print, or reconstruct natural, period-appropriate color. Color is an artistic option—never forced."
        />

        {/* 1. The Two Mode Cards with Visual Previews */}
        <div className={`${BODY_GAP} grid gap-4 sm:gap-6 md:grid-cols-2 items-stretch`}>
          {/* Mode 01: Restore Only */}
          <article className="relative isolate flex flex-col overflow-hidden plate-corners border border-edge/[0.06] bg-surface-2">
            <div className="p-2 sm:p-2.5">
              <div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface-3">
                <img
                  src="/childhood-memories-black-and-white.webp"
                  alt="Restored black and white vintage photograph preserving authentic tone"
                  width={1200}
                  height={900}
                  decoding="async"
                  className="size-full object-cover"
                />
                <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-ink/75 backdrop-blur-md text-[11px] font-medium tracking-wide uppercase text-white shadow-xs">
                  <span>Preserve Original Tone</span>
                  <span className="hidden sm:inline text-white/70"> · Monochrome & Sepia</span>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col px-5 pb-6 pt-3 sm:px-6 sm:pb-7 sm:pt-4">
              <header className="flex items-center justify-between gap-3">
                <span className="text-[12.5px] font-mono font-medium tabular-nums text-ink-7">
                  Mode // 01
                </span>
                <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-ink-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                  Authentic Preservation
                </span>
              </header>

              <h3 className="text-ink text-[20px] sm:text-[22px] font-medium tracking-tight mt-3 mb-2 leading-snug">
                Restore Only
              </h3>

              <p className="bb-copy bb-copy-sm mt-1 max-w-[46rem] text-ink-5">
                Repairs tears, scratches, mold, and blur while strictly preserving the authentic silver-gelatin, sepia, or original developer chemistry. Ideal for family archivists, historical genealogists, and framed legacy prints.
              </p>

              <div className="mt-5 space-y-2 border-t border-edge/[0.06] pt-4">
                <div className="flex items-start gap-2 text-[13.5px] text-ink-6">
                  <Check size={15} className="mt-0.5 shrink-0 text-primary" />
                  <span>Preserves authentic monochrome & sepia chemistry without alteration</span>
                </div>
                <div className="flex items-start gap-2 text-[13.5px] text-ink-6">
                  <Check size={15} className="mt-0.5 shrink-0 text-primary" />
                  <span>Eliminates cracks, creases, and emulsion flaking across faces and clothing</span>
                </div>
                <div className="flex items-start gap-2 text-[13.5px] text-ink-6">
                  <Check size={15} className="mt-0.5 shrink-0 text-primary" />
                  <span>Zero synthetic or interpreted color applied</span>
                </div>
              </div>
            </div>
          </article>

          {/* Mode 02: Restore & Colorize */}
          <article className="relative isolate flex flex-col overflow-hidden plate-corners border border-edge/[0.06] bg-surface-2">
            <div className="p-2 sm:p-2.5">
              <div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface-3">
                <img
                  src="/childhood-memories-colorized.webp"
                  alt="Restored and colorized vintage photograph with natural colors"
                  width={1200}
                  height={900}
                  decoding="async"
                  className="size-full object-cover"
                />
                <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-primary/90 backdrop-blur-md text-[11px] font-medium tracking-wide uppercase text-white shadow-xs">
                  <span>Archival Color</span>
                  <span className="hidden sm:inline text-white/80"> · Historical Interpretation</span>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col px-5 pb-6 pt-3 sm:px-6 sm:pb-7 sm:pt-4">
              <header className="flex items-center justify-between gap-3">
                <span className="text-[12.5px] font-mono font-medium tabular-nums text-ink-7">
                  Mode // 02
                </span>
                <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-ink-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                  Living Memory
                </span>
              </header>

              <h3 className="text-ink text-[20px] sm:text-[22px] font-medium tracking-tight mt-3 mb-2 leading-snug">
                Restore & Colorize
              </h3>

              <p className="bb-copy bb-copy-sm mt-1 max-w-[46rem] text-ink-5">
                Repairs all physical surface damage and synthesizes natural, period-appropriate skin tones, clothing dyes, and environmental warmth. Ideal for bringing passed generations closer to young family members.
              </p>

              <div className="mt-5 space-y-2 border-t border-edge/[0.06] pt-4">
                <div className="flex items-start gap-2 text-[13.5px] text-ink-6">
                  <Check size={15} className="mt-0.5 shrink-0 text-primary" />
                  <span>Rebalances faded chemical dyes and lifts deep shadow contrast</span>
                </div>
                <div className="flex items-start gap-2 text-[13.5px] text-ink-6">
                  <Check size={15} className="mt-0.5 shrink-0 text-primary" />
                  <span>Context-aware skin, eye, hair, and garment palette synthesis</span>
                </div>
                <div className="flex items-start gap-2 text-[13.5px] text-ink-6">
                  <Check size={15} className="mt-0.5 shrink-0 text-primary" />
                  <span>Reviewable side-by-side with slider before downloading</span>
                </div>
              </div>
            </div>
          </article>
        </div>

        {/* 2. Strategic Prep & Ethics Matrix (Clean 2-Column Split) */}
        <div className="mt-6 sm:mt-8 grid gap-4 sm:gap-6 md:grid-cols-2 items-stretch">
          {/* Card A: Pre-Scan Best Practices */}
          <div className="relative isolate flex flex-col justify-between overflow-hidden plate-corners border border-edge/[0.06] bg-surface-2 p-6 sm:p-7">
            <div>
              <div className="flex items-center gap-2.5 text-primary mb-3">
                <div className="grid size-8 place-items-center rounded-lg bg-surface text-primary shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                  <Camera size={16} strokeWidth={2} />
                </div>
                <h4 className="text-[17px] font-medium text-ink tracking-tight">Pre-Scan Best Practices</h4>
              </div>
              <p className="text-[13.5px] leading-relaxed text-ink-6 mb-4">
                Higher-resolution source scans provide significantly more genuine facial detail for the reconstruction model.
              </p>
              <ul className="space-y-2.5 text-[13.5px] leading-relaxed text-ink-5">
                <li className="flex items-start gap-2">
                  <span className="size-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <span><strong>Flatbed scanner:</strong> 300+ DPI uncompressed TIFF or high-quality JPG yields optimal clarity.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="size-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <span><strong>Smartphone capture:</strong> Shoot flat in natural window daylight with no harsh overhead glare.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="size-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <span><strong>Frame removal:</strong> Remove photos from glass frames to eliminate reflection hot spots.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="size-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <span><strong>Avoid compression:</strong> Never upload screenshots or images re-saved from messaging apps.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Card B: When Physical Conservation is Required */}
          <div className="relative isolate flex flex-col justify-between overflow-hidden plate-corners border border-edge/[0.06] bg-surface-2 p-6 sm:p-7">
            <div>
              <div className="flex items-center gap-2.5 text-ink-7 mb-3">
                <div className="grid size-8 place-items-center rounded-lg bg-surface text-ink-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                  <ShieldAlert size={16} strokeWidth={2} />
                </div>
                <h4 className="text-[17px] font-medium text-ink tracking-tight">When Physical Conservation is Required</h4>
              </div>
              <p className="text-[13.5px] leading-relaxed text-ink-6 mb-4">
                BringBack creates a restored digital file. Certain rare physical prints require an accredited conservator.
              </p>
              <ul className="space-y-2.5 text-[13.5px] leading-relaxed text-ink-5">
                <li className="flex items-start gap-2">
                  <span className="size-1.5 rounded-full bg-ink-7 mt-2 shrink-0" />
                  <span><strong>Fragile museum artifacts:</strong> Flaking emulsion requiring chemical stabilization by a conservator.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="size-1.5 rounded-full bg-ink-7 mt-2 shrink-0" />
                  <span><strong>Legal & forensic evidence:</strong> Court proceedings requiring chain of custody and zero interpretation.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="size-1.5 rounded-full bg-ink-7 mt-2 shrink-0" />
                  <span><strong>Destroyed structural regions:</strong> Photos where over 80% of facial structure is missing entirely.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="size-1.5 rounded-full bg-ink-7 mt-2 shrink-0" />
                  <span><strong>Original physical prints:</strong> When you need the paper artifact itself repaired, rather than a digital scan.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* 3. Section Foot */}
        <SectionFoot
          note={
            <>
              Each photo restoration costs {FEATURE_CREDIT_COSTS.restore.credits} credit, regardless of whether you choose Restore Only or Restore & Colorize. Credits never expire.
            </>
          }
          href="/pricing"
          label="View restoration pricing & guarantee"
        />
      </div>
    </section>
  );
}
