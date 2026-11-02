"use client"

import React from "react"
import { Sparkles, ShieldCheck, Zap, Coins, UserX, MousePointer2 } from "lucide-react"
import { ComparisonTable } from "@/components/site/comparison-table"

const FEATURES = [
  { label: "Inpainting Quality", icon: <Sparkles size={18} />, bringback: "Context-Aware AI", manual: "High (Skill Dependent)", free: "Smudged / Blurry Patches" },
  { label: "Background Reconstruction", icon: <UserX size={18} />, bringback: "Extrapolates Patterns", manual: "Manual Clone Stamping", free: "Simple Blur" },
  { label: "Film Grain Matching", icon: <ShieldCheck size={18} />, bringback: "ISO Noise Matching", manual: "Manual Noise Filter", free: "Smooth Plastic Patches" },
  { label: "Turnaround Time", icon: <Zap size={18} />, bringback: "< 30 Seconds", manual: "Hours to Days", free: "Fast (Low Quality)" },
  { label: "Cost Per Edit", icon: <Coins size={18} />, bringback: "~$2 (Affordable)", manual: "$20 - $50+ Per Edit", free: "Free (Watermarked)" },
  { label: "Ease of Use", icon: <MousePointer2 size={18} />, bringback: "1-Click Detection", manual: "Pro Software Needed", free: "Manual Eraser Brush" },
]

export function RemovePersonComparison() {
  return <ComparisonTable eyebrow="Competitor analysis" title={["Why BringBack is", "the smartest choice."]} lead="We compared figure and object removal tools so you don't have to deal with smudged backgrounds." features={FEATURES} manualLabel="Photoshop / Clone Stamp" freeLabel="Basic Cutout Apps" verdicts={["Zero Smudge Tech", "Steep Learning Curve", "Leaves Visible Smudges"]} />
}
