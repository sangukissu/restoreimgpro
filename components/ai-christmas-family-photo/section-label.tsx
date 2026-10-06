/** The "// LABEL //" pill used above section headings across the marketing pages. */
export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-6 inline-flex items-center gap-1 rounded-full bg-brand-black px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-black/10 sm:text-sm">
      <span className="text-brand-orange">//</span> {children} <span className="text-brand-orange">//</span>
    </div>
  )
}
