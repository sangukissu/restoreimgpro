"use client";

import React from 'react';
import { Sparkles, Eye, Zap, Search, Palette, Shield, Lock, ScanLine, CheckCircle2, Play } from 'lucide-react';

// --- Visual Components for Each Card ---

const VisualDetail = () => {
  const rows = 2;
  const cols = 3;
  const totalCells = rows * cols;

  return (
    <div className="w-full h-full relative overflow-hidden plate-corners-sm bg-neutral-900 group">
      {/* Base Layer: Noisy Image */}
      <img
        src="/grainy-photo.webp"
        className="absolute inset-0 w-full h-full object-cover grayscale contrast-125 filter blur-[0.5px]"
        alt="Original"
      />

      {/* Grid Overlay Layer */}
      <div className="absolute inset-0 grid grid-cols-3 grid-rows-2">
        {Array.from({ length: totalCells }).map((_, i) => (
          <div key={i} className="relative overflow-hidden border-[0.5px] border-white/10">
            {/* Restored Image Segment */}
            <div
              className="absolute inset-0 w-[300%] h-[200%] opacity-0 animate-[restore-cell_4s_infinite]"
              style={{
                backgroundImage: 'url(/grainy-photo-restored.webp)',
                backgroundSize: '100% 100%',
                left: `-${(i % cols) * 100}%`,
                top: `-${Math.floor(i / cols) * 100}%`,
                animationDelay: `${i * 0.4}s`
              }}
            ></div>

            <div
              className="absolute inset-0 bg-primary/20 animate-[scan-flash_4s_infinite]"
              style={{ animationDelay: `${i * 0.4}s` }}
            ></div>
          </div>
        ))}
      </div>

      {/* UI Overlay */}
      <div className="absolute top-3 left-3 right-3 flex justify-between items-center z-20">
        <div className="bg-black/60 backdrop-blur-md border border-white/10 text-white text-[10px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>
          RECOVERING DETAILS
        </div>
      </div>

      <style>{`
        @keyframes restore-cell {
          0% { opacity: 0; }
          10% { opacity: 1; }
          85% { opacity: 1; }
          95% { opacity: 0; }
          100% { opacity: 0; }
        }
        @keyframes scan-flash {
          0% { opacity: 0; }
          5% { opacity: 1; }
          15% { opacity: 0; }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
};

const VisualNoiseTypes = () => (
  <div className="w-full h-full relative overflow-hidden plate-corners-sm bg-neutral-900 group">
    {/* Base Image */}
    <img
      src="/color-noise.webp"
      className="absolute inset-0 w-full h-full object-cover opacity-60 grayscale"
      alt="Damaged"
    />

    {/* Noise Overlays - Cycling */}
    <div className="absolute inset-0 animate-[cycle-damage_8s_infinite]">
      {/* Luminance Noise */}
      <div className="absolute inset-0 opacity-0 animate-[show-layer_8s_infinite_0s]">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-50"></div>
      </div>
      {/* Color Noise - sanitized to neutral/primary gradient */}
      <div className="absolute inset-0 opacity-0 animate-[show-layer_8s_infinite_2s]">
        <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 via-emerald-500/20 to-primary/20 mix-blend-overlay"></div>
      </div>
      {/* Artifacts */}
      <div className="absolute inset-0 opacity-0 animate-[show-layer_8s_infinite_4s]">
        <div className="absolute top-1/4 left-1/3 w-20 h-20 bg-white/10 blur-sm rounded-full"></div>
      </div>
    </div>

    {/* Dynamic Label */}
    <div className="absolute bottom-4 left-4 right-4">
      <div className="bg-black/70 backdrop-blur-md border border-white/10 rounded-lg p-2 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
          <Zap size={14} className="text-primary animate-pulse" />
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-gray-400 uppercase font-medium">Detected</span>
          <div className="h-4 overflow-hidden relative w-24">
            <div className="absolute top-0 left-0 flex flex-col animate-[scroll-text_8s_infinite]">
              <span className="text-xs font-medium text-white h-4">Luminance</span>
              <span className="text-xs font-medium text-white h-4">Color Noise</span>
              <span className="text-xs font-medium text-white h-4">Artifacts</span>
              <span className="text-xs font-medium text-primary h-4">Cleaned</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <style>{`
      @keyframes show-layer {
        0%, 20% { opacity: 1; }
        25%, 100% { opacity: 0; }
      }
      @keyframes scroll-text {
        0%, 20% { transform: translateY(0); }
        25%, 45% { transform: translateY(-1rem); }
        50%, 70% { transform: translateY(-2rem); }
        75%, 95% { transform: translateY(-3rem); }
        100% { transform: translateY(0); }
      }
    `}</style>
  </div>
);

const VisualSmartDetect = () => (
  <div className="w-full h-full relative overflow-hidden plate-corners-sm bg-neutral-900">
    <img
      src="/grainy-photo.webp"
      className="absolute inset-0 w-full h-full object-cover opacity-50 grayscale"
      alt="Scan"
    />
    {/* Radar Overlay */}
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-[150%] h-[150%] border-2 border-primary/30 rounded-full animate-[spin_4s_linear_infinite] border-t-primary relative">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/20 to-transparent rounded-full"></div>
      </div>
    </div>
    {/* Detected Points */}
    <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary rounded-full animate-ping"></div>
    <div className="absolute bottom-1/3 right-1/3 w-2 h-2 bg-primary rounded-full animate-ping delay-700"></div>
    <div className="absolute top-1/2 right-1/4 w-2 h-2 bg-primary rounded-full animate-ping delay-300"></div>
  </div>
);

const VisualColorFidelity = () => (
  <div className="w-full h-full relative overflow-hidden plate-corners-sm bg-surface-2">
    {/* Noisy Color Background */}
    <img
      src="/color-noise.webp"
      className="absolute inset-0 w-full h-full object-cover"
      alt="Noisy Color"
    />
    {/* Clean Color Overlay controlled by animation */}
    <div className="absolute inset-0 w-full h-full overflow-hidden animate-[color-wipe_4s_linear_infinite]">
      <img
        src="/color-noise-removed.webp"
        className="absolute inset-0 w-full h-full object-cover"
        alt="Clean Color"
      />
    </div>
    {/* Slider UI */}
    <div className="absolute bottom-3 left-3 right-3 h-1.5 bg-white/30 rounded-full backdrop-blur">
      <div className="h-full bg-primary rounded-full animate-[width-full_4s_linear_infinite]"></div>
    </div>
    <style>{`
      @keyframes color-wipe {
        0% { clip-path: inset(0 100% 0 0); }
        50% { clip-path: inset(0 0 0 0); }
        100% { clip-path: inset(0 0 0 0); }
      }
      @keyframes width-full {
        0% { width: 0%; }
        50% { width: 100%; }
        100% { width: 100%; }
      }
    `}</style>
  </div>
);

const VisualPrivacy = () => (
  <div className="w-full h-full relative overflow-hidden plate-corners-sm bg-surface-2 flex items-center justify-center">
    {/* Background Pattern */}
    <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)', backgroundSize: '10px 10px' }}></div>

    <div className="relative w-14 h-14 bg-surface-3 rounded-2xl flex items-center justify-center text-ink shadow-sm z-10 border border-edge/60">
      <Lock size={20} />
      <div className="absolute -top-1.5 -right-1.5 bg-emerald-500 w-5 h-5 rounded-full border-2 border-surface flex items-center justify-center">
        <CheckCircle2 size={12} className="text-white" />
      </div>
    </div>

    {/* Vanishing Photos Animation */}
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="w-10 h-14 bg-surface rounded border border-edge/60 absolute animate-[file-vanish_3s_infinite] opacity-0"></div>
      <div className="w-10 h-14 bg-surface rounded border border-edge/60 absolute animate-[file-vanish_3s_infinite_0.5s] opacity-0"></div>
    </div>

    <style>{`
        @keyframes file-vanish {
            0% { transform: translate(40px, 40px) scale(1) rotate(10deg); opacity: 1; }
            100% { transform: translate(0, 0) scale(0.2) rotate(0deg); opacity: 0; }
        }
     `}</style>
  </div>
);

const VisualEdges = () => (
  <div className="w-full h-full relative overflow-hidden plate-corners-sm bg-neutral-900 group">
    {/* Base Image */}
    <img
      src="/old-digi-camera.webp"
      className="absolute inset-0 w-full h-full object-cover opacity-60 blur-[1px]"
      alt="Soft Edges"
    />
    {/* Sharpening Scan */}
    <div className="absolute inset-0 bg-primary/10 animate-[scan-line_3s_linear_infinite] border-b-2 border-primary/50"></div>

    {/* Sharp Overlay */}
    <div className="absolute inset-0 overflow-hidden animate-[height-wipe_3s_linear_infinite]">
      <img
        src="/restored-old-digi.webp"
        className="absolute inset-0 w-full h-full object-cover"
        alt="Sharp Edges"
      />
    </div>

    <style>{`
        @keyframes height-wipe {
            0% { clip-path: inset(0 0 100% 0); }
            100% { clip-path: inset(0 0 0 0); }
        }
    `}</style>
  </div>
);


// --- Main Component Data ---

const BENEFITS = [
  {
    icon: <Eye size={20} />,
    title: 'Preserves Fine Details',
    description: 'Removes noise while keeping hair, fabric textures, and important details perfectly intact.',
    visual: <VisualDetail />
  },
  {
    icon: <Zap size={20} />,
    title: 'Handles Any Noise Type',
    description: 'Color noise, luminance grain, digital artifacts - our AI understands all forms of image noise.',
    visual: <VisualNoiseTypes />
  },
  {
    icon: <Search size={20} />,
    title: 'Smart Area Detection',
    description: 'Applies stronger denoising to backgrounds while preserving detail in faces and subjects.',
    visual: <VisualSmartDetect />
  },
  {
    icon: <Palette size={20} />,
    title: 'Color Accuracy',
    description: 'Maintains original colors and tones while removing color noise and digital artifacts.',
    visual: <VisualColorFidelity />
  },
  {
    icon: <Shield size={20} />,
    title: 'Edge Preservation',
    description: 'Keeps important edges and contours sharp while smoothing out unwanted grain and noise.',
    visual: <VisualEdges />
  },
  {
    icon: <Lock size={20} />,
    title: 'Privacy Protection',
    description: 'Generated media stays in your account until you delete it. See our Privacy Policy for processors and retention.',
    visual: <VisualPrivacy />
  }
];

export default function DenoiseFeaturesSection() {
  return (
    <section id="features" className="w-full scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto max-w-2xl"><div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">Clean the noise, keep the photograph</div><h2 className="text-balance text-ink">Sharper where it matters. <span className="text-ink-6">Subtle everywhere else.</span></h2></div>
          <div className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">Advanced AI meets signal processing to clean your photos without losing what matters.</div>
        </div>
        <div className="mt-12 grid gap-3 sm:mt-16 md:grid-cols-2 lg:grid-cols-12">
          {BENEFITS.map((item, index) => (
            <article key={index} className={`${index === 0 || index === 5 ? "lg:col-span-7" : index === 1 || index === 4 ? "lg:col-span-5" : "lg:col-span-6"} flex flex-col overflow-hidden plate-corners bg-surface-2`}>
              <div className="p-2 sm:p-2.5"><div className={`${index === 0 || index === 5 ? "h-64 sm:h-72" : "h-56 sm:h-64"} w-full overflow-hidden plate-corners-sm`}>{item.visual}</div></div>
              <div className="px-5 pb-6 pt-2 sm:px-6"><div className="mb-2 flex items-center gap-2 text-ink-5 [&>svg]:size-4">{item.icon}<h3>{item.title}</h3></div><p className="bb-copy bb-copy-sm">{item.description}</p></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
