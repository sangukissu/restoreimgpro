"use client"

import React from "react"
import { FAQ } from "@/components/landing/FAQ"
import { ANIMATION_FAQS } from "@/lib/feature-faqs"

export default function AIAnimationFAQ() {
  return (
    <FAQ
      items={ANIMATION_FAQS}
      title={
        <>
          Common questions about <span className="text-ink-6">AI photo animation.</span>
        </>
      }
      subtitle="Clear answers on bringing old photos to life, facial likeness, digital frames, privacy, and credit costs."
    />
  )
}
