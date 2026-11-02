import React from "react"
import { Sun, Palette, Film, Smile } from "lucide-react"
import { SECTION, COLUMN, BODY_GAP, SectionHead } from "@/components/landing/section-head"

const MATCH_POINTS = [
  { icon: Sun, title: "Light and shadows", description: "If the room light comes from the left and the person you add is lit from the right, they look pasted on. We try to match the direction of light and ground shadows to the rest of the photo." },
  { icon: Palette, title: "Color and skin tone", description: "A warm old print next to a cool phone photo will never look like one moment. We adjust color so skin, clothes, and room light feel closer to the same place and time." },
  { icon: Film, title: "Grain and sharpness", description: "Old film has grain. New photos are smooth. A sharp modern face on a soft vintage print is an easy giveaway. We soften and texture the added person so they sit closer to the original photo." },
  { icon: Smile, title: "The face you know", description: "We aim to keep the person’s real face from your reference photo—not a generic face swap. Height and posture still get adjusted so they fit the group. If the result still doesn’t look right, try a clearer face photo or run it again." },
]

export function AddPersonHarmonizationGuide() {
  return (
    <section id="why-results-look-natural" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="What makes a composite believable" title={["The person matters.", "So does everything around them."]} lead="Cutouts look fake when light, color, or texture don’t match the rest of the picture. Adding a person well is less about the cutout and more about those details." />
        <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-2`}>
          {MATCH_POINTS.map((point, index) => {
            const Icon = point.icon
            return <article key={point.title} className="flex min-h-[250px] flex-col plate-corners bg-surface-2 p-6 transition-colors duration-150 hover:bg-surface-3 sm:p-8"><div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-full bg-surface text-ink-5 shadow-[var(--plate-shadow)]"><Icon className="size-4" strokeWidth={1.6} /></span><span className="text-[13px] tabular-nums text-ink-7">0{index + 1}</span></div><div className="mt-auto pt-10"><h3>{point.title}</h3><p className="bb-copy mt-3">{point.description}</p></div></article>
          })}
        </div>
        <p className="mx-auto mt-8 max-w-2xl text-center text-[13.5px] leading-[1.55] text-ink-6">AI still guesses. Damaged, tiny, or side-facing reference photos are harder. Always compare the result to the original faces before you print or share.</p>
      </div>
    </section>
  )
}
