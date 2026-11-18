import React from "react"
import { Eye, Palette, Search, Clock, Shield, Lock } from "lucide-react"
import { SECTION, COLUMN, BODY_GAP, SectionHead } from "@/components/landing/section-head"

const FEATURES = [
  { title: "Natural Skin Tones", description: "Accurately colorizes faces with realistic skin tones across all ethnicities and ages.", icon: Eye },
  { title: "Historical Context Aware", description: "Applies period-appropriate colors based on the era and style of your vintage photograph.", icon: Clock },
  { title: "Smart Object Recognition", description: "Identifies clothing, backgrounds, and objects to apply contextually accurate colors.", icon: Search },
  { title: "Vibrant Color Palette", description: "Uses rich, natural colors that bring life to photos without looking artificial or oversaturated.", icon: Palette },
  { title: "Detail Preservation", description: "Maintains all original details, textures, and contrast while adding beautiful color.", icon: Shield },
  { title: "Privacy Protection", description: "Results stay in My Media while you use your account, and the photos you upload are deleted after 30 days. We do not use family photos to train general-purpose AI models.", icon: Lock },
]

export default function ColorizeFeaturesSection() {
  return (
    <section className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="Considered color, not a filter" title={["Color that fits the photograph.", "Control that stays with you."]} lead="Advanced AI meets art history to bring your vintage photos to life with authentic colors." />
        <div className={`${BODY_GAP} grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3`}>
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return <article key={feature.title} className="plate-corners bg-surface-2 p-6 transition-colors duration-150 hover:bg-surface-3 sm:p-7"><span className="grid size-10 place-items-center rounded-full bg-surface text-ink-5 shadow-[var(--plate-shadow)]"><Icon className="size-4" strokeWidth={1.6} /></span><h3 className="mt-8">{feature.title}</h3><p className="bb-copy bb-copy-sm mt-2">{feature.description}</p></article>
          })}
        </div>
      </div>
    </section>
  )
}
