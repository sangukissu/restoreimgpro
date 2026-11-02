import React from "react"
import { Upload, Focus, Sparkles, Download } from "lucide-react"
import { ProcessSteps } from "@/components/site/process-steps"

const STEPS = [
  { number: "01", title: "Upload Blurry or Noisy Photo", icon: Upload, summary: "Upload out-of-focus portraits, low-res scans, or noisy film prints.", detail: "Supports wallet photos, small digital images, and vintage prints." },
  { number: "02", title: "AI Detects Facial Landmarks", icon: Focus, summary: "Our facial enhancement engine maps eyes, nose, mouth, and skin texture.", detail: "Differentiates between natural facial features and camera motion blur." },
  { number: "03", title: "HD Details Reconstructed", icon: Sparkles, summary: "BringBack sharpens fuzzy facial details and removes heavy film grain.", detail: "Upscales resolution up to 4x without synthetic artificial distortion." },
  { number: "04", title: "Compare & Download HD", icon: Download, summary: "Review your unblurred photo side-by-side with the original before downloading.", detail: "Print-ready high resolution perfect for large wall frames." },
]
export function DenoiseHowItWorksSection() {
  return <ProcessSteps id="how-it-works" eyebrow="Four simple steps" title={["How to unblur and sharpen", "old photos."]} lead="Unblur soft faces and remove heavy film noise with AI, then compare the reconstruction against your original." steps={STEPS} />
}
