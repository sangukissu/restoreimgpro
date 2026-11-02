# Comprehensive Reference Report: Founderdada OA-Design Implementation

**Author**: Explorer 2 (Founderdada Reference Investigator)  
**Target Repository**: `restoreimgpro` (`E:\tutorial\restoreimgpro`)  
**Reference Repositories**:
- Sibling Implementation: `E:\tutorial\founderdada`
- Authentic Design System Specification: OpenLabs `oa-design` (`DESIGN-SKILL.md` / `oa_design_temp.md`)  
**Date**: 2026-10-31  

---

## Executive Summary

The OpenLabs `oa-design` language is defined by a single guiding aesthetic:
> *"White surfaces with continuous-curvature corners, resting on a quiet grey stage, drawn in a single ink, moved by a single spring."*

The sibling repository `founderdada` implements this system on its site pages (the "Plates Theme", distinct from its standalone template catalog). This investigation examines the exact code implementations, architectural conventions, CSS token structures, DOM hierarchies, component primitives, and responsive patterns in `founderdada`, establishing a clear blueprint for transforming `restoreimgpro` into a lightweight, slim, responsive, and minimalist application.

---

## 1. Architectural Foundations: The Plates Theme

In `founderdada/CLAUDE.md` (lines 18–25), the site architecture is established:
> **The plates theme (site pages, not templates or library components):** a white page; sections and cards are grey plates (`bg-surface-2 plate-corners`, no border), things shown on a plate sit on white cards, and the page between plates is the only divider. Headings in two tones (statement in ink, aside in `text-ink-6`), Inter Tight at 500 and under, blue only for the action a page exists for (`PRIMARY` + `ArrowChip`), inline links ink with a dashed underline. Build from `src/components/site/plates.tsx`...

### 1.1 The Two-Layer Surface Philosophy
Traditional dashboard and SaaS designs separate sections using full-bleed horizontal lines (`<hr>`, `border-b`), boxy drop shadows, and high-contrast card borders. 

In `oa-design` and `founderdada`:
1. **The Page as Divider**: In `src/app/page.tsx` (lines 72–73), the entire main layout is defined as:
   ```tsx
   {/* The page between plates is the only divider: sections are spaced by this gap and draw no rules. */}
   <main className="flex flex-col gap-28 pb-12 sm:gap-40 sm:pb-20">
   ```
2. **Layer 1 (The Plate)**: Large grey surfaces (`bg-surface-2 plate-corners`, no border).
3. **Layer 2 (The Raised Card)**: White cards resting on top of grey plates (`bg-surface plate-corners-sm shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]`).
4. **Spacing Discipline**: Children are spaced strictly via parent layout gaps (`gap-3 sm:gap-4 lg:gap-6`), never ad-hoc individual margins.

---

## 2. In-Depth Analysis of `src/components/site/plates.tsx`

`src/components/site/plates.tsx` defines the core primitives shared by all site and app pages:

### 2.1 Layout and Containers
```typescript
/** The column pages share, so edges line up from section to section. */
export const COLUMN = 'mx-auto w-full max-w-[1200px] px-4 sm:px-6';

/** The theme's one surface: grey on the white page, no border. */
export const PLATE = 'plate-corners bg-surface-2';

/** A white card resting on a plate: where a picture or a running piece of product sits. */
export const RAISED = 'plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]';
```

### 2.2 Typography Tokens (Ceiling <= 500)
All headings and body copy enforce `font-medium` (500) or `font-normal` (400). Semibold (600) and Bold (700) are forbidden in site typography.

```typescript
/** A page's title (catalog, docs, legal…), smaller than the home page's hero. */
export const H1 = 'text-balance text-[clamp(34px,5vw,54px)] font-medium leading-[1.06] tracking-[-0.04em] text-ink';

/** Section headings, one size everywhere below a page's title. */
export const H2 = 'text-balance text-[clamp(31px,4.3vw,46px)] font-medium leading-[1.08] tracking-[-0.035em] text-ink';

/** A heading inside a page's body (docs, articles), where a section heading would shout. */
export const H2_SMALL = 'text-balance text-[24px] font-medium leading-[1.2] tracking-[-0.025em] text-ink sm:text-[26px]';

export const LEAD = 'text-pretty text-[17px] leading-[1.6] text-ink-5 sm:text-[18px]';

/** Titles inside a section (a step, a plan, a card) and the text under them. */
export const H3 = 'text-[17px] font-medium tracking-[-0.015em] text-ink';
export const BODY = 'text-pretty text-[15.5px] leading-[1.6] text-ink-5';

/** Small caps, only where a group genuinely needs naming. */
export const EYEBROW = 'text-[11.5px] font-medium uppercase tracking-[0.14em] text-ink-6';

export const FOCUS = 'outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35';
```

### 2.3 TwoTone Headings
Every section opens with a two-part sentence: the primary statement in foreground ink, the reflective aside in muted grey (`text-ink-6`):
```tsx
export function TwoTone({ title }: { title: readonly [string, string] }) {
  return (
    <>
      {title[0]} <span className="text-ink-6">{title[1]}</span>
    </>
  );
}
```
Example usage:
- `title={['Pay once.', 'Keep it forever.']}`
- `title={['Questions,', 'answered.']}`
- `title={['Your next landing page,', 'already finished.']}`

### 2.4 Buttons, Pills, and Chips
Buttons adhere strictly to continuous pill geometry (`rounded-full`) and tactile physical depression:

```typescript
/** The one accent: a pressed blue pill, for the action a page exists for. */
export const PRIMARY = `group inline-flex h-11 select-none items-center justify-center gap-3 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#0b1a4a)] bg-[color-mix(in_srgb,var(--primary)_92%,#0b1a4a)] pl-5 pr-[5px] text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(11,26,74,0.35),0_1px_2px_rgba(16,24,64,0.14)] transition-[background-color,translate,scale] duration-150 hover:bg-primary active:translate-y-px active:scale-[0.98] ${FOCUS}`;

export const PRIMARY_SM = `group inline-flex h-9 select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#0b1a4a)] bg-[color-mix(in_srgb,var(--primary)_92%,#0b1a4a)] pl-4 pr-1 text-[14px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(11,26,74,0.35),0_1px_2px_rgba(16,24,64,0.14)] transition-[background-color,translate,scale] duration-150 hover:bg-primary active:translate-y-px active:scale-[0.98] ${FOCUS}`;
```

#### The `<ArrowChip />` Signature
The primary action button embeds a white circular chip housing the blue arrow icon, which animates forward on hover:
```tsx
export function ArrowChip({ small = false, icon: Icon = ArrowRight }: { small?: boolean; icon?: React.ComponentType<{ className?: string; strokeWidth?: number }> }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-white text-primary shadow-[0_1px_2px_rgba(11,26,74,0.18)] ${small ? 'size-7' : 'size-[33px]'}`}
    >
      <Icon className={`transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none ${small ? 'size-3.5' : 'size-4'}`} strokeWidth={2} />
    </span>
  );
}
```

#### Secondary and Surface-Aware Buttons
- **`SECONDARY`**: Flat grey button on white page: `h-11 rounded-full bg-surface-3 px-5 text-[15px] font-medium text-ink hover:bg-surface-4 active:translate-y-px active:scale-[0.98]`
- **`ON_PLATE`**: When a secondary button sits on a grey plate, flat grey would lose contrast. It becomes a white card pill:
  `h-11 rounded-full bg-surface px-5 text-[15px] font-medium text-ink shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.07)] hover:bg-surface-3 active:translate-y-px active:scale-[0.98]`
- **`CHIP`**: Tag or filter pill: `h-9 rounded-full px-4 text-[14px] font-medium`. Selected: `bg-ink text-surface`; Unselected: `bg-surface-2 text-ink-4 hover:bg-surface-3`.
- **`FIELD`**: Text inputs are pill capsules: `h-10 w-full rounded-full bg-surface-2 px-4 text-[14.5px] text-ink placeholder:text-ink-7 hover:bg-surface-3 focus:bg-surface focus:shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.12),0_0_0_4px_color-mix(in_srgb,var(--primary)_18%,transparent)] outline-none`.
- **`INLINE_LINK`**: In running text, links are NOT blue. They are foreground ink with a dashed hairline: `font-medium text-ink underline decoration-edge/25 decoration-dashed underline-offset-4 hover:decoration-edge/60`.

---

## 3. Squircles and Continuous-Curvature Corners

Continuous curvature (squircle) eliminates the abrupt inflection point between straight lines and circular arcs found in standard CSS `border-radius`.

### 3.1 Implementation in `founderdada/src/app/globals.css` (lines 189–212)
`founderdada` solves squircle rendering across modern browsers (Safari 18.2+, Chrome canary) while preserving pixel-exact fallback:

```css
/* Continuous-curvature corners where the browser draws them; the same visual size from a plain radius elsewhere. */
.plate-corners {
  border-radius: 20px;
}
.plate-corners-sm {
  border-radius: 13px;
}
.plate-corners-xs {
  border-radius: 10px;
}

@supports (corner-shape: squircle) {
  .plate-corners-xs {
    border-radius: 22px;
    corner-shape: squircle;
  }
  .plate-corners {
    border-radius: 44px;
    corner-shape: squircle;
  }
  .plate-corners-sm {
    border-radius: 28px;
    corner-shape: squircle;
  }
}
```

### 3.2 Authentic `oa-design` Mathematics (`DESIGN-SKILL.md`)
For maximum fidelity where CSS `shape()` is used, `oa-design` defines the squircle via cubic Bézier handles:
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
  .squircle { border-radius: 50px; --card-clip-radius: 20px; --card-clip-handle: 3px; }
}
```
**Recommendation for restoreimgpro**: Adopt the `founderdada` `@supports (corner-shape: squircle)` class system (`plate-corners`, `plate-corners-sm`, `plate-corners-xs`). It offers zero-cost rendering, works natively with CSS box shadows, avoids clipping scrollbars or absolute tooltips, and progressively enhances on supported browsers.

---

## 4. Single Ink System and Color Tokens

### 4.1 The Ink Palette (globals.css lines 44–63 & 115–134)
The entire typography and hairline hierarchy is derived from a single neutral hue (`#262626` in light, `#ededed` in dark):

| Token | Light Value | Dark Value | Usage |
|---|---|---|---|
| `--ink` | `#262626` | `#ededed` | Primary headings (H1, H2, H3), active state text |
| `--ink-2` | `#383838` | `#dedede` | High-contrast subheadings, inline code |
| `--ink-3` | `#474747` | `#cbcbcb` | Component titles, secondary text |
| `--ink-4` | `#5b5b5b` | `#b2b2b2` | Default body copy, inactive nav labels |
| `--ink-5` | `#6b6b6b` | `#9d9d9d` | Lead text, explanatory descriptions |
| `--ink-6` | `#7d7d7d` | `#8b8b8b` | TwoTone asides, metadata timestamps |
| `--ink-7` | `#919191` | `#7a7a7a` | Table headers, footnotes, placeholder text |
| `--ink-8` | `#a6a6a6` | `#676767` | Inactive pagination, faint metadata |
| `--ink-9` | `#bcbcbc` | `#545454` | Breadcrumb dividers `/`, bullet dots `·` |
| `--ink-10` | `#d2d2d2` | `#414141` | Minimal icons, disabled indicators |
| `--ink-strong` | `#000000` | `#ffffff` | Absolute contrast highlights |

### 4.2 Stage, Surface, and Border Hierarchy
```css
:root {
  --surface: #ffffff;             /* Page body background & white raised cards */
  --surface-2: #f5f5f5;           /* Grey stage plates & recessed inner containers */
  --surface-3: #ededed;           /* Secondary flat controls & hover states */
  --surface-4: #e6e6e6;           /* Active pressed controls */
  --edge: #262626;                /* Baseline hairline color */
  --edge-rgb: 38 38 38;           /* Used for precise alphas: rgb(var(--edge-rgb)/0.06) */
  --plate-shadow: 0 1px 2px rgb(0 0 0 / 0.05);
  --float-shadow: 0 1px 2px rgb(0 0 0 / 0.06), 0 10px 30px -6px rgb(0 0 0 / 0.1);
  --primary: #305dde;             /* Single blue accent */
}
```

### 4.3 Strict Accent Discipline
In `oa-design`:
- Blue (`#305dde`) is **never** used for body links, card backgrounds, or passive decorative elements.
- Blue is spent **exclusively** on the single primary action a page or panel exists for (e.g. "Restore Image", "Get All-Access", or primary active tool tab).
- Status alerts (destructive, success, warning) are rendered as quiet text tints with subtle alpha fills (e.g. `bg-emerald-500/10 text-emerald-700`), never loud full-bleed colored banners.

---

## 5. The Premium Card Anatomy

A core requirement from the user is the **Premium Card Layout** from `oa-design`. This anatomy appears throughout `founderdada` in various specialized forms.

### 5.1 The Master Anatomy
```
┌─────────────────────────────────────────────────────────────────┐
│ Outer Squircle: bg-surface-2 (or bg-card), border/shadow, p-1   │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Header Strip (pb-2 pl-3.5 pr-2 pt-1.5):                     │ │
│ │ [Icon 16px] [Title text-sm font-medium text-ink] [See all ›]│ │
│ └─────────────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Inner Recessed Squircle: bg-surface (or #f6f6f6),           │ │
│ │ rounded-[22px] sm:rounded-[44px], FIXED HEIGHT (e.g. h-44), │ │
│ │ overflow-hidden                                             │ │
│ │   ┌───────────────────────────────────────────────────────┐ │ │
│ │   │ Row 1 (32px): full-bleed hover wash, tabular-nums     │ │ │
│ │   │ Row 2 (32px): full-bleed hover wash, tabular-nums     │ │ │
│ │   │ Row 3 (32px): full-bleed hover wash, tabular-nums     │ │ │
│ │   │ ...                                                   │ │ │
│ │   └───────────────────────────────────────────────────────┘ │ │
│ │                                                             │ │
│ │   [Bobbing Chevron Overflow Indicator (24px chip)]          │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 Concrete Implementation Blueprint for restoreimgpro
Combining `oa_design_temp.md` (lines 229–245) and `founderdada`'s card implementations (`TemplateCard.tsx`, `LiveCard.tsx`, and `LibraryView.tsx`):

```tsx
import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, Layers } from 'lucide-react';

interface PremiumCardProps {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  seeAllHref?: string;
  items: Array<{ id: string; label: string; detail: string; value: string }>;
}

export function PremiumCard({ icon: Icon = Layers, title, seeAllHref, items }: PremiumCardProps) {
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
        </div>
        {seeAllHref && (
          <Link
            href={seeAllHref}
            className="group/link inline-flex h-6 items-center gap-1 rounded-full px-2 text-[12px] text-ink-6 transition-colors hover:bg-edge/[0.05] hover:text-ink"
          >
            See all
            <ArrowRight className="size-3 transition-transform duration-200 group-hover/link:translate-x-0.5" />
          </Link>
        )}
      </header>

      {/* Recessed Inner Squircle Container */}
      <div className="relative">
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="plate-corners-sm relative h-44 overflow-y-auto bg-surface shadow-[inset_0_0_0_1px_rgb(var(--edge-rgb)/0.06)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <ul className="divide-y divide-edge/[0.04]">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex h-8 items-center justify-between px-3.5 text-[13px] transition-colors duration-150 hover:bg-edge/[0.04]"
              >
                <span className="truncate font-medium text-ink">{item.label}</span>
                <span className="ml-2 font-mono text-[12px] tabular-nums text-ink-6">{item.value}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bobbing Chevron Overflow Indicator */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-2 right-2 flex size-6 items-center justify-center rounded-full bg-surface-2 text-ink-6 shadow-[0_1px_2px_rgba(0,0,0,0.12),0_0_0_1px_rgb(var(--edge-rgb)/0.08)] transition-all duration-200 ${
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

## 6. Dashboard and Account Views Architecture

In `founderdada`, the authenticated dashboard and account interfaces are found under `src/app/account/` and `src/components/account/`:

### 6.1 Unified Layout Shell (`AccountShell.tsx`)
1. **Top Bar**: Minimalist header (`h-16`, `max-w-[1080px]`) containing the brand lockup on the left and quick navigation links on the right.
2. **Main Container**:
   ```tsx
   <main className="mx-auto flex w-full max-w-[1080px] flex-col gap-6 px-4 pb-36 pt-6 sm:gap-8 sm:px-6 sm:pt-10">
     {children}
   </main>
   ```
   Note the `pb-36` padding: this reserves space so content is never obscured by the floating dock.

### 6.2 The Bottom Dock (`dock.tsx` & `AccountShell.tsx`)
Instead of a heavy left sidebar that takes 250px of horizontal real estate and collapses awkwardly on mobile, `founderdada` utilizes a **floating bottom dock**:
- Identical on desktop and phone: resides in thumb's reach (`fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex justify-center`).
- `DOCK_BAR`: `'relative overflow-hidden rounded-[26px] bg-[#252528]/95 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.25),0_14px_36px_-8px_rgba(0,0,0,0.5)] backdrop-blur-xl'`.
- Dynamic Expansion: The active tab smoothly expands its label using CSS grid animation:
  ```tsx
  <span
    aria-hidden="true"
    className="grid transition-[grid-template-columns,opacity] duration-[420ms]"
    style={{ gridTemplateColumns: active ? '1fr' : '0fr', opacity: active ? 1 : 0 }}
  >
    <span className="overflow-hidden whitespace-nowrap">
      <span className="block pl-2 pr-1 text-[13.5px] font-medium">{item.label}</span>
    </span>
  </span>
  ```
- Two Faces (Navigation vs Profile): A single click on the avatar eases the dock's width and cross-fades into the account panel (User email, plan badge, Sign Out button).

### 6.3 Metric Stats Bands (`LibraryView.tsx` & `InsightsPage.tsx`)
Stats are grouped inside a grey squircle plate containing white raised card tiles:
```tsx
<div className="plate-corners grid gap-1.5 bg-surface-2 p-1.5 grid-cols-2 sm:grid-cols-4">
  <Stat label="Images Restored" value={totalRestored} note="34 this week" />
  <Stat label="Credits Remaining" value={credits} note="Renews in 12 days" />
  <Stat label="Average Processing Time" value="1.8s" />
  <Stat label="Plan" value="Pro Unlimited" />
</div>
```
Inside each `Stat`:
```tsx
<div className="plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] min-w-0 px-4 py-3.5 sm:px-5 sm:py-4">
  <p className="truncate text-[13px] text-ink-6">{label}</p>
  <p className="mt-1 truncate text-[20px] font-medium tracking-[-0.02em] text-ink tabular-nums sm:text-[22px]">{value}</p>
  {note && <p className="mt-0.5 truncate text-[12px] text-ink-7">{note}</p>}
</div>
```

### 6.4 Clean Tables Without Vertical Dividers
In `InsightsPage.tsx` (lines 45–89 & 220–245):
- No vertical lines.
- No heavy bold text on headers: `thead` has `bg-surface-2 text-[12.5px] font-normal text-ink-7`.
- Dividers between rows are pure hairlines: `divide-y divide-edge/[0.06]`.
- All metrics use `tabular-nums` right-aligned.
- Surrounding container: `plate-corners-sm overflow-hidden bg-surface shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]`.

---

## 7. Motion, Transitions, and The 7 Named Springs

### 7.1 The Seven Named Springs
Defined in `oa_design_temp.md` and `founderdada/src/app/tools/motion/presets.ts`:

| Spring Name | Stiffness / Damping | Physics Note | Context of Use |
|---|---|---|---|
| **`PANEL`** | 550 / 38 | Fast, controlled settle | Dropdowns, menus, selectors, side sheets |
| **`LAYOUT`** | 550 / 40 | Critically damped, zero overshoot | Measured height/width transitions, tab pill gliding |
| **`POP`** | 400 / 26 | Soft spring with gentle overshoot | Modal & dialog entrances |
| **`POP_EXIT`** | 380 / 28 | Slightly faster exit damping | Modal & dialog dismissals |
| **`BANNER`** | 400 / 30 | Low bounce arrival | Floating status pills, top notices |
| **`FLICK`** | 900 / 50 | High initial velocity | Micro icon state changes, swipe gestures |
| **`CHART`** | 300 / 25–30 | Light tracking spring | Tooltips, scrubber crosshairs, live meters |

### 7.2 Kinetic Physics and Micro-Interactions (`ui-interaction-motion.ts`)
- **`INTERACTION_PRESS`**: All buttons and clickable tiles share:
  `transition-[background-color,color,box-shadow,opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97]`
- **CSS Grid Expand/Collapse**: For accordion rows, dropdowns, and confirmation panels, `founderdada` eschews heavy height measurement libraries in favor of zero-JS layout transitions:
  ```css
  .accordion-content {
    display: grid;
    transition: grid-template-rows 500ms cubic-bezier(0.32, 0.72, 0, 1);
  }
  .accordion-content[data-open="true"] { grid-template-rows: 1fr; }
  .accordion-content[data-open="false"] { grid-template-rows: 0fr; }
  .accordion-inner { min-height: 0; overflow: hidden; }
  ```
- **In-Place Confirmation Pattern**: Instead of opening intrusive modal dialogues, `founderdada` morphs buttons in place. In `SettingsView.tsx` (lines 160–177), clicking "Delete account" changes its label to "Click again to delete", shifts styling to destructive red, and reverts automatically after 4 seconds if untouched.

---

## 8. Concrete Migration Mapping for RestoreImgPro

| Current restoreimgpro Component | Existing Style | New OA-Design / Founderdada Pattern | Target Classes |
|---|---|---|---|
| **Main Page Shell** | Dark/generic background, horizontal border rules | White page (`bg-surface`), quiet grey plates (`bg-surface-2 plate-corners`), sections spaced by `gap-28 sm:gap-40` without rules | `bg-surface text-ink-4`, `main.flex.flex-col.gap-28` |
| **Header / Nav** | Standard fixed navigation with high-contrast buttons | Full-width `SiteHeader` with gliding hover pill highlight, `CommandPalette` search, `ThemeToggle` pill, primary pass button | `sticky top-0 z-50 bg-surface shadow-[0_1px_0_rgb(var(--edge-rgb)/0.07)]` |
| **Hero Section** | Standard text with primary CTA | Center-aligned two-tone headline (weight <= 500), floating release pill, `PRIMARY` button with `<ArrowChip />`, `SECONDARY` pill | `H1`, `LEAD`, `PRIMARY` + `ArrowChip`, `COLUMN` |
| **Tool / Restoration Workspace** | Heavy modal or bordered boxed layout | Split plate workspace: Left controls plate (`bg-surface-2`), center comparison canvas on white raised card (`RAISED`), floating toolbar dock (`DOCK_BAR`) | `plate-corners bg-surface-2`, `RAISED`, `DOCK_BAR` |
| **Comparison Slider** | Generic HTML range slider | Continuous squircle viewport (`plate-corners-sm overflow-hidden`), fine 1px hairline divider with grab handle, `tabular-nums` zoom meter | `plate-corners-sm shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]` |
| **Feature Cards** | Standard card with border and shadow | Premium Card Anatomy: outer grey squircle (`p-1.5`), header strip (icon + title + see all), recessed inner squircle (`h-44`), full-bleed hover rows | `plate-corners bg-surface-2 p-1.5`, inner `plate-corners-sm bg-surface` |
| **Pricing Table** | Standard multi-tiered grid with colored headers | 3 plates with dithered dot corner accents, `H3` title, `52px tabular-nums` price, `ON_PLATE` buttons on non-featured, `PRIMARY` + `ArrowChip` on featured | `rounded-2xl border border-edge/[0.04] bg-surface-2 p-6`, `PRIMARY` |
| **Dashboard / Account** | Traditional left-sidebar admin layout | Centered column (`max-w-[1080px]`), stats band (`plate-corners grid grid-cols-4 p-1.5`), floating bottom dock (`AccountDock`), `pb-36` safe margin | `AccountShell`, `AccountDock`, `Stat` |
| **Buttons / Actions** | Squared or standard `rounded-md` buttons | Pressed pills (`rounded-full`, `h-11`/`h-9`), bevel shadow on primary, flat grey on secondary | `PRIMARY`, `SECONDARY`, `ON_PLATE` |
| **Form Inputs** | Boxy borders with sharp focus rings | Capsule fields (`h-10 rounded-full bg-surface-2 px-4`), turning white on focus with soft colored ring | `FIELD` |

---

## 9. Conclusion

The founderdada codebase provides a direct, production-tested realization of the OpenLabs `oa-design` language. By adopting its primitives (`plates.tsx`), its squircle corner definitions (`plate-corners`), its single ink system, its weight ceiling (<= 500), its bottom dock architecture, and the premium card anatomy, `restoreimgpro` will achieve a remarkably refined, lightweight, and cohesive user experience.
