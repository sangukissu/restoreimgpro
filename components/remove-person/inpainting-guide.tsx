"use client"

import React from "react"
import { Scissors, Grid, Layers, Eye } from "lucide-react"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"

const INPAINTING_PILLARS = [
  { icon: <Scissors className="size-5 text-primary" />, title: "Clean Edge & Figure Detection", description: "Unlike basic lasso tools that cut jagged lines, BringBack automatically detects the outline of hair, clothes, and body contours so the figure is erased cleanly without leaving ghost silhouettes." },
  { icon: <Grid className="size-5 text-primary" />, title: "Rebuilding Hidden Background Patterns", description: "When a person is erased, the AI doesn't just smudge neighboring pixels—it analyzes surrounding wallpaper, brickwork, wood paneling, or foliage to reconstruct authentic background textures in place of the removed subject." },
  { icon: <Layers className="size-5 text-primary" />, title: "Matching Vintage Film Texture", description: "Basic eraser tools produce unnaturally smooth patches that stand out against old photos. BringBack measures the surrounding photo grain and reintroduces matching vintage film texture into the cleaned area." },
  { icon: <Eye className="size-5 text-primary" />, title: "Matching Exposure & Shadow Direction", description: "Removing a figure also means recalculating lighting cast. Our AI adjusts background brightness and shadow gradients so the remaining subjects sit naturally within their environment." },
]

export function RemovePersonInpaintingGuide() {
  return (
    <section className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="Clean object removal" title={["How AI rebuilds erased backgrounds", "without smudges."]} lead="When a figure or object is erased, AI analyzes surrounding geometry to synthesize authentic background patterns." layout="center" />
        <div className={`${BODY_GAP} grid gap-4 md:grid-cols-2`}>
          {INPAINTING_PILLARS.map((pillar, index) => (
            <article key={pillar.title} className="plate-corners bg-surface-2 p-6 sm:p-8">
              <div className="mb-6 flex items-center justify-between"><span className="grid size-10 place-items-center rounded-full bg-surface">{pillar.icon}</span><span className="text-[13px] font-medium tabular-nums text-ink-7">0{index + 1}</span></div>
              <h3 className="text-ink">{pillar.title}</h3>
              <p className="bb-copy bb-copy-sm mt-3">{pillar.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
