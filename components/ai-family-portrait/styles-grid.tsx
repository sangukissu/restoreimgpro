import { Check, Download, SlidersHorizontal, Upload, Users } from "lucide-react"
import { FAMILY_PORTRAIT_HOW_TO, FAMILY_PORTRAIT_HOW_TO_STEPS } from "@/lib/family-portrait/how-to-steps"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"

const ICONS = [Upload, SlidersHorizontal, Users, Download]

export function FamilyPortrait() {
  return (
    <section id="how-it-works" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="How it works" title={["How BringBack AI creates", "believable AI family portraits."]} lead={FAMILY_PORTRAIT_HOW_TO.description} />
        <ol className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-2`}>
          {FAMILY_PORTRAIT_HOW_TO_STEPS.map((step, index) => {
            const Icon = ICONS[index]
            return (
              <li key={step.number} className="flex min-h-[260px] flex-col plate-corners bg-surface-2 p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-full bg-surface text-ink-5 shadow-[var(--plate-shadow)]"><Icon className="size-4" strokeWidth={1.6} /></span>
                  <span className="text-[13px] tabular-nums text-ink-7">{step.number}</span>
                </div>
                <div className="mt-auto pt-10">
                  <h3 className="text-ink">{step.name}</h3>
                  <p className="bb-copy bb-copy-sm mt-2">{step.text}</p>
                  <div className="mt-4 flex items-center gap-2 text-[13px] text-ink-6"><Check className="size-3.5 shrink-0 text-primary" strokeWidth={2} />{step.note}</div>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
