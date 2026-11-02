"use client"

import React, { useState } from "react"
import Link from "next/link"
import { PremiumCardPreview } from "./PremiumCardPreview"
import { SectionPlatePreview } from "./SectionPlatePreview"
import { DashboardPreview } from "./DashboardPreview"
import { WorkspacePreview } from "./WorkspacePreview"
import { PricingPreview } from "./PricingPreview"
import { ExternalLink, Sparkles, Code2, Layers } from "lucide-react"

export function PreviewShell() {
  const [activeTab, setActiveTab] = useState(0)

  const tabs = [
    { id: 0, label: "1. Premium Card" },
    { id: 1, label: "2. Section Plate" },
    { id: 2, label: "3. Dashboard" },
    { id: 3, label: "4. Workspace" },
    { id: 4, label: "5. Pricing Table" },
  ]

  return (
    <div className="min-h-screen bg-white text-neutral-900 font-sans selection:bg-neutral-200">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-[#262422]/10 px-4 sm:px-8 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="size-7 rounded-lg bg-[#262422] text-white flex items-center justify-center font-medium text-xs">
            RB
          </div>
          <span className="text-sm font-medium tracking-tight text-[#262422]">
            RestoreImgPro <span className="text-[#262422]/50 font-normal">/ OA-Design Preview Showcase</span>
          </span>
        </div>

        {/* Tab Switcher Pills */}
        <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-[#f7f6f3] border border-[#262422]/10">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-white text-[#262422] shadow-sm"
                  : "text-[#262422]/60 hover:text-[#262422]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <a
            href="/previews/preview-showcase.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#262422]/5 text-xs font-medium text-[#262422]/80 hover:bg-[#262422]/10 transition-colors"
          >
            <span>Standalone HTML</span>
            <ExternalLink className="w-3 h-3 text-[#262422]/40" />
          </a>
          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center h-8 px-3.5 rounded-full bg-[#cd6928] text-xs font-medium text-white hover:bg-[#83451e] transition-colors shadow-xs"
          >
            Open Dashboard
          </Link>
        </div>
      </header>

      {/* Mobile Tab Scroller */}
      <div className="md:hidden flex items-center gap-1 overflow-x-auto p-3 border-b border-[#262422]/10 bg-[#faf9f6]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`whitespace-nowrap px-3 py-1 rounded-full text-xs font-medium transition-all ${
              activeTab === tab.id
                ? "bg-[#262422] text-white"
                : "bg-[#262422]/5 text-[#262422]/70"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Container */}
      <main className="max-w-[1140px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {/* Intro Hero */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f7f6f3] border border-[#262422]/10 text-xs font-medium text-[#262422]/70 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#cd6928]" />
            <span>OpenLabs oa-design System &amp; Founderdada Plates</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#262422] leading-tight">
            Calm, mathematically derived UI/UX.<br />
            <span className="text-[#262422]/50 font-normal">Before site-wide implementation begins.</span>
          </h1>

          <p className="text-sm sm:text-base text-[#262422]/70 mt-3 leading-relaxed">
            Side-by-side visual inspection of the 5 core target transformations: OA Premium Card, section plates, dashboard panel, workspace canvas, and 3-tier pricing table.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 mt-5 text-xs text-[#262422]/60 font-mono">
            <span className="px-2 py-0.5 rounded bg-[#f7f6f3] border border-[#262422]/10">Weight Ceiling ≤ 500</span>
            <span className="px-2 py-0.5 rounded bg-[#f7f6f3] border border-[#262422]/10 text-[#cd6928]">Warm Cognac #cd6928</span>
            <span className="px-2 py-0.5 rounded bg-[#f7f6f3] border border-[#262422]/10">Continuous Squircles</span>
            <span className="px-2 py-0.5 rounded bg-[#f7f6f3] border border-[#262422]/10">7 Named Springs</span>
          </div>
        </div>

        {/* View Switcher */}
        <div className="transition-all duration-200">
          {activeTab === 0 && <PremiumCardPreview />}
          {activeTab === 1 && <SectionPlatePreview />}
          {activeTab === 2 && <DashboardPreview />}
          {activeTab === 3 && <WorkspacePreview />}
          {activeTab === 4 && <PricingPreview />}
        </div>

        {/* Rendered SVG Assets Catalog */}
        <div className="mt-20 pt-10 border-t border-neutral-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h4 className="text-base font-medium text-neutral-900">Rendered Vector Visual Mockups</h4>
              <p className="text-xs text-neutral-500">
                High-resolution vector assets available in <code className="font-mono text-neutral-700">public/previews/</code>
              </p>
            </div>
            <span className="text-xs text-neutral-400 font-mono">5 SVG Vector Artifacts Generated</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <a
              href="/previews/card-preview.svg"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-[#f7f6f3] border border-[#262422]/10 hover:border-[#cd6928]/40 transition-colors block text-left group"
            >
              <span className="font-mono text-[10px] text-[#cd6928] font-medium block mb-1">TARGET 1</span>
              <div className="text-xs font-medium text-[#262422] group-hover:text-[#cd6928] transition-colors">
                card-preview.svg
              </div>
              <span className="text-[11px] text-[#262422]/60 block mt-1">OA Premium Card Anatomy</span>
            </a>

            <a
              href="/previews/section-comparison.svg"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-[#f7f6f3] border border-[#262422]/10 hover:border-[#cd6928]/40 transition-colors block text-left group"
            >
              <span className="font-mono text-[10px] text-[#cd6928] font-medium block mb-1">TARGET 2</span>
              <div className="text-xs font-medium text-[#262422] group-hover:text-[#cd6928] transition-colors">
                section-comparison.svg
              </div>
              <span className="text-[11px] text-[#262422]/60 block mt-1">Section Plate Before vs After</span>
            </a>

            <a
              href="/previews/dashboard-preview.svg"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-[#f7f6f3] border border-[#262422]/10 hover:border-[#cd6928]/40 transition-colors block text-left group"
            >
              <span className="font-mono text-[10px] text-[#cd6928] font-medium block mb-1">TARGET 3</span>
              <div className="text-xs font-medium text-[#262422] group-hover:text-[#cd6928] transition-colors">
                dashboard-preview.svg
              </div>
              <span className="text-[11px] text-[#262422]/60 block mt-1">Dashboard &amp; Bottom Dock</span>
            </a>

            <a
              href="/previews/workspace-preview.svg"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-[#f7f6f3] border border-[#262422]/10 hover:border-[#cd6928]/40 transition-colors block text-left group"
            >
              <span className="font-mono text-[10px] text-[#cd6928] font-medium block mb-1">TARGET 4</span>
              <div className="text-xs font-medium text-[#262422] group-hover:text-[#cd6928] transition-colors">
                workspace-preview.svg
              </div>
              <span className="text-[11px] text-[#262422]/60 block mt-1">Workspace &amp; Slider</span>
            </a>

            <a
              href="/previews/pricing-preview.svg"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-[#f7f6f3] border border-[#262422]/10 hover:border-[#cd6928]/40 transition-colors block text-left group"
            >
              <span className="font-mono text-[10px] text-[#cd6928] font-medium block mb-1">TARGET 5</span>
              <div className="text-xs font-medium text-[#262422] group-hover:text-[#cd6928] transition-colors">
                pricing-preview.svg
              </div>
              <span className="text-[11px] text-[#262422]/60 block mt-1">3-Tier Pricing Table</span>
            </a>
          </div>
        </div>
      </main>
    </div>
  )
}
