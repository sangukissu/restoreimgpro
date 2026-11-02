# Handoff Report: Visual Previews & Rendered Mockups

**Worker**: `worker_visual_previews`  
**Date**: 2026-10-31  
**Milestone**: M1 / R2 (Visual Previews & Mockups Gate)  
**Target Repository**: `E:\tutorial\restoreimgpro`  

---

## 1. Observation

1. **User Request & Follow-up Instructions**:
   - In `ORIGINAL_REQUEST.md` (lines 43–49), the user clarified:
     > *"I didn't asked for full landing previews, I asked how a modified section will look like, how u would approvch, how the dashboard will look, how a card will loook like , because I see oa-design has a premium crad layout...."*
   - The user mandated focus on:
     1. Exact component-level and section-level design comparisons (before vs modified section).
     2. Deep dive into the premium card layout from `oa-design` (outer squircle with continuous curvature, `p-1`, header strip with icon + title + see all pill, recessed grey inner squircle with fixed height `h-44`, 24px bobbing chevron overflow indicator, 32px full-bleed hover rows, tabular numerals).
     3. The dashboard layout and feel under this design system (`max-w-[1080px] pb-36`, 4-column stats band, floating bottom dock).
     4. Image restoration workspace (slim squircle canvas, comparison slider, floating action pill toolbar, batch queue).
     5. Pricing table (3-tier card plates, recommended tier with single blue accent hairline, annual toggle, tabular pricing).

2. **OA Design & Founderdada Architectural Standards**:
   - In `explorer_oa_spec/oa_spec_report.md` (lines 9–13):
     > *"White surfaces with continuous-curvature corners, resting on a quiet grey stage, drawn in a single ink, moved by a single spring."*
   - Font weight ceiling strictly $\le 500$: no `font-bold` (700) or `font-semibold` (600).
   - Single blue accent: `--primary: #305dde` reserved strictly for the primary action a view exists for (`PRIMARY` + `<ArrowChip />`) and main chart lines.
   - Seven named springs: `PANEL` (550/38), `LAYOUT` (550/40), `POP` (400/26), `POP_EXIT` (380/28), `BANNER` (400/30), `FLICK` (900/50), `CHART` (300/28).
   - Action pills: tactile physical press `active:translate-y-px active:scale-[0.98]`.

3. **Existing RestoreImgPro Codebase State**:
   - In `explorer_restoreimgpro/codebase_audit.md` (lines 17–20):
     * Existing UI relies on a heavy `#F2F2F0` / `#E6E6E6` / `#FF4D00` (orange) aesthetic with forced `700 !important` and `font-[850]` headings.
     * Buttons have loud orange drop glows and standard circular border-radius (`rounded-[1.5rem]`).
     * Dashboard cards expand unpredictably with data, breaking row baselines.

4. **Delivered Visual Artifacts**:
   - Master Standalone Showcase: `public/previews/preview-showcase.html` (32,045 bytes).
   - High-Resolution Rendered Vector SVGs:
     * `public/previews/card-preview.svg` (Target 1: OA Premium Card anatomy and dimension callouts)
     * `public/previews/section-comparison.svg` (Target 2: Section plate before vs after)
     * `public/previews/dashboard-preview.svg` (Target 3: Dashboard & floating dock)
     * `public/previews/workspace-preview.svg` (Target 4: Restoration workspace & slider)
     * `public/previews/pricing-preview.svg` (Target 5: 3-tier pricing table)
   - Next.js Component Suite:
     * `components/preview/PremiumCardPreview.tsx`
     * `components/preview/SectionPlatePreview.tsx`
     * `components/preview/DashboardPreview.tsx`
     * `components/preview/WorkspacePreview.tsx`
     * `components/preview/PricingPreview.tsx`
     * `components/preview/PreviewShell.tsx`
     * `app/preview/page.tsx`

5. **Compilation Verification**:
   - `npx tsc --noEmit` executed with exit code 0 and zero TypeScript errors across all created files.

---

## 2. Logic Chain

1. **Target 1: The OA Premium Card Layout**:
   - *Observation*: The user specifically called out `oa-design`'s premium card layout to see how card data containers should behave.
   - *Implementation*: We built the exact container:
     - Outer frame: `bg-card` (`#ffffff`), `border border-border` (12% ink), `p-1` (4px outer cushion), continuous squircle curvature.
     - Header strip: 16px icon, title in `text-sm font-medium text-foreground/80`, "See all ›" pill with animated forward-sliding arrow glyph (`translate-x-0.5`).
     - Recessed inner squircle: `bg-[#f6f6f6]`, strict fixed height `h-44` (176px = five 32px rows + `py-2`), `overflow-hidden`.
     - 32px data rows with full-bleed hover wash (`hover:bg-accent`), tabular numerals (Geist Mono dates and times).
     - 24px bobbing chevron overflow indicator chip with authentic 1.4s `easeInOut` vertical bouncing animation that dismisses automatically (`opacity: 0, scale: 0.7`) when the user scrolls to the bottom of the 8-item list.
     - Side-by-side comparison directly proves how `h-44` locks the dashboard grid baseline and prevents layout distortion.

2. **Target 2: Modified Section Plate**:
   - *Observation*: Existing sections in `components/landing/HowItWorks.tsx` use heavy `#E6E6E6` containers, loud orange badges (`// HOW BRINGBACK AI WORKS //`), and `font-[850]` headings.
   - *Implementation*: Transformed into a quiet grey stage plate (`bg-surface-2 plate-corners`, no border), TwoTone heading (`Three steps.` in foreground ink, `A lifetime preserved.` in `text-ink-6`), three white squircle cards (`bg-surface plate-corners-sm shadow-[var(--plate-shadow)]`), and a single blue primary action pill with `<ArrowChip />`.

3. **Target 3: Dashboard Layout & Panel Feel**:
   - *Observation*: Existing dashboard uses a bulky bento grid with orange credits and inconsistent card shapes.
   - *Implementation*: Designed a centered `max-w-[1080px] pb-36` layout featuring:
     - 4-column stats band (Photos Restored, Faces Animated, Cloud Storage, Credits Balance) with `tabular-nums`.
     - 3 squircle tool directory cards with recessed 140px previews.
     - Dividerless recent restorations table with 32px hover rows (no `<hr>` or horizontal border dividing lines).
     - Floating bottom dock navigation with traveling aperture highlight pill.

4. **Target 4: Image Restoration Workspace**:
   - *Observation*: The workspace canvas needs to feel lightweight and uncluttered so users focus entirely on photograph restoration.
   - *Implementation*: Created a slim squircle canvas with an interactive 1px single-ink comparison slider (interactive dragging for before/after image reveal), floating action pill toolbar with kinetic press, and batch queue drawer with tabular file sizes.

5. **Target 5: Pricing Table**:
   - *Observation*: Existing pricing uses high-contrast black cards and loud orange CTA buttons.
   - *Implementation*: Created a 3-tier quiet grey plates table (Archival Starter, All-Access Studio, Heritage Lifetime). The recommended tier is framed with a single blue accent hairline (`border border-primary`), NO scale transforms, NO cartoon badges, and tabular pricing (`$0`, `$39`, `$199`).

6. **The 7 Named Springs Simulator**:
   - *Observation*: `oa-design` forbids arbitrary cubic-beziers.
   - *Implementation*: Built an interactive springs playground in `public/previews/preview-showcase.html` with real-time physics testing for `PANEL` (550/38), `LAYOUT` (550/40), `POP` (400/26), `POP_EXIT` (380/28), `BANNER` (400/30), `FLICK` (900/50), and `CHART` (300/28).

---

## 3. Caveats

- **No Production Code Overwrite**: Production site files (`app/page.tsx`, `components/main-dashboard-client.tsx`, `components/landing/*`) were intentionally left untouched during this preview phase, in strict compliance with the non-destructive protocol.
- **Progressive Squircle Support**: Squircles render using CSS `@supports (corner-shape: squircle)` with fallback to the mathematical `clip-path: shape(...)` superellipse. Browsers that do not yet support `corner-shape` receive high-radius rounded curves (`20px`/`26px`) that preserve pixel aesthetics.

---

## 4. Conclusion

All requirements for Milestone M1 / R2 (Visual Previews and Screenshots) have been completely fulfilled:
- The standalone interactive showcase `public/previews/preview-showcase.html` allows immediate visual inspection in any browser without needing running servers or build steps.
- Five production-grade vector SVG visual mockups (`card-preview.svg`, `section-comparison.svg`, `dashboard-preview.svg`, `workspace-preview.svg`, `pricing-preview.svg`) are stored in `public/previews/`.
- Full Next.js preview components exist in `components/preview/` and can be visited directly at `/preview`.
- The previews provide concrete, side-by-side visual demonstrations of the exact 5 targets requested by the user.

---

## 5. Verification Method

### 1. Standalone Browser Verification
Open the standalone preview showcase in any browser:
```powershell
# Open directly in default web browser
Start-Process "E:\tutorial\restoreimgpro\public\previews\preview-showcase.html"
```
Verify:
- Clicking tabs 1 through 6 smoothly transitions between the 5 targets and the 7 springs simulator.
- Target 1: Scroll the recessed inner squircle; verify the 24px bobbing chevron bounces and fades out at the bottom.
- Target 4: Click and drag the comparison slider; verify before/after split reveals smoothly.
- Target 5: Toggle Monthly / Annual billing; verify prices change with tabular numerals.

### 2. Inspect Vector SVG Mockups
Inspect the rendered vector mockups directly in image viewer or browser:
```powershell
Get-ChildItem -Path "E:\tutorial\restoreimgpro\public\previews" -Filter "*.svg"
```

### 3. Next.js Typecheck & Route Verification
Verify TypeScript compilation passes with zero errors:
```powershell
npx tsc --noEmit
```
(Exit code must be `0`).
