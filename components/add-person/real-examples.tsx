"use client"

import React from "react"
import { Compare } from "@/components/ui/compare"
import Link from "next/link"
import { Heart, Calendar, Users, Award, Gift, ScanLine } from "lucide-react"
import { PRIMARY_SM, ArrowChip } from "@/components/site/plates"

const REAL_EXAMPLES = [
  {
    id: "reunion",
    category: "Family Reunion",
    icon: <Calendar className="w-5 h-5 text-primary" />,
    title: "Add Relatives Who Couldn't Attend the Family Gathering",
    story:
      "Work, travel, or distance shouldn't leave family members out of reunion group pictures. Upload their individual portrait and your porch snapshot—our AI integrates them seamlessly into the group shot.",
    beforeImg: "/reunion-before-exact.jpg",
    afterImg: "/reunion-after-exact.jpg",
    personToAddLabel: "Absent Sibling Photo",
    ctaText: "Add Relative to Reunion Photo",
    href: "/dashboard/add-person",
  },
  {
    id: "wedding",
    category: "Wedding Group Photo",
    icon: <Heart className="w-5 h-5 text-primary" />,
    title: "Add a Missing Friend or Relative to Your Wedding Album",
    story:
      "When flight delays, illness, or travel keep an important guest from attending your ceremony, BringBack places them naturally into the bridal party or family group with matched sunlight and shadows.",
    beforeImg: "/wedding-before-exact.jpg",
    afterImg: "/wedding-composite.jpg",
    personToAddLabel: "Guest Reference Photo",
    ctaText: "Add Person to Wedding Photo",
    href: "/dashboard/add-person",
  },
  {
    id: "milestone",
    category: "Graduation & Milestone",
    icon: <Award className="w-5 h-5 text-primary" />,
    title: "Complete Graduation & Milestone Photos with Both Parents Present",
    story:
      "Ensure major milestones like graduations feature both parents together even if one had to be behind the camera. Our AI balances skin tones, lighting, and shoulder angles automatically.",
    beforeImg: "/graduation-before-exact.jpg",
    afterImg: "/graduation-after-exact.jpg",
    personToAddLabel: "Parent's Photo",
    ctaText: "Combine Photos for Graduation",
    href: "/dashboard/add-person",
  },
  {
    id: "christmas",
    category: "Holiday Snapshot",
    icon: <Gift className="w-5 h-5 text-primary" />,
    title: "Include Absent Family Members in Holiday Pictures",
    story:
      "When family members can't make it home for holiday gatherings, integrate them naturally into the snapshot around the dinner table, harmonizing warm ambient indoor lighting.",
    beforeImg: "/christmas-before-exact.jpg",
    afterImg: "/christmas-composite.jpg",
    personToAddLabel: "Family Member's Photo",
    ctaText: "Add Person to Holiday Photo",
    href: "/dashboard/add-person",
  },
  {
    id: "memorial",
    category: "Memorial Keepsake",
    icon: <Users className="w-5 h-5 text-primary" />,
    title: "Add a Passed Parent or Grandparent to a Cherished Portrait",
    story:
      "Honor a late parent or grandparent by placing them alongside family members, matching soft ambient light and natural seated postures. Learn more about how to",
    linkText: "add a deceased loved one to a photo",
    linkHref: "/features/add-deceased-loved-one-to-photo",
    beforeImg: "/memorial-before-exact.jpg",
    afterImg: "/memorial-composite.jpg",
    personToAddLabel: "Grandparent's Portrait",
    ctaText: "Create Memorial Portrait",
    href: "/features/add-deceased-loved-one-to-photo",
  },
]

export function AddPersonRealExamples() {
  return (
    <section id="real-examples" className="w-full scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto max-w-2xl">
            <div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">Use cases</div>
            <h2 className="text-balance text-ink">Common uses of BringBack AI <span className="text-ink-6">to add people.</span></h2>
          </div>
          <div className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">Drag the interactive slider on each photo to see how BringBack seamlessly inserts missing people into existing memories.</div>
        </div>

        {/* Visual Cards Suite with Interactive Comparison Sliders */}
        <div className="mt-12 plate-corners bg-surface-2 p-2 sm:mt-16 sm:p-2.5">
          <div className="flex flex-col gap-2 sm:gap-2.5">
            {REAL_EXAMPLES.map((ex, idx) => {
              const isEven = idx % 2 === 0
              return (
                <div
                  key={ex.id}
                  className="plate-corners-sm bg-surface p-6 lg:p-10 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]"
                >
                  <div className={`flex flex-col ${isEven ? "lg:flex-row" : "lg:flex-row-reverse"} gap-8 lg:gap-12 items-center`}>
                    {/* Visual Interactive Comparison Slider */}
                    <div className="flex-1 w-full">
                      <div className="relative w-full aspect-[4/3] overflow-hidden plate-corners-sm border border-border/80 shadow-xs bg-surface-2">
                        <Compare
                          firstImage={ex.beforeImg}
                          secondImage={ex.afterImg}
                          firstImageAlt={`Original base photo before adding person for ${ex.title}`}
                          secondImageAlt={`Result photo with ${ex.title}`}
                          beforeLabel="Base photo"
                          afterLabel="Person added"
                          bend={20}
                          showDots={true}
                          showLabels={true}
                          className="size-full rounded-none border-0"
                        />
                      </div>
                    </div>

                    {/* Story & CTA Content */}
                    <div className="flex-1 w-full text-left flex flex-col justify-between">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-9 h-9 plate-corners-xs bg-surface-2 border border-border/80 flex items-center justify-center">
                          {ex.icon}
                        </div>
                        <span className="text-xs font-medium uppercase tracking-wider bg-surface-2 px-3 py-1 rounded-full text-ink-6 border border-border/80">
                          {ex.category}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-2xl font-medium text-ink mb-3 leading-tight">
                          {ex.title}
                        </h3>

                        <p className="text-ink-5 font-normal leading-relaxed text-sm sm:text-base mb-4">
                          {ex.story}{" "}
                          {"linkText" in ex && "linkHref" in ex && ex.linkText && ex.linkHref ? (
                            <Link
                              href={ex.linkHref as string}
                              className="text-primary font-medium hover:underline"
                            >
                              {ex.linkText as string}
                            </Link>
                          ) : null}
                          {"linkText" in ex && "linkHref" in ex && ex.linkText ? "." : ""}
                        </p>
                      </div>

                      <div className="mt-4">
                        <Link href={ex.href} className="inline-block">
                          <span className={PRIMARY_SM}>
                            <span>{ex.ctaText}</span>
                            <ArrowChip small />
                          </span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
