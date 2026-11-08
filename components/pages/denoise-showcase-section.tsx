"use client";

import React, { useState } from 'react';
import { Compare } from '@/components/ui/compare';
import { Zap, Camera, Film, Palette } from 'lucide-react';
import { BODY_GAP, COLUMN, SECTION, SectionHead } from '@/components/landing/section-head';

// --- Types & Data ---

interface CaseStudy {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  beforeImage: string;
  afterImage: string;
  tags: string[];
}

const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'low-light',
    title: 'Low-Light Grain',
    description: 'Cleans up heavy noise from dark indoor or nighttime shots while revealing hidden details.',
    icon: <Zap size={16} />,
    beforeImage: '/grainy-photo.webp',
    afterImage: '/grainy-photo-restored.webp',
    tags: ['ISO Reduction', 'Detail Recovery']
  },
  {
    id: 'color-noise',
    title: 'Color Noise',
    description: 'Eliminates distracting colored speckles and digital artifacts without desaturating the image.',
    icon: <Palette size={16} />,
    beforeImage: '/color-noise.webp',
    afterImage: '/color-noise-removed.webp',
    tags: ['Chroma Denoise', 'Color Fidelity']
  },
  {
    id: 'old-digital',
    title: 'Old Digital Camera',
    description: 'Removes sensor noise and compression artifacts common in early digital camera photos.',
    icon: <Camera size={16} />,
    beforeImage: '/old-digi-camera.webp',
    afterImage: '/restored-old-digi.webp',
    tags: ['Artifact Removal', 'Smoothing']
  },
  {
    id: 'film-grain',
    title: 'Film Grain Removal',
    description: 'Intelligently reduces film grain to create a cleaner look while preserving the original character.',
    icon: <Film size={16} />,
    beforeImage: '/film-grain.webp',
    afterImage: '/restored-film-grain.webp',
    tags: ['Grain Reduction', 'Texture Keeping']
  }
];

// --- Interactive Slider Component (Reusable) ---

export default function DenoiseShowcaseSection() {
  const [activeId, setActiveId] = useState(CASE_STUDIES[0].id);
  const activeCase = CASE_STUDIES.find(c => c.id === activeId) || CASE_STUDIES[0];

  return (
    <section id="showcase" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="Showcase" title={["Every type of noise,", "perfectly cleaned."]} lead="From grainy night shots to noisy old digital photos, see how the AI cleans each kind of noise. Drag the slider to compare." />
        <div className={`${BODY_GAP} grid gap-3 sm:gap-4 lg:grid-cols-12 lg:items-stretch`}>
          <div className="flex flex-col gap-2 lg:col-span-4" role="tablist" aria-label="Noise types">
            {CASE_STUDIES.map((item) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(item.id)}
                  className={`flex-1 plate-corners-sm p-5 text-left transition-colors duration-150 ${isActive ? 'bg-surface-2 text-ink' : 'text-ink-5 hover:bg-surface-2/60'}`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`grid size-9 shrink-0 place-items-center rounded-full ${isActive ? 'bg-primary text-primary-foreground' : 'bg-surface-3 text-ink-5'}`}>{item.icon}</span>
                    <span className="text-[17px] font-medium tracking-tight text-ink">{item.title}</span>
                  </div>
                  <p className="mt-2 text-[14px] leading-[1.55] text-ink-5">{item.description}</p>
                  <div className="mt-2 text-[12px] text-ink-6">{item.tags.join(' · ')}</div>
                </button>
              );
            })}
          </div>
          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5 lg:col-span-8">
            <div className="relative h-[420px] overflow-hidden plate-corners-sm bg-surface sm:h-[520px] lg:h-full lg:min-h-[560px]">
              <Compare
                firstImage={activeCase.beforeImage}
                secondImage={activeCase.afterImage}
                firstImageAlt={`Original - ${activeCase.title}`}
                secondImageAlt={`Restored - ${activeCase.title}`}
                beforeLabel="Original"
                afterLabel="Restored"
                bend={22}
                showDots={true}
                showLabels={true}
                className="size-full rounded-none border-0"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
