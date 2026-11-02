# Handoff Report: Design System Implementation State and Tokens Survey

**Agent**: `teamwork_explorer_survey_design`  
**Date**: 2026-11-01  
**Target Milestone**: Design System Survey & Token Investigation  
**Reference Document**: `E:\tutorial\restoreimgpro\design.md` (Version 2.0.0 Master Design Specification)

---

## 1. Observation

### 1.1 Color Tokens in `app/globals.css`
In `app/globals.css`, lines 103–250 define the root and dark mode variables:

- **`:root` Tokens (`app/globals.css:103-179`)**:
  - `--primary: #cd6928;` (Warm Caramel Cognac) [Line 148]
  - `--primary-bevel-border: color-mix(in srgb, var(--primary) 76%, #2a1408);` [Line 153]
  - `--primary-bevel-bg: color-mix(in srgb, var(--primary) 92%, #2a1408);` [Line 154]
  - `--ring: #b86d3d;` [Line 150]
  - `--ink: #262422;` [Line 111]
  - `--ink-strong: #141210;` [Line 112] (Note: `design.md:230` specifies `#141312`)
  - `--ink-2` through `--ink-10`: Defined as a 10-step neutral ramp [Lines 113–121]
  - `--surface: #ffffff;` [Line 124]
  - `--surface-2: #f7f6f3;` (Parchment stage plate) [Line 125]
  - `--surface-3: #ededed;` [Line 126]
  - `--surface-4: #e6e6e6;` [Line 127]
  - `--background: #ffffff;` [Line 128]
  - `--border: color-mix(in srgb, var(--ink) 12%, transparent);` [Line 136]
  - `--input: color-mix(in srgb, var(--ink) 14%, transparent);` [Line 137]
  - `--accent: color-mix(in srgb, var(--ink) 5%, transparent);` [Line 138]
  - `--muted: color-mix(in srgb, var(--ink) 5%, transparent);` [Line 140]
  - `--muted-foreground: #78736d;` [Line 141] (Note: `design.md:249` defines `var(--ink-5)`)
  - `--edge: #262422;` [Line 157]
  - `--edge-rgb: 38 36 34;` [Line 158]
  - `--plate-shadow: 0 1px 2px rgb(38 36 34 / 0.05);` [Line 159]
  - `--float-shadow: 0 1px 2px rgb(38 36 34 / 0.06), 0 10px 30px -6px rgb(38 36 34 / 0.12);` [Line 160]

- **`.dark` Tokens (`app/globals.css:181-250`)**:
  - `--background: #0c0c0b;` [Line 198]
  - `--surface-2: #181816;` [Line 199]
  - `--surface: #262624;` [Line 200]
  - `--surface-3: #30302d;` [Line 201]
  - `--surface-4: #3a3a36;` [Line 202]
  - `--ink: #eae7e3;` [Line 185]
  - `--ink-strong: #ffffff;` [Line 186]
  - `--ink-2` through `--ink-10`: Inverted ramp [Lines 187–195]
  - `--border: color-mix(in srgb, var(--ink) 14%, transparent);` [Line 210]
  - `--input: color-mix(in srgb, var(--ink) 16%, transparent);` [Line 211]
  - `--primary: #cd6928;` [Line 222] (Note: `design.md:392` notes dark accent `--primary: #e07c38`, while `design.md:68` notes `--primary: #cd6928, dark: #cd6928`; `--chart-1: #e07c38` is present at Line 240)
  - `--edge: #eae7e3;` [Line 230]
  - `--edge-rgb: 234 231 227;` [Line 231]
  - `--plate-shadow: 0 1px 2px rgb(0 0 0 / 0.50);` [Line 232]

- **Tailwind v4 Theme Mapping (`app/globals.css:252-326`)**:
  - `@theme inline` maps `--color-surface`, `--color-surface-2`, `--color-surface-3`, `--color-surface-4`, `--color-ink`, `--color-ink-strong`, `--color-ink-2`..`10`, `--color-edge`.
  - Legacy compatibility aliases `--color-brand-bg`, `--color-brand-surface`, `--color-brand-orange: var(--primary);`, `--color-brand-black: var(--ink)` are mapped [Lines 309–314].
  - **Missing Theme Shadow**: `--plate-shadow` is NOT mapped to `--shadow-plate` in `@theme inline`, requiring manual arbitrary syntax `shadow-[var(--plate-shadow)]`.

### 1.2 Font Setup
- **Font Files**: Open Runde is self-hosted in `public/fonts/open-runde/` (`.woff` and `.woff2` files for weights 400, 500, 600, 700). There is no `app/fonts/` directory.
- **Font Declarations (`app/globals.css:14-84`)**: Eight `@font-face` rules register `'Open Runde'` and `'OpenRunde'` for weights 400, 500, 600, 700 with `font-display: swap;`.
- **Preloading (`app/layout.tsx:128-148`)**: Three `<link rel="preload" as="font" type="font/woff2">` tags preload weights 400, 500, and 600 `.woff2`.
- **Tailwind Font Utility (`app/globals.css:307`)**:
  ```css
  --font-sans: OpenRunde, "Open Runde", var(--font-inter), sans-serif;
  ```
- **Global Body Font Rule (`app/globals.css:335`)**:
  ```css
  body {
    font-family: OpenRunde, "Open Runde", var(--font-inter), sans-serif !important;
  }
  ```
- **Discrepancy**: `design.md:24` mandates a font-weight ceiling $\le 500$, but `@font-face` declarations for weights 600 and 700 are still registered, and `h1` global style in `app/globals.css:353` specifies `font-weight: 600`. In addition, line 356 has `color: #181925;` instead of `color: var(--ink);`.

### 1.3 Plate Utilities
In `app/globals.css:907-930`:
```css
.plate-corners { border-radius: 20px; }
.plate-corners-sm { border-radius: 13px; }
.plate-corners-xs { border-radius: 10px; }

@supports (corner-shape: squircle) {
  .plate-corners-xs { border-radius: 22px; corner-shape: squircle; }
  .plate-corners-sm { border-radius: 28px; corner-shape: squircle; }
  .plate-corners { border-radius: 44px; corner-shape: squircle; }
}
```
- Continuous squircle utilities `.plate-corners`, `.plate-corners-sm`, and `.plate-corners-xs` are defined and operational.
- Plate elevation shadow is configured via CSS variable `--plate-shadow`.

### 1.4 Spring Motion System
- In `app/globals.css`, `package.json`, and across all source code:
  - **Zero** spring animation variables or utility classes exist for the 7 named springs (`PANEL`, `LAYOUT`, `POP`, `POP_EXIT`, `BANNER`, `FLICK`, `CHART`) defined in `design.md:478-489`.
  - Neither `lib/tokens.ts` nor `lib/springs.ts` exists.
  - The arrival blur-to-sharp animation `@keyframes oa-arrive` from `design.md:501` is not declared in `globals.css`.

### 1.5 Shared UI Components State
- **Button Primitives (`components/ui/button.tsx`)**:
  - `buttonVariants` specifies `default` (cognac bevel styling) and `secondary` (surface-3 styling), and `size.cta` (`h-11 pl-5 pr-[5px] gap-3`).
  - **Missing**: There is no Primary CTA Button component with the 33px white circular badge (`size-[33px]`) and `ArrowRight`.
  - In `app/globals.css:472-551`, utility classes `.btn-primary`, `.btn-primary-badge`, and `.btn-secondary` are defined, but rarely used by components.
  - Instead, `components/landing/Hero.tsx:39-45` and `components/landing/Pricing.tsx:186-192` duplicate a massive raw 250-character `className` string.
- **Structural Primitives Module (`components/site/plates.tsx`)**:
  - Only contains 32 lines exporting `COLUMN`, `PLATE`, `RAISED`, `FOCUS`, `H1`, `H2`, `LEAD`, `H3`, `BODY`, `EYEBROW`.
  - **Missing from `plates.tsx`** (compared to `design.md:567-643`):
    - `TwoTone` component
    - `PRIMARY` button class string
    - `PRIMARY_SM` button class string
    - `SECONDARY` button class string
    - `ON_PLATE` button class string
    - `ArrowChip` component
    - `FIELD` input class string
    - `INLINE_LINK` class string
    - `H2_SMALL` heading class string
- **Cards and Section Containers (`p-2 sm:p-2.5` & `gap-2 sm:gap-2.5`)**:
  - Compliant: `components/landing/Hero.tsx:57,78`, `components/landing/HowItWorks.tsx:133`, `components/landing/Showcase.tsx:107` adhere to `plate-corners bg-surface-2 p-2 sm:p-2.5` and `gap-2`.
  - Non-compliant:
    - `components/landing/Pricing.tsx:41,115`: Articles use `p-6 sm:p-7` without outer stage plate container.
    - `components/main-dashboard-client.tsx:41`: Bento container uses `bg-[#E6E6E6] p-4 rounded-[2rem]`.
    - Feature landing pages (`components/old-photo-restoration/DamageTypes.tsx`, `components/pages/colorize-hero.tsx`, etc.): Use `bg-brand-surface p-2 sm:p-3 rounded-[2rem]` or `rounded-[2.2rem] p-6 sm:p-10`.
    - Informational pages (`/about`, `/compare`, `/editorial-policy`, `/guides`, `/methodology`, `/restoration-benchmark`): Have zero plate architecture.
- **Prohibited Colors (Blue, Purple, Pink)**:
  - In `components/main-dashboard-client.tsx`:
    - Line 99: `bg-purple-500 animate-pulse` on Animate Photo card
    - Line 257: `bg-pink-500 animate-pulse` on Nostalgic Hug card
    - Line 285: `bg-blue-500 animate-pulse` on Digital Frame card
  - In `components/ai-family-portrait/real-examples.tsx`: Contains `purple-` badges.
  - In `components/old-photo-restoration/Hero.tsx`, `components/pages/colorize-hero.tsx`, `app/compare/page.tsx`: Heavy legacy orange `bg-[#FF4D00]` and `font-[850]`.

### 1.6 Preview Showcase Implementations (`components/preview/`)
The `components/preview/` directory contains 5 comprehensive reference implementations:
1. `PremiumCardPreview.tsx`: Master OA Premium Card with `clipPath: shape(...)`, strict fixed `h-44` (176px) recessed scroll area, 24px bobbing chevron overflow indicator (`oa-card-bob 1.4s ease-in-out infinite`), 32px full-bleed hover rows, status dots, and tabular numerals.
2. `SectionPlatePreview.tsx`: Stage plate (`PLATE` + `RAISED`) with TwoTone title, white squircle cards, and Primary action pill with white arrow chip.
3. `DashboardPreview.tsx`: Centered `max-w-[1080px]` dashboard container, 4-column stats band, squircle tool cards, dividerless activity table plate, and floating glass bottom dock.
4. `WorkspacePreview.tsx`: Slim squircle image comparison canvas with grab capsule, floating action pill toolbar, and batch queue drawer.
5. `PricingPreview.tsx`: 3-tier pricing plate table, monthly/annual toggle pill, and recommended tier with single warm cognac border highlight (`border-2 border-[#cd6928]`).

---

## 2. Logic Chain

1. **Tokens Readiness**:
   - `app/globals.css` successfully implements the core Archival Heritage color palette (`--primary: #cd6928`, `--ink: #262422`, `--surface: #ffffff`, `--surface-2: #f7f6f3`, `--edge-rgb: 38 36 34`) and squircle utilities (`.plate-corners`, `.plate-corners-sm`).
   - *Therefore*: The foundation for styling is already loaded globally, but downstream components lack standardized helpers to consume them cleanly.

2. **Primitive Gaps Cause Code Duplication**:
   - Because `components/site/plates.tsx` lacks `PRIMARY`, `SECONDARY`, `ArrowChip`, `TwoTone`, and `FIELD`, developers have either copy-pasted 250-character Tailwind strings (as in `Hero.tsx`) or fallen back to ad-hoc buttons (as in `Navbar.tsx` using `Sparkles`).
   - *Therefore*: Upgrading `components/site/plates.tsx` to export all primitives specified in `design.md:567-643` is an immediate, zero-risk prerequisite that unblocks page migration batches.

3. **Missing Master `PremiumCard` Component**:
   - `design.md:46` specifies `components/ui/premium-card.tsx` as the core dashboard and tool component. Currently, this code only exists inside `components/preview/PremiumCardPreview.tsx`.
   - *Therefore*: Extracting this implementation into `components/ui/premium-card.tsx` will allow the dashboard and workspace migrations to cleanly adopt the invariant `h-44` baseline without reimplementing the bobbing chevron and squircle clip-path.

4. **Missing Motion Tokens**:
   - The 7 named springs from `design.md:478-489` (`PANEL`, `LAYOUT`, `POP`, `POP_EXIT`, `BANNER`, `FLICK`, `CHART`) are currently not declared anywhere in CSS or TypeScript.
   - *Therefore*: A centralized `lib/tokens.ts` (or `lib/springs.ts`) exporting Framer Motion transition objects and CSS timing curves is required so that dialogs, docks, and tabs conform to `LAYOUT` ($\zeta = 0.8528$) and `PANEL` dynamics.

5. **Customer-Facing Page Non-Compliance**:
   - Feature pages, dashboard, and editorial pages continue to display legacy orange `#FF4D00`, banned colors (purple, blue, pink in dashboard), `font-[850]`, and uncalibrated container padding.
   - *Therefore*: A batched rollout plan is required to migrate each page cluster, replacing legacy classes with `plate-corners bg-surface-2 p-2 sm:p-2.5`, `plate-corners-sm bg-surface`, Open Runde typography ($\le 500$), and standardized buttons.

---

## 3. Caveats

- **No Source Modifications Made**: This investigation strictly obeyed the read-only exploration constraint. No project source files were altered.
- **Tailwind v4 Configuration**: The project runs Tailwind CSS `^4.1.9` with `@tailwindcss/postcss`. Tailwind v4 does not use `tailwind.config.ts`; configuration is declared inline in `app/globals.css` via `@theme inline`. Adding new tokens should be done directly in `app/globals.css`.
- **Pre-existing Builds**: Build status was inspected via package declarations; TypeScript compilation and build execution were not triggered to preserve environment state during survey.

---

## 4. Conclusion

The design system implementation in `restoreimgpro` is partially established in `app/globals.css` (color tokens, font `@font-face` declarations, and squircle utilities are active), and fully prototyped in isolated preview components (`components/preview/*`). However, critical gaps exist:

1. **Missing Primitives in `components/site/plates.tsx`**: `TwoTone`, `ArrowChip`, `PRIMARY`, `PRIMARY_SM`, `SECONDARY`, `ON_PLATE`, `FIELD`, `INLINE_LINK`, `H2_SMALL` are missing.
2. **Missing Master Components**: `components/ui/premium-card.tsx` is not yet created in `components/ui/`.
3. **Missing Motion Engine**: The 7 named springs and `@keyframes oa-arrive` are entirely missing from the codebase.
4. **Site-Wide Design Debt**: Customer-facing pages still have legacy `#FF4D00` buttons, `font-[850]` headings, unconstrained card padding, and banned purple/blue/pink indicator dots on the dashboard.

### Recommended Standardization Plan
Before touching page code, Phase 1 should complete the shared primitives:
1. Update `components/site/plates.tsx` to export all primitives from `design.md:567-643`.
2. Create `components/ui/premium-card.tsx` extracted from `components/preview/PremiumCardPreview.tsx`.
3. Create `lib/tokens.ts` exporting the 7 named springs for Framer Motion and CSS.
4. Add `@keyframes oa-arrive` and map `--shadow-plate` in `app/globals.css`.
5. Fix `h1` color in `globals.css:356` from `#181925` to `var(--ink)`.

---

## 5. Verification Method

To independently verify these observations:
1. **Color Token Verification**:
   ```powershell
   grep -n "primary:" app/globals.css
   grep -n "edge-rgb:" app/globals.css
   grep -n "plate-corners" app/globals.css
   ```
2. **Font Verification**:
   Inspect `public/fonts/open-runde/` to verify WOFF/WOFF2 font assets exist. Inspect `app/layout.tsx:128-148` for font preloads.
3. **Missing Springs Verification**:
   Search the codebase for spring tokens:
   ```powershell
   grep -rn "LAYOUT" components/ lib/ app/globals.css
   grep -rn "oa-arrive" app/globals.css
   ```
   (Verify no hits in active CSS or TS files).
4. **Prohibited Colors Audit**:
   Verify banned color occurrences in `components/main-dashboard-client.tsx`:
   ```powershell
   grep -n "purple-500" components/main-dashboard-client.tsx
   grep -n "pink-500" components/main-dashboard-client.tsx
   grep -n "blue-500" components/main-dashboard-client.tsx
   ```
5. **Primitives Parity Check**:
   Compare `components/site/plates.tsx` against `design.md:567-643` to verify the absence of `TwoTone`, `ArrowChip`, and action pills.
