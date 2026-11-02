# Master Design Specification: RestoreImgPro UI/UX Transformation
**Design Language: OpenLabs `oa-design` System & Hairline Plates Architecture (Archival Heritage Edition)**  
**Target Codebase**: `restoreimgpro` (`E:\tutorial\restoreimgpro`)  
**Context**: Family History, Heritage Preservation, Vintage Photo Restoration & Multi-Generational Portraiture  
**Authoritative Accent Palette**: Heritage Archival Cognac, Warm Amber & Deep Sepia Bronze  
**Strict Color Constraint**: Absolute Prohibition of Blue, Purple, Pink, or Any Combination of Them  
**Reference Implementations**: OpenLabs `oa-design` (`DESIGN-SKILL.md`) & Sibling `founderdada` (`plates.tsx`, `dock.tsx`)  
**Status**: Authoritative Master Specification  
**Version**: 2.0.0 (Production Blueprint — Heritage Archival Edition)

---

## Table of Contents
1. [Executive Summary & Design System Identity](#1-executive-summary--design-system-identity)
2. [Complete Design Token Specification](#2-complete-design-token-specification)
   - [2.1 Surface Hierarchy & Stage Rules](#21-surface-hierarchy--stage-rules)
   - [2.2 Continuous-Curvature Squircle Mathematics](#22-continuous-curvature-squircle-mathematics)
   - [2.3 The Single Ink Neutral System with Warm Heritage Bias](#23-the-single-ink-neutral-system-with-warm-heritage-bias)
   - [2.4 Typography & The Font Weight Ceiling ($\le 500$)](#24-typography--the-font-weight-ceiling-le-500)
   - [2.5 Single Heritage Archival Accent Token & Strict Boundaries](#25-single-heritage-archival-accent-token--strict-boundaries)
   - [2.6 Action Pills & Kinetic Physical Press](#26-action-pills--kinetic-physical-press)
   - [2.7 The Seven Named Springs & Motion Vocabulary](#27-the-seven-named-springs--motion-vocabulary)
   - [2.8 Viewport Responsiveness, Kinetic Accessibility & Mobile Navigation](#28-viewport-responsiveness-kinetic-accessibility--mobile-navigation)
3. [Plates Layout System & Structural Primitives](#3-plates-layout-system--structural-primitives)
   - [3.1 Semantic Plates Architecture](#31-semantic-plates-architecture)
   - [3.2 The Single Divider Rule](#32-the-single-divider-rule)
   - [3.3 Core Structural Primitives (`plates.tsx`)](#33-core-structural-primitives-platestsx)
4. [Deep Dive into the Premium Card Layout (User Priority)](#4-deep-dive-into-the-premium-card-layout-user-priority)
   - [4.1 The Master Anatomy & Structural Diagram](#41-the-master-anatomy--structural-diagram)
   - [4.2 Header Strip & Action Micro-Interactions](#42-header-strip--action-micro-interactions)
   - [4.3 Recessed Inset with Strict Fixed Height (`h-44`)](#43-recessed-inset-with-strict-fixed-height-h-44)
   - [4.4 Bobbing Chevron Overflow Indicator](#44-bobbing-chevron-overflow-indicator)
   - [4.5 Full-Bleed 32px Data Rows & Tabular Numerals](#45-full-bleed-32px-data-rows--tabular-numerals)
   - [4.6 Production-Grade Component Code (`PremiumCard.tsx`)](#46-production-grade-component-code-premiumcardtsx)
5. [Specifications for All 5 Core Views with Before vs After Comparisons](#5-specifications-for-all-5-core-views-with-before-vs-after-comparisons)
   - [5.1 View 1: Landing Page](#51-view-1-landing-page)
   - [5.2 View 2: Image Restoration Workspace](#52-view-2-image-restoration-workspace)
   - [5.3 View 3: User Dashboard & Navigation Dock](#53-view-3-user-dashboard--navigation-dock)
   - [5.4 View 4: Pricing Table](#54-view-4-pricing-table)
   - [5.5 View 5: Authentication Flows](#55-view-5-authentication-flows)
6. [Staged Implementation Rollout Plan](#6-staged-implementation-rollout-plan)
   - [6.1 Non-Breaking Phased Migration Matrix](#61-non-breaking-phased-migration-matrix)
   - [6.2 File-by-File Component Migration Inventory](#62-file-by-file-component-migration-inventory)
   - [6.3 Verification, Testing & Quality Gates](#63-verification-testing--quality-gates)

---

# 1. Executive Summary & Design System Identity

The `restoreimgpro` application (branded as **BringBack AI**) is an institutional-grade platform dedicated to family history, vintage memory preservation, ancestral portrait restoration, and multi-generational photography. Its core mission—restoring faded nineteenth- and twentieth-century tintypes, repairing cracked gelatin silver prints, animating deceased ancestors, and colorizing historical family records—deals with irreplaceable familial artifacts and deep emotional resonance.

### Critical User Mandate: Contextual Color Palette
The generic, cold technology palette previously proposed (reusing the standard tech blue `#305dde`) has been decisively rejected by explicit user mandate:
> *"okay this si the family history webiste.. so we shold choose a better contextual color pallate which also feel modern and perfect, isntead of of reusing the blue one. strict No to purple, pink and blue or any combination of them."*

Family history and archival restoration demand materials that evoke museum conservation, archival cotton mats, warm sepia emulsions, aged parchment, and rich heritage leather. Therefore, this specification adopts a prestigious, modern, timeless **Heritage Archival Cognac / Warm Amber / Deep Sepia Bronze** palette while enforcing an **absolute, zero-tolerance ban on blue, purple, pink, or any combination thereof**.

### The Governing Aesthetic Thesis
> **"White squircle surfaces with continuous-curvature corners, resting on a quiet warm parchment grey stage, drawn in a single heritage-biased ink, moved by a single spring, illuminated by a single warm archival cognac accent."**

### The Twelve Governing Laws (Archival Heritage Edition)
1. **One Heritage Ink, Everything Derived**: The entire neutral palette is mathematically derived from a single warm-biased ink tone (`--ink: #262422` in light mode, `#eae7e3` in dark mode) mixed with transparency at discrete percentage stops (4%, 5%, 10%, 12%, 14%, 16%). Never pick an arbitrary grey hex code.
2. **Two Layers, and the Gap is the Page**: Interfaces consist of two physical strata: quiet warm parchment grey stage plates (`bg-surface-2 plate-corners`, `--surface-2: #f7f6f3`) holding pure white raised squircle cards (`bg-surface plate-corners-sm`, `--surface: #ffffff`). The white page background showing between plates is the sole divider. Horizontal rules (`<hr>`) and full-width bottom borders (`border-b`) are strictly forbidden.
3. **Squircles for Surfaces, Pills for Actions**: Surfaces and cards have continuous-curvature superellipse corners (`corner-shape: squircle` / CSS `shape()`). Every clickable interactive control that is not a card is a pill (`rounded-full`). Standard `rounded-lg` rectangular buttons are prohibited.
4. **One Spring Family**: Exactly seven named springs (`PANEL`, `LAYOUT`, `POP`, `POP_EXIT`, `BANNER`, `FLICK`, `CHART`) govern all interface movement. Arbitrary CSS bezier transitions or an eighth spring are strictly disallowed. `LAYOUT` is defined with mathematical precision as quasi-critically damped ($\zeta = 0.8528$, $0.59\%$ overshoot) for rapid baseline settling.
5. **Chrome Never Waits**: Application chrome, cards, titles, and headers render immediately. Only dynamic data slots display pixel-matched skeletons. Data arrives by focus (blur-to-sharp arrival), never by layout reflow.
6. **Open Runde Global Typography Hierarchy**: The entire platform runs on self-hosted **Open Runde** (`OpenRunde, "Open Runde", Inter, sans-serif`). All section headings (`h2`) are strictly **36px on desktop / 28px on mobile** (`font-weight: 500`). All card and inner content headings (`h3`) are strictly **18px on desktop / 16px on mobile** (`font-weight: 500`). Main titles (`h1`) are **60px on desktop / 34px on mobile** (`font-weight: 600`). Descriptions and body copy are **16px** (`color: #666666`, dark: `#a8a49e`). All numbers, dates, credit balances, and timestamps enforce `tabular-nums`.
7. **One Archival Accent, Spent in One Place**: A single prestigious warm archival cognac token (`--primary: #cd6928`, dark: `#cd6928`) is reserved for the primary action a view exists for, the primary chart series, and focus rings. **Blue, purple, pink, cyan, and indigo are completely banished**. Semantic colors are strictly restricted to 8px status dots and text tints; they never fill cards or badges.
8. **States Get Pills, Events End Themselves**: Standing conditions render non-dismissible status strips or floating pills that exist precisely while the state is active; transient outcomes are toasts that self-retire.
9. **Copy is Part of the Design**: Strict sentence case everywhere; buttons declare the exact resulting action ("Restore photograph" $\to$ toast "Photograph restored"); error notices explain the cause and provide an actionable remedy without exclamation marks or blame.
10. **Quality Floor Always**: Every interactive element enforces a 3px accessible focus ring (`focus-visible:ring-[3px] focus-visible:ring-primary/35`), ARIA compliance, `prefers-reduced-motion` fallbacks (`motion-reduce:active:transform-none`), and responsive touch scrolling (`overflow-x: auto`) for mobile navigation to prevent clipping under root `overflow-x: clip`.
11. **Zero Filthy Over-Shadows & Seamless Canvas Uniformity**: Muddy, diffuse, bloated drop-shadows (e.g. `shadow-2xl`, `shadow-[0_20px_50px...]`, `shadow-[0_24px_60px...]`) around cards and containers are strictly forbidden. Cards must sit flush, tactile, and architectural with razor-sharp hairline borders (`border border-border/80`), quiet planar surfaces, and at most micro-shadows (`shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]`). The entire site background is unified pure white (`#ffffff` in light mode, `#0c0c0b` in dark mode) — no section may introduce its own background band or contrasting strip.
12. **Standard Plate Padding & Spacing (`p-2 sm:p-2.5` & `gap-2 sm:gap-2.5`)**: All outer plate containers, card grids, and trays on the landing page and dashboard MUST enforce **`p-2 sm:p-2.5`** padding and **`gap-2 sm:gap-2.5`** gap. Low padding (such as `p-1.5` or `p-2` without mobile/desktop scaling) is strictly prohibited as it suffocates the inner cards and creates an inconsistent visual rhythm across sections.

---

# 2. Complete Design Token Specification

## 2.1 Surface Hierarchy & Stage Rules

### Root Stage Discipline
In the Archival Heritage edition of `oa-design`, surfaces emulate physical museum conservation mounts:
1. **The Page Body is Pure White (`#ffffff`)**: The document body (`body`) is pure white. When browser viewports perform rubber-band overscroll on macOS or iOS, exposing dark grey behind a white shell misreads as an unmounted or broken layout.
2. **The Quiet Warm Parchment Grey Stage (`--surface-2: #f7f6f3` / `--background: #f7f6f3`)**: This tone acts as:
   - The stage surface for self-contained section **Plates** on marketing and standalone views.
   - The **recessed inner inset** of squircle cards.
   - The subtle container for toolbars and floating dock pills.
3. **The Raised Card (`--surface: #ffffff`)**: Pure white cards that sit on top of the warm parchment grey plates, receiving a resting elevation shadow and hairline warm ink edge.

```css
/* Base Surface Variables: Archival Heritage System */
:root {
  --surface: #ffffff;             /* Pure white page body & raised card surfaces */
  --surface-2: #f7f6f3;           /* Quiet warm parchment grey stage plates & recessed inner containers */
  --surface-3: #ededed;           /* Flat secondary controls & hover states */
  --surface-4: #e6e6e6;           /* Active pressed controls */
  --background: #ffffff;          /* Pure white canvas background */
  --card: #ffffff;                /* Outer card frame surface */
  --popover: #ffffff;             /* Floating dropdowns & popovers */

  /* Hairline and Edge Tokens (Warm Heritage Base) */
  --edge: #262422;
  --edge-rgb: 38 36 34;
  --plate-shadow: 0 1px 2px rgb(38 36 34 / 0.05);
  --float-shadow: 0 1px 2px rgb(38 36 34 / 0.06), 0 10px 30px -6px rgb(38 36 34 / 0.12);
}

.dark {
  /* Dark Mode: Calibrated for High-Definition Tactile Contrast (Cards NEVER lost in dark mode) */
  --background: #0c0c0b;          /* Deep canvas background */
  --surface-2: #181816;           /* Visible dark stage plate / container surface */
  --surface: #262624;             /* Elevated raised card / inset resting on stage (tactile & distinct) */
  --surface-3: #30302d;           /* Subtle dark secondary controls & hover */
  --surface-4: #3a3a36;           /* Active pressed dark controls */
  --card: #1c1c1a;
  --popover: #20201e;

  --edge: #eae7e3;
  --edge-rgb: 234 231 227;
  --plate-shadow: 0 1px 2px rgb(0 0 0 / 0.50);
  --float-shadow: 0 1px 2px rgb(0 0 0 / 0.60), 0 10px 30px -6px rgb(0 0 0 / 0.80);
}

body {
  background-color: var(--background);
  color: var(--foreground);
  overflow-x: clip;
}
```

---

## 2.2 Continuous-Curvature Squircle Mathematics

### The Curvature Discontinuity Problem
Standard CSS `border-radius: 20px` joins straight lines with circular arcs. At the exact tangent point, curvature abruptly jumps from zero (straight line) to $1/r$ (arc). This creates visible visual pinching ($C^0/C^1$ continuity).

Squircles (superellipses based on Gabriel Lamé's curve $|x/a|^n + |y/b|^n = 1$ with $n \approx 4$ to $5$) ensure $C^2$ continuous curvature: curvature transitions gradually from zero along the straight edge to peak curvature at the corner vertex, eliminating optical corners.

### Mathematical Specification: CSS `shape()` 10-Point Clip-Path
For modern engines supporting the CSS `shape()` specification, continuous curvature is parameterized by `--card-clip-radius` (distance from corner where curvature begins) and `--card-clip-handle` (control point tension):

$$\text{Radius } (R) = 14\text{px} \to 20\text{px}, \quad \text{Handle } (H) = 2.25\text{px} \to 3.0\text{px}$$

Curvature analysis confirms that this Bézier approximation reduces the boundary curvature jump by **6.6× on mobile** and **7.2× on desktop** relative to standard circular fillets:

```css
.squircle {
  border-radius: 26px;
  --card-clip-radius: 14px;
  --card-clip-handle: 2.25px;

  clip-path: shape(
    from var(--card-clip-radius) 0px,
    line to calc(100% - var(--card-clip-radius)) 0px,
    curve to 100% var(--card-clip-radius)
      with calc(100% - var(--card-clip-handle)) 0px / 100% var(--card-clip-handle),
    line to 100% calc(100% - var(--card-clip-radius)),
    curve to calc(100% - var(--card-clip-radius)) 100%
      with 100% calc(100% - var(--card-clip-handle)) / calc(100% - var(--card-clip-handle)) 100%,
    line to var(--card-clip-radius) 100%,
    curve to 0px calc(100% - var(--card-clip-radius))
      with var(--card-clip-handle) 100% / 0px calc(100% - var(--card-clip-handle)),
    line to 0px var(--card-clip-radius),
    curve to var(--card-clip-radius) 0px
      with 0px var(--card-clip-handle) / var(--card-clip-handle) 0px,
    close
  );
  corner-shape: squircle;
}

@media (min-width: 640px) {
  .squircle {
    border-radius: 50px;
    --card-clip-radius: 20px;
    --card-clip-handle: 3px;
  }
}
```

### Production Progressive Enhancement Classes
To support all browser engines while preserving native CSS box shadows (which `clip-path` masks unless layered), `restoreimgpro` uses the dual-tier `@supports` architecture:

```css
/* Fallback for standard browsers: calibrated radius */
.plate-corners {
  border-radius: 20px;
}
.plate-corners-sm {
  border-radius: 13px;
}
.plate-corners-xs {
  border-radius: 10px;
}

/* Progressive continuous squircle for modern engines */
@supports (corner-shape: squircle) {
  .plate-corners-xs {
    border-radius: 22px;
    corner-shape: squircle;
  }
  .plate-corners-sm {
    border-radius: 28px;
    corner-shape: squircle;
  }
  .plate-corners {
    border-radius: 44px;
    corner-shape: squircle;
  }
}
```

---

## 2.3 The Single Ink Neutral System with Warm Heritage Bias

### Mathematical Derivation Philosophy
Rather than maintaining an ad-hoc palette of arbitrary hex codes, all neutral tones, hairlines, input borders, and hover washes are derived strictly from a single base color with a warm heritage bias:

$$\text{Neutral Token} = \text{color-mix}(\text{in srgb}, \text{var}(--\text{ink})\;\;X\%, \text{transparent})$$

The product uses an austere, fixed set of integer percentages: **4%, 5%, 10%, 12%, 14%, 16%**. If a stronger or softer boundary is needed, alter the ink percentage; never introduce an alien hue.

### Neutral Token Specifications

```css
:root {
  /* The Single Neutral Base Ink (Warm Archival Bias) */
  --ink: #262422;               /* Light theme base ink (warm umber tint) */
  --ink-strong: #141312;        /* Absolute high-contrast archival text */

  /* Mathematical Transparency Mixes */
  --border: color-mix(in srgb, var(--ink) 12%, transparent);  /* Hairline borders (12%) */
  --input:  color-mix(in srgb, var(--ink) 14%, transparent);  /* Form field borders (14%) */
  --accent: color-mix(in srgb, var(--ink) 5%, transparent);   /* Row hover wash (5%) */
  --muted:  color-mix(in srgb, var(--ink) 5%, transparent);   /* Muted container fills */

  /* The 10-Level Typography & Metadata Ink Ramp */
  --ink-2: #383533;             /* High-contrast subheadings, inline code */
  --ink-3: #4a4642;             /* Component titles, secondary text */
  --ink-4: #5c5753;             /* Default body copy, inactive nav labels */
  --ink-5: #6f6964;             /* Lead text, explanatory descriptions */
  --ink-6: #827b75;             /* TwoTone asides, metadata timestamps */
  --ink-7: #968f88;             /* Table headers, footnotes, placeholder text */
  --ink-8: #aba49c;             /* Inactive pagination, faint metadata */
  --ink-9: #c0b9b1;             /* Breadcrumb dividers '/', bullet dots '·' */
  --ink-10: #d6cfc7;            /* Minimal icons, disabled indicators */

  --muted-foreground: var(--ink-5);
  --foreground: var(--ink);
}

.dark {
  /* Dark mode: #121212 body/stage background, white cards turn to deep obsidian #080808 */
  --ink: #eae7e3;
  --ink-strong: #ffffff;
  --background: #121212;
  --surface: #080808;
  --surface-2: #121212;
  --surface-3: #181818;
  --surface-4: #222222;

  /* Rule: Hairline percentages rise by 2% on dark backgrounds */
  --border: color-mix(in srgb, var(--ink) 14%, transparent);  /* 14% on dark */
  --input:  color-mix(in srgb, var(--ink) 16%, transparent);  /* 16% on dark */
  --accent: color-mix(in srgb, var(--ink) 7%, transparent);

  /* Inverted Warm Ink Ramp */
  --ink-2: #ded9d3;
  --ink-3: #cbc4bd;
  --ink-4: #b4aca4;
  --ink-5: #9e958d;
  --ink-6: #888078;
  --ink-7: #736c64;
  --ink-8: #5f5851;
  --ink-9: #4b453e;
  --ink-10: #38332d;

  --muted-foreground: var(--ink-6);
  --foreground: var(--ink);
}
```

---

## 2.4 Typography & Unified Open Runde System

### Font Family: Open Runde Throughout
The entire site is unified under **Open Runde** (`OpenRunde, "Open Runde", Inter, sans-serif`). All other ad-hoc font families (Geist, Space Grotesk, Playfair, Inter Tight) are deleted and prohibited from headings and UI surfaces.

### Global Scale, Spacing & Hierarchy (Configured Globally in `app/globals.css`)
To maintain absolute visual consistency without needing manual overrides across dozens of components, the heading and body hierarchy is anchored in `app/globals.css`:

```css
/* h1 — Main Hero & Page Titles */
h1, .h1 {
  font-family: OpenRunde, "Open Runde", Inter, sans-serif;
  font-size: clamp(34px, 5.5vw, 60px);
  font-weight: 600;
  line-height: clamp(40px, 6vw, 68px);
  letter-spacing: clamp(-1.8px, -0.045em, -3px);
  color: #181925;
}
@media (min-width: 1024px) {
  h1, .h1 { font-size: 60px; line-height: 68px; letter-spacing: -3px; }
}

/* h2 — Section Headings (Global 36px Desktop / 28px Mobile) */
h2, .h2 {
  font-family: OpenRunde, "Open Runde", Inter, sans-serif;
  font-size: 28px;
  font-weight: 500;
  line-height: 34px;
  letter-spacing: -0.63px;
  color: var(--ink);
}
@media (min-width: 640px) {
  h2, .h2 { font-size: 36px; line-height: 44px; letter-spacing: -0.63px; }
}

/* h3 — Card & Inner Content Headings (Global 18px Desktop / 16px Mobile) */
h3, .h3 {
  font-family: OpenRunde, "Open Runde", Inter, sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 22px;
  letter-spacing: -0.015em;
  color: var(--ink);
}
@media (min-width: 640px) {
  h3, .h3 { font-size: 18px; line-height: 24px; letter-spacing: -0.015em; }
}

/* Descriptions & Lead Copy */
.description, .lead, .subheading, p.description, .section-description, .card-description {
  font-family: OpenRunde, "Open Runde", Inter, sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
  letter-spacing: -0.32px;
  color: #666666;
}

/* Body Text */
p, span.body-text, .body-text {
  font-family: OpenRunde, "Open Runde", Inter, sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 22px;
  letter-spacing: -0.32px;
  color: #666666;
}

/* Dark Mode Typography Colors */
.dark h1, .dark .h1, .dark h2, .dark .h2, .dark h3, .dark .h3 { color: #eae7e3; }
.dark body, .dark p, .dark .description, .dark .lead { color: #a8a49e; }
```

### Tabular Numerals
Mandatory `tabular-nums` class on every counter, price, timestamp, credit balance, table metric, and slider percentage.

---

## 2.4.1 Standardized Button Architecture

All buttons and link actions across the entire platform adhere strictly to two universal styles:

### 1. Primary Action Button (Cognac Bevel + 33px White Badge)
```html
<a href="/templates" class="group inline-flex h-11 select-none items-center justify-center gap-3 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#2a1408)] bg-[color-mix(in_srgb,var(--primary)_92%,#2a1408)] pl-5 pr-[5px] text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(42,20,8,0.35),0_1px_2px_rgba(42,20,8,0.14)] transition-[background-color,translate,scale] duration-150 hover:bg-primary active:translate-y-px active:scale-[0.98] outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35">
  Browse templates
  <span aria-hidden="true" class="grid shrink-0 place-items-center rounded-full bg-white text-primary shadow-[0_1px_2px_rgba(42,20,8,0.18)] size-[33px]">
    <svg ... class="size-4 transition-transform duration-200 group-hover:translate-x-0.5"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
  </span>
</a>
```

### 2. Secondary Action Button (Quiet Stage Pill)
```html
<a href="/ui" class="group inline-flex h-11 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-surface-3 px-5 text-[15px] font-medium text-ink transition-[background-color,translate,scale] duration-150 hover:bg-surface-4 active:translate-y-px active:scale-[0.98] outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35">
  Explore components
</a>
```

---

## 2.5 Single Heritage Archival Accent Token & Strict Boundaries

### The Archival Accent Palette
The single accent token reflects the prestige and timelessness of family archives:
- **Light Mode Primary Accent**: `--primary: #cd6928` (Warm Caramel Cognac / Amber)
- **Dark Mode Primary Accent**: `--primary: #e07c38` (Calibrated Warm Amber for dark mode)
- **Crafted Bevel Base**: `#2a1408` (Deep Archival Bronze)
- **Accessible Focus Ring & Warm Highlight**: `--ring: #b86d3d` (Warm Terracotta Amber)
- **Chart Line Series**: `--chart-1: #cd6928` (dark: `--chart-1: #e07c38`)

### Strict Color Constraints: Absolute Prohibition
Per the user's explicit mandate:
- **Zero Blue**: `#305dde`, `#296FF0`, `#3ba6f1`, `#1d4ed8`, `#2563eb`, `#3b82f6`, `#60a5fa`, and any blue tints are **STRICTLY PROHIBITED**.
- **Zero Purple**: `#8b5cf6`, `#7c3aed`, `#6366f1`, `#a855f7`, and any purple/violet tints are **STRICTLY PROHIBITED**.
- **Zero Pink**: `#ec4899`, `#f43f5e`, `#fb7185`, `#db2777`, and any pink/rose tints are **STRICTLY PROHIBITED**.
- **Zero Combinations**: Gradients combining purple/pink, blue/purple, or blue/cyan are **STRICTLY PROHIBITED**.

### Scope Boundaries Matrix

| Context | Allowed / Forbidden | Exact Rule |
|---|---|---|
| **Primary Action Button** | **ALLOWED (Max 1 per view)** | Reserved for the single primary purpose of a view ("Restore photograph", "Get all-access archival pass"). |
| **Primary Chart Line** | **ALLOWED** | The main series line or metric bar in charts (`--chart-1: #a35824`). |
| **Accessible Focus Rings** | **ALLOWED** | `focus-visible:ring-[3px] focus-visible:ring-[#c67d3e]/40`. |
| **Recommended Pricing Border**| **ALLOWED** | Hairline border highlight (`border-primary`) on the recommended pricing card (scale transforms forbidden). |
| **Secondary Controls** | **FORBIDDEN** | Must use flat warm grey `--surface-3` with no border. |
| **Headings & Titles** | **FORBIDDEN** | Headings use `text-ink` and `text-ink-6`, never the accent hue. |
| **Card & Section Fills** | **FORBIDDEN** | Surfaces are white (`--surface`) or quiet parchment grey (`--surface-2`). |
| **Inline Body Links** | **FORBIDDEN** | Inline links are foreground ink with a dashed hairline underline (`text-ink underline decoration-edge/25 decoration-dashed underline-offset-4`). Accents are for primary actions, not words. |
| **Badges & Notice Strips** | **FORBIDDEN** | Standing status dots use semantic colors; card fills remain neutral white. |

> **The Three Places Rule**: "If a screen has the accent token in three places, remove two."

### Status Indicator Discipline
Semantic colors (destructive, success, warning, info) are strictly restricted to **8px indicator dots** and **text tints**:
```css
/* Semantic Tints (Never large fills, strictly contextual) */
--success: oklch(0.596 0.145 163.225);                /* emerald-600: Restored / Complete */
--success-text: oklch(0.508 0.118 165.612);           /* emerald-700 */
--warning: oklch(0.769 0.188 70.08);                  /* warm amber-500: Low credits */
--warning-text: oklch(0.555 0.163 48.998);            /* amber-700 */
--destructive: oklch(0.58 0.20 28.5);                 /* vintage rust/crimson: Delete / Error */
--destructive-text: oklch(0.48 0.18 28.5);            /* deep rust */
--info: #a35824;                                      /* warm cognac: Processing / Info (NO blue/purple) */
```

---

## 2.6 Action Pills & Kinetic Physical Press

### Pill Geometry & Kinetic Depression Physics
All clickable controls are **pills** (`rounded-full`). The signature physical interaction:

$$\text{Active State} \implies \text{active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none}$$

This subtle 1px downward translation and 2% scale contraction is the **only geometric transformation a pointer ever induces** in `oa-design`. Cards and table rows respond strictly with color washes, never lifting, expanding, or scaling. Under reduced-motion settings, the geometric depression is disabled, relying solely on background wash for accessibility.

### Pill Button Hierarchy (Heritage Archival Edition)
1. **Primary Action Pill (`PRIMARY`)**:
   Crafted with a warm burnt umber bevel border (`#4a240d`), subtle internal highlights, and an embedded circular `<ArrowChip />` whose arrow slides forward 2px on hover:
   ```typescript
   export const PRIMARY = `group inline-flex h-11 select-none items-center justify-center gap-3 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#4a240d)] bg-[color-mix(in_srgb,var(--primary)_92%,#4a240d)] pl-5 pr-[5px] text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(74,36,13,0.35),0_1px_2px_rgba(74,36,13,0.18)] transition-[background-color,translate,scale] duration-150 hover:bg-primary active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none outline-none focus-visible:ring-[3px] focus-visible:ring-[#c67d3e]/40`;
   ```

2. **Secondary Workhorse Pill (`SECONDARY`)**:
   Flat warm grey `--surface-3` with transparent border:
   ```typescript
   export const SECONDARY = `inline-flex h-11 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full border border-transparent bg-surface-3 px-5 text-[15px] font-medium text-ink transition-[background-color,translate,scale] duration-150 hover:bg-surface-4 active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none outline-none focus-visible:ring-[3px] focus-visible:ring-[#c67d3e]/40`;
   ```

3. **On-Plate Secondary Pill (`ON_PLATE`)**:
   When a secondary button sits on a parchment plate, flat grey loses contrast. It becomes a white card pill with hairline shadow:
   ```typescript
   export const ON_PLATE = `inline-flex h-11 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full bg-surface px-5 text-[15px] font-medium text-ink shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.07)] transition-[background-color,translate,scale] duration-150 hover:bg-surface-3 active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none outline-none focus-visible:ring-[3px] focus-visible:ring-[#c67d3e]/40`;
   ```

4. **Filter Chip Pill (`CHIP`)**:
   Compact tag or restoration mode selector pill (`h-9 px-4 text-[14px] font-medium rounded-full`). Selected: `bg-ink text-surface`; Unselected: `bg-surface-2 text-ink-4 hover:bg-surface-3`.

5. **Honest Loading State**:
   When an action is pending:
   - The button **keeps its exact label text** (never replaced with "Loading...").
   - A 14px ring spinner mounts beside the text.
   - Button width remains invariant; layout never jumps.

---

## 2.7 The Seven Named Springs & Motion Vocabulary

All motion is governed by a strict vocabulary of **7 named springs**. No arbitrary easing curves or uncalibrated keyframes are permitted.

### The Authoritative 7 Named Springs

| # | Spring Name | Stiffness ($k$) | Damping ($c$) | Mass ($m$) | Natural Freq ($\omega_0$) | Damping Ratio ($\zeta$) | Mathematical Classification & Dynamics | Primary Designated Usage Contexts |
|---|---|---|---|---|---|---|---|---|
| 1 | **`PANEL`** | **550** | **38** | 1.0 | 23.45 rad/s | **0.8102** | Underdamped (1.30% overshoot, $t_{\text{settle,2\%}} = 163.5\text{ ms}$) | Dropdowns, context menus, select switchers, toggles, sheets. Enters in place from `y: -4, scale: 0.98`. |
| 2 | **`LAYOUT`** | **550** | **40** | 1.0 | 23.45 rad/s | **0.8528** | **Quasi-critically damped** (underdamped, $0.59\%$ overshoot, $t_p = 256.5\text{ ms}$, $t_{\text{settle,2\%}} = 179.6\text{ ms}$) | Measured height/width transitions, traveling active pill highlights, tab sliding markers. Settle feels instantaneous with zero perceptual bounce. |
| 3 | **`POP`** | **400** | **26** | 1.0 | 20.00 rad/s | **0.6500** | Underdamped (6.81% overshoot, $t_{\text{settle,2\%}} = 300.2\text{ ms}$) | Modal and dialog entrances. Transitions from `scale: 0.96, y: 8` with low-opacity backdrop. |
| 4 | **`POP_EXIT`** | **380** | **28** | 1.0 | 19.49 rad/s | **0.7182** | Moderately underdamped (3.91% overshoot, 5% visual threshold: $152.6\text{ ms}$, 39% faster than POP entrance) | Modal and dialog dismissals. Softer, faster exit damping that clears the viewport cleanly. |
| 5 | **`BANNER`** | **400** | **30** | 1.0 | 20.00 rad/s | **0.7500** | Underdamped (2.84% overshoot, $t_{\text{settle,2\%}} = 287.0\text{ ms}$) | Floating top pills, global archival status banners entering from `y: -8` fixed at `top-16`. |
| 6 | **`FLICK`** | **900** | **50** | 1.0 | 30.00 rad/s | **0.8333** | High-velocity quasi-critical (0.88% overshoot, $t_{\text{settle,2\%}} = 134.4\text{ ms}$) | Micro-interactions: 16px chevron flip, disclosure icon rotation, glyph swaps. High initial velocity. |
| 7 | **`CHART`** | **300** | **28** | 1.0 | 17.32 rad/s | **0.8083** | Underdamped (1.34% overshoot, $t_{\text{settle,2\%}} = 220.5\text{ ms}$) | Chart tooltips, comparison slider pins, live odometer counters. Light tracking spring. |

### Mathematical Clarification on `LAYOUT` Damping ($\zeta = 0.8528$)
Analytical ODE evaluation ($m \ddot{x} + c \dot{x} + k x = 0$) demonstrates:
- Critical damping strictly requires $\zeta = 1.0$, which corresponds to $c_{\text{crit}} = 2\sqrt{km} = 2\sqrt{550} = 46.90\text{ Ns/m}$.
- With $k = 550$ and $c = 40$, the damping ratio is $\zeta = 40 / 46.90 = \mathbf{0.8528}$.
- This system is technically **underdamped**, but produces an analytical overshoot of merely **$0.59\%$** (less than $0.6$ pixels on a 100px move). It settles to within $5\%$ in $157.6\text{ ms}$ and $2\%$ in $179.6\text{ ms}$.
- This **quasi-critically damped** tuning was deliberately chosen over true critical damping ($\zeta = 1.0$): it avoids the sluggish tail-end crawl of overdamped movement while keeping overshoot completely imperceptible to human visual perception.

### Motion Signatures
- **Enter/Exit Asymmetry**: Exits are universally faster than entrances (0.10s exit vs 0.16s entrance).
- **Focus Blur Arrival**: Data arrives by blur-to-sharp mounting, never pop or skeleton flash:
  ```css
  @keyframes oa-arrive {
    from { opacity: 0.4; filter: blur(4px); }
    to   { opacity: 1.0; filter: blur(0); }
  }
  .oa-arrive {
    animation: oa-arrive 0.3s ease-out;
  }
  ```
- **Odd/Even Toast Twinning**: Toast alerts implement duplicate `odd` and `even` keyframe animations so repeated alerts restart reliably when triggered in rapid succession.

---

## 2.8 Viewport Responsiveness, Kinetic Accessibility & Mobile Navigation

### Root Overflow Discipline vs. Mobile Navigation
The design system enforces `overflow-x: clip;` on `body` to prevent horizontal drift and unwanted side-scrolling during spring animations. However, mobile viewports (375px to 768px) require specialized layout handling for top navigation, tab bars, and the floating dock:
1. **Horizontal Touch Scrolling for Tab Strips**:
   Any horizontal collection of tabs (such as the landing navigation tabs, category chips, or workspace tools) must never be clipped. They must declare:
   ```css
   .nav-tabs-scroll {
     display: flex;
     overflow-x: auto;
     -webkit-overflow-scrolling: touch;
     scrollbar-width: none;
     max-width: 100vw;
     padding: 4px 16px;
   }
   .nav-tabs-scroll::-webkit-scrollbar {
     display: none;
   }
   ```
2. **Mobile Floating Dock Ergonomics**:
   On mobile viewports ($\le 640\text{px}$), the bottom navigation dock collapses label text, rendering iconic pills with 44px minimum touch targets, positioned safely above the iOS home indicator (`bottom-[max(1rem,env(safe-area-inset-bottom))]`).
3. **Kinetic Press WCAG 2.3.3 Accessibility**:
   All interactive pills implement `motion-reduce:active:transform-none`. When a user requests reduced motion, tactile pointer depression transitions smoothly via background ink washes without inducing physical scale or translation.

---

# 3. Plates Layout System & Structural Primitives

## 3.1 Semantic Plates Architecture

In the Plates theme, sections are not delimited by rules, borders, or alternating full-width background bands. Instead, the interface is organized into **Plates**:
- A **Plate** is a continuous-curvature squircle surface (`bg-surface-2 plate-corners`, no border).
- Things shown on a plate sit on **White Raised Cards** (`bg-surface plate-corners-sm shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]`).
- Elements inside plates are spaced strictly by parent layout gaps (`gap-3 sm:gap-4 lg:gap-6`), never individual margins.

## 3.2 The Single Divider Rule
The white page background showing between plates is the **only divider**. 
- On marketing and landing pages: `gap-28 sm:gap-40` between major plates.
- On dashboard and tool pages: `gap-6` between functional plates.
- Full-bleed horizontal rules (`<hr>`), bottom borders (`border-b`), and decorative section dividers are completely eliminated.

## 3.3 Standard Plate Padding & Spacing Rule (`p-2 sm:p-2.5` & `gap-2 sm:gap-2.5`)

Every plate container, section card block, and tray MUST enforce standardized padding and gap rules for consistent border reveal and squircle rhythm:
- **Mandatory Plate Padding**: `p-2 sm:p-2.5` (8px on mobile, 10px on desktop).
- **Mandatory Plate Grid Gap**: `gap-2 sm:gap-2.5` (8px on mobile, 10px on desktop).
- **Strict Prohibition**: Containers using `p-1.5` or `gap-1.5` are forbidden because they create choked, cramped margins around raised cards. Containers using `p-2` without `sm:p-2.5` are forbidden.
- **Inner Raised Card Inset**: Always `plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]`.
- **Inner Content Padding**: `p-4 sm:p-5` or `p-5 sm:p-6` inside the raised card or text area.

## 3.4 The Two-Card Layer vs. Discrete Gray Card Law (Card Typology)

Never mindlessly force a "two-card layered plate" (an outer gray plate wrapping white cards) everywhere. A thoughtful, professional UI/UX designer applies card hierarchy strictly based on content purpose:

1. **When to use the Two-Card Layer (`plate-corners bg-surface-2 p-2 sm:p-2.5` + inner `plate-corners-sm bg-surface`)**:
   - **ONLY when there is an actual visual artifact or running interactive piece of product to stage**:
     - Comparison sliders (`Showcase`).
     - Real-time video player / hug demo (`NostalgicHug`).
     - Motion animation previews (`PhotoAnimation`).
     - Interactive step simulations (`HowItWorks`).
     - Visual restoration micro-apps (`Benefits`).
   - In these cases, the white raised card (`bg-surface`) functions as the architectural **mount/screen/viewport**, and the outer tray (`bg-surface-2`) grounds it.

2. **When to use Discrete Gray Cards (`plate-corners border border-edge/[0.06] bg-surface-2 p-6 sm:p-7 hover:bg-surface-3`)**:
   - **For ALL content-driven, informational, guarantee, pricing, feature directory, and cross-sell card grids**:
     - Guarantee & promise cards (`Guarantees`).
     - Pricing plan cards (`PricingPlans`).
     - Feature directory credit cards (`FeatureDirectory`).
     - Product cross-sell link cards (`ProductCrossSell`).
     - FAQ accordion items (`FAQ`).
   - These cards sit directly on the pure white canvas with `gap-3 sm:gap-4`.
   - **Strict Prohibition**: Wrapping a grid of text/link cards in an outer gray tray with nested white boxes inside is strictly forbidden. It creates a repetitive, cluttered "card-in-a-card" look that suffocates the layout and destroys visual breathing room.

## 3.5 Core Structural Primitives (`src/components/site/plates.tsx`)

Below is the production specification for the foundational layout primitives module in the Archival Heritage palette:

```typescript
import React from 'react';
import { ArrowRight } from 'lucide-react';

/** The column pages share, so edges line up from section to section. */
export const COLUMN = 'mx-auto w-full max-w-[1200px] px-4 sm:px-6';

/** The theme's one surface: quiet warm parchment grey on the white page, no border. */
export const PLATE = 'plate-corners bg-surface-2';

/** A white card resting on a plate: where a photograph or running piece of product sits. */
export const RAISED = 'plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]';

/** Focus outline ring for all interactive elements (Warm Amber) */
export const FOCUS = 'outline-none focus-visible:ring-[3px] focus-visible:ring-[#c67d3e]/40';

/* --- Typographic Primitives (Ceiling <= 500) --- */

/** Page titles (workspace, archive, dashboard…), smaller than the home page hero. */
export const H1 = 'text-balance text-[clamp(34px,5vw,54px)] font-medium leading-[1.06] tracking-[-0.04em] text-ink';

/** Section headings, one size everywhere below a page title. */
export const H2 = 'text-balance text-[clamp(31px,4.3vw,46px)] font-medium leading-[1.08] tracking-[-0.035em] text-ink';

/** Headings inside a page body (docs, articles, guides), where a section heading would shout. */
export const H2_SMALL = 'text-balance text-[24px] font-medium leading-[1.2] tracking-[-0.025em] text-ink sm:text-[26px]';

/** Explanatory sub-headings and intros */
export const LEAD = 'text-pretty text-[17px] leading-[1.6] text-ink-5 sm:text-[18px]';

/** Titles inside a section (a step, a restoration plan, a card) and the text under them. */
export const H3 = 'text-[17px] font-medium tracking-[-0.015em] text-ink';
export const BODY = 'text-pretty text-[15.5px] leading-[1.6] text-ink-5';

/** Small caps, only where a group genuinely needs naming. */
export const EYEBROW = 'text-[11.5px] font-medium uppercase tracking-[0.14em] text-ink-6';

/* --- TwoTone Heading Component --- */
export function TwoTone({ title }: { title: readonly [string, string] }) {
  return (
    <>
      {title[0]} <span className="text-ink-6">{title[1]}</span>
    </>
  );
}

/* --- Action Pills (Heritage Archival Palette) --- */

/** The one accent: a pressed warm cognac pill, for the action a page exists for. */
export const PRIMARY = `group inline-flex h-11 select-none items-center justify-center gap-3 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#4a240d)] bg-[color-mix(in_srgb,var(--primary)_92%,#4a240d)] pl-5 pr-[5px] text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(74,36,13,0.35),0_1px_2px_rgba(74,36,13,0.18)] transition-[background-color,translate,scale] duration-150 hover:bg-primary active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none ${FOCUS}`;

export const PRIMARY_SM = `group inline-flex h-9 select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#4a240d)] bg-[color-mix(in_srgb,var(--primary)_92%,#4a240d)] pl-4 pr-1 text-[14px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(74,36,13,0.35),0_1px_2px_rgba(74,36,13,0.18)] transition-[background-color,translate,scale] duration-150 hover:bg-primary active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none ${FOCUS}`;

/** Flat warm grey secondary button for actions on the white page. */
export const SECONDARY = `inline-flex h-11 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full border border-transparent bg-surface-3 px-5 text-[15px] font-medium text-ink transition-[background-color,translate,scale] duration-150 hover:bg-surface-4 active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none ${FOCUS}`;

/** White card pill for secondary actions resting on a parchment grey plate. */
export const ON_PLATE = `inline-flex h-11 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full bg-surface px-5 text-[15px] font-medium text-ink shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.07)] transition-[background-color,translate,scale] duration-150 hover:bg-surface-3 active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none ${FOCUS}`;

/** Circular white chip housing the animated forward arrow in warm cognac. */
export function ArrowChip({ small = false, icon: Icon = ArrowRight }: { small?: boolean; icon?: React.ComponentType<{ className?: string; strokeWidth?: number }> }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-white text-primary shadow-[0_1px_2px_rgba(74,36,13,0.18)] ${small ? 'size-7' : 'size-[33px]'}`}
    >
      <Icon className={`transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none ${small ? 'size-3.5' : 'size-4'}`} strokeWidth={2} />
    </span>
  );
}

/** Form input capsule with warm heritage focus highlight */
export const FIELD = `h-10 w-full rounded-full bg-surface-2 px-4 text-[14.5px] text-ink placeholder:text-ink-7 hover:bg-surface-3 focus:bg-surface focus:shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.12),0_0_0_4px_color-mix(in_srgb,var(--primary)_18%,transparent)] transition-all ${FOCUS}`;

/** Inline body text links (ink with dashed hairline underline) */
export const INLINE_LINK = 'font-medium text-ink underline decoration-edge/25 decoration-dashed underline-offset-4 transition-colors hover:decoration-edge/60';
```

---

# 4. Deep Dive into the Premium Card Layout (User Priority)

The user specifically prioritized the **OA Premium Card Layout**:
> *"how a card will loook like , because I see oa-design has a premium crad layout...."*

In conventional dashboard grids, cards expand unpredictably as content loads or list lengths vary, causing broken grid baselines and ragged alignment. The OA Premium Card solves this through an architectural two-layer sandwich with a **strictly invariant fixed height**.

## 4.1 The Master Anatomy & Structural Diagram

```
┌────────────────────────────────────────────────────────────────────────┐
│ OUTER SQUIRCLE FRAME (bg-surface-2 plate-corners, p-1 / p-1.5)         │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ HEADER STRIP (pb-2 pl-3.5 pr-2 pt-1.5, flex justify-between)       │ │
│ │ [16px Muted Icon] [Title: text-[13.5px] font-medium text-ink]      │ │
│ │                                                ["See all ›" Pill]  │ │
│ └────────────────────────────────────────────────────────────────────┘ │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ RECESSED INNER SQUIRCLE (bg-surface plate-corners-sm, shadow)      │ │
│ │ STRICT FIXED HEIGHT: h-44 (176px = five 32px rows + py-2)          │ │
│ │ ┌────────────────────────────────────────────────────────────────┐ │ │
│ │ │ Row 1 (32px): full-bleed hover wash, tabular numeral           │ │ │
│ │ ├────────────────────────────────────────────────────────────────┤ │ │
│ │ │ Row 2 (32px): full-bleed hover wash, tabular numeral           │ │ │
│ │ ├────────────────────────────────────────────────────────────────┤ │ │
│ │ │ Row 3 (32px): full-bleed hover wash, tabular numeral           │ │ │
│ │ ├────────────────────────────────────────────────────────────────┤ │ │
│ │ │ Row 4 (32px): full-bleed hover wash, tabular numeral           │ │ │
│ │ ├────────────────────────────────────────────────────────────────┤ │ │
│ │ │ Row 5 (32px): full-bleed hover wash, tabular numeral           │ │ │
│ │ └────────────────────────────────────────────────────────────────┘ │ │
│ │                                    [Bobbing Chevron Chip (24px)] ⌄ │ │
│ └────────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────┘
```

## 4.2 Header Strip & Action Micro-Interactions
- **Outer Frame**: `plate-corners bg-surface-2 p-1.5 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]`.
- **Header Geometry**: `flex items-center justify-between pb-2 pl-3.5 pr-2 pt-1.5`.
- **Title Lockup**: 16px icon (`size-4 text-ink-6`) + title (`text-[13.5px] font-medium tracking-[-0.01em] text-ink`).
- **"See all ›" Action Pill**: Small pill action (`h-6 rounded-full px-2 text-[12px] text-ink-6 hover:bg-edge/[0.05] hover:text-ink`). On hover, the arrow translates 2px forward (`group-hover/link:translate-x-0.5`).

## 4.3 Recessed Inset with Strict Fixed Height (`h-44`)
- **Surface**: Pure white raised surface (`bg-surface plate-corners-sm shadow-[inset_0_0_0_1px_rgb(var(--edge-rgb)/0.06)]`).
- **Strict Fixed Height**: Exactly `h-44` (11rem = 176px). This accommodates exactly **five 32px data rows plus 8px top/bottom padding (`py-1`)**.
- **Invariance Rule**: Cards in multi-column dashboard grids **never expand with data**. If a card holds 2 items or 50 items, its height remains exactly 176px, guaranteeing that all cards in a grid row maintain an identical baseline across all viewport sizes.
- **Internal Scroll**: When items exceed 5, the inset scrolls internally with hidden scrollbars (`[scrollbar-width:none] [&::-webkit-scrollbar]:hidden`).

## 4.4 Bobbing Chevron Overflow Indicator
- When content overflows the visible 5 rows, a 24px circular indicator chip appears in the bottom-right corner.
- **Chip Appearance**: `size-6 rounded-full bg-surface-2 text-ink-6 shadow-[0_1px_2px_rgba(0,0,0,0.12),0_0_0_1px_rgb(var(--edge-rgb)/0.08)]`.
- **Continuous Ambient Bob**: Translates vertically `y: [0, 2.5, 0]` on a 1.4s `easeInOut` infinite loop.
- **Scroll-End Dismissal**: As the user scrolls to the bottom of the list, the chevron chip transitions out (`opacity: 0, scale: 0.75` over 0.18s) to ensure numeric values on the final row are never obscured.

## 4.5 Full-Bleed 32px Data Rows & Tabular Numerals
- **Row Height**: Exactly 32px (`h-8`).
- **Padding**: `px-3.5`.
- **Full-Bleed Hover Wash**: `hover:bg-edge/[0.04]` clips cleanly to the inner squircle corners at the top and bottom.
- **Typography**: Label in `truncate font-medium text-ink text-[13px]`; value in `font-mono text-[12px] tabular-nums text-ink-6`.

## 4.6 Production-Grade Component Code (`PremiumCard.tsx`)

```tsx
import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown, ArrowRight, Layers } from 'lucide-react';

export interface PremiumCardRowItem {
  id: string;
  label: string;
  detail?: string;
  value: string;
  statusDot?: 'success' | 'warning' | 'info' | 'neutral';
  onClick?: () => void;
}

export interface PremiumCardProps {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  seeAllHref?: string;
  onSeeAll?: () => void;
  countBadge?: string | number;
  items: PremiumCardRowItem[];
  emptyMessage?: string;
}

export function PremiumCard({
  icon: Icon = Layers,
  title,
  seeAllHref,
  onSeeAll,
  countBadge,
  items,
  emptyMessage = 'No historical photographs recorded',
}: PremiumCardProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const hasMore = el.scrollHeight - el.scrollTop - el.clientHeight > 8;
    setCanScrollDown(hasMore);
  };

  useEffect(() => {
    checkScroll();
  }, [items]);

  return (
    <article className="plate-corners group flex flex-col bg-surface-2 p-1.5 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
      {/* Header Strip */}
      <header className="flex items-center justify-between pb-2 pl-3.5 pr-2 pt-1.5">
        <div className="flex items-center gap-2">
          <Icon className="size-4 text-ink-6" />
          <h3 className="text-[13.5px] font-medium tracking-[-0.01em] text-ink">{title}</h3>
          {countBadge !== undefined && (
            <span className="rounded-full bg-edge/[0.06] px-2 py-0.5 text-[11px] font-medium text-ink-6 tabular-nums">
              {countBadge}
            </span>
          )}
        </div>
        {seeAllHref ? (
          <Link
            href={seeAllHref}
            className="group/link inline-flex h-6 items-center gap-1 rounded-full px-2 text-[12px] text-ink-6 transition-colors hover:bg-edge/[0.05] hover:text-ink"
          >
            See all
            <ArrowRight className="size-3 transition-transform duration-200 group-hover/link:translate-x-0.5" />
          </Link>
        ) : onSeeAll ? (
          <button
            type="button"
            onClick={onSeeAll}
            className="group/link inline-flex h-6 items-center gap-1 rounded-full px-2 text-[12px] text-ink-6 transition-colors hover:bg-edge/[0.05] hover:text-ink"
          >
            See all
            <ArrowRight className="size-3 transition-transform duration-200 group-hover/link:translate-x-0.5" />
          </button>
        ) : null}
      </header>

      {/* Recessed Inner Squircle Container with Strict Fixed Height */}
      <div className="relative">
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="plate-corners-sm relative h-44 overflow-y-auto bg-surface shadow-[inset_0_0_0_1px_rgb(var(--edge-rgb)/0.06)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.length === 0 ? (
            <div className="flex h-full items-center justify-center p-4 text-[13px] text-ink-6">
              {emptyMessage}
            </div>
          ) : (
            <ul className="divide-y divide-edge/[0.04] py-1">
              {items.map((item) => (
                <li
                  key={item.id}
                  onClick={item.onClick}
                  className={`flex h-8 items-center justify-between px-3.5 text-[13px] transition-colors duration-150 hover:bg-edge/[0.04] ${
                    item.onClick ? 'cursor-pointer' : ''
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {item.statusDot && (
                      <span
                        className={`size-2 shrink-0 rounded-full ${
                          item.statusDot === 'success'
                            ? 'bg-emerald-600'
                            : item.statusDot === 'warning'
                            ? 'bg-amber-600'
                            : item.statusDot === 'info'
                            ? 'bg-primary' /* Warm Cognac (#a35824), never blue/purple */
                            : 'bg-ink-8'
                        }`}
                      />
                    )}
                    <span className="truncate font-medium text-ink">{item.label}</span>
                    {item.detail && <span className="truncate text-ink-6 text-[12px]">{item.detail}</span>}
                  </div>
                  <span className="ml-2 shrink-0 font-mono text-[12px] tabular-nums text-ink-6">
                    {item.value}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 24px Bobbing Chevron Overflow Indicator */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-2 right-2 flex size-6 items-center justify-center rounded-full bg-surface-2 text-ink-6 shadow-[0_1px_2px_rgba(38,36,34,0.12),0_0_0_1px_rgb(var(--edge-rgb)/0.08)] transition-all duration-200 ${
            canScrollDown ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
        >
          <ChevronDown className="size-3.5 animate-[bounce_1.4s_ease-in-out_infinite]" />
        </div>
      </div>
    </article>
  );
}
```

---

# 5. Specifications for All 5 Core Views with Before vs After Comparisons

## 5.1 View 1: Landing Page

### Structural Transformation
- **Header**: Replace fixed navbar with **Header Morph** (transparent bar morphing on scroll into a floating glass squircle pill `max-w-2xl` with `backdrop-blur-xl`, `border-[#8f8f8f]/30`, and travelling hover highlight). Navigation tabs support smooth horizontal touch scroll on mobile devices without clipping.
- **Hero Section**: Replace heavy `font-[850]` headline and orange pills with centered two-tone title:
  - `TwoTone`: `['Preserve your family heritage.', 'One photograph at a time.']`
  - Action row: `PRIMARY` warm cognac pill with `<ArrowChip />` ("Restore family archive") + `SECONDARY` flat warm grey pill ("Explore historical gallery").
- **How It Works Plate**: Replace `#E6E6E6` container with `PLATE` (`bg-surface-2 plate-corners`, `--surface-2: #f7f6f3`) holding 3 white raised cards (`RAISED`), tabular step indicators ("01", "02", "03"), and weights strictly $\le 500$.
- **Showcase Plate**: Interactive split-comparison squircle canvas with fine 1px hairline divider, damage category chips (`CHIP`), and zoom percentage meter in `tabular-nums`.
- **Benefits Plate**: 4-column squircle grid of feature cards, micro-animations, quiet text tints, no colored badges.

### Component-Level Before vs After Comparison (Landing How It Works Card)

| Dimension | Before (Current Legacy Implementation) | After (oa-design Archival Heritage Implementation) |
|---|---|---|
| **File Location** | `components/landing/HowItWorks.tsx:173` | `components/site/plates.tsx` (`HowItWorksPlate.tsx`) |
| **Section Surface** | `bg-brand-surface p-2 rounded-[1.8rem]` (`#E6E6E6`) | `plate-corners bg-surface-2 p-6 sm:p-8` (quiet warm parchment grey `#f7f6f3`, continuous squircle) |
| **Card Frame** | `bg-white rounded-[1.5rem] p-8 min-h-[420px]` | `plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] p-6` |
| **Step Number** | `font-[800] text-gray-100 text-6xl` | `text-[12px] font-mono tabular-nums text-ink-6 tracking-widest uppercase` ("01") |
| **Heading** | `font-bold text-2xl text-brand-black` | `H3`: `text-[17px] font-medium tracking-[-0.015em] text-ink` |
| **Body Copy** | `font-medium text-sm text-gray-500 leading-relaxed` | `BODY`: `text-pretty text-[15.5px] leading-[1.6] text-ink-5` |
| **Hover Physics** | `group-hover:translate-y-[-5px] transition-transform` | Zero card lifting. Subtle row/border wash: `transition-colors duration-150` |
| **Action Pill** | Orange rectangular button `bg-[#FF4D00]` | `PRIMARY` warm cognac pill with `<ArrowChip />` or `ON_PLATE` white pill |

---

## 5.2 View 2: Image Restoration Workspace

### Structural Transformation
- **Layout Shell**: Centered workspace (`max-w-[1200px] mx-auto px-4 py-8`) framed by quiet warm parchment grey stage.
- **Canvas Stage**: White raised squircle canvas (`plate-corners-sm bg-surface shadow-sm`) providing archival conservation focus for user photographs.
- **Comparison Slider (`ImageComparison`)**:
  - Eliminate multi-colored sparkles, cyan/indigo particle clouds (`SparklesCore`), and gradient overlays.
  - Fine 1px warm white hairline divider with central 28px grab capsule (`rounded-full bg-surface shadow-[0_1px_4px_rgba(0,0,0,0.18)]`).
  - Minimal floating chips for "Original Print" and "Archival Restoration" (`bg-surface/90 backdrop-blur px-2.5 py-1 text-[11px] font-medium text-ink-6 rounded-full`).
- **Floating Toolbar**: Fixed bottom-center floating pill dock (`rounded-full bg-ink/90 text-surface backdrop-blur-xl shadow-lg p-1.5 flex items-center gap-2`):
  - Zoom level pill with `tabular-nums` ("100%").
  - Mode switcher chips ("Split", "Overlay", "Side-by-side").
  - Primary Action: `PRIMARY_SM` warm cognac pill with `<ArrowChip />` ("Export Archival TIFF").
- **Batch Queue Sidebar**: Clean squircle plate holding thumbnail cards with 8px status dots (Restoring: 14px ring spinner in warm cognac; Done: emerald dot).

### Component-Level Before vs After Comparison (Restoration Workspace Slider)

| Dimension | Before (Current Legacy Implementation) | After (oa-design Archival Heritage Implementation) |
|---|---|---|
| **File Location** | `components/image-comparison.tsx:112` | `components/workspace/SquircleComparison.tsx` |
| **Canvas Container** | `rounded-xl border border-gray-200/50 bg-[#f7f5f1]` | `plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] overflow-hidden` |
| **Split Divider** | `bg-gradient-to-b from-transparent via-indigo-500 to-transparent` with multi-color particle cloud | Crisp 1px hairline `bg-white/80 shadow-[0_0_8px_rgba(0,0,0,0.3)]` with 28px white grab capsule |
| **Labels** | Heavy black boxes `bg-black/80 rounded font-medium` | Quiet floating pills `bg-surface/90 text-ink-6 text-[11px] font-medium rounded-full backdrop-blur-sm` |
| **Action Toolbar** | Row of 4 large buttons (`bg-black`, `bg-blue-600`, `border-gray-200`) | Centered floating squircle pill bar; single `PRIMARY` warm cognac pill with `<ArrowChip />` for export |
| **Font Weights** | `font-bold` and `font-semibold` on all buttons | Strictly $\le 500$ (`font-medium`); file metadata in `tabular-nums` |

---

## 5.3 View 3: User Dashboard & Navigation Dock

### Structural Transformation
- **No Heavy Sidebar**: Replace the standard 250px left sidebar with `AccountShell`:
  - Centered workspace container: `mx-auto flex w-full max-w-[1080px] flex-col gap-6 px-4 pb-36 pt-6 sm:gap-8 sm:px-6 sm:pt-10`.
  - Deep bottom margin (`pb-36`) guarantees content is never obscured by the dock.
- **The Floating Dock (`AccountDock.tsx`)**:
  - Positioned in natural thumb's reach: `fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex justify-center`.
  - Warm charcoal glass squircle pill: `rounded-[26px] bg-[#24211e]/95 backdrop-blur-xl shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_14px_36px_-8px_rgba(0,0,0,0.5)]`.
  - Active tab expands label smoothly via CSS grid (`grid-template-columns: 1fr` over 420ms).
  - Two Faces: Clicking the avatar eases the dock width into the user profile/account panel.
- **4-Column Stats Band**: Grouped squircle plate (`plate-corners bg-surface-2 p-1.5 grid grid-cols-2 sm:grid-cols-4 gap-1.5`):
  - Photos Restored, Archival Credits, Scan Resolution, Family Vault Tier.
  - Tabular numerals, clean secondary labels (`text-ink-6`), no loud amber boxes.
- **Squircle Tool Cards**: 8 tool bento cards redesigned into uniform **OA Premium Cards** with 4:3 preview insets, credit costs in `tabular-nums`, and weights $\le 500$.
- **Restoration History**: Dividerless table with hairline dividers (`divide-y divide-edge/[0.06]`), 8px emerald status dots, right-aligned tabular timestamps, and zero vertical lines.

### Component-Level Before vs After Comparison (Dashboard Tool Card)

| Dimension | Before (Current Legacy Implementation) | After (oa-design Archival Heritage Implementation) |
|---|---|---|
| **File Location** | `components/main-dashboard-client.tsx:45` | `components/dashboard/ToolSquircleCard.tsx` |
| **Card Frame** | `bg-white rounded-[1.5rem] p-5 hover:scale-[1.01]` | `plate-corners bg-surface-2 p-1.5 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]` |
| **Inner Inset** | Direct child elements; arbitrary height | `plate-corners-sm bg-surface p-3 h-44 overflow-hidden relative` |
| **Title & Eyebrow**| `font-bold text-2xl sm:text-4xl text-[#111111]` | Header strip: `text-[13.5px] font-medium text-ink` with 16px icon |
| **Badges** | Gold "PRO" badge + pulsing orange dot "1 CREDIT" | Quiet pill chip in header: `rounded-full bg-edge/[0.06] px-2 py-0.5 text-[11px] tabular-nums text-ink-6` ("1 credit") |
| **Hover State** | Card lifts and scales `hover:scale-[1.01]` | Zero card scaling. Arrow icon in link translates 2px forward: `group-hover:translate-x-0.5` |
| **Action Link** | Orange text `text-[#FF4D00] font-bold` | Neutral ink action pill: `text-ink-6 hover:text-ink text-[12px]` |

---

## 5.4 View 4: Pricing Table

### Structural Transformation
- **3-Tier Squircle Plates**: Heritage Starter, Family Archivist (Recommended), Multi-Generational Vault.
- **Single Warm Cognac Accent Hairline**:
  - The recommended tier (Family Archivist) is highlighted by a crisp 1.5px warm cognac border (`border-primary`, `#a35824`), NOT by an inverted black card or scale-up transform.
  - The card receives the single view `PRIMARY` warm cognac pill with `<ArrowChip />` ("Start Archival Vault").
  - Non-featured plans receive white `ON_PLATE` pills ("Select Starter").
- **Tabular Numerals Pricing**:
  - Prices rendered in large tabular typography (`$4.99`, `$9.99`, `$21.99`) with `font-medium tracking-tight text-ink`.
  - Elimination of `font-[900]` and orange discount banners.
- **Annual / Monthly Traveling Highlight**: Segmented control pill with shared `layoutId` traveling highlight driven by `LAYOUT` spring (550/40, $\zeta = 0.8528$).

### Component-Level Before vs After Comparison (Pricing Card)

| Dimension | Before (Current Legacy Implementation) | After (oa-design Archival Heritage Implementation) |
|---|---|---|
| **File Location** | `components/landing/Pricing.tsx:61` | `components/pricing/PricingPlate.tsx` |
| **Card Container** | `rounded-[1.5rem] p-3 hover:-translate-y-1 transition-transform` | `plate-corners bg-surface-2 p-6 flex flex-col relative` (Recommended tier adds: `border border-primary`) |
| **Price Typography**| `font-[900] text-4xl tracking-tighter` | `text-[42px] font-medium tracking-[-0.03em] text-ink tabular-nums` |
| **Credit Details** | `font-extrabold text-[11px] text-orange-500` | `text-[13px] text-ink-6 font-normal tabular-nums` |
| **Feature List** | Circular orange badges `bg-brand-orange/10` with bold text | Unadorned check glyphs (`size-4 text-primary`), body copy in `text-ink-4 text-[14px]` (weight 400) |
| **CTA Button** | Black pill scaling up on hover `hover:scale-[1.02]` | Recommended: `PRIMARY` warm cognac with `<ArrowChip />`. Others: `ON_PLATE` white card pill |
| **Physics** | Hover lifts card by 4px (`-translate-y-1`) | Cards never lift. Physical press on button only: `active:translate-y-px active:scale-[0.98]` |

---

## 5.5 View 5: Authentication Flows

### Structural Transformation
- **Stage & Surface**: Centered squircle card (`plate-corners bg-surface shadow-[var(--float-shadow)] max-w-[420px] p-8 mx-auto`) resting on quiet warm parchment grey stage (`#f7f6f3`).
- **Elimination of `border-6`**: Remove the heavy 6px grey border (`border-6 border-gray-200`).
- **Typography**: Two-tone header:
  - `TwoTone`: `['Welcome back.', 'Access your family archive.']` (`H2_SMALL`, weight 500).
- **Capsule Email Field (`FIELD`)**: `h-11 w-full rounded-full bg-surface-2 px-5 text-[14.5px] text-ink hover:bg-surface-3 focus:bg-surface focus:ring-[3px] focus:ring-[#c67d3e]/40`.
- **Magic Link Action**: `PRIMARY` warm cognac pill with `<ArrowChip />` ("Send archival magic link").
- **Social OAuth**: Clean white squircle pill (`ON_PLATE` style) with Google glyph and neutral warm ink label.
- **Single Divider Rule**: Replace horizontal `<hr>` line with simple gap spacing.
- **Alert States**: Success and error notices render as clean hairlines with 8px dots, never harsh solid red/green banners.

### Component-Level Before vs After Comparison (Auth Card)

| Dimension | Before (Current Legacy Implementation) | After (oa-design Archival Heritage Implementation) |
|---|---|---|
| **File Location** | `app/login/login-form-client.tsx:75` | `components/auth/AuthSquircleCard.tsx` |
| **Card Frame** | `bg-white border-6 border-gray-200 rounded-xl p-8` | `plate-corners bg-surface p-8 shadow-[var(--float-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]` |
| **Headline** | `text-4xl font-semibold tracking-tight text-black` | `H2_SMALL`: `text-[24px] font-medium leading-[1.2] tracking-[-0.025em] text-ink` |
| **Input Field** | `bg-white border-gray-300 text-black rounded-lg h-12` | `FIELD`: `h-11 rounded-full bg-surface-2 px-5 text-[14.5px] text-ink` |
| **Primary Button** | Black box button `bg-black rounded-lg h-12 font-medium` | `PRIMARY` warm cognac pill with `<ArrowChip />` and tactile physical press |
| **Divider** | Heavy line `<div className="w-full border-t border-gray-300" />` with "Or" badge | Soft layout gap `flex flex-col gap-4`; text caption `text-[12px] text-ink-6 text-center` |
| **Social Button** | `border-gray-300 rounded-lg h-12 hover:bg-gray-50` | `h-11 rounded-full bg-surface-2 hover:bg-surface-3 font-medium text-[14px]` |

---

# 6. Staged Implementation Rollout Plan

## 6.1 Non-Breaking Phased Migration Matrix

The transition will proceed across five sequential phases. To protect system stability, **no production site files are modified during Phase 1 & 2**. All primitives and isolated preview components are built and tested in parallel before cutover.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 1: Global Tokens & Primitives (Zero Production Impact)                │
│ • Establish oa-tokens.css with Heritage Archival Cognac & Warm Ink palette  │
│ • Implement components/site/plates.tsx & continuous squircle classes        │
│ • Setup Inter Tight & Geist Mono fonts; define the 7 named springs          │
│ • Configure WCAG 2.3.3 motion-reduce & mobile nav horizontal scroll rules   │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 2: Core Shared Components (Zero Production Impact)                    │
│ • Build PremiumCard.tsx with fixed h-44 inset & bobbing chevron             │
│ • Build Action Pills (PRIMARY + ArrowChip, SECONDARY, ON_PLATE, CHIP)       │
│ • Build Floating Dock (AccountDock.tsx) with mobile horizontal adaptations  │
│ • Build Squircle Comparison Slider with grab capsule                        │
│ • Build Pixel-Matched Skeletons & Arrive Blur Animation Wrapper             │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 3: Isolated Previews & Visual Validation                              │
│ • Deploy preview catalog (components/preview/*)                             │
│ • Mount preview showcase (/preview or public/previews/preview-showcase.html)│
│ • Audit spring ODE dynamics & verify zero blue/purple/pink color traces     │
│ • Verify mobile touch responsiveness at 375px viewport baseline             │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 4: Sequential Core Views Cutover                                      │
│ • Step 4.1: Authentication Flow (/login)                                    │
│ • Step 4.2: Pricing Table (/pricing)                                        │
│ • Step 4.3: User Dashboard (/dashboard)                                     │
│ • Step 4.4: Restoration Workspace (/dashboard/restore)                      │
│ • Step 4.5: Landing Page & Header Morph (/)                                 │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 5: Sitewide Polish, Font Ceiling Cleanup & Final Audit                │
│ • Strip globals.css font-weight: 700 !important rule                        │
│ • Purge legacy orange (#FF4D00) and any legacy blue/purple/pink references  │
│ • Run automated linters, accessibility checks, and motion verification      │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 6.2 File-by-File Component Migration Inventory

| Module / Target | Existing Production File | New Replacement Component / File | Touch Points & Dependencies |
|---|---|---|---|
| **Design Tokens** | `app/globals.css` | `app/globals.css` + `lib/tokens.ts` | Add warm `--ink` ramp, `--surface-2: #f7f6f3`, `--primary: #a35824`, `@supports (corner-shape: squircle)`, 7 springs. |
| **Plates Primitives**| *New File* | `src/components/site/plates.tsx` | Export `COLUMN`, `PLATE`, `RAISED`, `H1`, `H2`, `TwoTone`, `PRIMARY`, `ArrowChip`. |
| **Premium Card** | *New File* | `src/components/ui/premium-card.tsx` | Header strip, fixed `h-44` inset, 24px bobbing chevron, 32px hover rows, warm status dots. |
| **Floating Dock** | `components/dashboard/app-sidebar.tsx` | `src/components/account/dock.tsx` | Centered bottom dock, warm glass styling, grid label expansion, mobile touch scroll. |
| **Auth View** | `app/login/login-form-client.tsx` | `components/auth/AuthSquircleCard.tsx` | Pure white squircle card, capsule inputs, magic link primary warm cognac pill. |
| **Pricing View** | `components/landing/Pricing.tsx` | `components/pricing/PricingPlate.tsx` | 3-tier plates, warm cognac accent hairline on recommended tier, tabular numerals. |
| **Dashboard** | `components/main-dashboard-client.tsx` | `components/dashboard/DashboardPlate.tsx`| 4-column stats band, 8 squircle tool cards, dividerless table. |
| **Workspace** | `components/image-comparison.tsx` | `components/workspace/SquircleComparison.tsx`| Hairline split slider, grab capsule, floating bottom toolbar pill. |
| **Landing Hero** | `components/landing/Hero.tsx` | `components/landing/HeroPlate.tsx` | Two-tone headline, `PRIMARY` warm cognac pill with `ArrowChip`, comparison canvas. |
| **Landing How It Works** | `components/landing/HowItWorks.tsx` | `components/landing/HowItWorksPlate.tsx` | Parchment grey plate, 3 white raised cards, tabular step numbers, font weight $\le 500$. |
| **Landing Header** | `components/landing/Navbar.tsx` | `components/landing/HeaderMorph.tsx` | Scroll-driven transition to floating glass squircle pill with mobile scrollable tabs. |

---

## 6.3 Verification, Testing & Quality Gates

Each phase requires verification against five quality gates before progressing:

1. **Typographic Gate**:
   - Automated grep audit: verify `0` instances of `font-bold`, `font-semibold`, `font-[800]`, `font-[850]`, or `font-[900]` in migrated components.
   - All headings strictly use `font-medium` (500) or `font-normal` (400).
   - All metrics, prices, and timestamps enforce `tabular-nums`.
2. **Color & Accent Gate (Absolute Zero-Tolerance Mandate)**:
   - Automated grep audit: verify **`0` instances of blue (`#305dde`, `#296FF0`, `#3ba6f1`), purple, pink, cyan, or legacy orange (`#FF4D00`)** in active design tokens or migrated files.
   - Confirm `--primary: #a35824` / `--primary: #cd6928` (dark: `--primary: #c67d3e`) is spent in at most one place per view (primary CTA) and focus rings (`--ring: #c67d3e/40`).
   - Neutrals strictly derived from warm `--ink: #262422` transparency mixes.
3. **Squircle & Geometry Gate**:
   - Verify `@supports (corner-shape: squircle)` compiles cleanly and falls back to calibrated `border-radius: 20px / 13px`.
   - Verify all non-card clickable controls are pills (`rounded-full`).
   - Confirm kinetic active state `active:translate-y-px active:scale-[0.98]` operates on all buttons, guarded by `motion-reduce:active:transform-none`.
4. **Premium Card Baseline Gate**:
   - Verify all cards in multi-column rows maintain the strict `h-44` (176px) inner inset height.
   - Verify internal scrolling engages when items $> 5$.
   - Confirm 24px bobbing chevron appears on overflow and fades out at the bottom of scroll.
5. **Motion & Viewport Gate**:
   - Confirm all transitions utilize the 7 named springs. Verify `LAYOUT` spring has $\zeta = 0.8528$ ($0.59\%$ overshoot) for rapid settling.
   - Verify `prefers-reduced-motion: reduce` disables ambient bobbing and spring translations.
   - Verify odd/even toast twinning restarts animations without browser caching hiccups.
   - Verify mobile viewport ($\le 768\text{px}$, 375px baseline) navigation strips do not clip children, supporting native touch horizontal scrolling (`overflow-x: auto`).

---

*This specification represents the authoritative architectural foundation for the restoreimgpro UI/UX transformation.*
