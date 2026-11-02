"use client"

import React from "react"
import Link from "next/link"
import { ArrowRight, Camera, Check, Image as ImageIcon, ShieldAlert, Sparkles, UserPlus } from "lucide-react"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { FEATURE_CREDIT_COSTS, formatCredits } from "@/lib/pricing"
import { PRIVACY_COPY } from "@/lib/site-copy"

const sourcePhotos = ["Clear, front-facing portrait of the person to add", "Group photo with a natural gap or space", "Similar lighting direction when possible", "Original high-resolution scans over blurry screenshots"]
const preparationTips = ["If the source photo is damaged, restore it first", "Avoid tiny low-res social media thumbnails", "Make sure the face isn't hidden by hands or hats"]
const memorialGuidance = [
  { title: "Family consent", body: "Ensure family members are comfortable with creating memorial keepsakes." },
  { title: "Likeness check", body: "Compare results side-by-side in your dashboard before downloading or printing." },
  { title: "Restore damaged first", body: "Run torn or blurry old prints through restoration first for sharp facial features." },
  { title: "Private & secure", body: "Photos remain private to your account and are never used to train public AI models." },
]
const relatedLinks = [
  { href: "/old-photo-restoration", label: "Restore Old Photos" },
  { href: "/remove-person-from-photo", label: "Remove Person from Photo" },
  { href: "/ai-family-portrait", label: "AI Family Portrait" },
  { href: "/features/add-deceased-loved-one-to-photo", label: "Add Deceased Loved One" },
]

export function AddPersonGuide() {
  return (
    <section id="add-person-guide" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="Practical family photo guide" title={["Two easy ways to combine", "family photos with AI."]} lead={<>Each run costs {formatCredits(FEATURE_CREDIT_COSTS.addPerson.credits)}. Learn how to pick the best source photos for the most authentic result.</>} layout="center" />

        <div className={`${BODY_GAP} grid gap-4 md:grid-cols-2`}>
          <article className="flex flex-col plate-corners bg-surface-2 p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between"><span className="grid size-10 place-items-center rounded-full bg-surface text-primary"><UserPlus size={19} /></span><span className="text-[13px] font-medium text-ink-7">01</span></div>
            <h3 className="text-ink">Add a Person into an Existing Group Photo</h3>
            <p className="bb-copy bb-copy-sm mt-3">Place a missing family member directly into an existing gathering shot (like a wedding, holiday dinner, or family reunion). The AI calculates height scaling and ground shadow placement automatically.</p>
            <div className="mt-auto flex items-center gap-2 pt-6 text-[14px] font-medium text-ink-6"><Check size={15} className="text-primary" />Keeps original room & background intact</div>
          </article>
          <article className="flex flex-col plate-corners bg-surface-2 p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between"><span className="grid size-10 place-items-center rounded-full bg-surface text-primary"><ImageIcon size={19} /></span><span className="text-[13px] font-medium text-ink-7">Separate tool</span></div>
            <h3 className="text-ink">Need to Combine Multiple Separate Pictures?</h3>
            <p className="bb-copy bb-copy-sm mt-3">If you don&apos;t have an existing group scene and want to combine several individual portraits into an entirely new group portrait from scratch, use our dedicated AI Family Portrait generator.</p>
            <Link href="/ai-family-portrait" className="mt-auto inline-flex items-center gap-2 pt-6 text-[14px] font-medium text-ink hover:text-primary">Explore AI Family Portrait<ArrowRight size={15} /></Link>
          </article>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <article className="plate-corners bg-surface-2 p-6 sm:p-8">
            <span className="mb-6 grid size-10 place-items-center rounded-full bg-surface text-primary"><Check size={19} /></span>
            <h3 className="text-ink">Best Source Photos to Upload</h3>
            <ul className="mt-5 space-y-3 text-[15px] leading-[1.55] text-ink-5">{sourcePhotos.map((item) => <li key={item} className="flex gap-2.5"><Check size={15} className="mt-1 shrink-0 text-ink-7" />{item}</li>)}</ul>
          </article>
          <article className="plate-corners bg-surface-2 p-6 sm:p-8">
            <span className="mb-6 grid size-10 place-items-center rounded-full bg-surface text-primary"><Sparkles size={19} /></span>
            <h3 className="text-ink">What Our AI Handles Automatically</h3>
            <div className="mt-5 space-y-4 text-[15px] leading-[1.6] text-ink-5"><p>Matches skin color tones and room light brightness across all faces in the group.</p><p>Equalizes photo grain so the added subject looks like they were shot with the exact same camera.</p></div>
          </article>
          <article className="plate-corners bg-surface-2 p-6 sm:p-8">
            <span className="mb-6 grid size-10 place-items-center rounded-full bg-surface text-primary"><Camera size={19} /></span>
            <h3 className="text-ink">Quick Preparation Tips</h3>
            <ul className="mt-5 space-y-3 text-[15px] leading-[1.55] text-ink-5">{preparationTips.map((item) => <li key={item} className="flex gap-2.5"><Check size={15} className="mt-1 shrink-0 text-ink-7" />{item}</li>)}</ul>
            <p className="mt-6 text-[14px] leading-[1.55] text-ink-6">Always review the side-by-side result in your private dashboard before downloading.</p>
          </article>
        </div>

        <div className="mt-16 sm:mt-20">
          <div className="mx-auto max-w-2xl text-center">
            <span className="mx-auto mb-4 grid size-10 place-items-center rounded-full bg-surface-2 text-ink-6"><ShieldAlert size={19} /></span>
            <h3 className="text-ink">Adding someone who has passed away?</h3>
            <p className="mt-2 text-[15px] leading-[1.6] text-ink-5">Respectful guidelines and dedicated memorial workflows.</p>
          </div>
          <p className="mx-auto mt-6 max-w-4xl text-[15px] leading-[1.65] text-ink-5">Adding a late parent or grandparent to an existing wedding, holiday, or family photo is one of the most meaningful uses of BringBack. If your source photo is vintage or worn, restore damaged prints first to preserve a true likeness before insertion. For step-by-step guidance on honoring lost relatives with balanced lighting and respectful likeness preservation, learn how to <Link href="/features/add-deceased-loved-one-to-photo" className="font-medium text-ink underline decoration-primary/50 underline-offset-4">add a deceased loved one to a photo</Link>.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{memorialGuidance.map((item) => <article key={item.title} className="plate-corners bg-surface-2 p-5 sm:p-6"><h4 className="text-[16px] font-medium leading-6 text-ink">{item.title}</h4><p className="mt-2 text-[14px] leading-[1.55] text-ink-5">{item.body}</p></article>)}</div>
          <p className="mx-auto mt-8 max-w-3xl text-center text-[14px] leading-[1.6] text-ink-6">{PRIVACY_COPY.short}</p>
        </div>

        <div className="mt-16 flex flex-col items-center text-center sm:mt-20">
          <h3 className="text-ink">Explore Related Tools & Guides</h3>
          <p className="mt-2 text-[15px] text-ink-5">Continue editing or discover specialized workflows.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-3">{relatedLinks.map((link) => <Link key={link.href} href={link.href} className="text-[14px] font-medium text-ink-5 underline decoration-edge/30 underline-offset-4 transition-colors hover:text-ink">{link.label}</Link>)}</div>
          <Link href="/examples" className="group mt-8 inline-flex items-center gap-2 text-[15px] font-medium text-ink">See Use Cases<ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" /></Link>
        </div>
      </div>
    </section>
  )
}
