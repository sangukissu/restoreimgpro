import React from "react"
import { Eye, Zap, Search, Palette, Shield, Lock } from "lucide-react"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"

const BENEFITS = [
  { icon: Eye, title: "Preserves fine details", description: "Removes noise while keeping hair, fabric textures, and important details intact." },
  { icon: Zap, title: "Handles any noise type", description: "Color noise, luminance grain, and digital artifacts: the AI treats each kind differently." },
  { icon: Search, title: "Smart area detection", description: "Applies stronger denoising to backgrounds while preserving detail in faces and subjects." },
  { icon: Palette, title: "Color accuracy", description: "Maintains original colors and tones while removing color noise and digital artifacts." },
  { icon: Shield, title: "Edge preservation", description: "Keeps edges and contours sharp while smoothing out unwanted grain." },
  { icon: Lock, title: "Private by default", description: "Results stay in My Media while you use your account, and the photos you upload are deleted after 30 days. See our Privacy Policy for processors and retention." },
]

export default function DenoiseFeaturesSection() {
  return (
    <section id="features" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="Clean the noise, keep the photograph" title={["Sharper where it matters.", "Subtle everywhere else."]} lead="Clean your photos without losing what matters: faces, textures and the character of the original." />
        <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3`}>
          {BENEFITS.map((item, index) => {
            const Icon = item.icon
            return (
              <article key={item.title} className="flex min-h-[230px] flex-col plate-corners bg-surface-2 p-6 sm:p-7">
                <div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-full bg-surface text-ink-5 shadow-[var(--plate-shadow)]"><Icon className="size-4" strokeWidth={1.6} /></span><span className="text-[13px] tabular-nums text-ink-7">0{index + 1}</span></div>
                <div className="mt-auto pt-10"><h3>{item.title}</h3><p className="bb-copy bb-copy-sm mt-2">{item.description}</p></div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
