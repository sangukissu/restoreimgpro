"use client";

import React, { useState } from "react";
import { Check, Sparkles, ShieldCheck, Zap, Coins, Film, Maximize2, MousePointer2, ArrowRight } from "lucide-react";
import Link from "next/link";

interface ComparisonFeature {
  label: string;
  icon: React.ReactNode;
  bringback: string;
  manual: string;
  free: string;
}

const FEATURES: ComparisonFeature[] = [
  {
    label: "Restoration Quality",
    icon: <Sparkles size={16} />,
    bringback: "Natural, AI-powered",
    manual: "High (Artist dependent)",
    free: "Unnatural / Plastic",
  },
  {
    label: "Privacy & Security",
    icon: <ShieldCheck size={16} />,
    bringback: "Private · uploads auto-deleted in 30 days",
    manual: "Generally Private",
    free: "Data Mining Risk",
  },
  {
    label: "Turnaround Time",
    icon: <Zap size={16} />,
    bringback: "< 30 Seconds",
    manual: "Days or Weeks",
    free: "Fast",
  },
  {
    label: "Cost Per Photo",
    icon: <Coins size={16} />,
    bringback: "~$1 (Affordable)",
    manual: "$50 - $200+",
    free: "Free (Low Quality)",
  },
  {
    label: "Photo Animation",
    icon: <Film size={16} />,
    bringback: "Yes, Lifelike Motion",
    manual: "Not possible",
    free: "Limited / Glitchy",
  },
  {
    label: "High-Res Output",
    icon: <Maximize2 size={16} />,
    bringback: "Yes, Enhanced HD",
    manual: "Yes",
    free: "Low Res / Watermarked",
  },
  {
    label: "Ease of Use",
    icon: <MousePointer2 size={16} />,
    bringback: "1-Click Automatic",
    manual: "Consultation needed",
    free: "Manual Upload",
  },
];

export const Comparison: React.FC = () => {
  const [mobileTab, setMobileTab] = useState<"bringback" | "manual" | "free">("bringback");

  return (
    <section id="comparison" className="w-full px-4 sm:px-6 lg:px-8 py-20 sm:py-28 bg-background transition-colors">
      <div className="max-w-[1240px] mx-auto">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="max-w-2xl">
            {/* Eyebrow Chip */}
            <div className="inline-flex items-center gap-2 rounded-full border border-edge/[0.08] bg-surface px-3 py-1 text-xs font-medium text-ink-6 mb-4 shadow-[var(--plate-shadow)]">
              <span className="size-1.5 rounded-full bg-primary" />
              <span>Comparative analysis</span>
            </div>

            {/* Title */}
            <h2 className="text-[28px] sm:text-[36px] font-medium tracking-[-0.63px] leading-[34px] sm:leading-[44px] text-ink">
              Why BringBack is <br />
              <span className="text-ink-5 font-normal">the smartest choice.</span>
            </h2>
          </div>

          {/* Subtitle */}
          <div className="max-w-sm">
            <p className="text-pretty text-[15.5px] leading-[1.6] text-ink-5">
              We compared the top restoration methods so you don&apos;t have to.
            </p>
          </div>
        </div>

        {/* Master Comparison Plate Container */}
        <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">
          {/* DESKTOP: 12-Column Grid Matrix */}
          <div className="hidden lg:grid grid-cols-12 gap-2 sm:gap-2.5 items-stretch">
            {/* COL 1: Evaluation Features (4 cols) */}
            <div className="lg:col-span-4 flex flex-col justify-between py-3 pl-4 pr-3">
              {/* Header */}
              <div className="h-28 flex flex-col justify-end pb-4 border-b border-edge/[0.06]">
                <span className="font-mono text-[11px] uppercase tracking-wider text-ink-7">Evaluation criteria</span>
                <h3 className="tracking-[-0.015em] text-ink mt-1 font-medium">Core Capabilities</h3>
              </div>

              {/* Rows */}
              <div className="flex flex-col flex-1">
                {FEATURES.map((f, i) => (
                  <div key={i} className="h-16 flex items-center gap-3 border-b border-edge/[0.06] last:border-b-0">
                    <div className="size-7 rounded-lg bg-surface-3 flex items-center justify-center text-ink-6 shrink-0">
                      {f.icon}
                    </div>
                    <span className="text-[14px] font-medium text-ink">{f.label}</span>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="h-24 flex items-center pt-2">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-ink-7 block">Summary</span>
                  <span className="text-[14px] font-medium text-ink">Final Verdict</span>
                </div>
              </div>
            </div>

            {/* COL 2: BringBack AI Spotlight Card (4 cols) */}
            <div className="lg:col-span-4 plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.08)] relative flex flex-col justify-between p-4 sm:p-5 border border-primary/30">
              {/* Top Accent Highlight */}
              <div className="absolute top-0 inset-x-10 h-1 bg-primary rounded-b-full" />

              {/* Header */}
              <div className="h-28 flex flex-col justify-end pb-4 border-b border-edge/[0.06]">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2.5">
                    <div className="size-7 rounded-lg bg-primary text-white flex items-center justify-center shadow-xs">
                      <Sparkles size={14} />
                    </div>
                    <h3 className="tracking-[-0.015em] text-ink font-medium">BringBack</h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-[11.5px] font-medium text-primary">
                    <span className="size-1 rounded-full bg-primary" />
                    Recommended
                  </span>
                </div>
                <p className="text-[12.5px] text-ink-5">Automated AI archival restoration</p>
              </div>

              {/* Rows */}
              <div className="flex flex-col flex-1">
                {FEATURES.map((f, i) => (
                  <div key={i} className="h-16 flex items-center border-b border-edge/[0.06] last:border-b-0">
                    <div className="flex items-center gap-2.5">
                      <div className="size-5 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Check size={12} strokeWidth={2.5} />
                      </div>
                      <span className="text-[14px] font-medium text-ink tabular-nums">{f.bringback}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="h-24 flex items-center justify-between pt-2 border-t border-edge/[0.06]">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-ink-7 block">Advantage</span>
                  <span className="text-[14.5px] font-medium text-primary">Best Overall Value</span>
                </div>
                <Link
                  href="/old-photo-restoration"
                  className="group inline-flex h-9 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#2a1408)] bg-[color-mix(in_srgb,var(--primary)_92%,#2a1408)] pl-3.5 pr-1 text-[13px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(42,20,8,0.35),0_1px_2px_rgba(42,20,8,0.14)] transition-[background-color,transform] duration-150 hover:bg-primary active:translate-y-px active:scale-[0.98] outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35"
                >
                  <span>Restore</span>
                  <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-full bg-white text-primary size-[26px]">
                    <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} />
                  </span>
                </Link>
              </div>
            </div>

            {/* COL 3: Manual Pros (2 cols) */}
            <div className="lg:col-span-2 flex flex-col justify-between py-3 px-3">
              {/* Header */}
              <div className="h-28 flex flex-col justify-end pb-4 border-b border-edge/[0.06]">
                <h3 className="tracking-[-0.015em] text-ink font-medium">Manual Pros</h3>
                <p className="text-[12.5px] text-ink-6 mt-1">Specialized human studio</p>
              </div>

              {/* Rows */}
              <div className="flex flex-col flex-1">
                {FEATURES.map((f, i) => (
                  <div key={i} className="h-16 flex items-center border-b border-edge/[0.06] last:border-b-0">
                    <span className="text-[13.5px] text-ink-5 tabular-nums">{f.manual}</span>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="h-24 flex items-center pt-2">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-ink-7 block">Drawback</span>
                  <span className="text-[13.5px] font-normal text-ink-5">Too Expensive</span>
                </div>
              </div>
            </div>

            {/* COL 4: Free Tools (2 cols) */}
            <div className="lg:col-span-2 flex flex-col justify-between py-3 px-3">
              {/* Header */}
              <div className="h-28 flex flex-col justify-end pb-4 border-b border-edge/[0.06]">
                <h3 className="tracking-[-0.015em] text-ink font-medium">Free Tools</h3>
                <p className="text-[12.5px] text-ink-6 mt-1">Generic mobile filters</p>
              </div>

              {/* Rows */}
              <div className="flex flex-col flex-1">
                {FEATURES.map((f, i) => (
                  <div key={i} className="h-16 flex items-center border-b border-edge/[0.06] last:border-b-0">
                    <span className="text-[13.5px] text-ink-5">{f.free}</span>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="h-24 flex items-center pt-2">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-ink-7 block">Drawback</span>
                  <span className="text-[13.5px] font-normal text-ink-5">Low Quality</span>
                </div>
              </div>
            </div>
          </div>

          {/* MOBILE: Segmented Pill Switcher with Raised Card Viewport */}
          <div className="lg:hidden flex flex-col gap-3">
            {/* Pill Switcher */}
            <div className="grid grid-cols-3 gap-1 bg-surface-3 p-1 rounded-full text-xs font-medium">
              <button
                type="button"
                onClick={() => setMobileTab("bringback")}
                className={`py-1.5 rounded-full transition-all text-center ${
                  mobileTab === "bringback"
                    ? "bg-surface text-ink shadow-[var(--plate-shadow)] font-medium"
                    : "text-ink-6 hover:text-ink"
                }`}
              >
                BringBack
              </button>
              <button
                type="button"
                onClick={() => setMobileTab("manual")}
                className={`py-1.5 rounded-full transition-all text-center ${
                  mobileTab === "manual"
                    ? "bg-surface text-ink shadow-[var(--plate-shadow)] font-medium"
                    : "text-ink-6 hover:text-ink"
                }`}
              >
                Manual
              </button>
              <button
                type="button"
                onClick={() => setMobileTab("free")}
                className={`py-1.5 rounded-full transition-all text-center ${
                  mobileTab === "free"
                    ? "bg-surface text-ink shadow-[var(--plate-shadow)] font-medium"
                    : "text-ink-6 hover:text-ink"
                }`}
              >
                Free Tools
              </button>
            </div>

            {/* Mobile Card */}
            <div className="plate-corners-sm bg-surface p-5 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] border border-edge/[0.06]">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-edge/[0.06]">
                <div className="flex items-center gap-2">
                  <div className="size-7 rounded-lg bg-primary text-white flex items-center justify-center">
                    <Sparkles size={14} />
                  </div>
                  <div>
                    <h3 className="tracking-[-0.015em] text-ink font-medium capitalize">
                      {mobileTab === "bringback" ? "BringBack AI" : mobileTab === "manual" ? "Manual Pros" : "Free Tools"}
                    </h3>
                    <span className="text-[11.5px] text-ink-6">
                      {mobileTab === "bringback" ? "Recommended Choice" : mobileTab === "manual" ? "Studio Artist" : "Ad-supported"}
                    </span>
                  </div>
                </div>

                {mobileTab === "bringback" && (
                  <span className="rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                    Winner
                  </span>
                )}
              </div>

              {/* Rows */}
              <div className="space-y-3.5">
                {FEATURES.map((f, i) => (
                  <div key={i} className="flex items-start justify-between gap-3 pb-3 border-b border-edge/[0.06] last:border-b-0 last:pb-0">
                    <span className="text-[13px] text-ink-5 font-normal">{f.label}</span>
                    <span className="text-[13px] font-medium text-ink text-right tabular-nums">
                      {mobileTab === "bringback" ? f.bringback : mobileTab === "manual" ? f.manual : f.free}
                    </span>
                  </div>
                ))}
              </div>

              {/* Mobile Footer */}
              <div className="mt-5 pt-4 border-t border-edge/[0.06] flex items-center justify-between">
                <div>
                  <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-7 block">Verdict</span>
                  <span className="text-[13.5px] font-medium text-ink">
                    {mobileTab === "bringback" ? "Best Overall Value" : mobileTab === "manual" ? "Too Expensive" : "Low Quality"}
                  </span>
                </div>
                {mobileTab === "bringback" && (
                  <Link
                    href="/old-photo-restoration"
                    className="group inline-flex h-8 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#2a1408)] bg-[color-mix(in_srgb,var(--primary)_92%,#2a1408)] pl-3 pr-1 text-[12px] font-medium text-white shadow-xs"
                  >
                    <span>Restore</span>
                    <span className="grid size-5 place-items-center rounded-full bg-white text-primary">
                      <ArrowRight size={10} strokeWidth={2.5} />
                    </span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
