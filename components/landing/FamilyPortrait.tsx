import React from "react";
import { SECTION, COLUMN, BODY_GAP, CARD_VISUAL, PlateCard, SectionFoot, SectionHead } from "./section-head";
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing";

/* Told for families, not a tech audience: one story, a late grandfather joined with
   the grandchildren he never photographed with. Every image is a real result; more
   examples live on /ai-family-portrait. */

const GRANDFATHER = {
  src: "/memorial-family-portrait-grandfather.jpg",
  alt: "An old black-and-white portrait of a grandfather",
};
const FAMILY = [
  { src: "/memorial-family-portrait-father.jpg", tag: "Father", alt: "A recent photo of the father at a market" },
  { src: "/memorial-family-portrait-daughter.jpg", tag: "Daughter", alt: "A recent photo of the daughter in a playground" },
  { src: "/memorial-family-portrait-son.jpg", tag: "Son", alt: "A recent photo of the son on his way to school" },
];

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="pointer-events-none absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
      {children}
    </span>
  );
}

function Photo({ src, alt, pos = "50% 25%", className = "" }: { src: string; alt: string; pos?: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" style={{ objectPosition: pos }} className={`absolute inset-0 size-full object-cover ${className}`} />
  );
}

export const FamilyPortrait: React.FC = () => {
  return (
    <section id="family-portrait" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          layout="center"
          eyebrow="Family portrait"
          title={["Relatives who never shared a photo,", "together in one portrait."]}
          lead="Send one photo of each person, including someone you have lost, and choose a setting. BringBack matches the light and scale so everyone looks like they were there together."
        />

        {/* One story, told left to right: the photos you have, then the portrait you get. */}
        <PlateCard
          className={BODY_GAP}
          title="The photo they never got to take"
          body="A late grandfather's old black-and-white print, joined with recent photos of his son and grandchildren. You pick the setting from 25 scenes. The result is a new commemorative portrait made from your photos, not a historical photograph."
          visual={
            <div className="grid gap-2 sm:gap-2.5 lg:h-[520px] lg:grid-cols-12">
              <div className="grid grid-cols-3 gap-2 sm:gap-2.5 lg:col-span-5 lg:grid-rows-[1.45fr_1fr]">
                <div className={`${CARD_VISUAL} col-span-3 aspect-[4/3] lg:aspect-auto`}>
                  <Photo {...GRANDFATHER} pos="50% 22%" />
                  <Tag>Grandfather · his old print</Tag>
                </div>
                {FAMILY.map((p) => (
                  <div key={p.src} className={`${CARD_VISUAL} aspect-square lg:aspect-auto`}>
                    <Photo src={p.src} alt={p.alt} />
                    <Tag>{p.tag}</Tag>
                  </div>
                ))}
              </div>
              <div className={`${CARD_VISUAL} aspect-[4/3] lg:col-span-7 lg:aspect-auto`}>
                <Photo
                  src="/memorial-family-portrait-combined.jpg"
                  alt="The grandfather with his son and grandchildren in one family portrait"
                  pos="50% 40%"
                />
                <Tag>Together, in one portrait</Tag>
              </div>
            </div>
          }
        />

        <SectionFoot
          note={`${FEATURE_CREDIT_COSTS.familyPortrait.credits} credits per portrait.`}
          href="/ai-family-portrait"
          label="Create a family portrait"
        />
      </div>
    </section>
  );
};
