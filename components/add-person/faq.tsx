import React from "react"
import { FAQ } from "@/components/landing/FAQ"
import { ADD_PERSON_FAQS } from "@/lib/feature-faqs"

export function AddPersonFAQ() {
  return <FAQ items={ADD_PERSON_FAQS} badge="FAQ" title={<>Questions about adding someone <span className="text-ink-6">to a family photo.</span></>} subtitle="Source photos, placement, likeness, pricing, and privacy—answered plainly." />
}
