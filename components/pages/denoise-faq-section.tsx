import React from "react"
import { FAQ } from "@/components/landing/FAQ"
import { DENOISE_FAQS } from "@/lib/feature-faqs"

export default function DenoiseFAQSection() {
  return (
    <FAQ
      items={DENOISE_FAQS}
      title={<>Questions about cleaning up <span className="text-ink-6">noisy photos.</span></>}
      subtitle="Noise, grain, blur, pricing, and privacy, answered plainly."
    />
  )
}
