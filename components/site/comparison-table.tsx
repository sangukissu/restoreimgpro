"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Check, Sparkles } from "lucide-react"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { INLINE_LINK } from "@/components/site/plates"

export type ComparisonFeature = {
  label: string
  icon: React.ReactNode
  bringback: string
  manual: string
  free: string
}

type ComparisonTableProps = {
  id?: string
  eyebrow: string
  title: readonly [string, string]
  lead: string
  features: ComparisonFeature[]
  manualLabel: string
  freeLabel: string
  verdicts: readonly [string, string, string]
  manualSubtitle?: string
  freeSubtitle?: string
  bringbackSubtitle?: string
  footnote?: string
  compareLinks?: readonly { href: string; label: string }[]
}

export function ComparisonTable({
  id = "comparison",
  eyebrow,
  title,
  lead,
  features,
  manualLabel,
  freeLabel,
  verdicts,
  manualSubtitle = "Specialized human studio",
  freeSubtitle = "Basic automated filters",
  bringbackSubtitle = "Automated AI archival restoration",
  footnote,
  compareLinks,
}: ComparisonTableProps) {
  const [mobileTab, setMobileTab] = useState<"bringback" | "manual" | "free">("bringback")

  return (
    <section id={id} className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow={eyebrow} title={title} lead={lead} layout="center" />

        <div className={`${BODY_GAP} rounded-[var(--plate-radius,28px)] bg-surface-2 p-2 sm:p-3 lg:p-4 border border-edge/[0.06] shadow-xs`}>
          {/* DESKTOP TABLE (md and up) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left">
              <caption className="sr-only">
                Compare BringBack with {manualLabel} and {freeLabel}
              </caption>
              <thead>
                <tr>
                  {/* Col 1: Criteria Header (Distinguished with Right Border) */}
                  <th scope="col" className="w-[26%] p-5 sm:p-6 border-b border-edge/[0.08] border-r border-edge/[0.06] align-bottom">
                    <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-6 block mb-1">
                      // Criteria
                    </span>
                    <span className="text-[15px] font-semibold text-ink tracking-tight">
                      What matters
                    </span>
                  </th>

                  {/* Col 2: BringBack Hero Spotlight Header (Enclosed Card with Top Border & Cap) */}
                  <th
                    scope="col"
                    className="w-[28%] bg-surface border-t-2 border-t-primary border-x border-edge/[0.12] dark:border-edge/[0.2] rounded-t-2xl p-5 sm:p-6 shadow-[0_-2px_14px_rgba(0,0,0,0.03)] relative z-10 align-bottom"
                  >
                    {/* Top Cognac Accent Line */}
                    <div className="absolute top-0 inset-x-8 h-[2px] bg-primary rounded-full" />

                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div className="size-6 rounded-md bg-primary text-white flex items-center justify-center shadow-xs">
                          <Sparkles size={13} />
                        </div>
                        <span className="text-[17px] font-semibold text-ink tracking-tight">BringBack</span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                        <span className="size-1 rounded-full bg-primary animate-pulse" />
                        Recommended
                      </span>
                    </div>
                    <p className="text-[12px] text-ink-5 font-normal">
                      {bringbackSubtitle}
                    </p>
                  </th>

                  {/* Col 3: Manual Pros Header */}
                  <th scope="col" className="w-[23%] p-5 sm:p-6 border-b border-edge/[0.08] align-bottom">
                    <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-6 block mb-1">
                      // Alternative
                    </span>
                    <span className="text-[15px] font-semibold text-ink block tracking-tight">
                      {manualLabel}
                    </span>
                    <span className="text-[12px] text-ink-6 block font-normal mt-0.5">
                      {manualSubtitle}
                    </span>
                  </th>

                  {/* Col 4: Free Tools Header */}
                  <th scope="col" className="w-[23%] p-5 sm:p-6 border-b border-edge/[0.08] align-bottom">
                    <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-6 block mb-1">
                      // Alternative
                    </span>
                    <span className="text-[15px] font-semibold text-ink block tracking-tight">
                      {freeLabel}
                    </span>
                    <span className="text-[12px] text-ink-6 block font-normal mt-0.5">
                      {freeSubtitle}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {features.map((feature) => (
                  <tr key={feature.label} className="group">
                    {/* Col 1: Distinct Spec Name with Micro-Tile & Right Border */}
                    <th
                      scope="row"
                      className="p-5 sm:p-6 border-b border-edge/[0.06] border-r border-edge/[0.06] font-medium align-middle"
                    >
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-lg bg-surface border border-edge/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-center text-primary shrink-0 transition-transform group-hover:scale-105">
                          {feature.icon}
                        </div>
                        <span className="text-[14px] font-semibold tracking-[-0.01em] text-ink">
                          {feature.label}
                        </span>
                      </div>
                    </th>

                    {/* Col 2: BringBack Value with Checkmark & Continuous Side Borders */}
                    <td className="bg-surface border-x border-edge/[0.12] dark:border-edge/[0.2] border-b border-edge/[0.06] p-5 sm:p-6 shadow-[0_0_16px_rgba(0,0,0,0.02)] relative z-10 align-middle">
                      <div className="flex items-center gap-2.5">
                        <div className="size-5 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                          <Check size={12} strokeWidth={2.5} />
                        </div>
                        <span className="text-[14px] font-medium leading-[1.5] text-ink tabular-nums">
                          {feature.bringback}
                        </span>
                      </div>
                    </td>

                    {/* Col 3: Manual Value */}
                    <td className="p-5 sm:p-6 border-b border-edge/[0.06] text-[13.5px] leading-[1.5] text-ink-5 align-middle tabular-nums">
                      {feature.manual}
                    </td>

                    {/* Col 4: Free Value */}
                    <td className="p-5 sm:p-6 border-b border-edge/[0.06] text-[13.5px] leading-[1.5] text-ink-5 align-middle tabular-nums">
                      {feature.free}
                    </td>
                  </tr>
                ))}

                {/* Verdict Row (Bottom line) */}
                <tr>
                  {/* Col 1: Bottom Line Label */}
                  <th scope="row" className="p-5 sm:p-6 border-r border-edge/[0.06] align-middle">
                    <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-6 block mb-0.5">
                      // Summary
                    </span>
                    <span className="text-[14px] font-semibold text-ink tracking-tight">
                      Bottom line
                    </span>
                  </th>

                  {/* Col 2: BringBack Verdict with Enclosed Bottom Border & Rounded Cap */}
                  <td className="bg-surface border-b-2 border-b-primary/40 border-x border-edge/[0.12] dark:border-edge/[0.2] rounded-b-2xl p-5 sm:p-6 shadow-[0_8px_20px_-6px_rgba(0,0,0,0.06)] relative z-10 align-middle">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-primary shrink-0" />
                      <span className="text-[14.5px] font-semibold text-primary">
                        {verdicts[0]}
                      </span>
                    </div>
                  </td>

                  {/* Col 3: Manual Verdict */}
                  <td className="p-5 sm:p-6 text-[13px] leading-[1.5] text-ink-6 align-middle">
                    {verdicts[1]}
                  </td>

                  {/* Col 4: Free Verdict */}
                  <td className="p-5 sm:p-6 text-[13px] leading-[1.5] text-ink-6 align-middle">
                    {verdicts[2]}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* MOBILE VIEW (< md) - Interactive Tabbed Card */}
          <div className="md:hidden flex flex-col gap-3">
            {/* Pill Switcher */}
            <div className="grid grid-cols-3 gap-1 bg-surface-3 p-1 rounded-full text-xs font-medium">
              <button
                type="button"
                onClick={() => setMobileTab("bringback")}
                className={`py-2 px-2 rounded-full transition-all text-center flex items-center justify-center gap-1 ${
                  mobileTab === "bringback"
                    ? "bg-surface text-ink shadow-[var(--plate-shadow)] font-medium"
                    : "text-ink-6 hover:text-ink"
                }`}
              >
                <span>BringBack</span>
                <span className="size-1.5 rounded-full bg-primary" />
              </button>
              <button
                type="button"
                onClick={() => setMobileTab("manual")}
                className={`py-2 px-2 rounded-full transition-all text-center truncate ${
                  mobileTab === "manual"
                    ? "bg-surface text-ink shadow-[var(--plate-shadow)] font-medium"
                    : "text-ink-6 hover:text-ink"
                }`}
              >
                {manualLabel}
              </button>
              <button
                type="button"
                onClick={() => setMobileTab("free")}
                className={`py-2 px-2 rounded-full transition-all text-center truncate ${
                  mobileTab === "free"
                    ? "bg-surface text-ink shadow-[var(--plate-shadow)] font-medium"
                    : "text-ink-6 hover:text-ink"
                }`}
              >
                {freeLabel}
              </button>
            </div>

            {/* Mobile Spotlight Card */}
            <div
              className={`plate-corners-sm p-4 sm:p-5 transition-colors ${
                mobileTab === "bringback"
                  ? "bg-surface border-2 border-primary/40 shadow-[var(--plate-shadow)] relative"
                  : "bg-surface border border-edge/[0.08]"
              }`}
            >
              {/* Top Accent bar for BringBack */}
              {mobileTab === "bringback" && (
                <div className="absolute top-0 inset-x-8 h-[2px] bg-primary rounded-full" />
              )}

              {/* Card Header */}
              <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-edge/[0.06]">
                <div className="flex items-center gap-2">
                  <div className="size-7 rounded-lg bg-primary text-white flex items-center justify-center shadow-xs">
                    <Sparkles size={14} />
                  </div>
                  <div>
                    <h3 className="tracking-[-0.015em] text-ink font-semibold text-[15px]">
                      {mobileTab === "bringback" ? "BringBack" : mobileTab === "manual" ? manualLabel : freeLabel}
                    </h3>
                    <span className="text-[11.5px] text-ink-6 block font-normal">
                      {mobileTab === "bringback"
                        ? bringbackSubtitle
                        : mobileTab === "manual"
                        ? manualSubtitle
                        : freeSubtitle}
                    </span>
                  </div>
                </div>

                {mobileTab === "bringback" && (
                  <span className="rounded-full bg-primary/10 border border-primary/20 px-2 py-0.5 text-[11px] font-medium text-primary">
                    Recommended
                  </span>
                )}
              </div>

              {/* Rows */}
              <div className="divide-y divide-edge/[0.06]">
                {features.map((f, i) => (
                  <div
                    key={i}
                    className="flex items-start justify-between gap-2.5 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="size-5 rounded-md bg-surface-3 flex items-center justify-center text-primary shrink-0">
                        {f.icon}
                      </div>
                      <span className="text-[13px] font-semibold text-ink truncate">{f.label}</span>
                    </div>
                    <div className="text-right shrink-0 max-w-[58%]">
                      {mobileTab === "bringback" ? (
                        <span className="inline-flex items-start justify-end gap-1 text-[13px] font-medium text-ink tabular-nums text-right">
                          <Check size={12} className="text-primary shrink-0 mt-0.5" strokeWidth={2.5} />
                          <span>{f.bringback}</span>
                        </span>
                      ) : (
                        <span className="text-[13px] text-ink-5 font-normal tabular-nums">
                          {mobileTab === "manual" ? f.manual : f.free}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Mobile Verdict */}
              <div className="mt-4 pt-3 border-t border-edge/[0.06] flex items-center justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-ink-6 block">
                    // Bottom line
                  </span>
                  <span
                    className={`text-[13.5px] font-semibold ${
                      mobileTab === "bringback" ? "text-primary" : "text-ink"
                    }`}
                  >
                    {mobileTab === "bringback" ? verdicts[0] : mobileTab === "manual" ? verdicts[1] : verdicts[2]}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Subtle Archival Footnote */}
          <div className="mt-3.5 pt-3 border-t border-edge/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-2 text-[12px] text-ink-6">
            <span className="flex items-center gap-1.5">
              <span className="size-1 rounded-full bg-primary shrink-0" />
              <span>
                {footnote || "1 credit per photo restoration. Review facial and texture detail before downloading."}
              </span>
            </span>
            <span className="font-mono text-[11px] text-ink-6 sm:text-right">
              Credits never expire
            </span>
          </div>
        </div>

        {compareLinks && compareLinks.length > 0 && (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[14px] text-ink-5">
            <span>Detailed side-by-side reviews:</span>
            {compareLinks.map((item) => (
              <Link key={item.href} href={item.href} className={INLINE_LINK}>
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
