"use client";

import React, { useState } from 'react';
import { Compare } from '@/components/ui/compare';
import { ScanLine, Sparkles, Zap, Camera, Film, Palette, Image as ImageIcon } from 'lucide-react';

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
    icon: <Zap size={24} />,
    beforeImage: '/grainy-photo.webp',
    afterImage: '/grainy-photo-restored.webp',
    tags: ['ISO Reduction', 'Detail Recovery']
  },
  {
    id: 'color-noise',
    title: 'Color Noise',
    description: 'Eliminates distracting colored speckles and digital artifacts without desaturating the image.',
    icon: <Palette size={24} />,
    beforeImage: '/color-noise.webp',
    afterImage: '/color-noise-removed.webp',
    tags: ['Chroma Denoise', 'Color Fidelity']
  },
  {
    id: 'old-digital',
    title: 'Old Digital Camera',
    description: 'Removes sensor noise and compression artifacts common in early digital camera photos.',
    icon: <Camera size={24} />,
    beforeImage: '/old-digi-camera.webp',
    afterImage: '/restored-old-digi.webp',
    tags: ['Artifact Removal', 'Smoothing']
  },
  {
    id: 'film-grain',
    title: 'Film Grain Removal',
    description: 'Intelligently reduces film grain to create a cleaner look while preserving the original character.',
    icon: <Film size={24} />,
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
    <section id="showcase" className="w-full scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto max-w-2xl">
            <div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">Showcase</div>
            <h2 className="text-balance text-ink">Every type of noise, <span className="text-ink-6">perfectly cleaned.</span></h2>
          </div>
          <div className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">From grainy concert photos to noisy night shots, see how our AI removes every type of digital noise with precision.</div>
        </div>

        {/* Main Layout: Plate Container */}
        <div className="mt-12 plate-corners bg-surface-2 p-2 sm:mt-16 sm:p-2.5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 sm:gap-2.5 h-auto lg:h-[600px]">

            {/* Left Column: Selection Menu */}
            <div className="lg:col-span-4 flex flex-col gap-2 sm:gap-2.5 h-full">
              {CASE_STUDIES.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveId(item.id)}
                    className={`flex-1 text-left p-5 plate-corners-sm transition-all duration-200 group relative overflow-hidden flex flex-col justify-center
                    ${isActive
                        ? 'bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] ring-1 ring-primary/40 text-ink'
                        : 'bg-surface/60 hover:bg-surface text-ink-muted hover:text-ink'
                      }`}
                  >
                    <div className="flex items-center gap-3 mb-1.5">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${isActive ? 'bg-primary text-primary-foreground' : 'bg-surface-3 text-ink-muted'}`}>
                        {item.icon}
                      </div>
                      <span className="text-base sm:text-lg font-medium tracking-tight text-ink">{item.title}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-normal ml-12 max-w-[90%] text-ink-muted">
                      {item.description}
                    </p>

                    {/* Active Indicator Arrow */}
                    {isActive && (
                      <div className="absolute right-5 top-1/2 -translate-y-1/2 opacity-0 lg:opacity-100 animate-in slide-in-from-left-2">
                        <Sparkles size={18} className="text-primary" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Column: Interactive Viewport */}
            <div className="lg:col-span-8 h-[500px] lg:h-auto plate-corners-sm bg-surface p-2 overflow-hidden relative shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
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

              {/* Floating Tags */}
              <div className="absolute top-5 right-5 flex gap-2 z-20">
                {activeCase.tags.map(tag => (
                  <div key={tag} className="bg-black/50 backdrop-blur border border-white/10 text-white text-xs font-medium px-3 py-1 rounded-full">
                    {tag}
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
