import React from "react"
import { Upload, Scissors, Sparkles, Download } from "lucide-react"
import { SECTION, COLUMN, SectionHead } from "@/components/landing/section-head"

const STEPS = [
  { number: "01", stepTitle: "Upload Your Photo", icon: Upload, shortDesc: "Select the photo containing photobombers, strangers, or an unwanted person.", detail: "Supports JPG, PNG, and WebP images up to 20MB. High resolution works best." },
  { number: "02", stepTitle: "Highlight Person to Remove", icon: Scissors, shortDesc: "Simply brush over or select the figure or object you want erased from the picture.", detail: "Our AI automatically detects body contours, clothing edges, and surrounding hair." },
  { number: "03", stepTitle: "AI Rebuilds the Background", icon: Sparkles, shortDesc: "BringBack erases the figure and synthesizes matching background patterns in seconds.", detail: "Rebuilds foliage, wall textures, wood paneling, and ground shadows seamlessly." },
  { number: "04", stepTitle: "Download Clean Photo", icon: Download, shortDesc: "Review your photo side-by-side in your dashboard and download high-res print quality.", detail: "No smudges, no ghost outlines, and matching vintage film grain retained." },
]

export function RemovePersonHowItWorks() {
  return (
    <section id="how-it-works" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead layout="center" eyebrow="Four deliberate steps" title={["Remove the person.", "Rebuild what was behind them."]} lead="Erase strangers or photobombers and rebuild backgrounds seamlessly with AI." />
        <ol className="mt-12 grid list-none gap-3 p-0 sm:mt-16 sm:gap-4 md:grid-cols-2">
          {STEPS.map((step) => {
            const Icon = step.icon
            return <li key={step.number} className="plate-corners bg-surface-2 p-6 transition-colors duration-150 hover:bg-surface-3 sm:p-7"><div className="mb-8 flex items-center justify-between text-[13px] tabular-nums text-ink-7"><span>{step.number}</span><span className="grid size-9 place-items-center rounded-full bg-surface text-ink-5 shadow-[var(--plate-shadow)]"><Icon className="size-4" strokeWidth={1.6} /></span></div><h3>{step.stepTitle}</h3><p className="bb-copy bb-copy-sm mt-3">{step.shortDesc}</p><p className="mt-3 text-[13px] leading-[1.55] text-ink-6">{step.detail}</p></li>
          })}
        </ol>
      </div>
    </section>
  )
}
