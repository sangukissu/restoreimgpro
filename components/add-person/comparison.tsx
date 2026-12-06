"use client"

import React from "react"
import { Sparkles, ShieldCheck, Zap, Coins, UserPlus, MousePointer2 } from "lucide-react"
import { ComparisonTable } from "@/components/site/comparison-table"
import { FEATURE_CREDIT_COSTS, PUBLIC_PLANS, formatCredits } from "@/lib/pricing"

const starter = PUBLIC_PLANS.find((p) => p.tier === "starter")
const addPersonCredits = FEATURE_CREDIT_COSTS.addPerson.credits
const approxPerEdit = starter != null ? `About $${((starter.priceUsd / starter.credits) * addPersonCredits).toFixed(2)}` : "Paid credits"

const FEATURES = [
  { label: "How natural it looks", icon: <Sparkles size={18} />, bringback: "Blends into the photo", manual: "Great if you know Photoshop", free: "Often looks pasted on" },
  { label: "Light and shadows", icon: <UserPlus size={18} />, bringback: "Matched for you", manual: "You paint them by hand", free: "Usually none" },
  { label: "Grain and texture", icon: <ShieldCheck size={18} />, bringback: "Closer to the original print", manual: "You add filters yourself", free: "Often mismatches" },
  { label: "How long it takes", icon: <Zap size={18} />, bringback: "About a minute", manual: "Hours to days", free: "Instant, but rough" },
  { label: "Cost per edit", icon: <Coins size={18} />, bringback: `${approxPerEdit} (${formatCredits(addPersonCredits)})`, manual: "$20–$50+ if you hire someone", free: "Free, often watermarked" },
  { label: "Skill needed", icon: <MousePointer2 size={18} />, bringback: "Upload and go", manual: "Pro software skill", free: "Crop and paste" },
]

const COMPARE_LINKS = [
  { href: "/compare/lovedonephoto", label: "vs. LovedOnePhoto" },
  { href: "/compare/pixreunion-alternative", label: "vs. PixReunion" },
  { href: "/compare/kinpict-alternative", label: "vs. Kinpict" },
  { href: "/compare", label: "All comparisons" },
] as const

export function AddPersonComparison() {
  return <ComparisonTable eyebrow="Compare options" title={["How this compares", "to other options."]} lead="Side-by-side: BringBack, hiring a Photoshop editor, and free cutout apps—on quality, time, cost, and how much skill you need." features={FEATURES} manualLabel="Photoshop / a pro editor" freeLabel="Basic cutout apps" verdicts={["Fast and simple", "Best quality if you have time or budget", "Cheap, but usually looks fake"]} compareLinks={COMPARE_LINKS} />
}
