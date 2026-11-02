import React from "react"
import { Upload, Palette, Sparkles, Download } from "lucide-react"
import { ProcessSteps } from "@/components/site/process-steps"

const STEPS = [
  { number: "01", title: "Upload Black & White Photo", icon: Upload, summary: "Upload any black-and-white, sepia, or monochromatic vintage print.", detail: "Supports scanned prints, faded negatives, and wallet photos." },
  { number: "02", title: "AI Analyzes Historical Context", icon: Palette, summary: "Our neural network detects skin tones, clothing fabrics, foliage, and sky.", detail: "Uses era-accurate color spectrum mapping for authentic historical tones." },
  { number: "03", title: "Color Generated Instantly", icon: Sparkles, summary: "BringBack applies lifelike colors while retaining original contrast & shading.", detail: "No oversaturated neon colors or unnatural skin blotches." },
  { number: "04", title: "Compare & Download HD", icon: Download, summary: "Review your colorized photo side-by-side with the original before downloading.", detail: "Download full print-ready HD resolution for family history books." },
]
export function ColorizeHowItWorks() {
  return <ProcessSteps id="how-it-works" eyebrow="Four simple steps" title={["How to colorize", "black-and-white photos."]} lead="Bring vibrant, historically informed color to vintage black-and-white family prints, then inspect every detail before saving." steps={STEPS} />
}
