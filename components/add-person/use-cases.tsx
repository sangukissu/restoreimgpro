"use client"

import React from "react"
import { Heart, Users, Calendar, Award } from "lucide-react"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"

const USE_CASES = [
  {
    icon: <Heart className="w-6 h-6 text-primary" />,
    badge: "Memorial Portraits",
    title: "Honoring Deceased Relatives in Family Gatherings",
    description:
      "When a parent or grandparent passed away before a major milestone—a wedding, graduation, or holiday reunion—you can respectfully combine an existing clear portrait into the family photo so everyone feels included in the keepsake.",
  },
  {
    icon: <Calendar className="w-6 h-6 text-primary" />,
    badge: "Missing Guests",
    title: "Adding Family Members Who Couldn't Attend",
    description:
      "Illness, travel delays, or work obligations often prevent loved ones from attending a major family photo shoot. BringBack allows you to add them into the final group shot with natural scale and lighting.",
  },
  {
    icon: <Users className="w-6 h-6 text-primary" />,
    badge: "Multigenerational Composites",
    title: "Merging Separate Vintage Photos Across Decades",
    description:
      "If you only have individual studio portraits of your ancestors taken years apart, our compositing engine can assemble them into a unified, balanced family portrait from separate source prints.",
  },
  {
    icon: <Award className="w-6 h-6 text-primary" />,
    badge: "Family Tree Archives",
    title: "Completing Heritage Keepsakes for Genealogy Projects",
    description:
      "When building family history books or genealogy archives, having complete family snapshots helps future generations connect with their roots.",
  },
]

export function AddPersonUseCases() {
  return (
    <section className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="Real-world intent" title={["When families use", "the Add Person tool."]} lead="Designed specifically for meaningful family milestones, heritage preservation, and honoring loved ones." layout="center" />
        <div className={`${BODY_GAP} grid gap-4 md:grid-cols-2`}>
          {USE_CASES.map((uc) => (
            <article key={uc.title} className="plate-corners bg-surface-2 p-6 sm:p-8">
              <div className="mb-6 flex items-center justify-between gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface">{uc.icon}</span>
                <span className="text-[13px] font-medium text-ink-6">{uc.badge}</span>
              </div>
              <h3 className="text-ink">{uc.title}</h3>
              <p className="bb-copy bb-copy-sm mt-3">{uc.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
