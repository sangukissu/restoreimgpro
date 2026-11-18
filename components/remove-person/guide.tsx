"use client"

import React from "react"
import Link from "next/link"
import { ArrowRight, Camera, Check, ShieldAlert, Sparkles, UserX, Wand2 } from "lucide-react"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { FEATURE_CREDIT_COSTS, formatCredits } from "@/lib/pricing"
import { PRIVACY_COPY } from "@/lib/site-copy"

const scenarios = ["Distinct figures standing side-by-side", "Backgrounds with clear pattern samples", "Vacation photobombers at landmarks", "Stray background clutter & signs"]
const limitations = ["Tightly overlapping faces holding hands", "Very dense, moving crowds", "Heavily compressed or low-res images"]
const preservationGuidance = [
  { title: "Original preserved", body: "Your original uploaded image is never overwritten." },
  { title: "Private media storage", body: "Results stay in your dashboard while you use your account, and the photos you upload are deleted after 30 days." },
  { title: "No AI training", body: "Family photos are never used to train external models." },
  { title: "Non-evidentiary", body: "Edits are for personal keepsakes and archives." },
]
const relatedLinks = [
  { href: "/old-photo-restoration", label: "Restore Old Photos" },
  { href: "/add-person-to-photo", label: "Add Person to Photo" },
  { href: "/ai-family-portrait", label: "AI Family Portrait" },
  { href: "/denoise-photos", label: "Unblur & Sharpen" },
]

export function RemovePersonGuide() {
  return (
    <section id="remove-person-guide" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="Technical removal guide" title={["Two inpainting modes.", "Zero smudges or ghost outlines."]} lead={<>Each run uses {formatCredits(FEATURE_CREDIT_COSTS.removePerson.credits)}. Learn how generative inpainting extrapolates background geometry.</>} layout="center" />

        <div className={`${BODY_GAP} grid gap-4 md:grid-cols-2`}>
          <article className="flex flex-col plate-corners bg-surface-2 p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between"><span className="grid size-10 place-items-center rounded-full bg-surface text-primary"><UserX size={19} /></span><span className="text-[13px] font-medium text-ink-7">01</span></div>
            <h3 className="text-ink">Figure & Person Erasure</h3>
            <p className="bb-copy bb-copy-sm mt-3">Remove specific individuals, photobombers, or background strangers. The AI cuts out the figure mask cleanly and fills the missing area using surrounding scene context.</p>
            <div className="mt-auto flex items-center gap-2 pt-6 text-[14px] font-medium text-ink-6"><Check size={15} className="text-primary" />Preserves main subjects intact</div>
          </article>
          <article className="flex flex-col plate-corners bg-surface-2 p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between"><span className="grid size-10 place-items-center rounded-full bg-surface text-primary"><Wand2 size={19} /></span><span className="text-[13px] font-medium text-ink-7">02</span></div>
            <h3 className="text-ink">Background Decluttering</h3>
            <p className="bb-copy bb-copy-sm mt-3">Remove distracting objects such as telephone poles, trash cans, parked cars, or stray furniture from vintage photos to focus attention on the main subjects.</p>
            <div className="mt-auto flex items-center gap-2 pt-6 text-[14px] font-medium text-ink-6"><Sparkles size={15} className="text-primary" />Generative pattern extrapolation</div>
          </article>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <article className="plate-corners bg-surface-2 p-6 sm:p-8">
            <span className="mb-6 grid size-10 place-items-center rounded-full bg-surface text-primary"><Check size={19} /></span>
            <h3 className="text-ink">Ideal Removal Scenarios</h3>
            <ul className="mt-5 space-y-3 text-[15px] leading-[1.55] text-ink-5">{scenarios.map((item) => <li key={item} className="flex gap-2.5"><Check size={15} className="mt-1 shrink-0 text-ink-7" />{item}</li>)}</ul>
          </article>
          <article className="plate-corners bg-surface-2 p-6 sm:p-8">
            <span className="mb-6 grid size-10 place-items-center rounded-full bg-surface text-primary"><Sparkles size={19} /></span>
            <h3 className="text-ink">What AI Inpaints</h3>
            <div className="mt-5 space-y-4 text-[15px] leading-[1.6] text-ink-5"><p>Rebuilds hidden brickwork, wood paneling, foliage, or sky gradients behind the erased subject.</p><p>Harmonizes film grain and lighting so the inpainted area has zero visible seams.</p></div>
          </article>
          <article className="plate-corners bg-surface-2 p-6 sm:p-8">
            <span className="mb-6 grid size-10 place-items-center rounded-full bg-surface text-primary"><Camera size={19} /></span>
            <h3 className="text-ink">Known Limitations</h3>
            <ul className="mt-5 space-y-3 text-[15px] leading-[1.55] text-ink-5">{limitations.map((item) => <li key={item} className="flex gap-2.5"><Check size={15} className="mt-1 shrink-0 text-ink-7" />{item}</li>)}</ul>
            <p className="mt-6 text-[14px] leading-[1.55] text-ink-6">Review the result side-by-side before downloading. Originals are always preserved untouched.</p>
          </article>
        </div>

        <div className="mt-16 sm:mt-20">
          <div className="mx-auto max-w-2xl text-center">
            <span className="mx-auto mb-4 grid size-10 place-items-center rounded-full bg-surface-2 text-ink-6"><ShieldAlert size={19} /></span>
            <h3 className="text-ink">Privacy & Original Preservation</h3>
            <p className="mt-2 text-[15px] leading-[1.6] text-ink-5">Safe digital image editing principles.</p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{preservationGuidance.map((item) => <article key={item.title} className="plate-corners bg-surface-2 p-5 sm:p-6"><h4 className="text-[16px] font-medium leading-6 text-ink">{item.title}</h4><p className="mt-2 text-[14px] leading-[1.55] text-ink-5">{item.body}</p></article>)}</div>
          <p className="mx-auto mt-8 max-w-3xl text-center text-[14px] leading-[1.6] text-ink-6">{PRIVACY_COPY.short}</p>
        </div>

        <div className="mt-16 flex flex-col items-center text-center sm:mt-20">
          <h3 className="text-ink">Explore Related Tools & Guides</h3>
          <p className="mt-2 text-[15px] text-ink-5">Continue editing or discover specialized workflows.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-3">{relatedLinks.map((link) => <Link key={link.href} href={link.href} className="text-[14px] font-medium text-ink-5 underline decoration-edge/30 underline-offset-4 transition-colors hover:text-ink">{link.label}</Link>)}</div>
          <Link href="/examples" className="group mt-8 inline-flex items-center gap-2 text-[15px] font-medium text-ink">See Example Inpainting<ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" /></Link>
        </div>
      </div>
    </section>
  )
}
