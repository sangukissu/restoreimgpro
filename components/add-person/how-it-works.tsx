import React from "react"
import { Upload, UserPlus, Sparkles, Download } from "lucide-react"
import { SECTION, COLUMN, SectionHead } from "@/components/landing/section-head"

const STEPS = [
  { number: "01", stepTitle: "Upload Your Group Photo", icon: Upload, shortDesc: "Select the main family, wedding, or reunion snapshot where you want to add someone.", detail: "High-resolution prints or digital photos work best. Our AI reads background geometry automatically." },
  { number: "02", stepTitle: "Upload the Person's Photo", icon: UserPlus, shortDesc: "Choose a clear reference photo of the missing friend, colleague, or family member.", detail: "Old scanned portraits or smartphone photos are fine. Front-facing faces give the most natural result." },
  { number: "03", stepTitle: "Position & Adjust (Optional)", icon: Sparkles, shortDesc: "Specify where they should stand or sit (e.g. next to the bride or on the living room sofa).", detail: "Our AI scales height, body posture, and ground shadows to match surrounding family members." },
  { number: "04", stepTitle: "Download Your Family Memory", icon: Download, shortDesc: "Review the result side-by-side in your dashboard and download high-res print quality.", detail: "Lighting, skin tones, and vintage film grain are color-matched automatically." },
]

export function AddPersonHowItWorks() {
  return (
    <section id="how-it-works" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="From two photos to one moment" title={["How to add a person", "to a family photo."]} lead="Follow these four simple steps to insert a missing person into any group or family photo with natural AI lighting." />
        <ol className="mt-12 grid list-none gap-3 p-0 sm:mt-16 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => {
            const Icon = step.icon
            return <li key={step.number} className="plate-corners bg-surface-2 p-6 transition-colors duration-150 hover:bg-surface-3 sm:p-7">
              <div className="mb-8 flex items-center justify-between text-[13px] tabular-nums text-ink-7"><span>{step.number}</span><span className="grid size-9 place-items-center rounded-full bg-surface text-ink-5 shadow-[var(--plate-shadow)]"><Icon className="size-4" strokeWidth={1.6} /></span></div>
              <h3>{step.stepTitle}</h3><p className="bb-copy bb-copy-sm mt-3">{step.shortDesc}</p><p className="mt-3 text-[13px] leading-[1.55] text-ink-6">{step.detail}</p>
            </li>
          })}
        </ol>
      </div>
    </section>
  )
}
