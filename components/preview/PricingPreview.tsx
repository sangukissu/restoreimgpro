"use client"

import React, { useState } from "react"
import { Check, ArrowRight } from "lucide-react"

export function PricingPreview() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly")

  return (
    <div className="w-full">
      <div className="mb-6 text-center max-w-2xl mx-auto">
        <h3 className="text-xl sm:text-2xl font-medium tracking-tight text-neutral-900">
          Target 5: Pricing Table <span className="text-neutral-500 font-normal">3-Tier Plates</span>
        </h3>
        <p className="text-sm text-neutral-600 mt-1">
          Quiet warm parchment plates layout. The recommended tier uses a single warm cognac accent hairline — strictly no scale transforms, no loud orange buttons, and no cartoon badges.
        </p>

        {/* Billing Cycle Pill Toggle */}
        <div className="mt-5 inline-flex p-1 rounded-full bg-[#f7f6f3] border border-[#262422]/10">
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              billingCycle === "monthly"
                ? "bg-white text-neutral-900 shadow-sm"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            Monthly billing
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("annual")}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              billingCycle === "annual"
                ? "bg-white text-neutral-900 shadow-sm"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            Annual billing <span className="text-[#cd6928] font-mono text-[11px]">(Save 20%)</span>
          </button>
        </div>
      </div>

      {/* 3-Tier Grid */}
      <div className="max-w-[1000px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {/* Tier 1: Archival Starter */}
        <div className="bg-[#f7f6f3] border border-[#262422]/10 rounded-[24px] p-6 flex flex-col justify-between">
          <div>
            <div className="mb-4">
              <h4 className="text-base font-medium text-neutral-900">Archival Starter</h4>
              <p className="text-xs text-neutral-500 mt-0.5">For testing single heirloom photos.</p>
            </div>

            <div className="flex items-baseline gap-1 my-5">
              <span className="text-4xl font-medium tracking-tight text-neutral-900 font-mono tabular-nums">$0</span>
              <span className="text-xs text-neutral-500 font-medium">/ month</span>
            </div>

            <div className="border-t border-[#262422]/10 pt-4 space-y-2.5 text-xs text-neutral-700">
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={2.5} />
                <span>5 Free restorations</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={2.5} />
                <span>Standard 1080p resolution</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={2.5} />
                <span>Scratches and dust fix</span>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button 
              type="button" 
              className="w-full h-10 rounded-full bg-[#262422]/10 text-xs font-medium text-neutral-800 hover:bg-[#262422]/15 transition-colors"
            >
              Get started free
            </button>
          </div>
        </div>

        {/* Tier 2: All-Access Studio (RECOMMENDED: SINGLE WARM COGNAC ACCENT HAIRLINE) */}
        <div className="bg-white border-2 border-[#cd6928] rounded-[24px] p-6 flex flex-col justify-between shadow-[0_12px_32px_rgba(163,88,36,0.12)] relative">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#cd6928] text-white text-[10px] font-medium tracking-wider px-3 py-0.5 rounded-full uppercase shadow-xs">
            RECOMMENDED
          </div>

          <div>
            <div className="mb-4">
              <h4 className="text-base font-medium text-neutral-900">All-Access Studio</h4>
              <p className="text-xs text-neutral-500 mt-0.5">Unlimited restoration for families.</p>
            </div>

            <div className="flex items-baseline gap-1 my-5">
              <span className="text-4xl font-medium tracking-tight text-neutral-900 font-mono tabular-nums">
                {billingCycle === "annual" ? "$31" : "$39"}
              </span>
              <span className="text-xs text-neutral-500 font-medium">
                {billingCycle === "annual" ? "/ mo (billed $372/yr)" : "/ month"}
              </span>
            </div>

            <div className="border-t border-neutral-200/80 pt-4 space-y-2.5 text-xs text-neutral-800">
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={2.5} />
                <span><strong className="font-medium">150 Credits</strong> per month</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={2.5} />
                <span>Full 4K neural uncompressed export</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={2.5} />
                <span>Generational face animation</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={2.5} />
                <span>Batch processing (up to 20 photos)</span>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button 
              type="button" 
              className="group w-full h-11 inline-flex items-center justify-center gap-3 rounded-full border border-[#b86d3d] bg-[#cd6928] pl-5 pr-1.5 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-1px_0_rgba(110,54,18,0.4),0_1px_2px_rgba(38,36,34,0.14)] hover:bg-[#83451e] active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#b86d3d]/40 transition-all duration-150"
            >
              <span>Subscribe to Studio</span>
              <span className="grid shrink-0 place-items-center size-8 rounded-full bg-white text-[#cd6928] shadow-[0_1px_2px_rgba(110,54,18,0.2)]">
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2.2} />
              </span>
            </button>
          </div>
        </div>

        {/* Tier 3: Heritage Lifetime */}
        <div className="bg-[#f7f6f3] border border-[#262422]/10 rounded-[24px] p-6 flex flex-col justify-between">
          <div>
            <div className="mb-4">
              <h4 className="text-base font-medium text-neutral-900">Heritage Lifetime</h4>
              <p className="text-xs text-neutral-500 mt-0.5">Pay once. Preserve ancestry forever.</p>
            </div>

            <div className="flex items-baseline gap-1 my-5">
              <span className="text-4xl font-medium tracking-tight text-neutral-900 font-mono tabular-nums">$199</span>
              <span className="text-xs text-neutral-500 font-medium">one-time</span>
            </div>

            <div className="border-t border-[#262422]/10 pt-4 space-y-2.5 text-xs text-neutral-700">
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={2.5} />
                <span>1,000 Lifetime credits</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={2.5} />
                <span>Dedicated Cloudflare R2 archive</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={2.5} />
                <span>Private Heritage Memory Book</span>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button 
              type="button" 
              className="w-full h-10 rounded-full bg-[#262422]/10 text-xs font-medium text-neutral-800 hover:bg-[#262422]/15 transition-colors"
            >
              Get lifetime access
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
