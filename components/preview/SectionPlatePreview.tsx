"use client"

import React from "react"
import { ArrowRight, Sparkles, UploadCloud, ShieldCheck, Check } from "lucide-react"

export function SectionPlatePreview() {
  return (
    <div className="w-full space-y-10">
      <div>
        <h3 className="text-xl sm:text-2xl font-medium tracking-tight text-neutral-900">
          Target 2: Modified Section Plate <span className="text-neutral-500 font-normal">Before vs After</span>
        </h3>
        <p className="text-sm text-neutral-600 mt-1 max-w-2xl">
          Direct side-by-side comparison of a landing page section: from the existing busy container with orange badges to a quiet warm parchment stage plate with TwoTone headings, white squircle cards, and a single warm cognac primary action pill.
        </p>
      </div>

      {/* =========================================================================
          BEFORE: Existing HowItWorks Section
          ========================================================================= */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-xs font-medium uppercase tracking-wider text-neutral-500">Before: Existing Section (`HowItWorks.tsx`)</span>
          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-orange-100 text-[#FF4D00]">
            Heavy Container &amp; Loud Badges
          </span>
        </div>

        <div className="bg-[#E6E6E6] rounded-[2rem] p-6 sm:p-8">
          <div className="text-xs font-medium text-[#FF4D00] tracking-widest uppercase mb-2">
            // HOW BRINGBACK AI WORKS //
          </div>
          <h2 className="text-2xl sm:text-3xl font-medium text-[#111111] mb-6">
            Restore Your Family Legacy in 3 Steps
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Step 1 */}
            <div className="bg-white rounded-[1.5rem] p-6 shadow-sm">
              <div className="text-4xl font-medium text-neutral-300 mb-2 font-mono">01</div>
              <h4 className="text-lg font-medium text-neutral-900 mb-1">Upload Damaged Photo</h4>
              <p className="text-xs text-neutral-600 leading-relaxed font-normal">
                Drag &amp; drop any damaged, faded, or torn family photograph.
              </p>
              <div className="mt-4 p-2 bg-orange-50 rounded-lg text-[11px] font-medium text-[#FF4D00]">
                Supports JPG, PNG, TIFF up to 50MB
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white rounded-[1.5rem] p-6 shadow-sm">
              <div className="text-4xl font-medium text-neutral-300 mb-2 font-mono">02</div>
              <h4 className="text-lg font-medium text-neutral-900 mb-1">AI Neural Inpainting</h4>
              <p className="text-xs text-neutral-600 leading-relaxed font-normal">
                Generative AI reconstructs missing faces, scratches, and tears in seconds.
              </p>
              <div className="mt-4 p-2 bg-emerald-50 rounded-lg text-[11px] font-medium text-emerald-700">
                99.8% Facial Fidelity Match
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white rounded-[1.5rem] p-6 shadow-sm">
              <div className="text-4xl font-medium text-neutral-300 mb-2 font-mono">03</div>
              <h4 className="text-lg font-medium text-neutral-900 mb-1">Download 4K Archival</h4>
              <p className="text-xs text-neutral-600 leading-relaxed font-normal">
                Export high-resolution uncompressed master files ready for gallery framing.
              </p>
              <div className="mt-4 p-2 bg-amber-50 rounded-lg text-[11px] font-medium text-amber-700">
                Direct 300 DPI Print Ready
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          AFTER: Authentic OA Section Plate
          ========================================================================= */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-xs font-medium uppercase tracking-wider text-[#cd6928]">After: Modified Section Plate</span>
          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#cd6928]/10 text-[#cd6928] border border-[#cd6928]/20">
            Quiet Warm Parchment Stage &amp; Squircles (`PLATE` + `RAISED`)
          </span>
        </div>

        {/* The Quiet Warm Parchment Stage: bg-surface-2 plate-corners, no border */}
        <div className="bg-[#f7f6f3] rounded-[24px] sm:rounded-[36px] p-6 sm:p-10 space-y-8">
          {/* TwoTone Heading Strip */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-neutral-500 mb-2">
                Restoration Architecture
              </div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-neutral-900">
                Three steps. <span className="text-neutral-500 font-normal">A lifetime preserved.</span>
              </h2>
            </div>
            <p className="text-sm text-neutral-600 max-w-sm leading-relaxed">
              Every photograph is treated as an irreplaceable family heirloom, enhanced with mathematical restraint.
            </p>
          </div>

          {/* 3 White Squircle Cards (`RAISED`) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Card 1 */}
            <div className="bg-white rounded-[20px] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_0_0_1px_rgba(38,38,38,0.06)] flex flex-col justify-between min-h-[220px]">
              <div>
                <div className="font-mono text-xs text-neutral-400 mb-2 font-medium">STEP 01</div>
                <h4 className="text-base font-medium text-neutral-900 mb-1.5 tracking-tight">Scan &amp; upload</h4>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  Drop original prints, slides, or tintypes. Metadata and color profiles are preserved without lossy compression.
                </p>
              </div>
              <div className="pt-4 border-t border-neutral-100 flex items-center justify-between text-xs">
                <span className="font-mono text-neutral-400">RAW · TIFF · PNG</span>
                <span className="text-neutral-700 font-medium">Instant hash</span>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-white rounded-[20px] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_0_0_1px_rgba(38,38,38,0.06)] flex flex-col justify-between min-h-[220px]">
              <div>
                <div className="font-mono text-xs text-neutral-400 mb-2 font-medium">STEP 02</div>
                <h4 className="text-base font-medium text-neutral-900 mb-1.5 tracking-tight">Neural inpainting</h4>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  Continuous diffusion restores lost facial contours, repairs water creases, and balances historical film grain.
                </p>
              </div>
              <div className="pt-4 border-t border-neutral-100 flex items-center justify-between text-xs">
                <span className="font-mono text-neutral-400">Sub-pixel GAN</span>
                <span className="text-[#cd6928] font-medium">Zero hallucination</span>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-white rounded-[20px] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_0_0_1px_rgba(38,36,34,0.08)] flex flex-col justify-between min-h-[220px]">
              <div>
                <div className="font-mono text-xs text-neutral-400 mb-2 font-medium">STEP 03</div>
                <h4 className="text-base font-medium text-neutral-900 mb-1.5 tracking-tight">Archival keepsake</h4>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  Export 300 DPI master files or composite lost ancestors into harmonized generational family portraits.
                </p>
              </div>
              <div className="pt-4 border-t border-neutral-100 flex items-center justify-between text-xs">
                <span className="font-mono text-neutral-400">Museum grade</span>
                <span className="text-neutral-700 font-medium">Export master</span>
              </div>
            </div>
          </div>

          {/* Primary Action Pill with ArrowChip (Heritage Archival Cognac) */}
          <div className="flex justify-center pt-2">
            <button 
              type="button" 
              className="group inline-flex h-11 items-center justify-center gap-3 whitespace-nowrap rounded-full border border-[#b86d3d] bg-[#cd6928] pl-5 pr-1.5 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(110,54,18,0.4),0_1px_2px_rgba(38,36,34,0.14)] transition-all duration-150 hover:bg-[#83451e] active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#b86d3d]/40"
            >
              <span>Start image restoration</span>
              <span className="grid shrink-0 place-items-center size-8 rounded-full bg-white text-[#cd6928] shadow-[0_1px_2px_rgba(110,54,18,0.2)]">
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2.2} />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
