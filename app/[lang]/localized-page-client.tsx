"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2, AlertTriangle, Lock, Plus, Minus, Sparkles, Zap } from "lucide-react"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import type { LocalizedExample, LocalizedPageData } from "@/lib/countrypages"

type UI = LocalizedPageData["ui"]

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex items-center gap-1 bg-brand-black text-white px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider mb-6 shadow-lg shadow-black/10">
      <span className="text-brand-orange">//</span> {children} <span className="text-brand-orange">//</span>
    </div>
  )
}

function Label({ children, accent = false }: { children: React.ReactNode; accent?: boolean }) {
  return (
    <span
      className={`absolute bottom-3 left-3 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider text-white ${
        accent ? "bg-brand-orange/90" : "bg-black/60"
      }`}
    >
      {children}
    </span>
  )
}

/**
 * Renders a real example. Before/after images are shown exactly as they are —
 * no CSS filters that would fake extra damage on the "before" side.
 */
function ExampleVisual({ example, ui, eager = false }: { example: LocalizedExample; ui: UI; eager?: boolean }) {
  const loading = eager ? "eager" : "lazy"

  if (example.kind === "pair") {
    return (
      <div className="grid grid-cols-2 gap-2">
        <figure className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gray-100">
          <img src={example.before} alt={`${ui.before}: ${example.alt}`} loading={loading} decoding="async" className="absolute inset-0 w-full h-full object-cover" />
          <Label>{ui.before}</Label>
        </figure>
        <figure className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gray-100">
          <img src={example.after} alt={`${ui.after}: ${example.alt}`} loading={loading} decoding="async" className="absolute inset-0 w-full h-full object-cover" />
          <Label accent>{ui.after}</Label>
        </figure>
      </div>
    )
  }

  if (example.kind === "video") {
    return (
      <figure className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-black">
        <video
          src={example.src}
          poster={example.poster}
          aria-label={example.alt}
          controls
          muted
          loop
          playsInline
          preload="none"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </figure>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <div className={`grid gap-2 ${example.inputs.length > 2 ? "grid-cols-4" : "grid-cols-2"}`}>
        {example.inputs.map((src, i) => (
          <figure key={src} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
            <img src={src} alt={`${ui.input} ${i + 1}`} loading={loading} decoding="async" className="absolute inset-0 w-full h-full object-cover" />
          </figure>
        ))}
      </div>
      <figure className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gray-100">
        <img src={example.output} alt={example.alt} loading={loading} decoding="async" className="absolute inset-0 w-full h-full object-cover" />
        <Label accent>{ui.result}</Label>
      </figure>
    </div>
  )
}

function FaqItem({ question, answer, isOpen, toggle }: { question: string; answer: string; isOpen: boolean; toggle: () => void }) {
  return (
    <div className={`bg-white rounded-[1.5rem] border border-gray-100 transition-shadow ${isOpen ? "shadow-md" : ""}`}>
      <button type="button" onClick={toggle} aria-expanded={isOpen} className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left">
        <h3 className="text-base sm:text-lg font-bold text-brand-black leading-snug">{question}</h3>
        <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isOpen ? "bg-brand-orange text-white" : "bg-gray-100 text-brand-black"}`}>
          {isOpen ? <Minus size={18} strokeWidth={2.5} /> : <Plus size={18} strokeWidth={2.5} />}
        </span>
      </button>
      {/* Answer stays in the DOM when collapsed so crawlers and FAQ schema match. */}
      <div className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <p className="px-5 sm:px-6 pb-6 text-gray-600 font-medium leading-relaxed">{answer}</p>
        </div>
      </div>
    </div>
  )
}

export function LocalizedPageClient({ page }: { page: LocalizedPageData }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  // The root layout renders <html lang="en"> for every route; correct it for
  // screen readers on localized pages and restore it when navigating away.
  useEffect(() => {
    const previous = document.documentElement.lang
    document.documentElement.lang = page.locale
    return () => {
      document.documentElement.lang = previous
    }
  }, [page.locale])

  const ctaButton = (label: string) => (
    <Link
      href={page.ctaHref}
      className="group inline-flex items-center justify-between gap-4 bg-brand-orange text-white pl-6 pr-1.5 py-1.5 sm:pl-8 sm:pr-2 sm:py-2 rounded-full transition-transform duration-300 hover:scale-105 active:scale-95 shadow-[0_20px_40px_-12px_rgba(255,77,0,0.6)]"
    >
      <span className="font-bold text-base sm:text-lg tracking-tight">{label}</span>
      <span className="w-9 h-9 sm:w-11 sm:h-11 bg-brand-black rounded-full flex items-center justify-center group-hover:rotate-45 transition-transform duration-300">
        <ArrowRight className="text-brand-orange w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2.5} />
      </span>
    </Link>
  )

  return (
    <div className="min-h-screen bg-brand-bg text-brand-black font-sans selection:bg-brand-orange/30">
      <header className="fixed top-0 left-0 w-full z-50 bg-transparent">
        <Navbar />
      </header>

      <main>
        {/* Hero */}
        <section className="w-full max-w-[1320px] mx-auto px-4 sm:px-8 pt-32 pb-16 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <Eyebrow>{page.hero.eyebrow}</Eyebrow>
              <h1 className="text-[2.6rem] sm:text-[3.5rem] lg:text-[4.25rem] font-[850] tracking-tighter leading-[0.98] text-brand-black mb-6">
                {page.hero.h1}
              </h1>
              <p className="text-lg sm:text-xl text-gray-600 font-medium leading-relaxed mb-8 max-w-xl">{page.hero.intro}</p>
              <div className="flex flex-wrap items-center gap-4 mb-8">
                {ctaButton(page.hero.cta)}
                <a href="#examples" className="font-bold text-brand-black underline decoration-brand-orange underline-offset-4 hover:text-brand-orange transition-colors">
                  {page.ui.seeExamples}
                </a>
              </div>
              <ul className="flex flex-wrap gap-2">
                {page.hero.facts.map((fact) => (
                  <li key={fact} className="inline-flex items-center gap-1.5 bg-white border border-gray-200 rounded-full px-3 py-1.5 text-sm font-semibold text-gray-700">
                    <CheckCircle2 size={14} className="text-brand-orange" />
                    {fact}
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-6">
              <div className="bg-white rounded-[2rem] p-3 sm:p-4 border border-gray-100 shadow-sm">
                <ExampleVisual example={page.hero.visual} ui={page.ui} eager />
                <p className="px-2 pt-3 pb-1 text-sm text-gray-500 font-medium">
                  <strong className="text-brand-black">{page.hero.visual.title}.</strong> {page.hero.visual.note}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Direct answer + steps */}
        <section id="how-it-works" className="w-full px-4 sm:px-8 py-20 bg-brand-bg">
          <div className="max-w-[1320px] mx-auto">
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8 mb-12">
              <div className="max-w-3xl">
                <Eyebrow>{page.steps.eyebrow}</Eyebrow>
                <h2 className="text-[2.1rem] sm:text-[3rem] lg:text-[3.5rem] font-[850] tracking-tighter leading-[1.02] text-brand-black">
                  {page.answer.question}
                </h2>
              </div>
              <p className="max-w-md text-lg text-gray-600 font-medium leading-relaxed">{page.answer.answer}</p>
            </div>
            <div className="bg-brand-surface p-3 sm:p-4 rounded-[2.2rem]">
              <h3 className="sr-only">{page.steps.heading}</h3>
              <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 list-none">
                {page.steps.items.map((step, i) => (
                  <li key={step.title} className="bg-white rounded-[1.8rem] p-6 sm:p-7 border border-gray-100">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      {page.ui.step} {i + 1}
                    </span>
                    <h4 className="text-xl font-extrabold text-brand-black mt-2 mb-2 leading-snug">{step.title}</h4>
                    <p className="text-gray-600 font-medium text-sm leading-relaxed">{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Real examples */}
        <section id="examples" className="w-full px-4 sm:px-8 py-20 bg-brand-bg">
          <div className="max-w-[1320px] mx-auto">
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8 mb-12">
              <div className="max-w-3xl">
                <Eyebrow>{page.examples.eyebrow}</Eyebrow>
                <h2 className="text-[2.1rem] sm:text-[3rem] lg:text-[3.5rem] font-[850] tracking-tighter leading-[1.02] text-brand-black">
                  {page.examples.heading}
                </h2>
              </div>
              <p className="max-w-md text-lg text-gray-600 font-medium leading-relaxed">{page.examples.intro}</p>
            </div>
            <div className="bg-brand-surface p-3 sm:p-4 rounded-[2.2rem]">
              <div className={`grid grid-cols-1 gap-3 ${page.examples.items.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3"}`}>
                {page.examples.items.map((example) => (
                  <article key={example.title} className="bg-white rounded-[1.8rem] p-4 sm:p-5 border border-gray-100 flex flex-col gap-4">
                    <ExampleVisual example={example} ui={page.ui} />
                    <div className="px-1">
                      <h3 className="text-lg font-extrabold text-brand-black leading-snug mb-2">{example.title}</h3>
                      <p className="text-sm text-gray-600 font-medium leading-relaxed">{example.note}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Guide + limits */}
        <section id="guide" className="w-full px-4 sm:px-8 py-20 bg-brand-bg">
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
            <div className="lg:col-span-7">
              <Eyebrow>{page.guide.eyebrow}</Eyebrow>
              <h2 className="text-[2.1rem] sm:text-[3rem] font-[850] tracking-tighter leading-[1.02] text-brand-black mb-5">
                {page.guide.heading}
              </h2>
              <p className="text-lg text-gray-600 font-medium leading-relaxed mb-10">{page.guide.intro}</p>
              <div className="flex flex-col gap-10">
                {page.guide.sections.map((section) => (
                  <div key={section.heading}>
                    <h3 className="text-2xl font-extrabold text-brand-black mb-4 leading-snug">{section.heading}</h3>
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph.slice(0, 40)} className="text-base sm:text-lg text-gray-700 leading-relaxed mb-4">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <aside className="lg:col-span-5">
              <div className="lg:sticky lg:top-32 bg-white rounded-[2rem] p-6 sm:p-8 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-10 h-10 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center">
                    <AlertTriangle size={20} />
                  </span>
                  <h3 className="text-xl font-extrabold text-brand-black leading-snug">{page.limits.heading}</h3>
                </div>
                <p className="text-gray-600 font-medium mb-5">{page.limits.intro}</p>
                <ul className="flex flex-col gap-3">
                  {page.limits.items.map((item) => (
                    <li key={item} className="flex gap-3 text-sm text-gray-700 font-medium leading-relaxed">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-brand-orange shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 pt-6 border-t border-gray-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Lock size={16} className="text-brand-orange" />
                    <h3 className="font-extrabold text-brand-black">{page.privacy.heading}</h3>
                  </div>
                  <p className="text-sm text-gray-600 font-medium leading-relaxed">{page.privacy.text}</p>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="w-full px-4 sm:px-8 py-20 bg-brand-bg">
          <div className="max-w-[1320px] mx-auto">
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8 mb-12">
              <div className="max-w-3xl">
                <Eyebrow>{page.pricing.eyebrow}</Eyebrow>
                <h2 className="text-[2.1rem] sm:text-[3rem] font-[850] tracking-tighter leading-[1.02] text-brand-black">
                  {page.pricing.heading}
                </h2>
              </div>
              <p className="max-w-md text-lg text-gray-600 font-medium leading-relaxed">{page.pricing.intro}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {page.pricing.plans.map((plan) => (
                <div
                  key={plan.name}
                  className={`rounded-[1.8rem] p-7 flex flex-col gap-4 ${plan.featured ? "bg-brand-black text-white shadow-2xl" : "bg-white border border-gray-100"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`w-11 h-11 rounded-2xl flex items-center justify-center ${plan.featured ? "bg-white text-brand-black" : "bg-brand-black text-white"}`}>
                      {plan.featured ? <Zap size={20} /> : <Sparkles size={20} />}
                    </span>
                    {plan.featured && (
                      <span className="px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-brand-orange text-white">{page.ui.popular}</span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                  <p className="text-4xl font-black tracking-tighter">{plan.price}</p>
                  <p className={`font-semibold ${plan.featured ? "text-gray-300" : "text-gray-700"}`}>{plan.credits}</p>
                  <p className={`text-sm font-medium ${plan.featured ? "text-gray-400" : "text-gray-500"}`}>{plan.covers}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-gray-500 font-medium max-w-3xl">{page.pricing.note}</p>
          </div>
        </section>

        {/* FAQ */}
        <section id="faqs" className="w-full px-4 sm:px-8 py-20 bg-brand-bg">
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-32">
              <Eyebrow>{page.faq.eyebrow}</Eyebrow>
              <h2 className="text-[2.1rem] sm:text-[3rem] font-[850] tracking-tighter leading-[1.02] text-brand-black">{page.faq.heading}</h2>
            </div>
            <div className="lg:col-span-8 flex flex-col gap-3">
              {page.faq.items.map((item, i) => (
                <FaqItem
                  key={item.question}
                  question={item.question}
                  answer={item.answer}
                  isOpen={openFaq === i}
                  toggle={() => setOpenFaq(openFaq === i ? null : i)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="w-full px-4 sm:px-8 pb-24">
          <div className="max-w-[1320px] mx-auto bg-brand-black text-white rounded-[2.5rem] px-6 py-14 sm:px-12 sm:py-16 text-center">
            <h2 className="text-[2rem] sm:text-[3rem] font-[850] tracking-tighter leading-[1.02] mb-4">{page.cta.heading}</h2>
            <p className="text-lg text-gray-300 font-medium max-w-2xl mx-auto mb-8">{page.cta.text}</p>
            {ctaButton(page.cta.button)}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
