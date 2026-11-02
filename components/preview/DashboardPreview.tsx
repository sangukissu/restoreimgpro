"use client"

import React, { useState } from "react"
import { Image as ImageIcon, Video, Users, ArrowUpRight, ChevronRight, LayoutDashboard, History, FolderKanban, Settings } from "lucide-react"

export function DashboardPreview() {
  const [activeDock, setActiveDock] = useState(0)

  const dockItems = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "Restore", icon: ImageIcon },
    { label: "Animate", icon: Video },
    { label: "Archives", icon: FolderKanban },
    { label: "Settings", icon: Settings },
  ]

  return (
    <div className="w-full relative pb-28">
      <div className="mb-6">
        <h3 className="text-xl sm:text-2xl font-medium tracking-tight text-neutral-900">
          Target 3: Dashboard Layout &amp; Panel Feel <span className="text-neutral-500 font-normal">max-w-[1080px]</span>
        </h3>
        <p className="text-sm text-neutral-600 mt-1 max-w-2xl">
          Centered container max-w-[1080px], 4-column stats band, squircle tool cards, dividerless table rows, and floating bottom dock navigation with traveling spring highlight.
        </p>
      </div>

      {/* Main Dashboard Container */}
      <div className="max-w-[1080px] mx-auto bg-white border border-neutral-200/80 rounded-[28px] p-6 sm:p-8 shadow-sm space-y-7">
        {/* Title & Action Strip */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-medium tracking-tight text-neutral-900">
              Your archival studio, <span className="text-neutral-500 font-normal">ready for work.</span>
            </h2>
            <p className="text-sm text-neutral-600 mt-0.5">
              All restorations are encrypted and backed by your private Cloudflare R2 bucket.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button 
              type="button" 
              className="h-9 px-4 rounded-full bg-[#262422]/5 text-xs font-medium text-[#262422]/80 hover:bg-[#262422]/10 transition-colors"
            >
              Last 30 days ▾
            </button>
            <button 
              type="button" 
              className="h-9 px-4 rounded-full bg-[#cd6928] text-xs font-medium text-white shadow-xs hover:bg-[#83451e] transition-colors"
            >
              + Upload batch
            </button>
          </div>
        </div>

        {/* 4-Column Stats Band */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-[#f7f6f3] border border-[#262422]/10 rounded-[18px] p-4">
            <div className="flex justify-between items-center text-xs text-neutral-500 mb-1">
              <span>Photos restored</span>
              <span className="text-emerald-600 font-medium">+12.4%</span>
            </div>
            <div className="text-2xl font-medium tracking-tight text-neutral-900 font-mono tabular-nums">
              1,284
            </div>
          </div>

          <div className="bg-[#f7f6f3] border border-[#262422]/10 rounded-[18px] p-4">
            <div className="flex justify-between items-center text-xs text-neutral-500 mb-1">
              <span>Faces animated</span>
              <span className="text-emerald-600 font-medium">+8.1%</span>
            </div>
            <div className="text-2xl font-medium tracking-tight text-neutral-900 font-mono tabular-nums">
              342
            </div>
          </div>

          <div className="bg-[#f7f6f3] border border-[#262422]/10 rounded-[18px] p-4">
            <div className="flex justify-between items-center text-xs text-neutral-500 mb-1">
              <span>Archival storage</span>
              <span className="text-neutral-400">of 50 GB</span>
            </div>
            <div className="text-2xl font-medium tracking-tight text-neutral-900 font-mono tabular-nums">
              14.8 <span className="text-sm text-neutral-500 font-normal">GB</span>
            </div>
          </div>

          <div className="bg-[#f7f6f3] border border-[#262422]/10 rounded-[18px] p-4">
            <div className="flex justify-between items-center text-xs text-neutral-500 mb-1">
              <span>Credits balance</span>
              <span className="text-[#cd6928] font-medium">PRO</span>
            </div>
            <div className="text-2xl font-medium tracking-tight text-neutral-900 font-mono tabular-nums">
              48 <span className="text-sm text-neutral-500 font-normal">rem</span>
            </div>
          </div>
        </div>

        {/* 3 Tool Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Tool 1 */}
          <div className="bg-white border border-[#262422]/12 rounded-[22px] p-1 shadow-xs hover:border-[#cd6928]/50 transition-all cursor-pointer group">
            <div className="bg-[#f7f6f3] rounded-[18px] h-32 flex items-center justify-center relative">
              <div className="size-11 rounded-full bg-white shadow-xs flex items-center justify-center text-[#cd6928]">
                <ImageIcon className="size-5" strokeWidth={1.8} />
              </div>
              <span className="absolute bottom-2 right-3 font-mono text-[11px] text-[#262422]/50">
                1 credit
              </span>
            </div>
            <div className="p-3.5 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-neutral-900">Restore Photo</h4>
                <p className="text-xs text-neutral-500">Fix damage, scratches, and blur</p>
              </div>
              <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Tool 2 */}
          <div className="bg-white border border-[#262422]/12 rounded-[22px] p-1 shadow-xs hover:border-[#cd6928]/50 transition-all cursor-pointer group">
            <div className="bg-[#f7f6f3] rounded-[18px] h-32 flex items-center justify-center relative">
              <div className="size-11 rounded-full bg-white shadow-xs flex items-center justify-center text-[#cd6928]">
                <Video className="size-5" strokeWidth={1.8} />
              </div>
              <span className="absolute bottom-2 right-3 font-mono text-[11px] text-[#262422]/50">
                5 credits
              </span>
            </div>
            <div className="p-3.5 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-neutral-900">Animate Portrait</h4>
                <p className="text-xs text-neutral-500">Gentle eye blink, head tilt, smile</p>
              </div>
              <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Tool 3 */}
          <div className="bg-white border border-[#262422]/12 rounded-[22px] p-1 shadow-xs hover:border-[#cd6928]/50 transition-all cursor-pointer group">
            <div className="bg-[#f7f6f3] rounded-[18px] h-32 flex items-center justify-center relative">
              <div className="size-11 rounded-full bg-white shadow-xs flex items-center justify-center text-[#cd6928]">
                <Users className="size-5" strokeWidth={1.8} />
              </div>
              <span className="absolute bottom-2 right-3 font-mono text-[11px] text-[#262422]/50">
                10 credits
              </span>
            </div>
            <div className="p-3.5 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-neutral-900">Family Heritage</h4>
                <p className="text-xs text-neutral-500">Reunite relatives across eras</p>
              </div>
              <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </div>

        {/* Dividerless Recent Table Plate */}
        <div className="bg-[#f7f6f3] border border-[#262422]/10 rounded-[20px] p-5">
          <div className="flex items-center justify-between mb-3 px-1">
            <h4 className="text-sm font-medium text-neutral-900">Recent studio activity</h4>
            <span className="text-xs text-neutral-500">Clean dividerless rows (no &lt;hr&gt;)</span>
          </div>

          <div className="space-y-0.5">
            <div className="h-8 px-3 rounded-lg flex items-center justify-between text-xs text-neutral-800 hover:bg-black/[0.04] transition-colors cursor-pointer">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Grandparents_1952_Kodachrome.tiff</span>
              </div>
              <span className="font-mono text-neutral-500 tabular-nums">42.4 MB · 4K Master · 10m ago</span>
            </div>

            <div className="h-8 px-3 rounded-lg flex items-center justify-between text-xs text-neutral-800 hover:bg-black/[0.04] transition-colors cursor-pointer bg-black/[0.03]">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="font-medium">High_School_Senior_Portrait_B&amp;W.png</span>
              </div>
              <span className="font-mono text-neutral-700 tabular-nums font-medium">18.1 MB · Colorized · 42m ago</span>
            </div>

            <div className="h-8 px-3 rounded-lg flex items-center justify-between text-xs text-neutral-800 hover:bg-black/[0.04] transition-colors cursor-pointer">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>Military_Company_1944_Panoramic.tiff</span>
              </div>
              <span className="font-mono text-neutral-500 tabular-nums">124.6 MB · Denoise · 78%</span>
            </div>

            <div className="h-8 px-3 rounded-lg flex items-center justify-between text-xs text-neutral-800 hover:bg-black/[0.04] transition-colors cursor-pointer">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Victorian_Family_Tintype_1898.png</span>
              </div>
              <span className="font-mono text-neutral-500 tabular-nums">26.3 MB · Scratch Fix · 2h ago</span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Bottom Dock Navigation */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
        <div className="flex items-center gap-1 p-1 bg-white/90 backdrop-blur-xl border border-neutral-200/90 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
          {dockItems.map((item, index) => {
            const Icon = item.icon
            const isActive = activeDock === index
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setActiveDock(index)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition-all ${
                  isActive
                    ? "bg-neutral-900 text-white shadow-sm"
                    : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100"
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
