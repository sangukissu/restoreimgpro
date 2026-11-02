import React from "react"
import { cn } from "@/lib/utils"
import { COLUMN } from "@/components/site/plates"

export const PAGE_SECTION = "py-16 sm:py-24"

type PageHeroProps = {
  eyebrow: string
  title: readonly [string, string?]
  lead: React.ReactNode
  actions?: React.ReactNode
  note?: React.ReactNode
  align?: "left" | "center"
  className?: string
}

export function PageHero({ eyebrow, title, lead, actions, note, align = "center", className }: PageHeroProps) {
  const centered = align === "center"
  return (
    <section className={cn("relative overflow-hidden pb-12 pt-32 sm:pb-16 sm:pt-40", className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[540px] bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_8%,transparent)_1px,transparent_1.4px)] bg-[length:12px_12px] [mask-image:radial-gradient(ellipse_70%_65%_at_50%_20%,black,transparent_75%)]"
      />
      <div className={cn(COLUMN, "relative", centered && "text-center")}>
        <div className={cn("max-w-[760px]", centered && "mx-auto")}>
          <div className="mb-4 text-[14px] font-medium leading-5 text-ink-6">{eyebrow}</div>
          <h1 className="text-balance text-ink">
            {title[0]} {title[1] ? <span className="text-ink-6">{title[1]}</span> : null}
          </h1>
          <div className={cn("mt-5 max-w-[650px] text-pretty text-[16px] leading-[1.65] text-ink-5 sm:text-[18px]", centered && "mx-auto")}>
            {lead}
          </div>
          {actions ? <div className={cn("mt-8 flex flex-wrap items-center gap-3", centered && "justify-center")}>{actions}</div> : null}
          {note ? <div className="mt-5 text-[13.5px] leading-5 text-ink-6">{note}</div> : null}
        </div>
      </div>
    </section>
  )
}
