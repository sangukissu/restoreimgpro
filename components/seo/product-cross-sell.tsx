"use client"

import React from "react"
import Link from "next/link"
import { ArrowRight, ScanLine, Users, Sparkles, Palette, Volume2, UserPlus, UserMinus } from "lucide-react"

export type CrossSellLink = {
  href: string
  title: string
  description: string
  icon?: React.ReactNode
}

const DEFAULT_LINKS: CrossSellLink[] = [
  {
    href: "/old-photo-restoration",
    title: "Old Photo Restoration",
    description: "Repair scratches, tears, and sepia fading while preserving authentic facial character.",
    icon: <ScanLine size={18} />,
  },
  {
    href: "/ai-family-portrait",
    title: "AI Family Portrait",
    description: "Combine separate individual photos into one natural, high-definition family portrait.",
    icon: <Users size={18} />,
  },
  {
    href: "/ai-photo-animation",
    title: "AI Photo Animation",
    description: "Bring old family photos to life with gentle smiles, natural blinks, and respectful movement.",
    icon: <Sparkles size={18} />,
  },
  {
    href: "/add-person-to-photo",
    title: "Add Person to Photo",
    description: "Seamlessly insert a missing relative or passed loved one into an existing family snapshot.",
    icon: <UserPlus size={18} />,
  },
  {
    href: "/colorize-photos",
    title: "Colorize Black & White",
    description: "Bring historical black & white photographs to life with historically accurate realistic colors.",
    icon: <Palette size={18} />,
  },
  {
    href: "/denoise-photos",
    title: "Denoise & Grain Cleanup",
    description: "Remove digital noise, high-ISO grain, and compression artifacts while keeping sharp textures.",
    icon: <Volume2 size={18} />,
  },
  {
    href: "/remove-person-from-photo",
    title: "Remove Person or Object",
    description: "Cleanly erase unwanted figures or background clutter with AI context-aware background fill.",
    icon: <UserMinus size={18} />,
  },
]

export function ProductCrossSell({
  excludeHref,
  title = "More Tools to Preserve Your Family Memories",
  links = DEFAULT_LINKS,
}: {
  excludeHref?: string
  title?: string
  links?: CrossSellLink[]
}) {
  const items = links.filter((l) => l.href !== excludeHref).slice(0, 4)
  if (items.length === 0) return null

  // Determine grid columns dynamically so items stretch 100%
  const gridColsClass = items.length === 3 
    ? "grid-cols-1 md:grid-cols-3" 
    : items.length === 2 
    ? "grid-cols-1 md:grid-cols-2" 
    : "grid-cols-1 md:grid-cols-2 lg:grid-cols-4"

  return (
    <section className="w-full scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto max-w-2xl">
            <div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">Ecosystem</div>
            <h2 className="text-balance text-ink">{title}</h2>
          </div>
          <div className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">Every tool in our suite is designed to handle archival family records with historical fidelity.</div>
        </div>

        {/* Clean, Discrete Gray Cards Grid (Direct on Canvas, No Nested Clutter) */}
        <div className={`mt-12 grid sm:mt-16 ${gridColsClass} gap-3 sm:gap-4`}>
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative isolate flex flex-col justify-between overflow-hidden plate-corners border border-edge/[0.06] bg-surface-2 p-6 sm:p-7 transition-colors duration-200 hover:bg-surface-3 outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="size-10 rounded-xl bg-surface text-ink flex items-center justify-center border border-edge/[0.06] shadow-xs">
                    {item.icon || <ScanLine size={18} />}
                  </div>
                  <div className="size-7 rounded-full bg-surface text-ink-6 flex items-center justify-center border border-edge/[0.06] shadow-xs group-hover:text-primary group-hover:translate-x-0.5 transition-all">
                    <ArrowRight size={13} strokeWidth={2.5} />
                  </div>
                </div>

                <h3 className="tracking-[-0.015em] text-ink font-medium mb-2 group-hover:text-primary transition-colors">
                  {item.title}
                </h3>

                <p className="text-[14px] leading-relaxed text-ink-5 font-normal">
                  {item.description}
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-edge/[0.06] flex items-center gap-1.5 text-xs font-medium text-ink-6 group-hover:text-primary transition-colors">
                <span>Explore tool</span>
                <ArrowRight size={12} strokeWidth={2} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  )
}
