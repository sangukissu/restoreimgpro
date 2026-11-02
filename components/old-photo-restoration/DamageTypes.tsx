'use client';

import React from 'react';
import { SECTION, COLUMN, BODY_GAP, SectionHead, SectionFoot } from "@/components/landing/section-head";
import { InViewCompare } from "@/components/landing/in-view-compare";
import { Wrench, ScanLine, Droplets, Sun, Focus } from 'lucide-react';
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing";

const DAMAGE_TYPES = [
  {
    id: "scratches",
    tag: "Damage Type // 01",
    title: "Fix Scratched & Creased Photos",
    icon: Wrench,
    pos: "50% 35%",
    p1: "Over decades, physical photographs naturally accumulate surface damage. Fine scratches from sliding against other prints, deep creases from being folded in wallets, and spiderweb cracks across the emulsion layer can obscure the faces of your loved ones.",
    p2: "BringBack generates a repaired digital version by interpreting damaged areas in the context of nearby pixels. Fine, isolated marks are usually easier to address than broad scratches crossing a face.",
    p3: "Reconstruction can introduce plausible details that were not visible in the scan. Use the comparison slider to check hair, clothing patterns, facial features, and texture against the original.",
    beforeImg: "/scratched.webp",
    afterImg: "/scratched-restored.webp",
    imgAlt: "AI repairing scratched old family photo before and after",
  },
  {
    id: "tears",
    tag: "Damage Type // 02",
    title: "Repair Torn & Ripped Photos",
    icon: ScanLine,
    pos: "50% 35%",
    p1: "Digital restoration can reduce the appearance of a torn corner, a clean rip, or small missing pieces along an edge when the surrounding image still provides enough context.",
    p2: "The model estimates what may belong in a gap from the neighboring shapes, tones, and textures. That estimate is not the exact information that was physically lost.",
    p3: "For the best starting point, place torn pieces as close to their original alignment as possible and scan them together on a flat, evenly lit surface.",
    beforeImg: "/ripped.webp",
    afterImg: "/ripped-restored.webp",
    imgAlt: "Restoring torn old photo with AI technology",
  },
  {
    id: "water",
    tag: "Damage Type // 03",
    title: "Fix Water Damaged & Stained Photos",
    icon: Droplets,
    pos: "50% 45%",
    p1: "Water rings, humidity marks, mold spots, and ink stains can cover both the paper surface and important image detail. Light, localized marks are generally easier to reduce than opaque damage across a face.",
    p2: "BringBack uses the visible surroundings to generate a cleaner version of stained areas. Where the original information is hidden, the output may contain reconstructed rather than recovered detail.",
    p3: "Compare the result at full size, especially around faces, text, jewelry, and patterned clothing, before deciding whether it is suitable for printing.",
    beforeImg: "/water-damaged.webp",
    afterImg: "/water-damage-restored.webp",
    imgAlt: "AI fixing water damage and mold stains on old photo",
  },
  {
    id: "fading",
    tag: "Damage Type // 04",
    title: "Restore Faded & Yellowed Photos",
    icon: Sun,
    pos: "50% 40%",
    p1: "Exposure to sunlight and the natural degradation of photographic chemicals cause old photos to lose their contrast and take on a faded, yellow, or reddish tint. Detail is lost in the shadows, and highlights become blown out.",
    p2: "Restoration can rebalance contrast and reduce a strong color cast where detail is still present. Completely washed-out highlights and blocked shadows may not contain enough information to recover faithfully.",
    p3: "Choose restore-only to keep black-and-white or sepia character, or restore and colorize when you intentionally want interpreted color.",
    beforeImg: "/yellowandfaded.webp",
    afterImg: "/yellowandfaded-restored.webp",
    imgAlt: "Restoring faded and yellowed vintage photograph",
  },
  {
    id: "blur",
    tag: "Damage Type // 05",
    title: "Unblur & Sharpen Old Photos",
    icon: Focus,
    pos: "50% 40%",
    p1: "Vintage cameras often had slow shutter speeds, resulting in motion blur or slightly out-of-focus subjects. When combined with the natural softness of old film stock, faces can lack the crispness we expect today.",
    p2: "AI can add definition to a soft face, but it cannot know details that the camera never captured. Strong blur and very small faces increase the chance of invented eyes, teeth, skin texture, or other features.",
    p3: "Use the clearest scan available and inspect the downloaded pixel dimensions and reconstructed facial details before ordering an enlargement.",
    beforeImg: "/blurred.webp",
    afterImg: "/blurred-restored.webp",
    imgAlt: "AI sharpening and unblurring out of focus old photo",
  },
];

export const DamageTypes: React.FC = () => {
  const leadCard = DAMAGE_TYPES[0];
  const gridCards = DAMAGE_TYPES.slice(1);
  const LeadIcon = leadCard.icon;

  return (
    <section id="damage-types" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          layout="center"
          eyebrow="Repair Capabilities"
          title={["Common old-photo damage.", "One reviewable workflow."]}
          lead="Explore how scratches, tears, stains, fading, and blur can respond differently—and what to check before accepting a generated repair."
        />

        <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-2`}>
          {/* Featured flagship restoration: Scratches & Creases (spans 2 columns on desktop) */}
          <article className="md:col-span-2 flex flex-col lg:flex-row overflow-hidden plate-corners border border-edge/[0.06] bg-surface-2">
            <div className="lg:w-1/2 p-2 sm:p-2.5 flex items-center">
              <InViewCompare
                before={leadCard.beforeImg}
                after={leadCard.afterImg}
                beforeAlt={leadCard.imgAlt}
                afterAlt={leadCard.imgAlt}
                pos={leadCard.pos}
                className="aspect-[3/2] w-full"
              />
            </div>
            <div className="lg:w-1/2 flex flex-1 flex-col justify-between px-5 pb-6 pt-3 sm:px-7 sm:pb-7 sm:pt-6">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[12.5px] font-mono font-medium tabular-nums text-ink-7">
                    {leadCard.tag}
                  </span>
                  <div className="grid size-8 place-items-center rounded-lg bg-surface text-primary shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                    <LeadIcon className="size-4" strokeWidth={1.75} />
                  </div>
                </div>
                <h3 className="text-ink text-[20px] sm:text-[23px] font-medium tracking-tight mb-2">
                  {leadCard.title}
                </h3>
                <p className="bb-copy bb-copy-sm mt-2 max-w-[46rem]">{leadCard.p1}</p>
                <p className="bb-copy bb-copy-sm mt-2 max-w-[46rem]">{leadCard.p2}</p>
              </div>
              <div className="mt-5 rounded-xl border border-edge/[0.08] bg-surface p-3.5 shadow-[var(--plate-shadow)]">
                <div className="flex items-center gap-1.5 font-medium text-ink mb-1 text-[12px] tracking-tight">
                  <span className="size-1.5 rounded-full bg-primary inline-block" />
                  Archival Review Tip
                </div>
                <p className="bb-copy bb-copy-sm mt-1 max-w-[46rem]">{leadCard.p3}</p>
              </div>
            </div>
          </article>

          {/* 2x2 grid for the remaining 4 damage types */}
          {gridCards.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden plate-corners border border-edge/[0.06] bg-surface-2"
              >
                <div className="p-2 sm:p-2.5">
                  <InViewCompare
                    before={item.beforeImg}
                    after={item.afterImg}
                    beforeAlt={item.imgAlt}
                    afterAlt={item.imgAlt}
                    pos={item.pos}
                    className="aspect-[3/2] w-full"
                  />
                </div>
                <div className="flex flex-1 flex-col px-5 pb-6 pt-3 sm:px-6 sm:pb-7 sm:pt-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[12.5px] font-mono font-medium tabular-nums text-ink-7">
                      {item.tag}
                    </span>
                    <div className="grid size-8 place-items-center rounded-lg bg-surface text-primary shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                      <Icon className="size-4" strokeWidth={1.75} />
                    </div>
                  </div>
                  <h3 className="text-ink text-[18px] sm:text-[20px] font-medium tracking-tight mb-2">
                    {item.title}
                  </h3>
                  <p className="bb-copy bb-copy-sm mt-2 max-w-[46rem]">{item.p1}</p>
                  <p className="bb-copy bb-copy-sm mt-2 max-w-[46rem]">{item.p2}</p>
                  <div className="mt-auto pt-5">
                    <div className="rounded-xl border border-edge/[0.08] bg-surface p-3.5 shadow-[var(--plate-shadow)]">
                      <div className="flex items-center gap-1.5 font-medium text-ink mb-1 text-[12px] tracking-tight">
                        <span className="size-1.5 rounded-full bg-primary inline-block" />
                        Archival Review Tip
                      </div>
                      <p className="bb-copy bb-copy-sm mt-1 max-w-[46rem]">{item.p3}</p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <SectionFoot
          note={
            <>
              Also fixes fading, yellowing, blur, and dark exposures.{" "}
              <span className="whitespace-nowrap tabular-nums">
                {FEATURE_CREDIT_COSTS.restore.credits} credit per photo.
              </span>
            </>
          }
          href="/pricing"
          label="View restoration pricing and guarantees"
        />
      </div>
    </section>
  );
};
