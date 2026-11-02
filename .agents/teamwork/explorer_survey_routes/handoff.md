# Full Survey & Route Mapping Report: RestoreImgPro Frontend Redesign

## 1. Observation

This investigation audited the entire Next.js (App Router) codebase of `restoreimgpro` (`E:\tutorial\restoreimgpro`) to document every customer-facing route, its component dependencies, SEO metadata, JSON-LD structured schemas, copy structure, styling characteristics, and design system discrepancies against `design.md` (OpenLabs `oa-design` Archival Heritage Edition).

### 1.1 Root and Shared Global Structures

#### Root Layout (`app/layout.tsx`)
- **File Path**: `E:\tutorial\restoreimgpro\app\layout.tsx`
- **Child / Sub-components**:
  - `ThemeProvider` (`@/components/theme-provider`)
  - `AnalyticsLoader` (`@/components/consent/analytics-loader`)
  - `CrispLoader` (`@/components/consent/crisp-loader`)
  - `ConsentBanner` (`@/components/consent/consent-banner`)
  - `NetworkStatus` (`@/components/network-status`)
  - `Toaster` (`@/components/ui/toast`)
- **SEO & Structured Data**:
  - `title`: `{ default: "Restore, reunite, and preserve your family photos | BringBack", template: "%s | BringBack" }`
  - `description`: `POSITIONING.supportingPromise` ("Repair old photos, bring family members into one picture, add subtle motion, and keep the story together in a private family keepsake.")
  - `metadataBase`: `new URL("https://bringback.pro")`
  - `alternates.canonical`: `"/"`
  - `openGraph` & `twitter`: configured pointing to `https://bringback.pro/og-image.png`
  - `jsonLd`: Graph with `WebSite` (`https://bringback.pro/#website`) and `Organization` (`https://bringback.pro/#organization`)
- **Font & Head Setup**:
  - Self-hosted Open Runde fonts preloaded at lines 128-148: `open-runde-latin-400-normal.woff2`, `open-runde-latin-500-normal.woff2`, `open-runde-latin-600-normal.woff2`.
- **Styling**: `body` has `className="antialiased"`. Pure white background in light mode (`#ffffff`) and dark mode canvas (`#0c0c0b`).

#### Shared Navigation Bar (`components/landing/Navbar.tsx`)
- **File Path**: `E:\tutorial\restoreimgpro\components\landing\Navbar.tsx`
- **Dependencies**: Lucide icons (`Sparkles`, `Sun`, `Moon`, `ArrowRight`), `useTheme`, `usePathname`, `NAV_LINKS` (`Features: /features`, `Restore: /old-photo-restoration`, `Compare: /compare`, `Pricing: /pricing`, `Blog: /blog`).
- **Styling Characteristics & Deviations**:
  - Desktop liquid-glass pill with travelling active indicator.
  - Buttons use `Button` component or pill styles.
  - Mobile dimmer overlay and expandable drawer.
  - Status: Mostly aligned with OA floating pill, requires verification of font-weight <= 500 and warm accent tokens.

#### Shared Footer (`components/landing/Footer.tsx`)
- **File Path**: `E:\tutorial\restoreimgpro\components\landing\Footer.tsx`
- **Dependencies**: `CookieSettingsButton` (`@/components/consent/cookie-settings-button`), `POSITIONING` (`@/lib/site-copy`), Next.js `Image` and `Link`.
- **Text & Structure**:
  - Brand column: "Restore, reunite, & preserve." + `POSITIONING.supportingPromise`.
  - 3 Navigation columns:
    - Tools: `/old-photo-restoration`, `/ai-photo-animation`, `/ai-family-portrait`, `/add-person-to-photo`, `/remove-person-from-photo`, `/family-memory-book`, `/colorize-photos`, `/denoise-photos`.
    - Research: `/methodology`, `/restoration-benchmark`, `/editorial-policy`, `/guides`, `/compare`, `/examples`, `/features`.
    - Company & Legal: `/about`, `/blog`, `/pricing`, `/privacy`, `/terms`, `/refunds`.
- **Styling Characteristics**: Uses `border-t border-border/70 bg-surface/40 backdrop-blur-xs`, warm accents (`text-[var(--primary)]`). Aligned with warm archival palette.

#### Root Landing Page (`/` — `app/page.tsx`)
- **File Path**: `E:\tutorial\restoreimgpro\app\page.tsx`
- **Child / Sub-components**:
  - `Navbar` (`@/components/landing/Navbar`)
  - `Hero` (`@/components/landing/Hero`)
  - `HowItWorks` (`@/components/landing/HowItWorks`)
  - `NostalgicHug` (`@/components/landing/NostalgicHug`)
  - `Showcase` (`@/components/landing/Showcase`)
  - `PhotoAnimation` (`@/components/landing/PhotoAnimation`)
  - `WhyUs` (`@/components/landing/WhyUs`)
  - `Benefits` (`@/components/landing/Benefits`)
  - `Pricing` (`@/components/landing/Pricing`)
  - `FAQ` (`@/components/landing/FAQ`)
  - `CTA` (`@/components/landing/CTA`)
  - `Footer` (`@/components/landing/Footer`)
- **SEO & Structured Data**:
  - `title`: "AI Old Photo Restoration, Family Portraits & Photo Animation"
  - `description`: "Restore torn and faded family photos, combine separate relatives into group portraits, and animate old faces with realistic motion. Preserve ancestral memories in a private keepsake. Pay once — no subscription."
  - `canonical`: `"https://bringback.pro/"`
  - Schemas:
    1. `homePageJsonLd`: `WebApplication` (`https://bringback.pro/#webapp`)
    2. `homeFAQPageJsonLd`: `FAQPage` with 17 distinct Q&As
    3. `nostalgicHugVideoJsonLd`: `VideoObject` for AI Nostalgic Hug
- **Styling Characteristics**:
  - Root elements already largely converted to Archival Heritage plates (`p-2 sm:p-2.5`, `bg-surface-2`, `bg-surface`, `--primary: #cd6928`). Acts as reference template for other views.

---

### 1.2 Feature Landing Pages (8 Core Routes)

#### 1. `/old-photo-restoration`
- **File Path**: `E:\tutorial\restoreimgpro\app\old-photo-restoration\page.tsx`
- **Child Components**:
  - `Hero` (`@/components/old-photo-restoration/Hero`)
  - `DamageTypes` (`@/components/old-photo-restoration/DamageTypes`)
  - `HowItWorks` (`@/components/old-photo-restoration/HowItWorks`)
  - `RealResults` (`@/components/old-photo-restoration/RealResults`)
  - `RestorationGuide` (`@/components/old-photo-restoration/RestorationGuide`)
  - `Benefits` (`@/components/old-photo-restoration/Benefits`)
  - `PhotoAnimation` (`@/components/landing/PhotoAnimation`)
  - `Pricing` (`@/components/landing/Pricing`)
  - `Comparison` (`@/components/old-photo-restoration/Comparison`)
  - `FAQ` (`@/components/old-photo-restoration/FAQ`)
  - `CTA` (`@/components/old-photo-restoration/CTA`)
  - `Footer` (`@/components/landing/Footer`)
- **SEO Metadata**:
  - `title`: "AI Old Photo Restoration Online | Fix Scratches & Fading"
  - `description`: "Restore scratched, torn, faded, and water-damaged old family photos with AI. Keep original sepia/B&W or colorize. Compare before downloading. 1 credit per photo."
  - `keywords`: ["old photo restoration ai", "how to restore old photos", "fix scratched photo online", "repair torn family picture", "unblur old photo ai"]
  - `canonical`: `"https://bringback.pro/old-photo-restoration"`
  - `languages`: `hreflangAlternates("restoration")` (reciprocal hreflang for es, pt-BR)
  - `openGraph`: title, description, url, siteName, type, image (`/og-image.png`)
  - Schemas: `webAppJsonLd` (`WebApplication`), `howToJsonLd` (`HowTo` with 4 steps)
- **Text Content Structure**:
  - H1: "AI Old Photo Restoration for your family's cherished memories."
  - Key sections: 1 credit pricing, Damage Types (scratches, tears, water, fading, blur), 4-step workflow, real before/after cases, deep restoration guide, competitor comparison table, 8+ restoration FAQs.
- **Styling Discrepancies & Old Colors**:
  - Container uses `bg-brand-bg text-brand-black selection:bg-brand-orange selection:text-white`.
  - `components/old-photo-restoration/Hero.tsx` uses legacy `bg-[#FF4D00]`, `text-[#FF4D00]`, heavy `font-[850]`, `shadow-[0_20px_40px_-15px_rgba(255,77,0,0.4)]`, `border-[6px] border-white`, `hover:scale-105`.
  - `DamageTypes.tsx` uses `rounded-[2rem] border-4 border-white shadow-2xl text-brand-orange`.
  - `RestorationGuide.tsx` contains `blue-` references (`components/old-photo-restoration/RestorationGuide.tsx`).

#### 2. `/colorize-photos`
- **File Path**: `E:\tutorial\restoreimgpro\app\colorize-photos\page.tsx`
- **Child Components**:
  - `ColorizeHero` (`@/components/pages/colorize-hero`)
  - `ColorizeShowcaseSection` (`@/components/pages/colorize-showcase-section`)
  - `ColorizeHowItWorks` (`@/components/pages/colorize-how-it-works`)
  - `ColorizeFeaturesSection` (`@/components/pages/colorize-features-section`)
  - `ColorizeQualitySection` (`@/components/pages/colorize-quality-section`)
  - `Pricing` (`@/components/landing/Pricing`)
  - `ColorizeFAQSection` (`@/components/pages/colorize-faq-section`)
  - `ProductCrossSell` (`@/components/seo/product-cross-sell`)
  - `CTA` (`@/components/old-photo-restoration/CTA`)
  - `Footer` (`@/components/landing/Footer`)
- **SEO Metadata**:
  - `title`: "Colorize Black and White Photos AI"
  - `description`: "Colorize black and white photos online with AI. Era-accurate color tones, skin color precision, and high resolution. Try free preview."
  - `keywords`: ["colorize black and white photos", "how to colorize black and white photos", "ai photo colorizer online", "add color to old picture", "colorization of vintage family photos"]
  - `canonical`: `"https://bringback.pro/colorize-photos"`
  - `openGraph`: title, description, url, siteName, type, image (`/og-image.png`)
  - Schemas: `webAppJsonLd` (`WebApplication`), `howToJsonLd` (`HowTo` with 4 steps), `faqJsonLd` (`FAQPage` mapping `COLORIZE_FAQS` from `@/lib/feature-faqs`)
- **Text Content Structure**:
  - H1: "Bring Black & White Photos to Life"
  - Sections: Interactive colorization showcase, 4-step context analysis workflow, era-accurate neural spectrum features, archival quality metrics, pricing, FAQs.
- **Styling Discrepancies & Old Colors**:
  - `ColorizeHero` uses `text-[#FF4D00]`, `bg-[#FF4D00]`, `font-[850]`, `shadow-xl shadow-[#FF4D00]/20`, `hover:scale-105`.
  - `colorize-how-it-works.tsx` uses `brand-orange`.

#### 3. `/ai-family-portrait`
- **File Path**: `E:\tutorial\restoreimgpro\app\ai-family-portrait\page.tsx`
- **Child Components**:
  - `AIAnimationHero` (`@/components/ai-family-portrait/hero`)
  - `FamilyPortraitRealExamples` (`@/components/ai-family-portrait/real-examples`)
  - `FamilyPortrait` (`@/components/ai-family-portrait/styles-grid`)
  - `PetFamilyPortraits` (`@/components/ai-family-portrait/pet-family-portraits`)
  - `FamilyPortraitUseCases` (`@/components/ai-family-portrait/features`)
  - `Pricing` (`@/components/landing/Pricing`)
  - `FamilyPortraitFAQ` (`@/components/ai-family-portrait/faq`)
  - `ProductCrossSell` (`@/components/seo/product-cross-sell`)
  - `FamilyPortraitFinalCTA` (`@/components/ai-family-portrait/final-cta`)
  - `Footer` (`@/components/landing/Footer`)
- **SEO Metadata**:
  - `title`: "AI Family Portrait Generator | Combine Separate Photos into One"
  - `description`: Dynamic interpolation with `THEME_COUNT` (24 curated themes)
  - `keywords`: ["ai family portrait generator", "ai family photo generator", "ai family photos", "family photo ai", "combine separate photos into one family portrait", "create family photo from individual photos", "memorial family portrait"]
  - `canonical`: `"https://bringback.pro/ai-family-portrait"`
  - `languages`: `hreflangAlternates("familyPortrait")` (reciprocal hreflang for id)
  - `openGraph`: title, description, type, url, image (`/family-og.png`)
  - Schemas: `familyPortraitWebAppJsonLd` (`WebApplication`), `familyPortraitHowToJsonLd` (`HowTo` from `@/lib/family-portrait/how-to-steps`), `familyPortraitFaqJsonLd` (`FAQPage` from `@/lib/feature-faqs`)
- **Text Content Structure**:
  - H1: "AI Family Portrait Generator from Separate Photos"
  - Sections: 8 reference photos & 24 theme breakdown, real multi-generational and memorial examples, pet family portraits, pricing, FAQs.
- **Styling Discrepancies & Old Colors**:
  - `components/ai-family-portrait/hero.tsx` has `bg-[#FF4D00]`, `text-[#FF4D00]`, `font-[850]`, heavy orange drop-shadows.
  - `real-examples.tsx` contains `purple-` color tokens.
  - `quantity-selector.tsx` contains `blue-` color tokens.

#### 4. `/ai-photo-animation`
- **File Path**: `E:\tutorial\restoreimgpro\app\ai-photo-animation\page.tsx`
- **Child Components**:
  - `Hero` (`@/components/ai-photo-animation/hero`)
  - `HowItWorks` (`@/components/ai-photo-animation/how-it-works`)
  - `StylesGrid` (`@/components/ai-photo-animation/styles-grid`)
  - `Features` (`@/components/ai-photo-animation/features`)
  - `Pricing` (`@/components/landing/Pricing`)
  - `FAQ` (`@/components/ai-photo-animation/faq`)
  - `ProductCrossSell` (`@/components/seo/product-cross-sell`)
  - `CTA` (`@/components/old-photo-restoration/CTA`)
  - `Footer` (`@/components/landing/Footer`)
- **SEO Metadata**:
  - `title`: "AI Photo Animation | Bring Old Photos to Life"
  - `description`: "Animate old photos with gentle smiles, blinks, and head movements. Create a five-second silent video from one family portrait. 10 credits per animation."
  - `keywords`: ["ai photo animation", "how to animate old photos with ai", "bring old pictures to life", "animate faces in vintage photos", "make old photo smile video"]
  - `canonical`: `"https://bringback.pro/ai-photo-animation"`
  - `languages`: `hreflangAlternates("animation")` (de, ru)
  - `openGraph`: title, description, url, siteName, type, image (`/og-image.png`)
  - Schemas: `webAppJsonLd` (`WebApplication`), `howToJsonLd` (`HowTo` 4 steps), `videoJsonLd` (`VideoObject` array for hero clip and 4 motion styles: Gentle Smile, Smile + Wave, Smile + Look Around, Warm Gaze).
- **Text Content Structure**:
  - H1: "AI Old Photo Animation To Make Your Memories Come Alive"
  - Sections: 4 motion preset videos, facial landmark tracking explanation, pricing (10 credits / $9.99 Value Pack minimum), FAQs, Cross-sell.
- **Styling Discrepancies & Old Colors**:
  - `hero.tsx` has `font-[850]`, `bg-[#FF4D00]`, `shadow-xl shadow-brand-orange/20`.
  - `pages/animate-faq-section.tsx` contains `blue-` references.

#### 5. `/remove-person-from-photo`
- **File Path**: `E:\tutorial\restoreimgpro\app\remove-person-from-photo\page.tsx`
- **Child Components**:
  - `RemovePersonHero` (`@/components/remove-person/hero`)
  - `RemovePersonHowItWorks` (`@/components/remove-person/how-it-works`)
  - `RemovePersonGuide` (`@/components/remove-person/guide`)
  - `RemovePersonUseCases` (`@/components/remove-person/use-cases`)
  - `RemovePersonInpaintingGuide` (`@/components/remove-person/inpainting-guide`)
  - `RemovePersonComparison` (`@/components/remove-person/comparison`)
  - `Pricing` (`@/components/landing/Pricing`)
  - `RemovePersonFAQ` (`@/components/remove-person/faq`)
  - `ProductCrossSell` (`@/components/seo/product-cross-sell`)
  - `CTA` (`@/components/old-photo-restoration/CTA`)
  - `Footer` (`@/components/landing/Footer`)
- **SEO Metadata**:
  - `title`: "Remove Person from Photo AI | Object & Figure Eraser"
  - `description`: "Remove photobombers, strangers, exes, or unwanted objects from photos with AI. Rebuilds background foliage, brickwork, and shadows naturally. 1 credit per run."
  - `keywords`: ["remove person from photo ai", "how to remove a person from a photo", "erase photobombers from picture", "ai object remover from photo", "remove unwanted person from image"]
  - `canonical`: `"https://bringback.pro/remove-person-from-photo"`
  - `openGraph`: title, description, url, siteName, type, image (`/og-image.png`)
  - Schemas: `webAppJsonLd` (`WebApplication`), `howToJsonLd` (`HowTo` 4 steps), `faqJsonLd` (`FAQPage` mapping `REMOVE_PERSON_FAQS`)
- **Text Content Structure**:
  - H1: "Remove Unwanted Persons from Family Photos with Generative Inpainting"
  - Sections: Brush-to-erase explanation, 4 pillars of background synthesis, competitor comparison matrix, pricing, FAQs.
- **Styling Discrepancies & Old Colors**:
  - `RemovePersonHero` uses `font-[850]`, `bg-[#FF4D00]`, `shadow-[inset_0_0px_1px_rgba(255,255,255,0.3),0_20px_30px_-8px_rgba(255,77,0,0.6)]`.
  - `guide.tsx` has `blue-` references (`components/remove-person/guide.tsx`).

#### 6. `/denoise-photos`
- **File Path**: `E:\tutorial\restoreimgpro\app\denoise-photos\page.tsx`
- **Child Components**:
  - `DenoiseHero` (`@/components/pages/denoise-hero`)
  - `DenoiseShowcaseSection` (`@/components/pages/denoise-showcase-section`)
  - `DenoiseHowItWorksSection` (`@/components/pages/denoise-how-it-works-section`)
  - `DenoiseFeaturesSection` (`@/components/pages/denoise-features-section`)
  - `DenoiseTechnologySection` (`@/components/pages/denoise-technology-section`)
  - `Pricing` (`@/components/landing/Pricing`)
  - `DenoiseFAQSection` (`@/components/pages/colorize-faq-section` / `denoise-faq-section`)
  - `ProductCrossSell` (`@/components/seo/product-cross-sell`)
  - `CTA` (`@/components/old-photo-restoration/CTA`)
  - `Footer` (`@/components/landing/Footer`)
- **SEO Metadata**:
  - `title`: "Unblur & Sharpen Old Photos AI | Face Enhancer"
  - `description`: "Unblur out-of-focus faces, sharpen soft vintage prints, and remove heavy film noise with AI. Compare before downloading."
  - `keywords`: ["unblur old photo ai", "how to unblur and sharpen old photos", "sharpen blurry family picture", "ai face enhancer online", "remove film noise from vintage photo"]
  - `canonical`: `"https://bringback.pro/denoise-photos"`
  - `openGraph`: title, description, url, siteName, type, image (`/og-image.png`)
  - Schemas: `webAppJsonLd` (`WebApplication`), `howToJsonLd` (`HowTo` 4 steps), `faqJsonLd` (`FAQPage` mapping `DENOISE_FAQS`)
- **Text Content Structure**:
  - H1: "Unblur & Sharpen Blurry Old Photos"
  - Sections: Interactive slider for blurred portraits, facial landmark neural detection, film grain removal without plastic smoothing, pricing, FAQs.
- **Styling Discrepancies & Old Colors**:
  - `denoise-features-section.tsx` contains `blue-` references.
  - Hero and showcase use legacy orange `#FF4D00` and `font-[850]`.

#### 7. `/add-person-to-photo`
- **File Path**: `E:\tutorial\restoreimgpro\app\add-person-to-photo\page.tsx`
- **Child Components**:
  - `AddPersonHero` (`@/components/add-person/hero`)
  - `AddPersonRealExamples` (`@/components/add-person/real-examples`)
  - `AddPersonHowItWorks` (`@/components/add-person/how-it-works`)
  - `AddPersonGuide` (`@/components/add-person/guide`)
  - `AddPersonHarmonizationGuide` (`@/components/add-person/harmonization-guide`)
  - `AddPersonComparison` (`@/components/add-person/comparison`)
  - `Pricing` (`@/components/landing/Pricing`)
  - `AddPersonFAQ` (`@/components/add-person/faq`)
  - `ProductCrossSell` (`@/components/seo/product-cross-sell`)
  - `CTA` (`@/components/old-photo-restoration/CTA`)
  - `Footer` (`@/components/landing/Footer`)
- **SEO Metadata**:
  - `title`: "Add a Person to a Photo with AI"
  - `description`: "Add one person to an existing family, group, wedding, or event photo. Choose placement and BringBack matches lighting, scale, perspective, color, and shadows."
  - `keywords`: ["add person to photo", "add someone to group photo", "insert person into existing photo", "add missing person to family photo", "add absent relative to group photo", "how to add a person to a photo", "ai add person to photo", "add person to picture online"]
  - `canonical`: `"https://bringback.pro/add-person-to-photo"`
  - `openGraph`: title, description, url, siteName, type, image (`/og-image.png`)
  - Schemas: `webAppJsonLd` (`WebApplication` with `schemaOffers()`), `howToJsonLd` (`HowTo` 4 steps), `faqJsonLd` (`FAQPage` mapping `ADD_PERSON_FAQS`)
- **Text Content Structure**:
  - H1: "Add a Person to an Existing Photo with AI"
  - Sections: Multi-photo compositing, real before/after composites (memorial insertions, wedding party completions), 5 harmonization parameters (lighting, scale, perspective, color temperature, contact shadow), comparison table, pricing, FAQs.
- **Styling Discrepancies & Old Colors**:
  - `guide.tsx` contains `blue-` color classes (`components/add-person/guide.tsx`).
  - `real-examples.tsx` contains `blue-` color classes (`components/add-person/real-examples.tsx`).
  - Hero has `font-[850]`, `bg-[#FF4D00]`, heavy orange button drop-shadows.

#### 8. `/ai-christmas-family-photo`
- **File Path**: `E:\tutorial\restoreimgpro\app\ai-christmas-family-photo\page.tsx`
- **Child Components**:
  - `ChristmasHero` (`@/components/ai-christmas-family-photo/hero`)
  - `SeparatePhotosExample` (`@/components/ai-christmas-family-photo/separate-photos-example`)
  - `WhoItsFor` (`@/components/ai-christmas-family-photo/who-its-for`)
  - `ChristmasSettings` (`@/components/ai-christmas-family-photo/christmas-settings`)
  - `ChristmasHowItWorks` (`@/components/ai-christmas-family-photo/how-it-works`)
  - `ChooseMethod` (`@/components/ai-christmas-family-photo/choose-method`)
  - `ChristmasCardGuide` (`@/components/ai-christmas-family-photo/card-guide`)
  - `Pricing` (`@/components/landing/Pricing`)
  - `FamilyPortraitFAQ` (`@/components/ai-family-portrait/faq`)
  - `ProductCrossSell` (`@/components/seo/product-cross-sell`)
  - `ChristmasFinalCTA` (`@/components/ai-christmas-family-photo/final-cta`)
  - `Footer` (`@/components/landing/Footer`)
- **SEO Metadata**:
  - `title`: "AI Christmas Family Photo Generator From Separate Photos"
  - `description`: "Create a Christmas family photo from separate photos. Upload up to 8 photos, pick a Christmas scene, and get one family photo for this year's card."
  - `keywords`: ["ai christmas family photo generator", "christmas family photo from separate photos", "christmas family portrait generator", "combine family photos for christmas", "christmas card from separate family photos"]
  - `canonical`: `CHRISTMAS_PAGE_URL` (`https://bringback.pro/ai-christmas-family-photo`)
  - `openGraph`: title, description, type, url, image (`CHRISTMAS_HERO_IMAGE`)
  - Schemas: `webAppJsonLd` (`WebApplication`), `faqJsonLd` (`FAQPage`), `breadcrumbJsonLd` (`BreadcrumbList`: Home -> AI Family Portrait -> Christmas Family Photo)
- **Text Content Structure**:
  - H1: "AI Christmas Family Photo Generator from Separate Photos"
  - Sections: Up to 8 photos / 12 people / 5 pets; Christmas Holiday, Winter Snow Day, and Cozy Living Room scenes; copy-paste photo request message for relatives; card shapes & print sizes (1:1, 3:4, 4:3, 16:9); pricing; FAQs.
- **Styling Discrepancies & Old Colors**:
  - `hero.tsx` has `font-[850]`, `bg-brand-orange`, `text-brand-orange`, `shadow-[0_20px_40px_-12px_rgba(255,77,0,0.6)]`.
  - Subcomponents (`separate-photos-example.tsx`, `card-guide.tsx`, etc.) use `brand-orange` extensively.

---

### 1.3 Conversion & Product Pages (2 Routes)

#### 1. `/pricing`
- **File Path**: `E:\tutorial\restoreimgpro\app\pricing\page.tsx`
- **Child Components**:
  - `Navbar` (`@/components/landing/Navbar`)
  - `Pricing` (`@/components/landing/Pricing`)
  - `FeatureDirectory` (`@/components/landing/FeatureDirectory`)
  - `Guarantees` (`@/components/Guarantee`)
  - `Comparison` (`@/components/landing/Comparison`)
  - `FAQ` (`@/components/landing/FAQ`)
  - `CTA` (`@/components/landing/CTA`)
  - `Footer` (`@/components/landing/Footer`)
- **SEO Metadata**:
  - `title`: "Pricing — Credit packs for family photo tools"
  - `description`: "Pay once, no subscription. Restoration Starter $4.99 (4 credits), Value Pack $9.99 (20), Family Pack $21.99 (60 + Memory Book). Exact credit costs per feature."
  - `canonical`: `"/pricing"`
  - `openGraph` & `twitter`: title, description, url, siteName, images
  - Schema: `pricingJsonLd` (`OfferCatalog` with `schemaOffers()` and credit costs description)
- **Text Content Structure**:
  - H1/H2 in `Pricing.tsx`: "Pay once. No monthly subscription."
  - 3 Tiers:
    - Restoration Starter: $4.99 (4 credits)
    - Value Pack: $9.99 (20 credits) — Best for animation & reunions
    - Family Pack: $21.99 (60 credits + Family Memory Book)
  - Feature Directory with credit costs per tool.
  - 30-day money-back guarantee section.
- **Styling Discrepancies & Old Colors**:
  - `FeatureDirectory.tsx` contains `purple-` tokens.
  - `Guarantee.tsx` and `Comparison.tsx` contain `brand-orange` tokens.
  - Page shell has `bg-brand-bg pt-4`. Needs unified white canvas background.

#### 2. `/family-memory-book`
- **File Path**: `E:\tutorial\restoreimgpro\app\family-memory-book\page.tsx`
- **Child Components**:
  - `Navbar` (`@/components/landing/Navbar`)
  - `MemoryBookHero` (`@/components/memory-book-page/hero`)
  - `MemoryBookArchivalPillars` (`@/components/memory-book-page/archival-pillars`)
  - `Pricing` (`@/components/landing/Pricing`)
  - `MemoryBookFAQ` (`@/components/memory-book-page/faq`)
  - `ProductCrossSell` (`@/components/seo/product-cross-sell`)
  - `CTA` (`@/components/old-photo-restoration/CTA`)
  - `Footer` (`@/components/landing/Footer`)
- **SEO Metadata**:
  - `title`: "Digital Family Memory Book — Private Keepsake"
  - `description`: "Organize restored family photos with names, dates, locations, and oral stories into a private digital keepsake. Included with the Family plan."
  - `canonical`: `"https://bringback.pro/family-memory-book"`
  - `openGraph`: title, description, url, siteName, type, images
  - Schemas: `webAppJsonLd` (`WebApplication`), `faqJsonLd` (`FAQPage` mapping `MEMORY_BOOK_FAQS`)
- **Text Content Structure**:
  - H1: "Turn Restored Photos and Family Stories into a Private Keepsake"
  - 3 Archival Pillars: Context preservation (names, dates, places, audio notes), privacy & lifetime access (free hosting once unlocked on Family Pack), seamless integration with restorations.
- **Styling Discrepancies & Old Colors**:
  - `hero.tsx`, `archival-pillars.tsx`, `faq.tsx` in `components/memory-book-page/` contain legacy `brand-orange` badges and buttons.

---

### 1.4 Informational & Editorial Pages (7 Routes)

#### 1. `/about`
- **File Path**: `E:\tutorial\restoreimgpro\app\about\page.tsx`
- **Child Components**: `Navbar`, `Footer`, Next.js `Link`.
- **SEO Metadata**:
  - `title`: "About BringBack — family photo preservation"
  - `description`: "BringBack is a family-photo preservation workspace: restore damage, reunite people, add subtle motion, and keep stories private. Pay once — no subscription."
  - `canonical`: `"/about"`
  - `openGraph`: title, description, url, type
- **Text Content Structure**:
  - H1: "About BringBack"
  - Sections: "What we build", "Who it is for" (addressing the central fear: *"Will this tool change the person I remember?"*), "How we price" (pay-once credit packs), "Trust & reviews" (linking to Trustpilot, editorial policy, methodology, benchmark), "Contact" (`support@bringback.pro`).
- **Styling Discrepancies**:
  - Headline uses `font-[850]`.
  - Sections use `font-extrabold text-brand-black`.
  - Body uses `text-gray-700 font-medium`.
  - Lacks OA squircle plate container.

#### 2. `/blog` & `/blog/[slug]`
- **File Paths**:
  - `E:\tutorial\restoreimgpro\app\blog\page.tsx`
  - `E:\tutorial\restoreimgpro\app\blog\[slug]\page.tsx`
- **Child Components**:
  - `BlogCard` (`@/components/blog-card`)
  - `OfflineBanner` (`@/components/network-status`)
  - `CTA` (`@/components/landing/CTA`)
  - `BlogContentRenderer` (`@/components/blog-content-renderer`)
  - `ShareButton` (`@/components/share-button`)
- **SEO Metadata**:
  - `/blog`: `title`: "Blog - BringBack | Photo Restoration Tips & Stories", `canonical`: `"/blog"`, `openGraph` & `twitter`.
  - `/blog/[slug]`: Dynamic metadata generated from WordPress REST API (`getPostBySlug`), including title, description, OpenGraph article tags, and reading time.
- **Text Content Structure**:
  - H1: "Stories & Restoration Tips."
  - Category filters, blog post grid with reading times, published dates, and author bylines.
- **Styling Discrepancies & Old Colors**:
  - `components/blog-card.tsx` uses `brand-orange`.
  - `components/blog-content-renderer.tsx` contains `blue-` color styles.
  - Page container has `bg-brand-surface p-2 rounded-[1.8rem]` instead of `plate-corners bg-surface-2 p-2 sm:p-2.5`.

#### 3. `/compare` & `/compare/[slug]`
- **File Paths**:
  - `E:\tutorial\restoreimgpro\app\compare\page.tsx`
  - `E:\tutorial\restoreimgpro\app\compare\[slug]\page.tsx`
- **Child Components**:
  - `SiteBreadcrumb` (`@/components/seo/site-breadcrumb`)
  - `CompareLayout` (`@/components/pages/compare-layout`)
  - `Navbar`, `Footer`.
- **SEO Metadata**:
  - `/compare`: `title`: "BringBack vs other photo tools — full comparison hub", `canonical`: `"/compare"`, `ItemList` schema for all competitor comparison pages.
  - `/compare/[slug]`: Dynamic metadata generated from `compareData` in `@/lib/comparedata`.
- **Text Content Structure**:
  - H1: "BringBack vs other photo tools"
  - Niches: Restoration, Animation, Merging.
  - Links to all comparison pages (Remini, MyHeritage, PixReunion, VanceAI, etc.).
- **Styling Discrepancies**:
  - Buttons use `bg-[#FF4D00]` and `font-bold`.
  - Headings use `font-[850]`.
  - Filter chips use `hover:border-brand-orange`.

#### 4. `/editorial-policy`
- **File Path**: `E:\tutorial\restoreimgpro\app\editorial-policy\page.tsx`
- **Child Components**: `Navbar`, `Footer`, Next.js `Link`.
- **SEO Metadata**:
  - `title`: "Editorial policy"
  - `description`: "How BringBack writes product claims, examples, comparisons, and privacy language. No invented testimonials or unverifiable benchmarks."
  - `canonical`: `"/editorial-policy"`
  - `openGraph`: title, description, url, type
- **Text Content Structure**:
  - H1: "Editorial policy" (Last updated: July 19, 2026)
  - Sections: "Purpose", "We do not invent" (5 key principles), "Product claims", "Examples & demos", "Comparisons", "Corrections".
- **Styling Discrepancies**:
  - H1 has `font-[850]`.
  - H2 has `font-extrabold`.
  - Needs OA plate architecture and typography <= 500.

#### 5. `/guides` & Individual Guides (6 Subpages)
- **File Paths**:
  - Hub: `E:\tutorial\restoreimgpro\app\guides\page.tsx`
  - Child 1: `E:\tutorial\restoreimgpro\app\guides\choose-source-photos-for-likeness\page.tsx`
  - Child 2: `E:\tutorial\restoreimgpro\app\guides\family-photo-metadata-checklist\page.tsx`
  - Child 3: `E:\tutorial\restoreimgpro\app\guides\restore-only-vs-colorize\page.tsx`
  - Child 4: `E:\tutorial\restoreimgpro\app\guides\scan-family-photos-safely\page.tsx`
  - Child 5: `E:\tutorial\restoreimgpro\app\guides\subtle-vs-exaggerated-animation\page.tsx`
  - Child 6: `E:\tutorial\restoreimgpro\app\guides\why-ai-changes-faces\page.tsx`
- **Child Components**:
  - `GuideLayout` (`@/components/guides/guide-layout`)
  - `SiteBreadcrumb` (`@/components/seo/site-breadcrumb`)
  - `SiteBreadcrumbsSchema` (`@/components/seo/site-breadcrumbs-schema`)
  - `ProductCrossSell` (`@/components/seo/product-cross-sell`)
- **SEO Metadata**:
  - Hub: `title`: "Guides — restore, reunite, animate, preserve", `canonical`: `"/guides"`.
  - Each child page exports complete metadata and canonical URLs under `/guides/<slug>`.
  - Breadcrumb JSON-LD schemas on all guide articles.
- **Text Content Structure**:
  - Hub clusters: "Restore Faithfully", "Reunite Loved Ones", "Add Respectful Motion", "Preserve the Story".
  - Child guides contain deep archival articles with full tables of contents, founder bylines ("Harvansh, Founder, BringBack.pro"), and step-by-step instructions.
- **Styling Discrepancies**:
  - `GuideLayout` uses `font-[850]`, `text-brand-orange`, `border-brand-orange`.
  - Sections use `font-extrabold text-brand-black`.

#### 6. `/methodology`
- **File Path**: `E:\tutorial\restoreimgpro\app\methodology\page.tsx`
- **Child Components**: `Navbar`, `Footer`, `SiteBreadcrumb`.
- **SEO Metadata**:
  - `title`: "How We Compare Photo Restoration Tools & Write Public Claims | Methodology"
  - `description`: "How BringBack researches photo-tool comparisons, verifies pricing and privacy claims, records updates, and separates editorial research from restoration output testing."
  - `canonical`: `"/methodology"`
  - `openGraph`: title, description, url, type
- **Text Content Structure**:
  - H1: "How we research comparisons and write public claims"
  - Sections: "What this methodology covers", "Comparison research protocol" (5 numbered steps), "How we handle public claims" (2-column green vs red comparison table), "Pricing verification rules", "Privacy language rules".
- **Styling Discrepancies**:
  - `font-[850]` on H1, `font-extrabold` on H2s, unformatted text blocks lacking squircle plates.

#### 7. `/restoration-benchmark`
- **File Path**: `E:\tutorial\restoreimgpro\app\restoration-benchmark\page.tsx`
- **Child Components**: `Navbar`, `Footer`, `SiteBreadcrumb`, `ProductCrossSell`.
- **SEO Metadata**:
  - `title`: "Photo Restoration Quality Benchmark: Identity Drift & Scoring Rubric | BringBack"
  - `description`: "BringBack’s restoration quality rubric for identity drift, damage repair, texture, unwanted colorization, and artifacts, with owned demos, examples, limitations, and a changelog."
  - `canonical`: `"/restoration-benchmark"`
  - Schema: `TechArticle` schema with datePublished, dateModified, author, and description.
- **Text Content Structure**:
  - H1: "Photo restoration quality benchmark"
  - Glossary: Identity drift, Damage repair, Texture preservation, Unwanted colorization, Reconstructed artifacts.
  - `DEMO_ROWS`: 4 test cases (Torn print, Water-stained print, Yellowed / faded print, B&W childhood photo) with detailed notes for each dimension.
- **Styling Discrepancies**:
  - `font-[850]` headline, legacy border tokens, lacks OA stage plate presentation.

---

### 1.5 User Flows (2 Core Routes)

#### 1. `/login`
- **File Path**: `E:\tutorial\restoreimgpro\app\login\page.tsx`
- **Client Form**: `E:\tutorial\restoreimgpro\app\login\login-form-client.tsx`
- **Sub-components**: `Turnstile` (Cloudflare CAPTCHA), `Button`, `Input`, `Navbar`, `Footer`, Next.js `Image`, `signInWithMagicLink`, `signInWithGoogle`.
- **SEO & Server Logic**:
  - Server route checks `getDashboardIdentity()` and redirects already authenticated users to `nextPath` (`sanitizeAuthDestination`).
  - Route inherits root layout metadata or default title.
- **Text Content Structure**:
  - H1: "Welcome to BringBack"
  - Subhead: "Sign in to start restoring your photos"
  - Actions: "Send Magic Link", "Continue with Google"
  - Last-used auth method badge ("last used").
- **Styling Discrepancies & Legacy Elements**:
  - `login-form-client.tsx:163`: Card frame is `<div className="bg-white border-6 border-gray-200 rounded-xl p-8">`. Notice the **`border-6 border-gray-200`**!
  - Buttons use standard rectangular button styles (`rounded-lg h-12 bg-black`).
  - Inputs use rectangular `rounded-lg h-12 border-gray-300`.
  - Contrast with `design.md` section 5.5: Needs pure white squircle card (`plate-corners bg-surface shadow-[var(--float-shadow)] max-w-[420px] p-8 mx-auto`), capsule inputs (`FIELD`: `h-11 rounded-full bg-surface-2 px-5`), and primary warm cognac action pill with `<ArrowChip />`.

#### 2. `/dashboard` & Tool Workspaces
- **File Paths**:
  - Shell: `E:\tutorial\restoreimgpro\app\dashboard\layout.tsx`
  - Dashboard Home: `E:\tutorial\restoreimgpro\app\dashboard\page.tsx`
  - Client Home: `E:\tutorial\restoreimgpro\components\main-dashboard-client.tsx`
  - Controller & Sidebar: `components/dashboard/payment-controller.tsx`, `components/dashboard/app-sidebar.tsx`
  - Restoration Workspace: `app/dashboard/restore/page.tsx` & `components/dashboard-client.tsx`
  - Slider: `components/image-comparison.tsx`
  - Other Tools:
    - `/dashboard/animate` (`components/animate-dashboard-client.tsx`)
    - `/dashboard/family-portrait` (`components/family-portrait/family-portrait-generator.tsx`)
    - `/dashboard/add-person` (`components/add-person/add-person-workspace.tsx`)
    - `/dashboard/remove-person` (`components/remove-person/remove-person-workspace.tsx`)
    - `/dashboard/nostalgic-hug` (`components/nostalgic-hug-client.tsx`)
    - `/dashboard/memory-book` (`components/memory-book/`)
    - `/dashboard/my-media` (`app/dashboard/my-media/page.tsx`)
- **SEO Configuration**:
  - `app/dashboard/layout.tsx` explicitly sets: `robots: { index: false, follow: false }` to prevent crawl leak / private session indexing.
- **Text Content Structure**:
  - H1: "Bring Your Memories Back to Life."
  - Subhead: "Select a tool below to start transforming your photos with our advanced AI technology."
  - 8 Bento Tool Cards:
    1. Restore Photo (1 credit) -> `/dashboard/restore`
    2. Animate Photo (10 credits) -> `/dashboard/animate`
    3. Family Portrait (2 credits) -> `/dashboard/family-portrait`
    4. Add Person (2 credits) -> `/dashboard/add-person`
    5. Remove Person (2 credits) -> `/dashboard/remove-person`
    6. Family Heritage / Memory Book (Family plan) -> `/dashboard/memory-book`
    7. Nostalgic Hug (20 credits) -> `/dashboard/nostalgic-hug`
    8. Digital Frame (Free) -> `/dashboard/editor`
- **Critical Color & Design Violations**:
  - Direct prohibited color classes in `components/main-dashboard-client.tsx`:
    - Line 99: `bg-purple-500`
    - Line 256: `bg-pink-500`
    - Line 285: `bg-blue-500`
    - Lines 60, 113, 145, 164, 178, 191, 198, 210, 235, 270, 294: `bg-[#FF4D00]` and `text-[#FF4D00]`
    - `hover:scale-[1.01]` lifting transforms
    - Missing the standardized `OA PremiumCard` (`h-44` inset, continuous squircle, bobbing chevron overflow).
  - Workspaces (`components/image-comparison.tsx`, `components/dashboard-client.tsx`) currently contain legacy button rows and contrast issues.

---

### 1.6 Ancillary Customer-Facing Pages

- **`/terms` (`app/terms/page.tsx`)**: Legal terms of service. Last updated July 19, 2026. Needs typography <= 500, pure white background, and squircle card wrapper.
- **`/privacy` (`app/privacy/page.tsx`)**: Privacy policy detailing processors, retention, and cookie choices. Needs typography <= 500 and squircle card wrapper.
- **`/refunds` (`app/refunds/page.tsx`)**: 30-day money-back guarantee policy with `MerchantReturnPolicy` schema. Needs typography <= 500 and squircle card wrapper.
- **`/examples` (`app/examples/page.tsx`)**: Demo cases (Torn print, Scratched surface, Water damage, Yellowed / faded, childhood memories). Needs OA plate grid.
- **`/features` (`app/features/page.tsx`)**: Catalog hub of all 6 primary tools with credit costs. Currently uses `brand-black` and `brand-orange`.
- **`/referral` (`app/referral/page.tsx`)**: Referral landing page (`components/referral-public-page.tsx`). Contains `purple-` and `blue-` references that must be sanitized.

---

## 2. Logic Chain

1. **Premise 1 (Master Design Mandate)**: `design.md` enforces continuous-curvature squircles (`plate-corners bg-surface-2 p-2 sm:p-2.5`, `plate-corners-sm bg-surface`), self-hosted Open Runde typography with font-weight ceiling <= 500 (`h1` = 60px/34px, `h2` = 36px/28px, `h3` = 18px/16px, body = 16px, `tabular-nums`), a single heritage archival cognac accent (`--primary: #cd6928`), pure white canvas background (`#ffffff`), and **strict zero-tolerance for blue, purple, pink, or legacy orange `#FF4D00`**.
2. **Premise 2 (SEO & Copy Invariance)**: R2 mandates 100% preservation of all existing text copy, headings, SEO metadata, canonical links, OpenGraph tags, and JSON-LD structured schemas.
3. **Observation Linkage**:
   - The root landing page (`/`), `components/landing/Hero.tsx`, `components/landing/HowItWorks.tsx`, and `components/landing/Pricing.tsx` have already established the canonical OA-design implementation pattern.
   - However, the feature landing pages (`/old-photo-restoration`, `/colorize-photos`, `/ai-family-portrait`, `/ai-photo-animation`, `/remove-person-from-photo`, `/denoise-photos`, `/add-person-to-photo`, `/ai-christmas-family-photo`), editorial pages (`/about`, `/blog`, `/compare`, `/editorial-policy`, `/guides`, `/methodology`, `/restoration-benchmark`), auth flow (`/login`), and dashboard (`/dashboard`) still contain heavy legacy typography (`font-[850]`, `font-extrabold`, `font-bold`), legacy orange (`#FF4D00` / `brand-orange`), and forbidden color classes (`bg-purple-500`, `bg-pink-500`, `bg-blue-500`).
4. **Dependency & Risk Synthesis**:
   - Modifying shared primitives first guarantees that child views have rock-solid building blocks.
   - Grouping pages by complexity and functional cohesion prevents build regressions and enables isolated parallel execution.
   - Keeping all existing headings, paragraphs, and schema objects verbatim guarantees zero SEO penalty.

---

## 3. Caveats

- **WordPress Blog Content**: `/blog/[slug]` pulls post HTML content from WordPress. While the container shell, header, metadata, and breadcrumbs are fully styled, internal arbitrary HTML injected by WordPress posts relies on `styles/blog-content.css`. `blog-content.css` must be checked for forbidden color tokens.
- **Admin Pages (`app/admin/*`)**: Admin routes exist for internal management (`/admin`, `/admin/users`, `/admin/payments`, etc.). These are internal tools behind role gates and are not customer-facing marketing or conversion routes; however, they should not break build.
- **Country Localization (`app/[lang]/[slug]`)**: Spanish, Portuguese, German, Russian, and Indonesian localized versions mirror the English landing pages and use `LocalizedPageClient`. Changes to shared components (`Navbar`, `Footer`, `Pricing`, `Compare`) will automatically benefit these pages.

---

## 4. Conclusion & Recommended Batched Rollout Plan

To execute the front-end transformation safely, with utmost quality and zero SEO disruption, the work must be partitioned into **7 structured, sequential batches**:

### Batch 0: Design System Primitives & Global Chrome
- **Targets**:
  - `components/landing/Navbar.tsx` (or `HeaderMorph.tsx`)
  - `components/landing/Footer.tsx`
  - `components/site/plates.tsx` (ensure all primitives `COLUMN`, `PLATE`, `RAISED`, `H1`, `H2`, `H3`, `BODY`, `PRIMARY`, `ArrowChip` are fully exported)
  - `components/ui/button.tsx` (verify primary beveled CTA pill and secondary pill)
  - `components/ui/premium-card.tsx` (build or verify standard `PremiumCard` with fixed `h-44` inset, header strip, and bobbing chevron)
  - Sanitize `app/globals.css` ensuring zero blue/purple/pink and no conflicting `!important` font weights.
- **Quality Gate**: `npx tsc --noEmit` clean.

### Batch 1: Conversion & Authentication Core
- **Targets**:
  - `/login` (`app/login/page.tsx` & `app/login/login-form-client.tsx`) -> convert to pure white squircle card, capsule inputs, primary cognac pill.
  - `/pricing` (`app/pricing/page.tsx` & child components `components/landing/FeatureDirectory.tsx`, `components/Guarantee.tsx`, `components/landing/Comparison.tsx`) -> sanitize purple tokens, align typography <= 500.
  - `/family-memory-book` (`app/family-memory-book/page.tsx` & `components/memory-book-page/*`) -> convert hero, pillars, and FAQs to OA plates.
- **Quality Gate**: `npx tsc --noEmit` passes; test auth page and pricing page visual render.

### Batch 2: Core Flagship Feature Landing Pages
- **Targets**:
  - `/old-photo-restoration` (`app/old-photo-restoration/page.tsx` & `components/old-photo-restoration/*`: Hero, DamageTypes, HowItWorks, RealResults, RestorationGuide, Benefits, Comparison, FAQ, CTA).
  - `/colorize-photos` (`app/colorize-photos/page.tsx` & `components/pages/colorize-*`).
  - `/ai-photo-animation` (`app/ai-photo-animation/page.tsx` & `components/ai-photo-animation/*`).
  - `/denoise-photos` (`app/denoise-photos/page.tsx` & `components/pages/denoise-*`).
- **Quality Gate**: Strict preservation of all HowTo schemas, video schemas, and FAQs. Zero `#FF4D00` or `blue-` classes.

### Batch 3: Composite & Multi-Subject Feature Landing Pages
- **Targets**:
  - `/ai-family-portrait` (`app/ai-family-portrait/page.tsx` & `components/ai-family-portrait/*`).
  - `/add-person-to-photo` (`app/add-person-to-photo/page.tsx` & `components/add-person/*`).
  - `/remove-person-from-photo` (`app/remove-person-from-photo/page.tsx` & `components/remove-person/*`).
  - `/ai-christmas-family-photo` (`app/ai-christmas-family-photo/page.tsx` & `components/ai-christmas-family-photo/*`).
- **Quality Gate**: Theme counts, step descriptions, and image comparisons strictly preserved. Zero purple/blue tokens.

### Batch 4: User Dashboard & Restoration Workspace Flow
- **Targets**:
  - Dashboard Home (`app/dashboard/page.tsx` & `components/main-dashboard-client.tsx`) -> replace raw `bg-purple-500`, `bg-pink-500`, `bg-blue-500`, and `#FF4D00` with OA squircle tool cards (`PremiumCard`).
  - Dashboard Shell (`app/dashboard/layout.tsx`, `components/dashboard/payment-controller.tsx`, `components/dashboard/app-sidebar.tsx`) -> clean tactile contrast between stage plate and cards.
  - Restoration Workspace (`app/dashboard/restore/page.tsx`, `components/dashboard-client.tsx`, `components/image-comparison.tsx`) -> hairline split slider, grab capsule, floating bottom toolbar pill.
  - Secondary workspace views (`/dashboard/animate`, `/dashboard/family-portrait`, `/dashboard/add-person`, `/dashboard/remove-person`, `/dashboard/nostalgic-hug`).
- **Quality Gate**: Ensure credit balances, upload mechanics, and session state remain 100% operational.

### Batch 5: Editorial, Benchmark & Knowledge Center Pages
- **Targets**:
  - `/about` (`app/about/page.tsx`)
  - `/blog` (`app/blog/page.tsx`, `app/blog/[slug]/page.tsx`, `components/blog-card.tsx`)
  - `/compare` (`app/compare/page.tsx`, `app/compare/[slug]/page.tsx`, `components/pages/compare-layout.tsx`)
  - `/editorial-policy` (`app/editorial-policy/page.tsx`)
  - `/guides` (`app/guides/page.tsx`, `components/guides/guide-layout.tsx`, and 6 child guide subpages)
  - `/methodology` (`app/methodology/page.tsx`)
  - `/restoration-benchmark` (`app/restoration-benchmark/page.tsx`)
- **Quality Gate**: Font-weight ceiling <= 500, tabular dates, breadcrumbs intact, 100% verbatim text copy.

### Batch 6: Legal, Ancillary, Localization & Final Verification Audit
- **Targets**:
  - Legal & Trust pages: `/terms`, `/privacy`, `/refunds`, `/examples`, `/features`, `/referral`.
  - Comprehensive automated codebase sweep:
    - Grep verification: 0 instances of `blue-`, `purple-`, `pink-`, `#FF4D00`, `brand-orange` in updated customer pages.
    - Grep verification: 0 instances of `font-[850]`, `font-[800]`, `font-[900]` in updated customer pages.
    - SEO validation: verify all titles, descriptions, canonical links, and JSON-LD script tags match baseline.
  - Next.js production build (`npm run build`).

---

## 5. Verification Method

To independently verify the survey observations and findings:

1. **Verify File Paths and Route Mapping**:
   ```powershell
   Get-ChildItem -Path "app" -Filter "page.tsx" -Recurse | Select-Object FullName
   ```
2. **Audit Forbidden Color Tokens**:
   ```powershell
   # Search for forbidden purple classes
   Get-ChildItem -Path "components","app" -Recurse -Include *.tsx,*.ts | Select-String "purple-"
   # Search for forbidden pink classes
   Get-ChildItem -Path "components","app" -Recurse -Include *.tsx,*.ts | Select-String "pink-"
   # Search for forbidden blue classes
   Get-ChildItem -Path "components","app" -Recurse -Include *.tsx,*.ts | Select-String "blue-"
   # Search for legacy orange hex
   Get-ChildItem -Path "components","app" -Recurse -Include *.tsx,*.ts | Select-String "#FF4D00"
   ```
3. **Audit Typography Violations**:
   ```powershell
   # Search for font-[850] across app and components
   Get-ChildItem -Path "app","components" -Recurse -Include *.tsx,*.ts | Select-String "font-\[850\]"
   ```
4. **Compile & Type Check**:
   ```powershell
   npx tsc --noEmit
   ```
5. **Invalidation Conditions**:
   - If any route file is moved or deleted, re-run the route mapping query.
   - If any SEO schema or heading copy is changed during rollout, compare with this report to restore original text.
