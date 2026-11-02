"use client"

import React from "react"
import { Image, Zap, Map } from "lucide-react"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"

export default function ColorizeQualitySection() {
    const factors = [
        {
            title: "Image Quality Matters",
            description: "Sharp, well-exposed photos with clear details produce the most realistic colorization. Blurry or very dark images may have less accurate color predictions.",
            icon: <Image className="h-5 w-5" />,
        },
        {
            title: "Common Objects Work Best",
            description: "The AI performs exceptionally well on familiar subjects like people, nature, buildings, and everyday objects that appear frequently in training data.",
            icon: <Zap className="h-5 w-5" />,
        },
        {
            title: "Context Helps Accuracy",
            description: "Photos with clear context clues - like outdoor settings, recognizable clothing styles, or familiar objects - help the AI make more accurate color choices.",
            icon: <Map className="h-5 w-5" />,
        },
    ]

    return (
        <section className={SECTION}>
            <div className={COLUMN}>
                <SectionHead eyebrow="Quality & accuracy" title={["Understanding", "realistic colorization."]} lead="Understanding what makes AI colorization realistic and when it works best." layout="center" />
                <div className={`${BODY_GAP} grid gap-4 md:grid-cols-3`}>
                    {factors.map((factor) => (
                        <article key={factor.title} className="plate-corners bg-surface-2 p-6 sm:p-8">
                            <div className="mb-6 grid size-10 place-items-center rounded-full bg-surface text-primary">{factor.icon}</div>
                            <h3 className="text-ink">{factor.title}</h3>
                            <p className="bb-copy bb-copy-sm mt-3">{factor.description}</p>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    )
}
