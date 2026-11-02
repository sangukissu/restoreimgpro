"use client"

import React from "react"
import Link from "next/link"
import { Play, Star } from "lucide-react"
import { Compare } from "@/components/ui/compare"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { PRIMARY, SECONDARY, ArrowChip } from "@/components/site/plates"

export const Hero: React.FC = () => {
  return (
    <section className={`${SECTION} relative overflow-hidden pt-32 sm:pt-40`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[700px] bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_8%,transparent)_1px,transparent_1.4px)] bg-[length:12px_12px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black,transparent_75%)]"
      />
      <div className={`${COLUMN} relative`}>
        <SectionHead
          as="h1"
          layout="center"
          eyebrow="1 credit · restore-only or restore + colorize"
          title={["AI old photo restoration for your family’s", "cherished memories."]}
          lead="Fix scratches, tears, fading, water marks, and blur. Choose restore-only to keep black-and-white or sepia, or restore and colorize when you want color."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/dashboard/restore" className={PRIMARY}>
                Restore photos <ArrowChip />
              </Link>
              <Link href="#damage-types" className={SECONDARY}>
                <Play className="size-3.5 fill-current" /> See repair demos
              </Link>
            </div>
          }
        />

        {/* Social Proof - Premium Avatar Stack with 3.1K+ Squircles and Cognac Stars */}
        <div className="mt-7 flex items-center justify-center gap-6">
          <div className="relative flex h-12 w-[140px] items-center">
            {["/avatar1.webp", "/avatar2.webp", "/avatar3.webp"].map((src, index) => (
              <div
                key={src}
                className={`absolute top-0 size-11 overflow-hidden rounded-2xl border-2 border-edge/15 shadow-sm transition-transform duration-300 hover:z-50 hover:scale-110 ${
                  index === 0 ? "left-0 z-30 -rotate-6" : ""
                } ${
                  index === 1 ? "left-7 z-20 rotate-6" : ""
                } ${
                  index === 2 ? "left-14 z-10 -rotate-3" : ""
                }`}
              >
                <img
                  src={src}
                  alt="Real BringBack restoration result"
                  className="size-full object-cover"
                  loading="lazy"
                  width={44}
                  height={44}
                />
              </div>
            ))}
            <div className="absolute left-[84px] top-0 flex size-11 rotate-12 items-center justify-center rounded-2xl border-2 border-edge/15 bg-surface-2 text-[12px] font-medium text-ink shadow-sm transition-transform hover:rotate-0 tabular-nums">
              3.1K+
            </div>
          </div>

          <div className="flex flex-col justify-center text-left">
            <div className="mb-1 flex gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} size={14} className="fill-primary text-primary" />
              ))}
            </div>
            <span className="text-[12px] font-medium uppercase tracking-wide text-ink-6">
              Trusted by 3.1K+ Families
            </span>
          </div>
        </div>

        <div className={BODY_GAP}>
          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">
            <div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] sm:aspect-[3/2]">
              <Compare
                firstImage="/ripped.webp"
                secondImage="/ripped-restored.webp"
                firstImageAlt="Old photo with heavy scratches and water damage before restoration"
                secondImageAlt="Restored family portrait with scratches removed by BringBack AI"
                beforeLabel="Original print"
                afterLabel="Restored"
                introFrom={88}
                bend={22}
                showDots
                showLabels
                className="size-full rounded-none border-0"
              />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-4 px-1 text-[13px] text-ink-6">
            <span>Drag to inspect the repair</span>
            <span className="tabular-nums">3,100+ family archives restored</span>
          </div>
        </div>
      </div>
    </section>
  )
}
