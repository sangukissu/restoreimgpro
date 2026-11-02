import Link from "next/link"

import type { Metadata } from "next"
import React from 'react';
import { Navbar } from '@/components/landing/Navbar';
import { Hero } from '@/components/landing/Hero';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { NostalgicHug } from '@/components/landing/NostalgicHug';
import { Showcase } from '@/components/landing/Showcase';
import { PhotoAnimation } from '@/components/landing/PhotoAnimation';
import { FamilyPortrait } from '@/components/landing/FamilyPortrait';
import { WhyUs } from '@/components/landing/WhyUs';
import { Benefits } from '@/components/landing/Benefits';
import { Pricing } from '@/components/landing/Pricing';
import { FAQ } from '@/components/landing/FAQ';
import { HOME_FAQS } from '@/lib/home-faqs';
import { Footer } from '@/components/landing/Footer';
import { CTA } from '@/components/landing/CTA';

export const metadata: Metadata = {
  title: "AI Old Photo Restoration, Family Portraits & Photo Animation",
  description:
    "Restore torn and faded family photos, combine separate relatives into group portraits, and animate old faces with realistic motion. Pay once — no subscription.",
  keywords:
    "family photo restoration, restore old photos, AI family portrait, add person to photo, photo animation, animate old faces",
  alternates: {
    canonical: "https://bringback.pro/",
  },
}

const homePageJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  '@id': 'https://bringback.pro/#webapp',
  name: 'BringBack — Family Photo Preservation & AI Animation',
  description:
    'Restore damaged family photos, combine relatives into group portraits, and animate old faces with realistic motion.',
  url: 'https://bringback.pro/',
  applicationCategory: 'PhotoEditingApplication',
  operatingSystem: 'Web',
  offers: {
    '@type': 'Offer',
    name: 'BringBack Restoration Starter',
    url: 'https://bringback.pro/pricing',
    priceCurrency: 'USD',
    price: '4.99',
    description: '4 credits for restorations and reunions. Animation requires 10 credits.',
    eligibleRegion: {
      '@type': 'Place',
      name: 'Worldwide'
    }
  },
  featureList: [
    'Original-first photo restoration (restore-only or restore + colorize)',
    'AI family portrait from separate photos',
    'Add or remove a person in a family photo',
    'Subtle photo animation',
    'Side-by-side comparison before download',
    'Pay-once credit packs — no subscription'
  ],
  screenshot: 'https://bringback.pro/screenshot.png'
}

// Built from the questions the page shows, so the structured data always matches the visible FAQ.
const homeFAQPageJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: HOME_FAQS.map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
}

// Photo-animation sample clips are declared as VideoObjects on
// /ai-photo-animation, the page that should rank for them — not here.
const nostalgicHugVideoJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  name: 'AI Nostalgic Hug — BringBack AI',
  description:
    'The world’s first AI that bridges the gap of time, creating heartwarming reunion videos from static photos.',
  thumbnailUrl: 'https://img.youtube.com/vi/Y0rdFdDdd10/hqdefault.jpg',
  uploadDate: '2025-11-28T00:00:00Z',
  contentUrl: 'https://www.youtube.com/watch?v=Y0rdFdDdd10',
  embedUrl: 'https://www.youtube.com/embed/Y0rdFdDdd10',
  publisher: {
    '@type': 'Organization',
    name: 'BringBack',
    url: 'https://bringback.pro/'
  },
  potentialAction: {
    '@type': 'WatchAction',
    target: 'https://bringback.pro/#nostalgic-hug'
  }
}

export default function Page() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-[var(--primary)] selection:text-white relative overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homePageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFAQPageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(nostalgicHugVideoJsonLd) }}
      />
      {/* Navbar - Fixed to stay at top during scroll */}
      <header className="fixed top-0 left-0 w-full z-50 bg-transparent">
        <Navbar />
      </header>

      {/* Main Content */}
      <main className="bg-background">
        <Hero />
        <HowItWorks />
        <Showcase />
        <FamilyPortrait />
        <PhotoAnimation />
        <NostalgicHug />
        <WhyUs />
        <Benefits />
        <Pricing />
        <FAQ />
        <CTA />
      </main>

      <Footer />
    </div>
  )
}
