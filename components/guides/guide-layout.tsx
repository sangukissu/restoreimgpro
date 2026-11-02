"use client"

import React from "react"
import Link from "next/link"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { SiteBreadcrumb, type Crumb } from "@/components/seo/site-breadcrumb"
import { SiteBreadcrumbsSchema } from "@/components/seo/site-breadcrumbs-schema"
import { ProductCrossSell } from "@/components/seo/product-cross-sell"
import { Calendar, BookOpen, ArrowUpRight } from "lucide-react"
import { INLINE_LINK } from "@/components/site/plates"
import type { ReactNode } from "react"

export interface TableOfContentsItem {
  id: string
  title: string
}

export function GuideLayout({
  title,
  description,
  updated,
  crumbs,
  toc = [],
  children,
}: {
  title: string
  description: string
  updated: string
  crumbs: Crumb[]
  toc?: TableOfContentsItem[]
  children: ReactNode
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-ink selection:bg-primary">
      <SiteBreadcrumbsSchema items={[{ name: "Guides", href: "/guides" }, ...crumbs]} />
      
      <header className="fixed top-0 left-0 w-full z-50 bg-transparent">
        <Navbar />
      </header>

      <main className="pt-28 sm:pt-36 pb-16 flex-grow">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <SiteBreadcrumb items={[{ name: "Guides", href: "/guides" }, ...crumbs]} />
          </div>

          <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
            <div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">Preservation Guide</div>
            <h1 className="text-balance text-ink">{title}</h1>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">{description}</p>
          </div>

          {/* Split Editorial Grid Layout inside Stage Plate */}
          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 sm:gap-2.5 items-start">
              
              {/* Left Column: Sticky Editorial Meta & Table of Contents (4 Cols on LG) */}
              <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-2 sm:space-y-2.5">
                {/* Author Byline Card — real founder, real E-E-A-T */}
                <div className="plate-corners-sm bg-surface p-5 sm:p-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] space-y-3.5">
                  <div className="flex items-center gap-3">
                    {/* Initial avatar */}
                    <div className="size-10 rounded-full bg-surface-2 border border-border/80 text-ink flex items-center justify-center text-sm font-medium shrink-0 shadow-xs">
                      H
                    </div>
                    <div>
                      <Link href="/about" className="text-sm font-medium text-ink hover:text-primary transition-colors">
                        Harvansh
                      </Link>
                      <p className="text-xs text-ink-6 font-normal">Founder, BringBack.pro</p>
                    </div>
                  </div>
                  <p className="text-[13px] text-ink-5 font-normal leading-relaxed italic border-l-2 border-primary/40 pl-3">
                    &ldquo;I test every guide with real family photos before publishing.&rdquo;
                  </p>
                  <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs text-ink-6 font-medium tabular-nums">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={13} />
                      Updated: {updated}
                    </span>
                    <Link href="/about" className={INLINE_LINK}>
                      About
                    </Link>
                  </div>
                </div>

                {/* Table of Contents Box (if TOC items provided) */}
                {toc.length > 0 && (
                  <div className="plate-corners-sm bg-surface p-5 sm:p-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] space-y-3">
                    <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-ink-6 flex items-center gap-2">
                      <BookOpen size={14} className="text-primary" />
                      Table of Contents
                    </h3>
                    <nav className="flex flex-col gap-1 pt-1">
                      {toc.map((item) => (
                        <a
                          key={item.id}
                          href={`#${item.id}`}
                          className="text-xs font-normal text-ink-5 hover:text-primary transition-colors py-1 flex items-center justify-between border-b border-border/40 last:border-0"
                        >
                          <span className="truncate">{item.title}</span>
                          <ArrowUpRight size={12} className="shrink-0 text-ink-6" />
                        </a>
                      ))}
                    </nav>
                  </div>
                )}
              </aside>

              {/* Right Column: Main Deep Editorial Article Content (8 Cols on LG) */}
              <article className="lg:col-span-8 plate-corners-sm bg-surface p-6 sm:p-10 lg:p-12 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] space-y-10">
                {children}

                {/* Footer Editorial Metadata */}
                <div className="pt-8 border-t border-border/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-medium text-ink-6 tabular-nums">
                  <span>Category: Archival Photo Preservation</span>
                  <div className="flex items-center gap-3">
                    <Link href="/old-photo-restoration" className={INLINE_LINK}>
                      Restoration Tool
                    </Link>
                    <span>·</span>
                    <Link href="/editorial-policy" className={INLINE_LINK}>
                      Editorial Standards
                    </Link>
                  </div>
                </div>
              </article>

            </div>
          </div>
        </div>

        {/* Global Product Ecosystem Cross-Sell */}
        <div className="mt-16">
          <ProductCrossSell />
        </div>
      </main>

      <Footer />
    </div>
  )
}
