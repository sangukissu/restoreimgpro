"use client";

import React from 'react';
import { Search, Brain, Filter, Sparkles } from 'lucide-react';
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head";

const TECH_STEPS = [
    {
        icon: <Search size={22} className="text-primary" />,
        title: "Noise Pattern Analysis",
        description: "Our AI first identifies the type of noise in your photo—whether it's high-ISO grain, color noise from low light, or digital artifacts from compression.",
        tags: ["Luminance noise", "Color noise", "Compression artifacts", "Banding"]
    },
    {
        icon: <Brain size={22} className="text-primary" />,
        title: "Content Preservation",
        description: "While removing noise, the AI carefully preserves important details like hair texture, fabric patterns, and facial features that could be mistaken for noise.",
        tags: ["Fine details", "Textures", "Sharp edges", "Important patterns"]
    },
    {
        icon: <Filter size={22} className="text-primary" />,
        title: "Selective Processing",
        description: "Different areas of your photo get different treatment—smooth backgrounds get heavy denoising while detailed areas like faces get gentle, precise cleaning.",
        tags: ["Adaptive strength", "Content-aware", "Region-specific"]
    },
    {
        icon: <Sparkles size={22} className="text-primary" />,
        title: "Quality Verification",
        description: "Before delivering results, our AI checks that no important details were lost and that the noise reduction looks natural and professional.",
        tags: ["Natural results", "Detail retention", "Artifact-free"]
    }
];

export default function DenoiseTechnologySection() {
    return (
        <section className={SECTION}>
            <div className={COLUMN}>
                <SectionHead eyebrow="Technology" title={["How our AI understands", "and removes noise."]} lead="Advanced signal processing meets machine learning to separate noise from actual image content." layout="center" />
                <div className={`${BODY_GAP} grid gap-4 md:grid-cols-2`}>
                    {TECH_STEPS.map((step, index) => (
                        <article key={step.title} className="plate-corners bg-surface-2 p-6 sm:p-8">
                            <div className="mb-6 flex items-center justify-between">
                                <span className="grid size-10 place-items-center rounded-full bg-surface">{step.icon}</span>
                                <span className="text-[13px] font-medium tabular-nums text-ink-7">0{index + 1}</span>
                            </div>
                            <h3 className="text-ink">{step.title}</h3>
                            <p className="bb-copy bb-copy-sm mt-3">{step.description}</p>
                            <div className="mt-5 text-[13px] leading-[1.6] text-ink-6">{step.tags.join(" · ")}</div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
