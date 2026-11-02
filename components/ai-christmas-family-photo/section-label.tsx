import React from "react"

/** OpenLabs Archival Heritage eyebrow pill used above section headings. */
export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface px-3.5 py-1 text-xs font-medium text-ink-6 shadow-xs">
      <span className="size-2 rounded-full bg-primary" />
      <span className="uppercase tracking-wider">{children}</span>
    </div>
  )
}
