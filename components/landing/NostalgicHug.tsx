"use client";

import React from "react";
import { YouTubeEmbed } from "@/components/consent/youtube-embed";
import { SECTION, COLUMN, BODY_GAP, CARD_VISUAL, PlateCard, SectionFoot, SectionHead } from "./section-head";
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing";

const STEPS = [
  {
    title: "Choose their photo",
    body: "A clear portrait of the person you miss. An old print works; if it is damaged, restore it first so the face is sharp.",
  },
  {
    title: "Add a photo of you",
    body: "A recent photo of yourself. Lighting, clothing tone and perspective are matched so the two of you belong in one frame.",
  },
  {
    title: "Receive the embrace",
    body: "A short, gentle video of the two of you holding each other. It keeps rendering if you leave and is saved to My Media, private to your account.",
  },
];

export default function NostalgicHug() {
  return (
    <section id="nostalgic-hug" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          layout="center"
          eyebrow="Nostalgic Hug"
          title={["One more embrace,", "across the years between you."]}
          lead="Join a photo of someone you lost with a photo of you today, and see the two of you hold each other."
        />

        <PlateCard
          className={BODY_GAP}
          title="A hug video made with BringBack"
          body="Two separate still photos, turned into one short video of an embrace. Press play to watch the full clip; it loads from YouTube only when you do."
          visual={
            <div className={`${CARD_VISUAL} grid place-items-center bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_7%,transparent)_1px,transparent_1.4px)] bg-[length:12px_12px] px-4 py-8 sm:py-12`}>
              <div className="w-full max-w-[760px] rounded-[14px] bg-white p-[5px] shadow-[0_18px_36px_-16px_rgb(38_36_34/0.5),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                <YouTubeEmbed
                  videoId="Y0rdFdDdd10"
                  thumbnail="sddefault"
                  title="Nostalgic hug video with an ancestor created with BringBack"
                  className="!rounded-[10px]"
                />
              </div>
            </div>
          }
        />

        <ol className="mt-3 grid list-none gap-3 p-0 sm:mt-4 sm:gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <PlateCard as="li" key={s.title} n={`0${i + 1}`} title={s.title} body={s.body} />
          ))}
        </ol>

        <SectionFoot
          note={`${FEATURE_CREDIT_COSTS.nostalgicHug.credits} credits per video.`}
          href="/dashboard/nostalgic-hug"
          label="Create a hug video"
        />
      </div>
    </section>
  );
}

export { NostalgicHug };
