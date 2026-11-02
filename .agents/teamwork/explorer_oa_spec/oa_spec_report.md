# OpenLabs `oa-design` System Specification
**Authoritative Architectural Specification, Design Tokens, Motion Physics, and Component Anatomy**
*Investigated and documented by Explorer 1 (OA Design System Investigator) — 2026-10-31*

---

## Executive Summary

The OpenLabs `oa-design` system (originating from [Open Analytics](https://getopen.so) / [GitHub: OpenLabs-so/oa-design](https://github.com/OpenLabs-so/oa-design)) embodies a calm, mathematically disciplined, and interaction-dense design language. Its aesthetic is distilled into a single governing thesis:

> **"White surfaces with continuous-curvature corners, resting on a quiet grey stage, drawn in a single ink, moved by a single spring."**

Every visual element, motion timing, corner curvature, and neutral tone in `oa-design` is mathematically derived rather than chosen subjectively. There are strictly no arbitrary hex greys, no font weights above 500, no multi-accent palettes, no arbitrary bezier curves beyond the 7 named springs, and no cards that expand unpredictably with data.

---

## 1. The Ten Governing Rules

The entire `oa-design` language is anchored by ten non-negotiable principles:

1. **One ink, everything derived.** The entire neutral palette is a single base color (`--ink`) mixed into transparency at fixed percentages (`color-mix(in srgb, var(--ink) X%, transparent)`: borders 12%, inputs 14%, hover washes 5%). Never introduce a second grey; when a new tone is required, alter the ink percentage.
2. **Two layers, and the gap is the page.** Surfaces are a two-layer sandwich: a white outer frame holding a recessed grey inset. Sections are "plates", and the white page background between them is the only divider. Never use horizontal rules (`<hr>`) or full-width bottom borders.
3. **Squircles for surfaces, pills for actions.** Surfaces and cards feature continuous-curvature corners (squircle mathematics); every clickable element that is not a card is a pill (`rounded-full`). A standard `rounded-lg` rectangle on a surface indicates a foreign, non-compliant component.
4. **One spring family.** Exactly seven named springs cover the entire product (`PANEL`, `LAYOUT`, `POP`, `POP_EXIT`, `BANNER`, `FLICK`, `CHART`). Never invent an eighth spring.
5. **Chrome never waits.** Shells, headers, and titles render immediately; only data slots show skeletons. Data arrives by focus (blur-to-sharp animation), never by pop or jarring reflow.
6. **Weight stops at 500.** Strict ceiling: Inter Tight 300 to 500; `font-bold` and `font-semibold` (> 500) are forbidden. Visual hierarchy is achieved exclusively through font size, ink opacity (`text-foreground/80` vs `text-muted-foreground`), and spacing. Geist Mono is reserved for code; numeric data always uses `tabular-nums`.
7. **One accent, spent in one place.** A single blue token (`#305dde` / `#296FF0`) is reserved for the primary view action, the primary chart series, and keyboard focus rings. Semantic colors (red, emerald, amber, blue) are text tints and 8px indicator dots, never panel fills or large badges.
8. **States get pills, events end themselves.** Standing conditions render non-dismissible status strips or floating pills that exist precisely as long as the state persists; transient outcomes are toasts that self-retire.
9. **Copy is part of the design.** Strict sentence case everywhere; buttons declare the exact resulting action ("Save changes" → toast "Saved"); errors state the cause and actionable remedy without blame or exclamation marks.
10. **Quality floor, always.** Mandatory keyboard focus rings (`focus-visible:ring-[3px]`), ARIA roles (`role="status"`, `aria-modal`), `aria-hidden` decorative icons, `prefers-reduced-motion` compliance, and root `overflow-x: clip` preventing horizontal viewport scroll.

---

## 2. Quiet Grey Stage & Squircle Surfaces

### 2.1 Stage and Background Discipline

A critical architectural distinction in `oa-design` governs the application background:

- **The Page Body is Pure White (`#ffffff`):**
  The `body` element is explicitly white. In browser viewports, overscroll bounce reveals the underlying page body; exposing grey behind a white container misreads as an unmounted or misaligned page.
- **The Quiet Grey Stage (`--background: #f6f6f6`, dark: `#191919`):**
  The quiet grey stage is **not** painted edge-to-edge across dashboard or tool bodies. Instead, it appears in two distinct roles:
  1. As the **recessed inner inset** of squircle cards.
  2. As the **stage background** between self-contained plates on standalone moments (marketing plates, login, onboarding screens).
- **Horizontal Scroll Prevention:**
  The root/body must enforce `overflow-x: clip` (or `overflow-x: hidden`), ensuring wide tables, code blocks, or charts scroll only inside their isolated containers.

```css
/* Authoritative Root Background Rules */
body {
  background: #ffffff;
  color: var(--foreground);
  overflow-x: clip;
}

.dark body {
  background: var(--background); /* #191919 */
}
```

### 2.2 Continuous-Curvature Squircle Mathematics

Standard CSS `border-radius` produces circular arcs tangent to straight edges. At the point of tangency, the curvature jumps discontinuously from zero to $1/r$ (curvature discontinuity $C^0/C^1$). Squircles (superellipses based on Gabriel Lamé's curve $|x/a|^n + |y/b|^n = 1$ with $n \approx 4$ to $5$) ensure continuous curvature ($C^2$), where the rate of curvature change smoothly transitions from straight lines into corners.

`oa-design` implements this continuous curvature in production CSS using a 10-point closed `shape()` clip-path parameterized by two custom variables, backed by `corner-shape: squircle` where supported by rendering engines:

#### The Squircle Mathematical Formula (`shape()` Clip-Path):

```css
.squircle {
  /* Fallback and layout bounding geometry */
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

/* Desktop Breakpoint (min-width: 640px) scales the silhouette */
@media (min-width: 640px) {
  .squircle {
    border-radius: 50px;
    --card-clip-radius: 20px;
    --card-clip-handle: 3px;
  }
}
```

#### Breakdown of Parameters:
- `--card-clip-radius`: Distance from the corner where straight edges end and curvature begins ($14\text{px}$ mobile $\to 20\text{px}$ desktop).
- `--card-clip-handle`: Control point offset determining tangent tension ($2.25\text{px}$ mobile $\to 3.0\text{px}$ desktop), creating the authentic continuous Apple-like curvature.
- Inset inner squircle: Uses `--card-clip-radius: 12px` (mobile) and `--card-clip-radius: 17px` (desktop) to ensure harmonious concentric nesting.

---

## 3. The Single Ink Neutral System

### 3.1 Mathematical Derivation Philosophy

In traditional design systems, developers accumulate arbitrary neutral hex codes (`#f3f4f6`, `#e5e7eb`, `#d1d5db`, `#9ca3af`, `#6b7280`, `#374151`, `#1f2937`). In `oa-design`, **neutrals are never picked by eye**. Instead:

$$\text{Neutral Token} = \text{color-mix}(\text{in srgb}, \text{var}(--\text{ink})\;\;X\%, \text{transparent})$$

The product uses an austere, fixed set of integer percentages: **4%, 5%, 10%, 12%, 14%, 16%**. If a stronger or softer boundary is needed, adjust the ink percentage; never introduce an alien hue.

### 3.2 Canonical Design Tokens

#### Light Theme Tokens:
```css
:root {
  /* Base Ink */
  --ink: #292929;

  /* Stage & Surfaces */
  --background: #f6f6f6;      /* Quiet grey stage between plates / card insets */
  --card: #ffffff;            /* Pure white outer card frames */
  --popover: #ffffff;         /* Floating menus / dialogs */
  --foreground: var(--ink);
  --card-foreground: var(--ink);

  /* Ink-Derived Neutrals */
  --border: color-mix(in srgb, var(--ink) 12%, transparent);  /* Hairline borders */
  --input:  color-mix(in srgb, var(--ink) 14%, transparent);  /* Form field borders */
  --accent: color-mix(in srgb, var(--ink) 5%, transparent);   /* Row & button hover wash */
  --accent-foreground: var(--ink);
  --muted:  color-mix(in srgb, var(--ink) 5%, transparent);   /* Recessed fills */
  --muted-foreground: #6d6d6d;                                /* Secondary label ink */

  /* The Single Accent Token */
  --primary: #305dde;                                         /* The one accent */
  --primary-foreground: #ffffff;
  --ring: #3ba6f1;                                            /* Accessible focus ring */

  /* Flat Secondary Controls (No borders) */
  --secondary: #e9e9e9;
  --secondary-foreground: var(--ink);

  /* Semantic Colors (Restricted to Text Tints & 8px Dots) */
  --destructive: oklch(0.637 0.237 25.331);             /* red-500 */
  --destructive-foreground: oklch(0.505 0.213 27.518);  /* red-700 */
  --success: oklch(0.596 0.145 163.225);                /* emerald-600 */
  --success-foreground: oklch(0.508 0.118 165.612);     /* emerald-700 */
  --warning: oklch(0.769 0.188 70.08);                  /* amber-500 */
  --warning-foreground: oklch(0.555 0.163 48.998);      /* amber-700 */
  --info: oklch(0.623 0.214 259.815);                   /* blue-500 */
  --info-foreground: oklch(0.488 0.243 264.376);        /* blue-700 */

  /* Primary Chart Series */
  --chart-1: #296FF0;

  /* Standard Geometric Radius (Multiplied, never bespoke) */
  --radius: 0.625rem;                                   /* 10px */
  --radius-sm: calc(var(--radius) * 0.6);               /* 6px */
  --radius-md: calc(var(--radius) * 0.8);               /* 8px */
  --radius-lg: var(--radius);                           /* 10px */
  --radius-xl: calc(var(--radius) * 1.4);               /* 14px */
  --radius-2xl: calc(var(--radius) * 1.8);              /* 18px */
  --radius-3xl: calc(var(--radius) * 2.2);              /* 22px */
  --radius-4xl: calc(var(--radius) * 2.6);              /* 26px */

  /* Binary Elevation */
  --shadow-resting: 0 1px 2px rgba(0, 0, 0, 0.06);
  --shadow-floating: 0 1px 2px rgba(0, 0, 0, 0.08), 0 8px 24px rgba(0, 0, 0, 0.08);
}
```

#### Dark Theme Shift Rules:
Dark mode in `oa-design` is **not** an inversion. It re-inks the identical recipe from a light ink on dark surfaces, adhering to two systematic rules:
1. **Hairline percentages rise by 2 percentage points:** Light mode hairlines at 12% become 14% (`--border`), and inputs at 14% become 16% (`--input`), because hairlines require higher opacity to remain legible on dark backgrounds.
2. **Semantic text tints shift from Tailwind 700-row to 400-row:** This prevents harsh visual contrast and prevents colored text from glowing against dark backgrounds.

```css
.dark {
  --ink: #ededed;
  --background: #191919;
  --card: #212121;
  --popover: #242424;

  --border: color-mix(in srgb, var(--ink) 14%, transparent);
  --input:  color-mix(in srgb, var(--ink) 16%, transparent);
  --muted-foreground: #969696;
  --secondary: #2e2e2e;
  --primary: #296FF0; /* One notch brighter on dark */

  --destructive-foreground: oklch(0.704 0.191 22.216); /* red-400 */
  --success-foreground: oklch(0.765 0.177 163.223);    /* emerald-400 */
  --warning-foreground: oklch(0.828 0.189 84.429);     /* amber-400 */
  --info-foreground: oklch(0.707 0.165 254.624);       /* blue-400 */
}
```

---

## 4. Typography & The Font Weight Ceiling ($\le 500$)

### 4.1 Strict Weight Ceiling Enforcement

In `oa-design`, **the font weight ceiling is an existential brand constraint**:

$$\text{Weight} \in [300, 500] \quad (\text{Strictly forbidden: } \text{font-semibold [600]}, \text{font-bold [700]}, \text{font-black [900]})$$

- Regular weight: `font-normal` (400)
- Medium weight: `font-medium` (500)
- Light/Book weight: `font-light` (300)

Hierarchy is created through:
1. **Scale / Size:** `text-xs` (12px), `text-sm` (14px), `text-base` (16px), `text-xl` (20px), display clamps.
2. **Ink Tones:** Primary copy in `text-foreground` / `text-foreground/80` vs secondary copy in `text-muted-foreground` (`#6d6d6d`).
3. **Tracking & Spacing:** `tracking-tight` on headings, generous line heights (`leading-5`, `leading-6`), and intentional whitespace.

### 4.2 Typefaces and Applications

- **UI Voice:** **Inter Tight** (variable, 300 to 500, self-hosted WOFF2 to prevent CDN failure during production builds).
- **Code, Keys, Snippets, Monospace:** **Geist Mono** (400 to 500), automatically applied to `code, kbd, samp, pre`.
- **Headings:** `font-medium tracking-tight`, with `text-wrap: balance` applied to marketing headlines to prevent orphan words.
- **Data & Tables:** Mandatory `tabular-nums` on any number that sits in a table column, stat card, counter, odometer, or updates in place.
- **Default Scale:** Default interface text is 14px (`text-sm`), secondary captions/metadata are 12px (`text-xs`).

---

## 5. Single Blue Accent Token & Strict Scope Boundaries

### 5.1 The Token
- Light: `--primary: #305dde`
- Dark: `--primary: #296FF0`
- Accessible Ring: `--ring: #3ba6f1` (at 50% opacity)
- Chart Line: `--chart-1: #296FF0`

### 5.2 Strict Rules: Allowed vs Forbidden

| Scope | Allowed / Forbidden | Exact Implementation Rule |
|---|---|---|
| **Primary Action Button** | **ALLOWED (Strictly 1 per view)** | The single primary CTA per screen (e.g., "Restore image", "Save changes"). |
| **Primary Chart Line** | **ALLOWED** | The main time-series line or primary metric bar in charts (`--chart-1`). |
| **Focus Rings** | **ALLOWED** | `focus-visible:ring-[3px] focus-visible:ring-ring/50`. |
| **Recommended Pricing Border** | **ALLOWED** | Border highlight (`border-primary`) on the recommended pricing card (scale transforms forbidden). |
| **Secondary / Utility Buttons** | **FORBIDDEN** | Must use flat grey `--secondary` (`#e9e9e9`) with no border. |
| **Section & Card Headers** | **FORBIDDEN** | Headers must use `text-foreground/80` (`#292929`), never blue. |
| **Background Fills / Cards** | **FORBIDDEN** | Cards must be pure white (`--card`); insets must be quiet grey (`#f6f6f6`). |
| **Table Headers / Footers** | **FORBIDDEN** | Must use neutral ink (`text-muted-foreground`). |
| **Badges / Notice Strips** | **FORBIDDEN** | Notices are white-on-white with hairline border; standing dots use semantic colors. |
| **Inline Body Links** | **FORBIDDEN** | Inline links are ink with a dashed hairline underline (`decoration-dashed underline-offset-4`). Blue is for actions, not words. |

> **The Three Places Rule:** "If a screen has the accent token in three places, remove two."

---

## 6. Action Pills (Buttons & Controls)

### 6.1 Pill Geometry and Kinetic Physical Press

All clickable controls that are not cards are **pills** (`rounded-full` or size-specific `rounded-lg` on compact variants). 

The signature physical interaction in `oa-design`:

$$\text{Active State} \implies \text{active:translate-y-px active:scale-[0.98]}$$

This microscopic 1px downward translation and 2% scale contraction is **the only geometric transformation a pointer ever induces** in `oa-design`. Cards and table rows respond strictly with color washes, never lifting, expanding, or scaling.

### 6.2 Button Variants

#### 1. Primary Button (Crafted Inset Bevel)
The primary button features a crafted physical bevel: its border and fill are color-mixed with deep indigo (`#3a3480`), topped with a light inset highlight and anchored with a dark bottom inset:

```css
/* Primary Button Architecture */
border: 1px solid color-mix(in srgb, var(--primary) 80%, #3a3480);
background: color-mix(in srgb, var(--primary) 90%, #3a3480);
color: #ffffff;
box-shadow: 
  inset 0 1px 0 rgba(255, 255, 255, 0.22),
  inset 0 -1px 0 rgba(58, 52, 128, 0.30);

/* Hover: lightens toward pure primary */
hover:bg-primary;
hover:border-[color-mix(in_srgb,var(--primary)_70%,#3a3480)];
```

#### 2. Secondary Button (The Workhorse)
Flat grey `--secondary` (`#e9e9e9`), transparent border. Hover mixes 5% ink:
```css
border: 1px solid transparent;
background: var(--secondary);
color: var(--secondary-foreground);
hover:bg-[color-mix(in_srgb,var(--secondary)_95%,var(--ink))];
```

#### 3. Ghost Button
Text-only muted ink:
```css
color: var(--muted-foreground);
hover:text-foreground;
hover:bg-accent;
```

#### 4. Destructive Button
Restricted solely to final confirmation triggers:
```css
background: var(--destructive);
color: #ffffff;
hover:bg-destructive/90;
```

### 6.3 Sizing Specifications
- **`md` (Standard):** `h-9 rounded-lg px-3 py-1.5 text-sm font-medium gap-1`
- **`sm` (Chrome/Toolbar):** `h-8 rounded-lg px-3 text-sm font-medium gap-1.5`
- **`xs` (Compact/Dialogs):** `h-7 rounded-lg px-2 text-xs font-medium gap-1`

### 6.4 Honest Loading State
When an action is pending:
- The button **KEEPS** its exact label text (never replaced with "Loading...").
- A 14px ring spinner (`border-2 border-current border-t-transparent animate-spin`) mounts beside the text.
- `aria-disabled="true"` and `disabled` are set.
- Button width **never jumps**; layout never reflows.

---

## 7. The Seven Named Springs & Motion Vocabulary

`oa-design` moves with absolute consistency because it relies on a strict seven-spring vocabulary. No eighth spring is permitted.

### 7.1 Authoritative Spring Constants Table

| # | Spring Name | Stiffness | Damping | Mass | Primary Designated Usage Contexts |
|---|---|---|---|---|---|
| 1 | **`PANEL`** | **550** | **38** | 1.0 | Dropdowns, menus, select switchers, toggles, contextual sheets. Opens in place from `y: -4, scale: 0.98`. |
| 2 | **`LAYOUT`** | **550** | **40** | 1.0 | Measured height/width transitions, traveling active pill highlights, tab sliding markers. |
| 3 | **`POP`** | **400** | **26** | 1.0 | Modal and dialog entrances. Transitions from `scale: 0.96, y: 8` with low-opacity backdrop. |
| 4 | **`POP_EXIT`** | **380** | **28** | 1.0 | Modal and dialog exits. Softer, slightly damped exit that gets out of the way rapidly. |
| 5 | **`BANNER`** | **400** | **30** | 1.0 | Floating top pills, global status banners entering from `y: -8` fixed at `top-16`. |
| 6 | **`FLICK`** | **900** | **50** | 1.0 | Micro-interactions: 16px chevron flip, disclosure icon rotation, glyph swaps. |
| 7 | **`CHART`** | **300** | **28** | 1.0 | Chart tooltips, cursor crosshairs, dynamic data follower pins. |

### 7.2 Micro Fades & Asymmetry
- Accompaniment fades: **0.1s exit**, **0.16s entrance**, `easeOut`.
- **Enter/Exit Asymmetry:** Exits are universally faster than entrances. Surfaces arrive with deliberate presence and leave without friction.
- No interaction tween in app chrome exceeds **0.20s**.

### 7.3 Signature Motion Patterns

#### 1. Measured-Height Choreography (Multi-Step Dialogs)
A single persistent card frame animates its height dynamically using `LAYOUT` (550/40) via a `ResizeObserver` observing the `borderBox` of current step content. Steps transition horizontally:
- Forward navigation: enters from `x: +12px`, exits to `x: -12px` (`0.16s easeOut`).
- Back navigation: enters from `x: -12px`, exits to `x: +12px`.
- Enforces `mode="popLayout"` in Framer Motion / Motion to decouple the exiting step from document flow.

#### 2. Traveling Active Highlight (Tab Bars & Selectors)
Segmented controls and tabs never repaint individual button backgrounds. Instead, a single shared element (`layoutId="oa-tab-pill"`) travels between items driven by the `LAYOUT` spring.

#### 3. Tab Bar Label Masking
In dashboard navigation tabs, the active pill acts as a physical aperture window:
- Incoming label enters from travel direction at **110% of its own width** (guaranteeing it starts outside the pill aperture).
- Outgoing label exits a **fixed 130px** opposite direction (a percentage would leave tails visible when expanding toward long words).

#### 4. Skeletons & The Focus Blur Arrival
1. Chrome never waits (headers, boundaries, titles render immediately).
2. Skeletons are pixel-matched (`flex h-6 items-center` with `h-3` bar).
3. Data arrives by **focus**, executing a one-shot CSS keyframe animation:

```css
@keyframes oa-arrive {
  from { opacity: 0.4; filter: blur(4px); }
  to   { opacity: 1.0; filter: blur(0); }
}
.oa-arrive {
  animation: oa-arrive 0.3s ease-out;
  filter: blur(0);
}
```

#### 5. Toast Physics (Odd/Even Twin Keyframes)
- **Success Toast:** A contented scale pulse (`scale 1 → 1.025 → 0.99 → 1`, 0.32s).
- **Error Toast:** A refusal lateral shake (`x: 0 → -3px → 3px → -3px → 0`, 0.28s).
- Implemented with duplicate `odd` and `even` keyframe definitions so repeated alerts restart instantly upon re-firing.

#### 6. Landing Header Morph & Scroll Reveals
- **Header Morph:** Transitions on scroll from full-width transparent bar (`h-14 sm:h-16`) into a floating glass pill (`h-11 sm:h-12`, `backdrop-blur-xl`, `bg-[#d9d9d9]/50`, `border-[#8f8f8f]/30`) over `700ms cubic-bezier(0.32, 0.72, 0, 1)`.
- **Scroll Reveals:** Strictly 14px upward travel (`translate: 0 14px` to `0 0`) over 0.7s `ease-out`, staggered in 80ms beats (80ms / 160ms / 320ms), triggered once by `IntersectionObserver(rootMargin: '0px 0px -10% 0px')`.

---

## 8. The Premium Card Anatomy (In Full Detail)

The premium card is the signature data container of the `oa-design` system. It solves the classic dashboard problem of uneven card heights breaking grid baselines.

```
┌────────────────────────────────────────────────────────────────────────┐
│ OUTER SQUIRCLE FRAME (bg-card #ffffff, border border-border, p-1)      │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ HEADER STRIP (pb-2 pl-3.5 pr-2 pt-1.5, flex justify-between)       │ │
│ │ [16px Muted Icon] [Title: text-sm font-medium text-foreground/80]  │ │
│ │                                    ["See all ›" Pill Action]       │ │
│ └────────────────────────────────────────────────────────────────────┘ │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ RECESSED INNER SQUIRCLE (bg #f6f6f6, border border-border)         │ │
│ │ FIXED HEIGHT: h-44 (176px = five 32px rows + py-2), overflow hidden│ │
│ │ ┌────────────────────────────────────────────────────────────────┐ │ │
│ │ │ Row 1: 32px height, full-bleed hover wash, tabular numeral     │ │ │
│ │ ├────────────────────────────────────────────────────────────────┤ │ │
│ │ │ Row 2: 32px height, full-bleed hover wash, tabular numeral     │ │ │
│ │ ├────────────────────────────────────────────────────────────────┤ │ │
│ │ │ Row 3: 32px height, full-bleed hover wash, tabular numeral     │ │ │
│ │ ├────────────────────────────────────────────────────────────────┤ │ │
│ │ │ Row 4: 32px height, full-bleed hover wash, tabular numeral     │ │ │
│ │ ├────────────────────────────────────────────────────────────────┤ │ │
│ │ │ Row 5: 32px height, full-bleed hover wash, tabular numeral     │ │ │
│ │ └────────────────────────────────────────────────────────────────┘ │ │
│ │                                     [Bobbing Chevron Chip (24px)] ⌄│ │
│ └────────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────┘
```

### 8.1 Detailed Structural Specifications

#### 1. Outer Squircle Frame
- **Surface:** Pure white background (`bg-card: #ffffff`, dark: `#212121`).
- **Border:** 1px hairline ink border (`border border-border`).
- **Padding:** Exactly `p-1` (4px outer cushion around the header and inset).
- **Shadow:** Resting elevation shadow `0 1px 2px rgba(0,0,0,0.06)`.
- **Corner Curvature:** `.squircle` class (`26px` radius mobile, `50px` radius desktop).

#### 2. Header Strip
- **Layout:** `flex items-center justify-between gap-2 pb-2 pl-3.5 pr-2 pt-1.5`.
- **Title Lockup:** 16px icon (`size-4 shrink-0 text-muted-foreground`) + title text (`text-sm font-medium text-foreground/80`).
- **Optional Status Chip:** Inset on the title's centerline.
- **"See all ›" Action:** A pill button (`text-xs font-medium text-muted-foreground px-2 py-1 rounded-full hover:bg-accent/60 hover:text-foreground`). On hover, the arrow glyph smoothly translates 2px forward (`group-hover:translate-x-0.5 transition-transform duration-200`).

#### 3. Recessed Inner Squircle Inset
- **Surface:** Stage grey background (`bg-[#f6f6f6]`, dark: `bg-background` `#191919`).
- **Border:** 1px hairline ink border (`border border-border`).
- **Curvature:** Concentric continuous curvature (`rounded-[22px] sm:rounded-[44px]`, clip radius `12px` mobile $\to 17\text{px}$ desktop).
- **Strict Fixed Height:** Exactly `h-44` (11rem = 176px), accommodating exactly five 32px rows plus `py-2`.
- **Grid Baseline Invariance:** **Cards never expand with data.** Long lists scroll internally inside the inset, ensuring that multi-column dashboard card grids maintain a perfectly aligned baseline across all rows.
- **Corner Clipping:** `overflow-hidden` clips row hover washes perfectly to the inner squircle corners on the first and last rows.

#### 4. Overflow Indicator (Bobbing Chevron Chip)
- When content overflows the five visible rows, a 24px circular indicator chip appears in the bottom-right corner.
- **Chip Appearance:** `size-6 rounded-full bg-card/90 shadow-sm border border-border flex items-center justify-center text-muted-foreground`.
- **Continuous Ambient Bob:** Translates vertically `y: [0, 2.5, 0]` on a 1.4s `easeInOut` infinite loop.
- **Scroll End Dismissal:** As the user scrolls to the end of the list, the chevron chip transitions out (`opacity: 0, scale: 0.7` over 0.18s) to ensure it never obscures the final row's numeric values.
- **Scrollbar Discipline:** Native scrollbars are hidden; a subtle bottom gradient mask provides a soft transition for rows entering the view.

#### 5. Data Rows (`SquircleCardRow`)
- **Height:** Exactly 32px (`h-8`).
- **Padding:** `px-3.5`.
- **Hover Wash:** Full-bleed hover wash (`hover:bg-accent`).
- **Typography:** Label in `text-sm text-foreground` (`min-w-0 truncate`); value in `text-sm tabular-nums text-muted-foreground shrink-0`.
- **Inline Metric Bar:** Optional subtle background bar indicating percentage relative to max item.

---

## 9. Plates Layout System

### 9.1 Conceptual Model: Plates as Semantic Islands

In `oa-design`, screens are not segmented by lines, dividers, or full-width bands. Instead, the interface is composed of **Plates**:
- Each section is a self-contained plate (a squircle surface resting on the page).
- **The page background showing between plates is the ONLY boundary.**
- Horizontal divider lines (`<hr>`, `border-b`) between sections are completely eliminated.
- Siblings are spaced by the parent container's `gap`, never by child margins.

### 9.2 Geometry, Padding, and Spacing Rhythms

- **Vertical Inter-Plate Gaps:**
  - Marketing / Landing: `gap-12 sm:gap-20` (generous 3rem to 5rem breathing room).
  - In-App / Dashboard: `gap-6` (compact 1.5rem spacing between functional plates).
- **Horizontal Margins & Padding:**
  - Standard edge gutters: `px-4 sm:px-6`.
  - Max Width by Scope:
    - Marketing frame: `max-w-6.5xl` (76rem / 1216px).
    - App Dashboard & Site Pages: `max-w-6xl` (72rem / 1152px).
    - Picker / Site List / Account: `max-w-5xl` (64rem / 1024px).
    - Prose & Documentation: `max-w-prose` (~65ch running text).
- **Deep Viewport Offset (`pb-36`):**
  App main containers always enforce `pb-36` (9rem bottom padding), ensuring interactive cards and footers never crowd the viewport boundary.

### 9.3 Application Page Anatomy

```
[Fixed Header: h-14, out-of-flow, border-b border-border/80]
  └── [Container pt-14: flow height compensation]
        ├── [Optional Floating Pill: fixed top-16, centered, BANNER spring]
        └── <main class="w-full flex-1 px-4 pb-36 pt-8 sm:px-6 bg-white">
              ├── [Title Row: h1 text-xl font-medium tracking-tight]
              │      └── [The screen's ONE control on the right (e.g., date picker pill)]
              ├── [Optional Notice Strip(s): role="status", hairline border]
              └── [Plates Stack: flex flex-col gap-6]
                    ├── [Plate 1: Primary Metric / Workspace Tool Plate]
                    ├── [Plate 2: 4-Column Squircle Stat Cards (grid gap-3)]
                    └── [Plate 3: 2-Column Squircle Detail Cards]
```

### 9.4 Card Grid Layout Rules

- Grid containers: `grid gap-3` (0.75rem / 12px gutter).
- Responsive column spans:
  - Metric stat cards: `grid-cols-2 sm:grid-cols-4`.
  - Content / data cards: `grid-cols-1 sm:grid-cols-2`.
- Cards in the same grid row always share fixed inset heights (`h-44`), guaranteeing absolute baseline alignment across viewports.

---

## 10. Specifications Table: Discovered Features

| # | Category | Feature | Description | Inputs | Outputs | Error / Edge Behavior | Discovered Via |
|---|---|---|---|---|---|---|---|
| 1 | **Surfaces** | `SquircleSurface` | Continuous-curvature corner surface using CSS `shape()` clip-path and `corner-shape: squircle`. | Children, className, style overrides. | Clipped DOM node with smooth continuous curves. | Falls back to `border-radius: 26px / 50px` on older browsers. | `oa_design_temp.md:201`, `01-squircle-card.md` |
| 2 | **Cards** | `SquircleCard` | Two-layer sandwich card (white frame `p-1`, header strip, recessed `#f6f6f6` inset). | `title`, `icon`, `seeAllHref`, `onSeeAll`, `children`, `contentClassName`. | Rendered premium card with fixed-height inset. | Children overflowing `h-44` scroll internally without expanding card. | `01-squircle-card.md:50`, `oa_design_temp.md:229` |
| 3 | **Cards** | `SquircleCardRow` | 32px data row with full-bleed hover wash and tabular values. | `label`, `value`, `className`. | 32px interactive row. | Long labels truncate cleanly with ellipsis; values never wrap. | `01-squircle-card.md:173`, `_components.md:76` |
| 4 | **Controls** | `Button` (Primary) | Accent blue pill with crafted indigo bevel (`#3a3480`) and physical 1px/0.98 press. | `variant="primary"`, `size`, `loading`, `disabled`. | Primary action button. | Strictly 1 per view. Width preserved during `loading` state via spinner. | `02-button.md:42`, `oa_design_temp.md:246` |
| 5 | **Controls** | `Button` (Secondary) | Flat grey (`#e9e9e9`) workhorse button with transparent border. | `variant="secondary"`, `size`, `onClick`. | Secondary pill button. | Hover mixes 5% ink; active executes 1px/0.98 press. | `02-button.md:78`, `_tokens.md:40` |
| 6 | **Controls** | `Button` (Ghost) | Text-only muted ink action for tertiary contexts. | `variant="ghost"`, `size`, `onClick`. | Borderless, backgroundless pill. | Hover reveals accent wash text tint. | `02-button.md:81` |
| 7 | **Controls** | `Button` (Destructive) | Red fill button reserved exclusively for permanent destructive confirmation. | `variant="destructive"`, `size`, `onClick`. | Red pill button. | Only shown on final confirm dialog/step. | `02-button.md:82`, `_tokens.md:44` |
| 8 | **Overlays** | `Dropdown` | Floating anchored panel with `PANEL` spring (550/38) and 32px rows. | `trigger`, `children`, `align="start"\|"end"`. | Positioned floating menu. | Closes on outside pointerdown and Escape; exits in 0.1s. | `03-dropdown.md:43`, `_components.md:108` |
| 9 | **Navigation**| `TabBar` | Floating pill row with traveling active highlight and directional label mask. | `tabs`, `activeId`, `onChange`. | Horizontal tab bar. | Enter at 110% label width; exit at fixed 130px; mask clips text. | `04-tab-bar.md:47`, `_motion.md:58` |
| 10 | **Overlays** | `Modal` | Centered dialog popping in via `POP` (400/26) and exiting via `POP_EXIT` (380/28). | `open`, `onClose`, `children`. | Centered overlay dialog. | Backdrop clicks and Escape close modal; exits faster than entrance. | `05-modal.md:43`, `_components.md:122` |
| 11 | **Dialogs** | `MeasuredSteps` | Multi-step dialog choreography with animated height (`LAYOUT` 550/40) and horizontal slides. | `step`, `dir: 1 \| -1`, `children`. | Animated multi-step container. | `mode="popLayout"` isolates exiting step so height measures incoming step. | `06-multi-step-dialog.md:52`, `_motion.md:38` |
| 12 | **Feedback** | `SkeletonLine` | Pixel-matched placeholder bar centered in text line-height slot. | `slot="h-6"`, `bar="h-3 w-2/3"`. | Non-layout-shifting skeleton bar. | Outer chrome renders immediately; data area pulses out-of-phase. | `07-skeleton.md:46`, `oa_design_temp.md:287` |
| 13 | **Feedback** | `Arrive` | Focus blur animation wrapping data that finishes loading. | `children`, `className`. | Smooth blur-to-sharp mounting (`oa-arrive`). | Disables animation under `prefers-reduced-motion: reduce`. | `07-skeleton.md:93`, `_root.css:114` |
| 14 | **Notices** | `NoticeStrip` | White-on-white non-dismissible status banner with hairline border. | `claim`, `children`, `action`. | Full-width status strip (`role="status"`). | Never self-dismisses; stacks vertically on `<sm` screens. | `08-notice-strip.md:43`, `oa_design_temp.md:303` |
| 15 | **Feedback** | `FloatingPill` | Global standing condition banner fixed at `top-16` with 8px pulsing dot. | `show`, `tone="neutral"\|"good"\|"bad"`, `urgent`, `href`, `onClick`. | Centered floating pill. | Enters from `y: -8` via `BANNER` (400/30); links to resolution point. | `09-floating-pill.md:39`, `oa_design_temp.md:321` |
| 16 | **Feedback** | `Toast` | Outcome banner with kinetic reaction (success pulse, error shake). | `kind="success"\|"error"`, `beat`, `children`. | Kinetic alert toast. | Odd/even keyframe twinning guarantees repeat triggers restart animation. | `10-toast.md:39`, `oa_design_temp.md:327` |
| 17 | **Header** | `HeaderMorph` | Landing header transitioning on scroll into a floating glass squircle pill. | `threshold=8`, `stickyTop`, `children`. | Responsive morphing header. | Keeps constant document flow height; pure CSS 700ms transition. | `11-header-morph.md:53`, `_landing.md:27` |
| 18 | **Marketing** | `Reveal` | One-shot scroll reveal with 14px travel and 80ms stagger beats. | `delay`, `children`. | Upward fading entrance. | IntersectionObserver disconnects immediately after first triggering. | `12-reveal.md:41`, `oa_design_temp.md:388` |

---

## 11. Edge Cases and Defensive Behaviors

| # | Feature | Input / Trigger Condition | Observed Authoritative Behavior |
|---|---|---|---|
| 1 | **Card Inset Overflow** | Data list contains > 5 items (exceeding `h-44` height). | Fixed height is strictly maintained; internal scroll engages; 24px chevron chip bobs bottom-right; fades out at scroll bottom. |
| 2 | **Button Loading** | Asynchronous action triggered (`loading=true`). | Button label remains fully visible; 14px ring spinner mounts on the left; button width remains constant without reflow. |
| 3 | **Multi-Step Measurement** | Step with large content transitions to step with compact content. | Outgoing step pops out of flow (`popLayout`); `ResizeObserver` measures incoming border-box; height animates smoothly on `LAYOUT` spring. |
| 4 | **Tab Label Swap** | Tab changes from short label ("Docs") to long label ("Restoration History"). | Label aperture expands on `LAYOUT`; outgoing label travels fixed 130px to clear wider mask; incoming label enters from 110% width. |
| 5 | **Repeated Toasts** | User triggers identical error toast twice in rapid succession. | The `beat` counter increments, switching parity between `oa-toast-error-odd` and `oa-toast-error-even`, forcing browser to restart animation. |
| 6 | **Reduced Motion Preference** | OS setting `prefers-reduced-motion: reduce` enabled. | `.reveal` and `.oa-arrive` CSS animations collapse to instant visibility; ambient loops stop; springs snap immediately. |
| 7 | **Mobile Viewport Narrowing** | Viewport width drops below 640px (`<sm`). | Squircle corner radius contracts from 50px to 26px; clip handle from 3px to 2.25px; horizontal rows stack vertically with actions placed last. |
| 8 | **Browser Lacking `shape()`** | Legacy browser lacks CSS `shape()` clip-path support. | Component falls back gracefully to `border-radius: 26px / 50px`, maintaining functional rounded corners. |
| 9 | **Header Scroll Bounce** | User vigorously overscrolls at the top of the window on macOS/iOS. | Because `body` is `#ffffff`, white displays through the overscroll area rather than jarring dark or grey bars. |
| 10 | **Wide Content In Plate** | Wide data table or image diff tool inserted into a card. | Container manages horizontal scrolling locally via `overflow-x-auto`; page root enforces `overflow-x: clip` so viewport never scrolls sideways. |

---

## Conclusion & Architectural Readiness

The authentic OpenLabs `oa-design` system provides a mathematically unified, calm, and exquisitely crafted UI/UX foundation. For the `restoreimgpro` front-end transformation, adopting this specification will:
1. Elevate perceived product craft from a standard utility tool to an elite, institutional-grade creative suite.
2. Establish a clear visual hierarchy where user imagery takes center stage, framed by white squircle surfaces on a quiet grey stage.
3. Eliminate erratic layout jumps through fixed-height premium cards and pixel-matched skeletons.
4. Unify all motion under the 7 named springs, ensuring that image restoration controls, compare sliders, zoom lenses, and dashboard metrics feel crafted by a single hand.
