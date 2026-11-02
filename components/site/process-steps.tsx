import React from "react"
import type { LucideIcon } from "lucide-react"
import { SECTION, COLUMN, SectionHead } from "@/components/landing/section-head"

type Step = { number: string; title: string; summary: string; detail: string; icon: LucideIcon }

export function ProcessSteps({ id, eyebrow, title, lead, steps }: { id: string; eyebrow: string; title: readonly [string, string]; lead: React.ReactNode; steps: Step[] }) {
  return (
    <section id={id} className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow={eyebrow} title={title} lead={lead} />
        <ol className="mt-12 grid list-none gap-3 p-0 sm:mt-16 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon
            return (
              <li key={step.number} className="flex flex-col plate-corners bg-surface-2 p-6 transition-colors duration-150 hover:bg-surface-3 sm:p-7">
                <div className="mb-8 flex items-center justify-between text-[13px] tabular-nums text-ink-7"><span>{step.number}</span><span className="grid size-9 place-items-center rounded-full bg-surface text-ink-5 shadow-[var(--plate-shadow)]"><Icon className="size-4" strokeWidth={1.6} /></span></div>
                <h3>{step.title}</h3><p className="bb-copy bb-copy-sm mt-3">{step.summary}</p><p className="mt-3 text-[13px] leading-[1.55] text-ink-6">{step.detail}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
