import { BODY_GAP, COLUMN, PlateCard, SECTION, SectionHead } from "@/components/landing/section-head"
import { CHRISTMAS_FREE_AI } from "@/lib/christmas-family-photo"

export function ChristmasFreeAI() {
  return (
    <section id="can-free-ai-do-this" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="Free AI tools" title={["Can free AI make", "a Christmas family photo?"]} lead="Sometimes, and it depends on how many people you need in the picture." />
        <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-3`}>
          {CHRISTMAS_FREE_AI.map((item) => <PlateCard key={item.title} title={item.title} body={item.text} />)}
        </div>
      </div>
    </section>
  )
}
