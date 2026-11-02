"use client"

import React from "react"
import Link from "next/link"
import { Users, Heart, Calendar, Sparkles, ArrowRight, Layers } from "lucide-react"
import { PRIMARY_SM, ArrowChip } from "@/components/site/plates"

const FAMILY_PORTRAIT_CASES = [
  {
    id: "case-1",
    category: "Separate Photos into One",
    icon: <Users className="w-5 h-5 text-primary" />,
    title: "Combine Up to 8 Separate Photos into One Family Portrait",
    story:
      "Create one family photo from individual pictures taken in different countries, at different events, or years apart. It is useful for long-distance families and occasions when everyone could not be photographed together.",
    inputs: [
      { img: "/separate-family-portrait-father.jpg", label: "Input 1: Father" },
      { img: "/separate-family-portrait-mother.jpg", label: "Input 2: Mother" },
      { img: "/separate-family-portrait-daughter.jpg", label: "Input 3: Daughter" },
      { img: "/separate-family-portrait-son.jpg", label: "Input 4: Son" },
    ],
    combinedImg: "/separate-family-portrait-combined.jpg",
    ctaText: "Create From Separate Photos",
    href: "/dashboard/family-portrait",
  },
  {
    id: "case-2",
    category: "3-Generation Reunion",
    icon: <Calendar className="w-5 h-5 text-primary" />,
    title: "Combine Grandparents, Parents, and Children into One Portrait",
    story:
      "Build a multi-generation family portrait from separate grandparent, parent, and child photos—even when the generations never shared a camera. Restored ancestor photos can be combined with modern portraits in one family keepsake.",
    inputs: [
      { img: "/three-generation-reunion-son.jpg", label: "Input 1: Son" },
      { img: "/three-generation-reunion-daughter.jpg", label: "Input 2: Daughter" },
      { img: "/three-generation-reunion-parents.jpg", label: "Input 3: Parents" },
      { img: "/three-generation-reunion-grandparents.jpg", label: "Input 4: Grandparents" },
    ],
    combinedImg: "/three-generation-reunion-combined.png",
    ctaText: "Create Generational Family Portrait",
    href: "/dashboard/family-portrait",
  },
  {
    id: "case-3",
    category: "Memorial Portrait",
    icon: <Heart className="w-5 h-5 text-primary" />,
    title: "Add a Deceased Grandfather to a Family Portrait",
    story:
      "Create a memorial family portrait that brings a deceased parent or grandparent together with children and grandchildren. The result is a new commemorative portrait made from the family photos you provide, not a historical photograph.",
    inputs: [
      { img: "/memorial-family-portrait-father.jpg", label: "Input 1: Father" },
      { img: "/memorial-family-portrait-son.jpg", label: "Input 2: Son" },
      { img: "/memorial-family-portrait-daughter.jpg", label: "Input 3: Daughter" },
      { img: "/memorial-family-portrait-grandfather.jpg", label: "Input 4: Late Grandfather" },
    ],
    combinedImg: "/memorial-family-portrait-combined.jpg",
    ctaText: "Create Memorial Family Portrait",
    href: "/dashboard/family-portrait",
  },
]

export function FamilyPortraitRealExamples() {
  return (
    <section id="real-examples" className="w-full scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto max-w-2xl">
            <div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">Common use cases</div>
            <h2 className="text-balance text-ink">See separate source photos <span className="text-ink-6">become one family portrait.</span></h2>
          </div>
          <div className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">Explore practical examples for long-distance families, multi-generation reunions, restored ancestor photos, and memorial family keepsakes.</div>
        </div>

        <div className="mt-12 plate-corners bg-surface-2 p-2 sm:mt-16 sm:p-2.5">
          <div className="flex flex-col gap-2 sm:gap-2.5">
            {FAMILY_PORTRAIT_CASES.map((ex) => (
              <div
                key={ex.id}
                className="plate-corners-sm bg-surface p-5 sm:p-8 lg:p-10 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]"
              >
                {/* Category & Keyword Badge Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6 border-b border-border/80 pb-4">
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 plate-corners-xs bg-surface-2 border border-border/80 flex items-center justify-center">
                      {ex.icon}
                    </div>
                    <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider bg-surface-2 px-3 py-1 rounded-full text-ink-5 border border-border/80">
                      {ex.category}
                    </span>
                  </div>
                </div>

                {/* Main Split Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                  {/* Left Column: 4 Individual Input Photos Breakdown */}
                  <div className="lg:col-span-5 w-full flex flex-col justify-between gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium uppercase tracking-wider text-ink-6 flex items-center gap-1.5">
                        <Layers size={14} className="text-primary" />
                        Step 1: Upload Source Photos
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-medium bg-surface-2 px-2.5 py-0.5 rounded-full text-ink-6 border border-border/80 tabular-nums">
                        upload up to 8 photos
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                      {ex.inputs.map((input, i) => (
                        <div
                          key={i}
                          className="relative plate-corners-xs overflow-hidden border border-border/80 aspect-square bg-surface-3 shadow-xs group/inp"
                        >
                          <img
                            src={input.img}
                            alt={input.label}
                            className="w-full h-full object-cover group-hover/inp:scale-105 transition-transform duration-300"
                          />

                          <div className="absolute bottom-2 left-2 right-2 bg-surface/95 backdrop-blur-sm text-[10px] sm:text-xs font-medium text-ink px-2 py-1 plate-corners-xs truncate text-center shadow-xs border border-border/80">
                            {input.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Column: Combined Family Portrait Result */}
                  <div className="lg:col-span-7 w-full flex flex-col justify-between gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium uppercase tracking-wider text-primary flex items-center gap-1.5">
                        <Sparkles size={14} />
                        Step 2: Generated Family Portrait
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-medium bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-full text-primary">
                        Shared Portrait Style
                      </span>
                    </div>

                    <div className="relative plate-corners-sm overflow-hidden border border-border/80 shadow-xs bg-surface-3 w-full aspect-[4/3] flex flex-col justify-end">
                      <img
                        src={ex.combinedImg}
                        alt={`Combined family portrait - ${ex.title}`}
                        className="w-full h-full object-cover"
                      />

                      <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 bg-ink/80 backdrop-blur-sm text-white p-2.5 sm:p-3 plate-corners-xs border border-white/20 text-[11px] sm:text-xs font-medium text-center z-10">
                        Composed Family Portrait created by BringBack AI
                      </div>
                    </div>
                  </div>

                  {/* Bottom Story & CTA Row */}
                  <div className="lg:col-span-12 pt-5 sm:pt-6 border-t border-border/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
                    <div className="max-w-3xl">
                      <h3 className="text-lg sm:text-xl font-medium text-ink mb-1.5 sm:mb-2">
                        {ex.title}
                      </h3>
                      <p className="text-ink-5 font-normal text-xs sm:text-sm leading-relaxed">
                        {ex.story}
                      </p>
                    </div>

                    <Link href={ex.href} className="w-full md:w-auto shrink-0">
                      <span className={PRIMARY_SM}>
                        <span>{ex.ctaText}</span>
                        <ArrowChip small />
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
