'use client'
import React, { useState } from 'react';
import { Compare } from '@/components/ui/compare';
import { ScanLine, Sparkles, Droplets, Wand2, Palette, Image as ImageIcon } from 'lucide-react';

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
    id: 'water-damage',
    title: 'Fix Water Damage & Fading',
    description: 'Reverse the effects of humidity and sunlight. Our AI reconstructs parts of the image lost to water stains, mold spots, or severe sepia fading.',
    icon: <Droplets size={24} />,
    beforeImage: "/water-damaged.webp",
    afterImage: "/water-damage-restored.webp",
    tags: ['Generative Fill', 'Structure Fix']
  },
  {
    id: 'scratches',
    title: 'Remove Scratches, Tears & Creases',
    description: 'Automatically detect and fill in scratches, dust spots, and tears caused by folding. Perfect for scanned photos that have been stored in boxes for decades.',
    icon: <Wand2 size={24} />,
    beforeImage: '/scratched.webp',
    afterImage: '/scratched-restored.webp',
    tags: ['De-noise', 'Texture Fill']
  },

  {
    id: 'blur',
    title: 'Deblur Faces & Sharpen Details',
    description: 'Enhance blurry old photos instantly. We use facial landmark reconstruction to bring focus back to eyes, smiles, and facial features.',
    icon: <ScanLine size={24} />,
    beforeImage: "/blurred.webp",
    afterImage: "/blurred-restored.webp",
    tags: ['Super Resolution', 'Sharpening']
  },
  {
    id: 'colorization',
    title: 'Colorize Black & White Photos',
    description: 'Add realistic, natural colors to grayscale images. Turn your grandparents\' wedding photos into vibrant memories.',
    icon: <Palette size={24} />,
    beforeImage: "/faded.webp",
    afterImage: "/fade-restored.webp",
    tags: ['Colorize', 'Tone Mapping']
  }
];

// --- Interactive Slider Component (Reusable) ---

export const Showcase: React.FC = () => {
  const [activeId, setActiveId] = useState(CASE_STUDIES[0].id);
  const activeCase = CASE_STUDIES.find(c => c.id === activeId) || CASE_STUDIES[0];

  return (
    <section id="showcase" className="w-full max-w-[1320px] mx-auto px-4 sm:px-8 py-24 bg-brand-bg">

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1 bg-brand-black text-white px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider mb-6 shadow-lg shadow-black/10">
            <span className="text-brand-orange">//</span> Capabilities <span className="text-brand-orange">//</span>
          </div>
          <h2 className="text-[2.25rem] sm:text-[3.25rem] lg:text-[3.75rem] xl:text-[4rem] font-[850] tracking-tighter leading-[1.05] sm:leading-[0.95] text-brand-black">
            Specialized AI for <br />
            <span className="text-gray-400/80">Every Type of Damage</span>
          </h2>
        </div>
        <div className="max-w-sm">
          <p className="text-lg text-gray-600 font-medium leading-relaxed">
            Our restoration engine detects and fixes specific photo issues that happen over time.
          </p>
        </div>
      </div>

      {/* Main Layout: Gray Surface Container */}
      <div className="bg-brand-surface p-2 rounded-[1.8rem]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 h-auto">

          {/* Left Column: Selection Menu (4 cols on desktop) */}
          <div className="lg:col-span-4 flex flex-col gap-3 h-full">
            {CASE_STUDIES.map((item) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveId(item.id)}
                  className={`flex-1 text-left p-6 rounded-[1.5rem] transition-all duration-300 group relative overflow-hidden flex flex-col justify-center
                    ${isActive
                      ? 'bg-brand-black text-white shadow-xl'
                      : 'bg-white text-brand-black hover:bg-gray-50'
                    }`}
                >
                  <div className="flex items-center gap-4 mb-2">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isActive ? 'bg-brand-orange text-white' : 'bg-gray-100 text-gray-500'}`}>
                      {item.icon}
                    </div>
                    <span className="text-xl font-bold tracking-tight">{item.title}</span>
                  </div>
                  <p className={`text-sm font-medium ml-14 max-w-[90%] ${isActive ? 'text-gray-400' : 'text-gray-500'}`}>
                    {item.description}
                  </p>

                  {/* Active Indicator Arrow */}
                  {isActive && (
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-0 lg:opacity-100 animate-in slide-in-from-left-2">
                      <Sparkles size={20} className="text-brand-orange" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Column: Interactive Viewport (8 cols on desktop) */}
          <div className="lg:col-span-8 h-[500px] lg:h-auto bg-white rounded-[1.5rem] p-2 overflow-hidden relative">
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
            <div className="absolute top-6 right-6 flex gap-2 z-20">
              {activeCase.tags.map(tag => (
                <div key={tag} className="bg-black/50 backdrop-blur border border-white/10 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                  {tag}
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
