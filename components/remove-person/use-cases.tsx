import React from "react"
import { Camera, UserX, Image, Sparkles } from "lucide-react"
import { SECTION, COLUMN, BODY_GAP, SectionHead } from "@/components/landing/section-head"

const USE_CASES = [
  { icon: Camera, badge: "Vacation & Landmark Photos", title: "Erasing Background Strangers & Photobombers", description: "When a pristine family vacation photo is spoiled by passersby, tourists, or photobombers in the background, BringBack clean-erases them while seamlessly restoring the landmark architecture behind them." },
  { icon: UserX, badge: "Heritage Archives", title: "Removing Ex-Partners or Unwanted Individuals", description: "For family genealogy projects, historical album cleanups, or personal archives, you can remove unwanted figures from group photos without destroying the surrounding family members." },
  { icon: Image, badge: "Background Decluttering", title: "Cleaning Up Distracting Background Objects", description: "Remove stray trash cans, cars, utility poles, or clutter that distract from the main subject in vintage family snapshots." },
  { icon: Sparkles, badge: "Portrait Focus", title: "Isolating Core Subjects for Printing & Framing", description: "Clean up busy surroundings to turn a casual group photo into a focused portrait ready for wall frames or photo albums." },
]

export function RemovePersonUseCases() {
  return (
    <section className={SECTION}>
      <div className={COLUMN}>
        <SectionHead layout="center" eyebrow="Real-world applications" title={["Keep the moment.", "Lose the distraction."]} lead="Whether for clean photo prints, heritage archives, or removing unwanted photobombers." />
        <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-2`}>
          {USE_CASES.map((item) => {
            const Icon = item.icon
            return <article key={item.title} className="plate-corners bg-surface-2 p-6 transition-colors duration-150 hover:bg-surface-3 sm:p-8"><div className="flex items-center justify-between gap-4"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface text-ink-5 shadow-[var(--plate-shadow)]"><Icon className="size-4" strokeWidth={1.6} /></span><span className="text-right text-[12px] leading-4 text-ink-6">{item.badge}</span></div><h3 className="mt-8">{item.title}</h3><p className="bb-copy mt-3">{item.description}</p></article>
          })}
        </div>
      </div>
    </section>
  )
}
