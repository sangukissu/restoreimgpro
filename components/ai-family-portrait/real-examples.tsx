import Link from "next/link"
import { PRIMARY_SM, ArrowChip } from "@/components/site/plates"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"

const FAMILY_PORTRAIT_CASES = [
  {
    id: "case-1",
    category: "Separate photos into one",
    title: "Combine up to 8 separate photos into one family portrait",
    story:
      "Create one family photo from individual pictures taken in different countries, at different events, or years apart. It is useful for long-distance families and occasions when everyone could not be photographed together.",
    inputs: [
      { img: "/separate-family-portrait-father.jpg", label: "Father" },
      { img: "/separate-family-portrait-mother.jpg", label: "Mother" },
      { img: "/separate-family-portrait-daughter.jpg", label: "Daughter" },
      { img: "/separate-family-portrait-son.jpg", label: "Son" },
    ],
    combinedImg: "/separate-family-portrait-combined.jpg",
    ctaText: "Create from separate photos",
  },
  {
    id: "case-2",
    category: "Three-generation reunion",
    title: "Combine grandparents, parents, and children into one portrait",
    story:
      "Build a multi-generation family portrait from separate grandparent, parent, and child photos, even when the generations never shared a camera. Restored ancestor photos can be combined with modern portraits in one family keepsake.",
    inputs: [
      { img: "/three-generation-reunion-son.jpg", label: "Son" },
      { img: "/three-generation-reunion-daughter.jpg", label: "Daughter" },
      { img: "/three-generation-reunion-parents.jpg", label: "Parents" },
      { img: "/three-generation-reunion-grandparents.jpg", label: "Grandparents" },
    ],
    combinedImg: "/three-generation-reunion-combined.png",
    ctaText: "Create a generational portrait",
  },
  {
    id: "case-3",
    category: "Memorial portrait",
    title: "Add a late grandfather to a family portrait",
    story:
      "Create a memorial family portrait that brings a deceased parent or grandparent together with children and grandchildren. The result is a new commemorative portrait made from the family photos you provide, not a historical photograph.",
    inputs: [
      { img: "/memorial-family-portrait-father.jpg", label: "Father" },
      { img: "/memorial-family-portrait-son.jpg", label: "Son" },
      { img: "/memorial-family-portrait-daughter.jpg", label: "Daughter" },
      { img: "/memorial-family-portrait-grandfather.jpg", label: "Late grandfather" },
    ],
    combinedImg: "/memorial-family-portrait-combined.jpg",
    ctaText: "Create a memorial portrait",
  },
]

export function FamilyPortraitRealExamples() {
  return (
    <section id="real-examples" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="Common use cases" title={["See separate source photos", "become one family portrait."]} lead="Practical examples for long-distance families, multi-generation reunions, restored ancestor photos, and memorial keepsakes." />
        <div className={`${BODY_GAP} flex flex-col gap-3 sm:gap-4`}>
          {FAMILY_PORTRAIT_CASES.map((ex, index) => (
            <article key={ex.id} className="grid items-center gap-8 plate-corners bg-surface-2 p-3 sm:p-4 lg:grid-cols-12 lg:gap-12">
              <div className={`lg:col-span-7 ${index % 2 ? "lg:order-2" : ""}`}>
                <div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ex.combinedImg} alt={`Combined family portrait: ${ex.title}`} loading="lazy" className="size-full object-cover" />
                </div>
                <div className="mt-2 grid grid-cols-4 gap-2 sm:mt-2.5 sm:gap-2.5">
                  {ex.inputs.map((input) => (
                    <figure key={input.label} className="min-w-0">
                      <div className="aspect-square overflow-hidden plate-corners-xs bg-surface">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={input.img} alt={`Source photo: ${input.label}`} loading="lazy" className="size-full object-cover" />
                      </div>
                      <figcaption className="mt-1.5 truncate px-1 text-[12px] text-ink-6">{input.label}</figcaption>
                    </figure>
                  ))}
                </div>
              </div>
              <div className={`px-3 pb-4 sm:px-5 lg:col-span-5 lg:py-6 lg:pr-8 ${index % 2 ? "lg:order-1 lg:pl-8 lg:pr-0" : ""}`}>
                <div className="text-[13px] font-medium text-ink-6">{ex.category}</div>
                <h3 className="mt-3 text-balance text-ink">{ex.title}</h3>
                <p className="bb-copy bb-copy-sm mt-3">{ex.story}</p>
                <Link href="/dashboard/family-portrait" className={`${PRIMARY_SM} mt-6`}><span>{ex.ctaText}</span><ArrowChip small /></Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
