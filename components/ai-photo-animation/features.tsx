import React from "react"
import { Heart, Shield, Award, Sparkles } from "lucide-react"
import { PRIVACY_COPY } from "@/lib/site-copy"
import { SECTION, COLUMN, BODY_GAP, SectionHead } from "@/components/landing/section-head"

const PRINCIPLES = [
  { icon: Sparkles, title: "Natural Animation Styles", description: "Choose from presets such as Gentle Smile, Smile + Wave, Blink + Head Tilt, Warm Gaze, and Soft Nod. Preview the result because motion and likeness can vary." },
  { icon: Heart, title: "Built for Family Memories", description: "Use a restored portrait in a family slideshow, memorial keepsake, or genealogy project when a short motion clip suits the story." },
  { icon: Award, title: "High-Resolution MP4 Output", description: "Download the generated five-second MP4 for personal slideshows, compatible digital displays, or family storytelling projects." },
  { icon: Shield, title: "Private by Default", description: PRIVACY_COPY.short },
]

export default function AIAnimationFeatures() {
  return (
    <section id="features" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead layout="center" eyebrow="Made for real memories" title={["Gentle motion.", "Thoughtful control."]} lead="Choose a motion style, understand where results can vary, and keep control of the generated video through your My Media account." />
        <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-2`}>
          {PRINCIPLES.map((item, index) => {
            const Icon = item.icon
            return (
              <article key={item.title} className="flex min-h-[230px] flex-col plate-corners bg-surface-2 p-6 transition-colors duration-150 hover:bg-surface-3 sm:p-7">
                <div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-full bg-surface text-ink-5 shadow-[var(--plate-shadow)]"><Icon className="size-4" strokeWidth={1.6} /></span><span className="text-[13px] tabular-nums text-ink-7">0{index + 1}</span></div>
                <div className="mt-auto pt-10"><h3>{item.title}</h3><p className="bb-copy mt-2">{item.description}</p></div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
