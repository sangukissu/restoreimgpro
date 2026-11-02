import React from "react"
import { FAQ } from "@/components/landing/FAQ"
import { COLORIZE_FAQS } from "@/lib/feature-faqs"

export default function ColorizeFAQSection() {
  return <FAQ items={COLORIZE_FAQS} badge="FAQ" title={<>Questions about adding color <span className="text-ink-6">to original photographs.</span></>} subtitle="Color interpretation, source quality, pricing, and privacy—answered plainly." />
}
