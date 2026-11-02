import React from "react"
import { FAQ } from "@/components/landing/FAQ"
import { REMOVE_PERSON_FAQS } from "@/lib/feature-faqs"

export function RemovePersonFAQ() {
  return <FAQ items={REMOVE_PERSON_FAQS} badge="FAQ" title={<>Questions about removing people <span className="text-ink-6">and rebuilding backgrounds.</span></>} subtitle="Selection, background reconstruction, output quality, pricing, and privacy—answered plainly." />
}
