"use client";

import React from "react";
import { RotateCcw, Zap, Lock, Infinity } from "lucide-react";

const GUARANTEES = [
  {
    title: "Satisfaction Guarantee",
    description: "Even after restoration, if we detect any damage (tears, stains, scratches) is still present which costed you one credit, we automatically offer one free re‑restoration.",
    icon: <RotateCcw size={20} strokeWidth={2} />,
  },
  {
    title: "Lightning Fast",
    description: "Professional results in under 30 seconds. No waiting weeks like traditional restoration services.",
    icon: <Zap size={20} strokeWidth={2} />,
  },
  {
    title: "100% Secure",
    description: "Photos are processed securely for the feature you request. Results stay in My Media while you use your account, and the photos you upload are deleted after 30 days. We do not use your family photos to train general-purpose AI models. See our Privacy Policy.",
    icon: <Lock size={20} strokeWidth={2} />,
  },
  {
    title: "No Expiration",
    description: "Your restoration credits never expire. Use them whenever you're ready to restore your memories.",
    icon: <Infinity size={20} strokeWidth={2} />,
  },
];

export default function Guarantees() {
  return (
    <section id="guarantees" className="w-full px-4 sm:px-6 lg:px-8 py-20 sm:py-28 bg-background transition-colors">
      <div className="max-w-[1240px] mx-auto">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="max-w-2xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-edge/[0.08] bg-surface px-3 py-1 text-xs font-medium text-ink-6 mb-4 shadow-[var(--plate-shadow)]">
              <span className="size-1.5 rounded-full bg-primary" />
              <span>Our Promise</span>
            </div>

            {/* Title */}
            <h2 className="text-[28px] sm:text-[36px] font-medium tracking-[-0.63px] leading-[34px] sm:leading-[44px] text-ink">
              Restoration without <br />
              <span className="text-ink-5 font-normal">the risk.</span>
            </h2>
          </div>

          {/* Subtitle */}
          <div className="max-w-sm">
            <p className="text-pretty text-[15.5px] leading-[1.6] text-ink-5 font-normal">
              We are committed to quality and privacy. Here is why you can trust us with your memories.
            </p>
          </div>
        </div>

        {/* Clean, Discrete Gray Cards Grid (No Nested Card Clutter) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {GUARANTEES.map((item, index) => (
            <div 
              key={index} 
              className="group relative isolate flex flex-col justify-between overflow-hidden plate-corners border border-edge/[0.06] bg-surface-2 p-6 sm:p-7 transition-colors duration-200 hover:bg-surface-3"
            >
              <div>
                {/* Icon in white squircle chip */}
                <div className="size-10 rounded-xl bg-surface text-primary flex items-center justify-center border border-edge/[0.06] shadow-xs mb-6">
                  {item.icon}
                </div>

                <h3 className="tracking-[-0.015em] text-ink font-medium mb-2 leading-snug">
                  {item.title}
                </h3>

                <p className="text-[14px] text-ink-5 leading-relaxed font-normal">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
