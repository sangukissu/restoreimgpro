"use client"

import React, { useRef, useState, useEffect } from "react"
import { History, ChevronRight, ChevronDown, CheckCircle2, Clock, Image as ImageIcon } from "lucide-react"

interface RestorationItem {
  id: string
  title: string
  status: "ready" | "processing" | "queued"
  meta: string
  time: string
}

const SAMPLE_ITEMS: RestorationItem[] = [
  { id: "1", title: "Wedding portrait 1964", status: "ready", meta: "4K Master", time: "2m ago" },
  { id: "2", title: "Military battalion unit", status: "ready", meta: "B&W Revived", time: "14m ago" },
  { id: "3", title: "Baby album water fix", status: "processing", meta: "Inpaint 82%", time: "30m ago" },
  { id: "4", title: "Kodachrome 35mm slide", status: "ready", meta: "Color balance", time: "1h ago" },
  { id: "5", title: "Class of '58 reunion", status: "ready", meta: "Face fix", time: "3h ago" },
  { id: "6", title: "Great-grandfather tintype", status: "ready", meta: "Scratch fix", time: "1d ago" },
  { id: "7", title: "Family Christmas 1978", status: "queued", meta: "Queued", time: "1d ago" },
  { id: "8", title: "Vintage road trip polaroid", status: "ready", meta: "Restored", time: "2d ago" },
]

export function PremiumCardPreview() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollMore, setCanScrollMore] = useState(true)

  const handleScroll = () => {
    const el = scrollRef.current
    if (!el) return
    const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= 6
    setCanScrollMore(!isAtBottom)
  }

  useEffect(() => {
    handleScroll()
  }, [])

  return (
    <div className="w-full">
      <div className="mb-6">
        <h3 className="text-xl sm:text-2xl font-medium tracking-tight text-neutral-900">
          Target 1: OA Premium Card Layout <span className="text-neutral-500 font-normal">vs Existing Card</span>
        </h3>
        <p className="text-sm text-neutral-600 mt-1 max-w-2xl">
          Outer squircle with continuous curvature, strict p-1 padding, header strip with animated action pill, recessed grey inner squircle with strict fixed height h-44 (176px), 24px bobbing chevron overflow indicator, and 32px full-bleed hover rows with tabular numerals.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* =========================================================================
            BEFORE: Existing RestoreImgPro Card
            ========================================================================= */}
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-medium uppercase tracking-wider text-neutral-500">Existing RestoreImgPro</span>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-orange-100 text-[#FF4D00]">
              Before: Heavy &amp; Unaligned
            </span>
          </div>

          <div className="bg-white rounded-[1.5rem] p-6 shadow-sm border border-neutral-200 relative">
            <div className="absolute top-4 right-4 bg-[#FF4D00] text-white text-[10px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              1 CREDIT · PRO
            </div>

            <div className="w-11 h-11 rounded-full bg-[#E6E6E6] flex items-center justify-center text-neutral-900 mb-4">
              <ImageIcon className="w-5 h-5" />
            </div>

            <h4 className="text-xl font-medium text-neutral-900 mb-2">
              Restore Photo
            </h4>
            <p className="text-sm text-neutral-600 font-normal mb-4 leading-relaxed">
              Bring old memories back to life. Fix damage, scratches, and blur with professional AI restoration.
            </p>

            <div className="bg-[#f4f4f4] rounded-xl p-3.5 mb-5 text-xs text-neutral-700">
              <div className="font-medium text-neutral-900 mb-2">Recent Restorations (Unbounded Height)</div>
              <div className="space-y-1.5 font-normal">
                <div className="flex justify-between">
                  <span>• Photo #4029 - 14m ago</span>
                  <span className="text-emerald-600 font-medium">SUCCESS</span>
                </div>
                <div className="flex justify-between">
                  <span>• Portrait grandma.jpg</span>
                  <span className="text-[#FF4D00] font-medium">PROCESSING</span>
                </div>
                <div className="flex justify-between">
                  <span>• Wedding 1964.png</span>
                  <span className="text-neutral-500">Yesterday</span>
                </div>
              </div>
            </div>

            <a href="#" className="inline-flex items-center gap-1.5 text-[#FF4D00] font-medium text-sm">
              Start Restoration <ChevronRight className="w-4 h-4" />
            </a>
          </div>

          <div className="mt-4 p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-600 space-y-1">
            <strong className="text-neutral-900 block font-medium">Legacy Architecture Flaws:</strong>
            <div>• Variable card height breaks multi-column dashboard grid baselines.</div>
            <div>• Loud orange badge (#FF4D00) competes with actual photographic media.</div>
            <div>• Forced bold weight (700–850) violates the oa-design weight ceiling (≤ 500).</div>
            <div>• Standard border radius creates abrupt corner curvature transitions.</div>
          </div>
        </div>

        {/* =========================================================================
            AFTER: Authentic OA Premium Card
            ========================================================================= */}
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-medium uppercase tracking-wider text-[#cd6928]">oa-design Specification</span>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#cd6928]/10 text-[#cd6928] border border-[#cd6928]/20">
              After: Exact OA Premium Card
            </span>
          </div>

          {/* THE OA PREMIUM CARD CONTAINER */}
          <div 
            className="w-full max-w-[460px] mx-auto bg-white border border-[#262422]/12 rounded-[28px] p-1 shadow-[0_1px_2px_rgba(0,0,0,0.06)] relative select-none"
            style={{
              clipPath: "shape(from 14px 0px, line to calc(100% - 14px) 0px, curve to 100% 14px with calc(100% - 2.25px) 0px / 100% 2.25px, line to 100% calc(100% - 14px), curve to calc(100% - 14px) 100% with 100% calc(100% - 2.25px) / calc(100% - 2.25px) 100%, line to 14px 100%, curve to 0px calc(100% - 14px) with 2.25px 100% / 0px calc(100% - 2.25px), line to 0px 14px, curve to 14px 0px with 0px 2.25px / 2.25px 0px, close)"
            }}
          >
            {/* 1. Header Strip */}
            <div className="flex items-center justify-between pb-2 pl-3.5 pr-2 pt-1.5">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#262422]/60 shrink-0" strokeWidth={1.8} />
                <span className="text-sm font-medium text-[#262422] tracking-tight">
                  Recent restorations
                </span>
              </div>

              <button 
                type="button" 
                className="group inline-flex items-center gap-1 text-xs font-medium text-[#262422]/60 px-2 py-0.5 rounded-full hover:bg-[#262422]/5 hover:text-[#262422] transition-colors"
              >
                <span>See all</span>
                <span className="transition-transform duration-200 group-hover:translate-x-0.5">›</span>
              </button>
            </div>

            {/* 2. Recessed Inner Squircle Inset (Fixed Height h-44 = 176px) */}
            <div className="bg-[#f7f6f3] border border-[#262422]/10 rounded-[22px] h-44 relative overflow-hidden">
              <div 
                ref={scrollRef}
                onScroll={handleScroll}
                className="h-full overflow-y-auto py-2 no-scrollbar"
                style={{ scrollbarWidth: "none" }}
              >
                {SAMPLE_ITEMS.map((item) => (
                  <div 
                    key={item.id}
                    className="h-8 px-3.5 flex items-center justify-between text-[13.5px] text-[#262422] hover:bg-[#262422]/[0.05] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span 
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          item.status === "ready" 
                            ? "bg-emerald-600" 
                            : item.status === "processing" 
                            ? "bg-amber-600 animate-pulse" 
                            : "bg-[#262422]/30"
                        }`} 
                      />
                      <span className="truncate font-normal group-hover:text-[#262422]">
                        {item.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 font-mono text-[12px] text-[#262422]/60 tabular-nums">
                      <span>{item.meta}</span>
                      <span className="text-[#262422]/30">·</span>
                      <span>{item.time}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* 3. 24px Bobbing Chevron Overflow Indicator (Custom downward bob [0, 2.5px, 0] 1.4s loop) */}
              <div 
                className={`absolute bottom-2 right-2.5 size-6 rounded-full bg-white/95 border border-[#262422]/15 shadow-xs flex items-center justify-center text-[#262422]/60 pointer-events-none transition-all duration-200 ${
                  canScrollMore 
                    ? "opacity-100 scale-100" 
                    : "opacity-0 scale-75 pointer-events-none"
                }`}
                style={canScrollMore ? { animation: "oa-card-bob 1.4s ease-in-out infinite" } : undefined}
                aria-hidden="true"
              >
                <ChevronDown className="w-3.5 h-3.5" strokeWidth={2} />
              </div>
            </div>
          </div>

          <div className="mt-4 p-4 rounded-xl bg-[#f7f6f3] border border-[#262422]/10 text-xs text-[#262422]/80 space-y-1">
            <strong className="text-[#262422] block font-medium">oa-design Architectural Highlights:</strong>
            <div>• <span className="font-mono text-[#cd6928]">Strict h-44 (176px)</span>: Exactly five 32px rows + py-2. Never expands with data; baseline stays locked across grid rows.</div>
            <div>• <span className="font-mono text-[#cd6928]">p-1 outer frame</span>: 4px frame cushion with continuous-curvature squircle silhouette.</div>
            <div>• <span className="font-mono text-[#cd6928]">24px Bobbing Chevron</span>: Downward 1.4s bob indicator that dismisses when scrolled to the end (try scrolling!).</div>
            <div>• <span className="font-mono text-[#cd6928]">Full-bleed hover wash</span>: Clipped perfectly to squircle corners with tabular numerals.</div>
          </div>

          <style jsx>{`
            @keyframes oa-card-bob {
              0%, 100% {
                transform: translateY(0);
              }
              50% {
                transform: translateY(2.5px);
              }
            }
          `}</style>
        </div>
      </div>
    </div>
  )
}
