import { CHRISTMAS_SITUATIONS } from "@/lib/christmas-family-photo"
import { SECTION, COLUMN, BODY_GAP, SectionHead } from "@/components/landing/section-head"

export function WhoItsFor() {
  return (
    <section id="when-family-lives-apart" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="When family lives apart" title={["A Christmas photo for families", "who can’t be in one room."]} lead="Every year, someone is missing from the tree. These are the families who use separate photos instead of waiting for a year when everyone is home." />
        <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-3`}>
          {CHRISTMAS_SITUATIONS.map((item, index) => <article key={item.title} className="flex min-h-[240px] flex-col plate-corners bg-surface-2 p-6 transition-colors duration-150 hover:bg-surface-3 sm:p-7"><span className="text-[13px] tabular-nums text-ink-7">0{index + 1}</span><div className="mt-auto pt-10"><h3>{item.title}</h3><p className="bb-copy mt-3">{item.text}</p></div></article>)}
        </div>
        <p className="mt-8 text-center text-[15px] leading-relaxed text-ink-5">The dog or cat can be in it too. Add one photo of each pet, and they count toward the 8.</p>
      </div>
    </section>
  )
}
