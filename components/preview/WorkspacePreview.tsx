"use client"

import React, { useState, useRef } from "react"
import { ArrowRight, Sparkles, ZoomIn, Eye, Layers, Sliders, RefreshCw, Check } from "lucide-react"

export function WorkspacePreview() {
  const [sliderPos, setSliderPos] = useState(50)
  const [isDragging, setIsDragging] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const handlePointerMove = (clientX: number) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    let x = clientX - rect.left
    if (x < 0) x = 0
    if (x > rect.width) x = rect.width
    setSliderPos((x / rect.width) * 100)
  }

  return (
    <div className="w-full">
      <div className="mb-6">
        <h3 className="text-xl sm:text-2xl font-medium tracking-tight text-neutral-900">
          Target 4: Image Restoration Workspace <span className="text-neutral-500 font-normal">Slim Squircle Canvas</span>
        </h3>
        <p className="text-sm text-neutral-600 mt-1 max-w-2xl">
          Slim squircle canvas, single-ink comparison slider, floating action pill toolbar with kinetic press, and batch queue drawer with tabular file status.
        </p>
      </div>

      {/* The Workspace Container */}
      <div className="w-full bg-white border border-neutral-200/90 rounded-[28px] shadow-sm overflow-hidden">
        {/* 1. Action Pill Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 border-b border-neutral-200/80 bg-white">
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            <button type="button" className="h-8 px-3.5 rounded-full bg-neutral-900 text-white text-xs font-medium shadow-sm">
              AI Enhance
            </button>
            <button type="button" className="h-8 px-3.5 rounded-full bg-[#f7f6f3] text-neutral-600 text-xs font-medium hover:bg-neutral-200 transition-colors">
              Face Fix
            </button>
            <button type="button" className="h-8 px-3.5 rounded-full bg-[#f7f6f3] text-neutral-600 text-xs font-medium hover:bg-neutral-200 transition-colors">
              Color Revival
            </button>
            <button type="button" className="h-8 px-3.5 rounded-full bg-[#f7f6f3] text-neutral-600 text-xs font-medium hover:bg-neutral-200 transition-colors">
              Scratch Eraser
            </button>
            <button type="button" className="h-8 px-3.5 rounded-full bg-[#f7f6f3] text-neutral-600 text-xs font-medium hover:bg-neutral-200 transition-colors">
              De-blur
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button type="button" className="h-8 px-3 rounded-full bg-neutral-100 text-xs font-medium text-neutral-700 hover:bg-neutral-200 transition-colors">
              Zoom: 100%
            </button>
            <button 
              type="button" 
              className="group inline-flex h-8 items-center justify-center gap-2 rounded-full border border-[#b86d3d] bg-[#cd6928] pl-3.5 pr-1 text-xs font-medium text-white shadow-xs hover:bg-[#83451e] active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#b86d3d]/40 transition-all duration-150"
            >
              <span>Restore batch (4)</span>
              <span className="grid shrink-0 place-items-center size-6 rounded-full bg-white text-[#cd6928]">
                <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2.2} />
              </span>
            </button>
          </div>
        </div>

        {/* 2. Interactive Comparison Canvas */}
        <div className="bg-[#f8f8f8] p-4 sm:p-8 flex items-center justify-center min-h-[460px]">
          <div 
            ref={containerRef}
            onMouseDown={() => setIsDragging(true)}
            onMouseUp={() => setIsDragging(false)}
            onMouseLeave={() => setIsDragging(false)}
            onMouseMove={(e) => isDragging && handlePointerMove(e.clientX)}
            onTouchMove={(e) => handlePointerMove(e.touches[0].clientX)}
            className="w-full max-w-[680px] aspect-[4/3] rounded-[20px] overflow-hidden relative shadow-[0_4px_20px_rgba(0,0,0,0.08)] select-none cursor-ew-resize bg-neutral-900 border border-neutral-200/80"
          >
            {/* After (Restored) Image */}
            <img 
              src="/old-image3-restored-colorized.webp" 
              alt="Restored" 
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              onError={(e) => {
                // Fallback to placeholder if asset missing
                (e.target as HTMLImageElement).src = "/after-noise-removal.webp"
              }}
            />

            {/* Before (Original) Image with clip-path */}
            <div 
              className="absolute inset-0 overflow-hidden border-r-2 border-white shadow-[1px_0_10px_rgba(0,0,0,0.3)] pointer-events-none"
              style={{ width: `${sliderPos}%` }}
            >
              <img 
                src="/old-image3.webp" 
                alt="Original" 
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                style={{ width: containerRef.current?.offsetWidth || "100%", maxWidth: "none" }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/color-noise.webp"
                }}
              />
            </div>

            {/* Divider Handle Pill */}
            <div 
              className="absolute top-0 bottom-0 w-0.5 bg-white pointer-events-none"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 size-7 rounded-full bg-white shadow-md border border-neutral-200 flex items-center justify-center text-neutral-800 text-xs">
                ↔
              </div>
            </div>

            {/* In-Canvas Pill Badges */}
            <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-mono font-medium px-2.5 py-1 rounded-full pointer-events-none">
              ORIGINAL (DAMAGED)
            </div>
            <div className="absolute top-3 right-3 bg-[#cd6928]/90 backdrop-blur-md text-white text-[10px] font-mono font-medium px-2.5 py-1 rounded-full pointer-events-none">
              RESTORED (4K NEURAL)
            </div>
          </div>
        </div>

        {/* 3. Batch Queue Drawer */}
        <div className="bg-[#f7f6f3] border-t border-[#262422]/10 px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-neutral-700">Batch Queue:</span>
            <div className="flex items-center gap-2">
              <div className="size-11 rounded-lg border-2 border-[#cd6928] overflow-hidden bg-white shadow-xs">
                <img src="/old-image3.webp" alt="q1" className="w-full h-full object-cover" />
              </div>
              <div className="size-11 rounded-lg border border-neutral-200 overflow-hidden bg-white opacity-80 hover:opacity-100 transition-opacity cursor-pointer">
                <img src="/blurred.webp" alt="q2" className="w-full h-full object-cover" />
              </div>
              <div className="size-11 rounded-lg border border-neutral-200 overflow-hidden bg-white opacity-80 hover:opacity-100 transition-opacity cursor-pointer">
                <img src="/scratched.webp" alt="q3" className="w-full h-full object-cover" />
              </div>
              <div className="size-11 rounded-lg border border-neutral-200 overflow-hidden bg-white opacity-80 hover:opacity-100 transition-opacity cursor-pointer">
                <img src="/torn.webp" alt="q4" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-neutral-500 font-mono">
            <span>4 images · 128 MB raw</span>
            <button type="button" className="h-7 px-3 rounded-full bg-white border border-neutral-200 text-neutral-800 text-[11px] font-sans font-medium hover:bg-neutral-50 shadow-xs">
              + Add files
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
