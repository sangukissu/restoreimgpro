"use client"

import React from "react"
import Image from "next/image"
import { ShieldCheck, Zap, Lock } from "lucide-react"
import { Compare } from "@/components/ui/compare"

export function LoginShowcase() {
  return (
    <div className="plate-corners relative flex h-full flex-col justify-between overflow-hidden bg-surface-2 p-2 sm:p-2.5 border border-edge/[0.06]">
      {/* Main Archival Restoration Viewport taking full top space with maximum height */}
      <div className="relative flex-1 min-h-[440px] sm:min-h-[520px] w-full">
        <div className="plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] relative h-full w-full overflow-hidden">
          <Compare
            firstImage="/scratched.webp"
            secondImage="/scratched-restored.webp"
            firstImageAlt="Original 1942 scratched portrait"
            secondImageAlt="Archival 4K restored family portrait"
            beforeLabel="Original print"
            afterLabel="Archival 4K"
            introFrom={88}
            bend={22}
            showDots={true}
            showLabels={true}
            className="size-full rounded-none border-0"
          />
        </div>
      </div>

      {/* Middle: Verified Customer Heirloom Testimonial */}
      <div className="my-2.5 plate-corners-sm bg-surface p-4 sm:p-5 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] flex flex-col justify-between gap-3">
        <p className="text-[13.5px] sm:text-[14px] leading-relaxed text-ink-4 font-normal">
          &ldquo;I found my grandfather&apos;s war photos in a shoebox. Most were water-damaged and fading. After using BringBack, I could finally see his face clearly in his uniform. It felt like meeting him for the first time.&rdquo;
        </p>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2.5">
            <div className="relative size-8 rounded-full overflow-hidden border border-edge/[0.1] shrink-0 bg-surface-2">
              <Image
                src="/avatar1.webp"
                alt="Emma Chen"
                fill
                className="object-cover"
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-[13px] font-medium text-ink">Emma Chen</span>
                <span className="inline-flex items-center text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded-full">
                  ✓ Verified Heirloom
                </span>
              </div>
              <span className="text-[11.5px] text-ink-6 font-normal">
                Restored 1944 Family Collection
              </span>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-0.5 text-[11px] text-ink-6">
            <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Identity Protected</span>
          </div>
        </div>
      </div>

      {/* Bottom Trust Matrix Strip */}
      <div className="grid grid-cols-3 gap-2 px-1 py-1 border-t border-edge/[0.06]">
        <div className="flex items-center gap-1.5 text-ink-5">
          <Lock className="size-3.5 shrink-0 text-ink-6" />
          <div className="flex flex-col leading-tight">
            <span className="text-[11px] font-medium text-ink">100% Private</span>
            <span className="text-[10px] text-ink-6">Zero AI model training</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-ink-5">
          <Zap className="size-3.5 shrink-0 text-ink-6" />
          <div className="flex flex-col leading-tight">
            <span className="text-[11px] font-medium text-ink">&lt; 30 Seconds</span>
            <span className="text-[10px] text-ink-6">Instant 4K processing</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-ink-5">
          <ShieldCheck className="size-3.5 shrink-0 text-ink-6" />
          <div className="flex flex-col leading-tight">
            <span className="text-[11px] font-medium text-ink">Likeness Lock</span>
            <span className="text-[10px] text-ink-6">Facial landmark anchor</span>
          </div>
        </div>
      </div>
    </div>
  )
}
