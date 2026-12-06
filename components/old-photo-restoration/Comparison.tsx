import React from 'react';
import { Sparkles, ShieldCheck, Zap, Coins, Film, Maximize2, MousePointer2 } from 'lucide-react';
import { ComparisonTable } from "@/components/site/comparison-table";

const FEATURES = [
  { label: "Best Fit", icon: <Sparkles size={18} />, bringback: "Common digital repairs", manual: "Detailed, directed work", free: "Simple cleanup" },
  { label: "Media Handling", icon: <ShieldCheck size={18} />, bringback: "Stored in My Media", manual: "Ask the provider", free: "Check each policy" },
  { label: "Turnaround Time", icon: <Zap size={18} />, bringback: "Generated after upload", manual: "Depends on the artist", free: "Usually immediate" },
  { label: "Cost Per Photo", icon: <Coins size={18} />, bringback: "1 credit", manual: "Quoted per project", free: "Free or limited" },
  { label: "Photo Animation", icon: <Film size={18} />, bringback: "Separate 10-credit tool", manual: "Depends on the service", free: "Depends on the tool" },
  { label: "High-Res Output", icon: <Maximize2 size={18} />, bringback: "Depends on the source", manual: "Agree before work", free: "Limits vary" },
  { label: "Ease of Use", icon: <MousePointer2 size={18} />, bringback: "Choose mode and review", manual: "Brief and revisions", free: "Manual controls vary" },
];

const COMPARE_LINKS = [
  { href: "/compare/topaz-photo-ai", label: "vs. Topaz Photo AI" },
  { href: "/compare/letsenhance", label: "vs. Let's Enhance" },
  { href: "/compare/fotor", label: "vs. Fotor" },
  { href: "/compare/hotpot-ai", label: "vs. Hotpot.ai" },
  { href: "/compare/remini-alternative", label: "vs. Remini" },
  { href: "/compare", label: "All comparisons" },
] as const

export const Comparison: React.FC = () => (
  <ComparisonTable eyebrow="Compare approaches" title={["Choose the restoration", "approach that fits."]} lead="AI, manual restoration, and basic editors solve different problems. Use the level of control your photograph actually needs." features={FEATURES} manualLabel="Manual Pros" freeLabel="Free Tools" verdicts={["Fast, reviewable workflow", "Best for exact control", "Best for simple edits"]} compareLinks={COMPARE_LINKS} />
);
