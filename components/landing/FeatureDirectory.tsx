"use client";
import React from 'react';
import { 
  Sparkles, 
  Film, 
  Image as ImageIcon, 
  UserPlus, 
  Eraser, 
  FolderOpen, 
  Heart, 
  Coins 
} from 'lucide-react';

interface FeatureItem {
  name: string;
  cost: string;
  description: string;
  icon: React.ReactNode;
  unlockedOn: string;
}

export const FeatureDirectory: React.FC = () => {
  const features: FeatureItem[] = [
    {
      name: "AI Photo Restoration",
      cost: "1 Credit",
      description: "Repair tears, fix deep scratches, correct color fading, and upscale resolution in seconds.",
      icon: <ImageIcon size={18} />,
      unlockedOn: "All Tiers"
    },
    {
      name: "Cinematic Photo Animation",
      cost: "10 Credits",
      description: "Bring historical family faces to life with realistic, high-definition video animations.",
      icon: <Film size={18} />,
      unlockedOn: "All Tiers"
    },
    {
      name: "AI Family Portrait Creator",
      cost: "2 Credits",
      description: "Combine multiple individual photos of different relatives into a single high-quality studio family group portrait.",
      icon: <Sparkles size={18} />,
      unlockedOn: "All Tiers"
    },
    {
      name: "AI Nostalgic Hug Generator",
      cost: "19 Credits",
      description: "Experimental reunion/hug video from two photos. Review quality carefully; not available on the 4-credit Starter pack.",
      icon: <Heart size={18} />,
      unlockedOn: "Value & Family packs"
    },
    {
      name: "Add Person to Photo",
      cost: "2 Credits",
      description: "Generatively insert a missing family member or deceased loved one into any existing family photograph.",
      icon: <UserPlus size={18} />,
      unlockedOn: "All Tiers"
    },
    {
      name: "Remove Person / Object",
      cost: "2 Credits",
      description: "Generatively erase unwanted background elements, clutter, or photobombers from your images.",
      icon: <Eraser size={18} />,
      unlockedOn: "All Tiers"
    },
    {
      name: "Private Media Library",
      cost: "Free Access",
      description: "Store, organize, download, and manage restorations and animations in one dashboard until you delete them.",
      icon: <FolderOpen size={18} />,
      unlockedOn: "All Tiers"
    }
  ];

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 py-20 sm:py-28 bg-background border-t border-edge/[0.06] transition-colors">
      <div className="max-w-[1240px] mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-edge/[0.08] bg-surface px-3 py-1 text-xs font-medium text-ink-6 mb-4 shadow-[var(--plate-shadow)]">
              <span className="size-1.5 rounded-full bg-primary" />
              <span>Dashboard Features</span>
            </div>

            <h2 className="text-[28px] sm:text-[36px] font-medium tracking-[-0.63px] leading-[34px] sm:leading-[44px] text-ink">
              Exact credit costs. <br />
              <span className="text-ink-5 font-normal">No surprises.</span>
            </h2>
          </div>

          <div className="max-w-sm">
            <p className="text-pretty text-[15.5px] leading-[1.6] text-ink-5 font-normal">
              Starter can restore and reunite, but not animate. Value and Family packs cover higher-cost tools. Credits never expire.
            </p>
          </div>
        </div>

        {/* Clean, Discrete Gray Cards Grid (No Floating White Card Clutter) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {features.map((feat, index) => {
            const isExclusive = feat.unlockedOn.includes("Exclusive");
            return (
              <div 
                key={index} 
                className="group relative isolate flex flex-col justify-between overflow-hidden plate-corners border border-edge/[0.06] bg-surface-2 p-6 sm:p-7 transition-colors duration-200 hover:bg-surface-3"
              >
                <div>
                  {/* Top Row with Icon & Credit Pill */}
                  <div className="flex justify-between items-center mb-5">
                    <div className="size-10 rounded-xl bg-surface text-ink flex items-center justify-center border border-edge/[0.06] shadow-xs">
                      {feat.icon}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium uppercase tracking-wider text-ink bg-surface border border-edge/[0.08] shadow-xs px-2.5 py-1 rounded-full tabular-nums">
                        <Coins size={11} className="text-primary" />
                        {feat.cost}
                      </span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="tracking-[-0.015em] text-ink font-medium mb-2">{feat.name}</h3>
                  <p className="text-[14px] text-ink-5 leading-relaxed font-normal mb-6">{feat.description}</p>
                </div>

                {/* Footer Availability Banner */}
                <div className="pt-4 border-t border-edge/[0.06] flex items-center justify-between mt-auto">
                  <span className="text-xs font-normal text-ink-6">Availability</span>
                  <span className={`text-[11.5px] font-medium tracking-wide px-2.5 py-0.5 rounded-full border ${
                    isExclusive 
                      ? 'bg-primary/10 text-primary border-primary/20' 
                      : 'bg-surface text-ink-6 border-edge/[0.08] shadow-xs'
                  }`}>
                    {feat.unlockedOn}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
