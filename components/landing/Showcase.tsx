import React from "react";
import { SECTION, COLUMN, BODY_GAP, PlateCard, SectionFoot, SectionHead } from "./section-head";
import { InViewCompare } from "./in-view-compare";
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing";

/* Four real restorations, each in the owner's Compare slider, two to a row. */
const CASES = [
  {
    before: "/ripped.webp",
    after: "/ripped-restored.webp",
    beforeAlt: "Black-and-white photo of a father and baby, torn into pieces",
    afterAlt: "The same father and baby, joined and restored in colour",
    pos: "50% 35%",
    title: "Torn into pieces",
    body: "Pieces that were taped, folded or split apart are joined again, and missing paper is filled in from what surrounds it. Faces keep the shape they had in the print.",
  },
  {
    before: "/scratched.webp",
    after: "/scratched-restored.webp",
    beforeAlt: "Cracked, flaking photo of two women and a child",
    afterAlt: "The same photo of two women and a child with the cracks repaired",
    pos: "50% 35%",
    title: "Cracks and flaking",
    body: "Cracked emulsion, scratches and dust are lifted without smoothing away skin, hair or the weave of a dress.",
  },
  {
    before: "/childhood-memories-black-and-white.webp",
    after: "/childhood-memories-colorized.webp",
    beforeAlt: "Faded black-and-white photo of a brother and sister",
    afterAlt: "The same brother and sister restored with natural colour",
    pos: "50% 40%",
    title: "Black and white to colour",
    body: "Restore and colorize in one pass, or switch on Preserve original colors to keep the print black and white.",
  },
  {
    before: "/water-damaged.webp",
    after: "/water-damage-restored.webp",
    beforeAlt: "Water-damaged photo of three sailors in front of a ship",
    afterAlt: "The same three sailors with the water stains removed",
    pos: "50% 45%",
    title: "Water damage and stains",
    body: "Tide marks, mould spots and lifted patches are cleared, and the faces underneath come back into focus. The ship behind them stays where it was.",
  },
];

export const Showcase: React.FC = () => {
  return (
    <section id="showcase" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          layout="center"
          eyebrow="Restoration"
          title={["Every kind of damage,", "repaired without losing who they were."]}
          lead="Drag the line on any photo. The left side is the print as it came out of the box; the right side is what you download."
        />

        <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-2`}>
          {CASES.map((c) => (
            <PlateCard
              key={c.title}
              title={c.title}
              body={c.body}
              visual={
                <InViewCompare
                  before={c.before}
                  after={c.after}
                  beforeAlt={c.beforeAlt}
                  afterAlt={c.afterAlt}
                  pos={c.pos}
                  className="aspect-[3/2]"
                />
              }
            />
          ))}
        </div>

        <SectionFoot
          note={
            <>
              Also fixes fading, yellowing, blur and dark exposures.{" "}
              <span className="whitespace-nowrap tabular-nums">{FEATURE_CREDIT_COSTS.restore.credits} credit per photo.</span>
            </>
          }
          href="/old-photo-restoration"
          label="See how restoration works"
        />
      </div>
    </section>
  );
};
