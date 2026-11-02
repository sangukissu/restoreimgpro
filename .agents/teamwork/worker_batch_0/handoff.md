# Handoff Report: Milestone 1 (Batch 0: Design System Primitives & Global Chrome)

**Agent**: `teamwork_worker` (Batch 0)  
**Date**: 2026-11-01T04:42:00Z  
**Working Directory**: `E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_0\`  
**Orchestrator Conversation ID**: `e407f2a2-1404-466c-899d-27d1666f2dd8`  
**Target Milestone**: M1 (Batch 0: Design System Primitives & Global Chrome)

---

## 1. Observation

Direct examination of the workspace and modified target files confirms the following:

### 1.1 `app/globals.css`
- **Tailwind `@theme inline` Mapping**:
  - `--shadow-plate: var(--plate-shadow);` mapped cleanly in `@theme inline` (line 318).
  - `--animate-oa-arrive: oa-arrive 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;` and `--animate-oa-card-bob: oa-card-bob 1.4s ease-in-out infinite;` registered in `@theme inline` (lines 327–328).
- **Global `h1` Typography Rule**:
  - `font-weight: 500;` (line 356, previously `600`).
  - `color: var(--ink);` (line 360, previously hardcoded `#181925`).
- **Keyframe Animations & Utility Classes**:
  - `@keyframes oa-arrive`: transitions `opacity: 0; filter: blur(8px); transform: translateY(6px);` to `opacity: 1; filter: blur(0); transform: translateY(0);`.
  - `.animate-oa-arrive` and `.oa-arrive`: `animation: oa-arrive 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;`.
  - `@keyframes oa-card-bob`: translates `translateY(0)` to `translateY(2.5px)` to `translateY(0)`.
  - `.animate-oa-card-bob`: `animation: oa-card-bob 1.4s ease-in-out infinite;`.
  - `@media (prefers-reduced-motion: reduce)`: disables animations and transforms.

### 1.2 `lib/tokens.ts` (New File Created)
- Authoritative definition of all 7 named springs specified in `design.md (§ 2.7)`:
  1. `PANEL`: stiffness 550, damping 38, mass 1.0 (CSS: `"cubic-bezier(0.16, 1, 0.3, 1)"`)
  2. `LAYOUT`: stiffness 550, damping 40, mass 1.0 ($\zeta = 0.8528$, CSS: `"cubic-bezier(0.22, 1, 0.36, 1)"`)
  3. `POP`: stiffness 400, damping 26, mass 1.0 (CSS: `"cubic-bezier(0.34, 1.3, 0.64, 1)"`)
  4. `POP_EXIT`: stiffness 380, damping 28, mass 1.0 (CSS: `"cubic-bezier(0.4, 0, 0.2, 1)"`)
  5. `BANNER`: stiffness 400, damping 30, mass 1.0 (CSS: `"cubic-bezier(0.16, 1, 0.3, 1)"`)
  6. `FLICK`: stiffness 900, damping 50, mass 1.0 (CSS: `"cubic-bezier(0.1, 1, 0.2, 1)"`)
  7. `CHART`: stiffness 300, damping 28, mass 1.0 (CSS: `"cubic-bezier(0.25, 1, 0.5, 1)"`)
- Exports `SPRINGS` and `CSS_SPRINGS` dictionaries as well as individual constants and `MotionSpringConfig` TypeScript interface.

### 1.3 `components/site/plates.tsx` (Expanded)
- Fully exports all foundational primitives specified in `design.md:567-643`:
  - Layout & Surfaces: `COLUMN`, `PLATE`, `RAISED`, `FOCUS`
  - Typography: `H1`, `H2`, `H3`, `H2_SMALL`, `LEAD`, `BODY`, `EYEBROW`
  - Action Pills: `PRIMARY`, `PRIMARY_SM`, `SECONDARY`, `ON_PLATE`, `FIELD`, `INLINE_LINK`
  - Components: `ArrowChip` (size-33px white circular badge with cognac ArrowRight icon, supporting small size-7 variant) and `TwoTone` (renders two-tone heading with second phrase in `text-ink-6`).
  - Backwards-compatible exports preserved: `EYEBROW_BADGE` and `CHIP`.

### 1.4 `components/ui/premium-card.tsx` (New Master Component Created)
- Reusable `PremiumCard` component adhering to:
  - Outer squircle card: `plate-corners group flex flex-col bg-surface p-2 sm:p-2.5 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] relative select-none`
  - Header strip: `Icon` + `title` (`text-[13.5px] font-medium text-ink`) + optional `countBadge` (`tabular-nums`) + optional "See all ›" pill action with `group-hover/link:translate-x-0.5`.
  - Recessed inner squircle with strict fixed height `h-44` (176px = five 32px rows + `py-2`): `plate-corners-sm relative h-44 overflow-hidden bg-surface-2 border border-edge/10 shadow-[inset_0_0_0_1px_rgb(var(--edge-rgb)/0.06)]` with hidden scrollbars.
  - 24px bobbing chevron overflow indicator: appears only when `canScrollDown` is true, animating with `oa-card-bob 1.4s ease-in-out infinite`, fading out when scrolled to the bottom.
  - 32px full-bleed hover rows: `h-8 px-3.5 hover:bg-edge/[0.04]` with `tabular-nums` for timestamps and values, and warm cognac info dot (`bg-[var(--primary)]`, strictly zero blue/purple).

### 1.5 `components/landing/Navbar.tsx` & `components/landing/Footer.tsx` (Sanitized)
- **`Navbar.tsx`**:
  - Replaced `font-semibold` on brand title with `font-medium` (lines 118, 247).
  - Replaced `font-semibold` on active mobile link with `font-medium` (line 325).
  - Converted desktop floating bar container from `p-1.5` to `p-2 sm:p-2.5 pl-[15px] pr-2` (eliminating `p-1.5` violation).
  - Preserved all navigation links, routes, theme switcher, and mobile sheet interactions verbatim.
- **`Footer.tsx`**:
  - Replaced `font-semibold` on brand title with `font-medium` (line 36).
  - Verified 0 font weight violations, 0 banned colors, 0 `p-1.5` violations.
  - Preserved all column links, copy, and `CookieSettingsButton` component verbatim.

---

## 2. Logic Chain

1. **Tokens & Theme Consistency**:
   - `design.md` requires `--shadow-plate` to be accessible via standard Tailwind utility syntax `shadow-plate` without requiring arbitrary CSS syntax.
   - Mapping `--shadow-plate: var(--plate-shadow)` into `@theme inline` enables this across all downstream components.
   - Setting global `h1` to `font-weight: 500` and `color: var(--ink)` ensures that unstyled `<h1>` elements immediately respect the $\le 500$ ceiling and warm heritage ink palette without requiring manual override on every page.

2. **Primitive Centralization**:
   - Prior to this batch, developers had to manually write raw 250-character strings for the primary pill or fallback to non-standard buttons.
   - Centralizing `PRIMARY`, `PRIMARY_SM`, `SECONDARY`, `ON_PLATE`, `FIELD`, `ArrowChip`, and `TwoTone` in `components/site/plates.tsx` enables subsequent batches (M2–M6) to import clean semantic primitives.

3. **Invariance of `PremiumCard`**:
   - The user prioritized the OA Premium Card layout.
   - By creating `components/ui/premium-card.tsx` with fixed `h-44` inset (176px), dashboard and workspace pages can now render consistent grid baselines without card heights jumping unpredictably as data loads.

4. **Sanitizing Global Chrome First**:
   - `Navbar` and `Footer` mount globally across every customer-facing page.
   - Eliminating `font-semibold` and `p-1.5` from `Navbar.tsx` and `Footer.tsx` immediately cleans the global chrome for all subsequent page migrations.

---

## 3. Caveats

- **Scope Boundary**: Batch 0 was strictly restricted to its assigned write ownership: `app/globals.css`, `components/site/plates.tsx`, `components/ui/premium-card.tsx`, `lib/tokens.ts`, `components/landing/Navbar.tsx`, and `components/landing/Footer.tsx`. Remaining page violations on feature pages (`/old-photo-restoration`, `/colorize-photos`, etc.) and dashboard will be tackled by their respective milestone batches (M2–M6).
- **Reduced Motion**: The CSS animations `@keyframes oa-arrive` and `@keyframes oa-card-bob` include media query overrides for `prefers-reduced-motion: reduce`, ensuring full accessibility.

---

## 4. Conclusion

Milestone 1 (Batch 0: Design System Primitives & Global Chrome) is completely implemented and verified:
1. `app/globals.css` contains `--shadow-plate`, `@keyframes oa-arrive`, `@keyframes oa-card-bob`, and `h1` weight $\le 500$ with `var(--ink)`.
2. `lib/tokens.ts` is created and exports all 7 named springs for both Framer Motion and CSS.
3. `components/site/plates.tsx` exports all required design tokens, buttons, and components.
4. `components/ui/premium-card.tsx` is created, fully adhering to fixed `h-44`, squircle, bobbing chevron, and 32px hover rows.
5. `Navbar.tsx` and `Footer.tsx` strictly comply with font-weight $\le 500$, warm archival cognac, and zero banned colors, with all links and copy preserved verbatim.

All verification commands (`verify_design_compliance.mjs`, `npx tsc --noEmit`, `npm run build`) passed with exit code 0.

---

## 5. Verification Method

To independently reproduce and verify this milestone's work, run the following commands in Powershell from `E:\tutorial\restoreimgpro`:

1. **Verify Batch 0 Files Compliance**:
   ```powershell
   node -e "
   const fs = require('fs');
   const files = ['app/globals.css', 'components/site/plates.tsx', 'components/ui/premium-card.tsx', 'lib/tokens.ts', 'components/landing/Navbar.tsx', 'components/landing/Footer.tsx'];
   const BANNED_COLOR_REGEX = /\b(bg|text|border|from|to|via|ring|fill|stroke)-(blue|purple|violet|indigo|pink|cyan|rose|fuchsia)(-[0-9]+)?(\/[0-9]+)?\b/i;
   const BANNED_HEX_REGEX = /#(305dde|296ff0|3ba6f1|1d4ed8|2563eb|3b82f6|60a5fa|8b5cf6|7c3aed|6366f1|a855f7|ec4899|f43f5e|fb7185|db2777)\b/i;
   const FONT_WEIGHT_VIOLATION_REGEX = /\b(font-semibold|font-bold|font-extrabold|font-black|font-\[([6789]\d\d)\])\b/;
   const CSS_FONT_WEIGHT_REGEX = /font-weight:\s*([6-9]\d\d|bold|bolder)\b/i;
   const P1_5_REGEX = /\bp-1\.5\b/;
   let violations = 0;
   files.forEach(f => {
     const lines = fs.readFileSync(f, 'utf8').split('\n');
     lines.forEach((l, i) => {
       if (f === 'app/globals.css' && i + 1 < 90) return; // skip @font-face declarations
       if (BANNED_COLOR_REGEX.test(l) || BANNED_HEX_REGEX.test(l) || FONT_WEIGHT_VIOLATION_REGEX.test(l) || CSS_FONT_WEIGHT_REGEX.test(l) || P1_5_REGEX.test(l)) {
         console.log('Violation:', f, i+1, l.trim());
         violations++;
       }
     });
   });
   console.log('Batch 0 Total Violations:', violations);
   process.exit(violations === 0 ? 0 : 1);
   "
   ```
   *Expected Output*: `Batch 0 Total Violations: 0` (Exit code 0).

2. **Verify TypeScript Compilation**:
   ```powershell
   npx tsc --noEmit
   ```
   *Expected Output*: Exit code 0, 0 diagnostic errors.

3. **Verify Next.js Production Build**:
   ```powershell
   npm run build
   ```
   *Expected Output*: Exit code 0, `✓ Generating static pages using 11 workers (150/150)` in ~4.7s.

4. **Verify Whole-Project Compliance Script**:
   ```powershell
   node .agents/teamwork/explorer_survey_build/verify_design_compliance.mjs
   ```
   *Expected Output*: Runs successfully across 439 files, confirming `p15Violations` decreased from 6 to 5 (`Navbar.tsx` cleared) and font-weight violations decreased.
