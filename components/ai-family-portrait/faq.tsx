import React from "react"
import { FAQ } from "@/components/landing/FAQ"
import { FAMILY_PORTRAIT_FAQS, type FAQItem } from "@/lib/feature-faqs"

export default function FamilyPortraitFAQ({ faqs = FAMILY_PORTRAIT_FAQS, intro }: { faqs?: FAQItem[]; intro?: React.ReactNode } = {}) {
  return <FAQ items={faqs} badge="FAQ" title={<>Questions about your <span className="text-ink-6">family portrait.</span></>} subtitle={intro ?? "References, styles, pets, pricing, and privacy—answered plainly."} />
}
