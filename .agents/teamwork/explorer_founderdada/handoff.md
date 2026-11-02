# Handoff Report: Founderdada Reference Investigation

**Role**: Explorer 2 (Founderdada Reference Investigator)  
**Recipient**: Parent Orchestrator (`c717bd37-f878-4cca-93ce-bccab8e2a2d6`)  
**Working Directory**: `E:\tutorial\restoreimgpro\.agents\teamwork\explorer_founderdada\`  
**Date**: 2026-10-31  

---

## 1. Observation

Direct code observations from `E:\tutorial\founderdada` and `E:\tutorial\restoreimgpro\oa_design_temp.md`:

1. **Plates Philosophy and Primitives (`E:\tutorial\founderdada\CLAUDE.md`:18-25 & `src/components/site/plates.tsx`:10-45)**:
   - `COLUMN = 'mx-auto w-full max-w-[1200px] px-4 sm:px-6'`
   - `PLATE = 'plate-corners bg-surface-2'` (grey surface on white page, no border, continuous squircle corners)
   - `RAISED = 'plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]'` (white card resting on plate)
   - `H1 = 'text-balance text-[clamp(34px,5vw,54px)] font-medium leading-[1.06] tracking-[-0.04em] text-ink'`
   - `H2 = 'text-balance text-[clamp(31px,4.3vw,46px)] font-medium leading-[1.08] tracking-[-0.035em] text-ink'`
   - `H3 = 'text-[17px] font-medium tracking-[-0.015em] text-ink'`
   - `BODY = 'text-pretty text-[15.5px] leading-[1.6] text-ink-5'`
   - `TwoTone`: `{title[0]} <span className="text-ink-6">{title[1]}</span>`
   - All typography enforces font weight ceiling <= 500 (`font-medium` or `font-normal`), strictly no semibold or bold.

2. **The Single Divider Rule (`src/app/page.tsx`:72-73)**:
   - `{/* The page between plates is the only divider: sections are spaced by this gap and draw no rules. */}`
   - `<main className="flex flex-col gap-28 pb-12 sm:gap-40 sm:pb-20">`
   - No horizontal rules (`<hr>`, `border-b`) separate sections.

3. **Squircle Corners Implementation (`src/app/globals.css`:190-212)**:
   - Fallback classes: `.plate-corners { border-radius: 20px; }`, `.plate-corners-sm { border-radius: 13px; }`, `.plate-corners-xs { border-radius: 10px; }`
   - Progressive squircle: `@supports (corner-shape: squircle) { .plate-corners { border-radius: 44px; corner-shape: squircle; } .plate-corners-sm { border-radius: 28px; corner-shape: squircle; } .plate-corners-xs { border-radius: 22px; corner-shape: squircle; } }`

4. **Single Ink Palette & Color Hierarchy (`src/app/globals.css`:44-63)**:
   - `--ink: #262626;` with derived scale `--ink-2: #383838` through `--ink-10: #d2d2d2`.
   - `--surface: #ffffff;` (body page and raised white cards).
   - `--surface-2: #f5f5f5;` (quiet grey stage plates).
   - `--surface-3: #ededed;` (secondary button background).
   - `--edge-rgb: 38 38 38;` for hairlines `border-edge/[0.06]`.
   - `--primary: #305dde;` spent exclusively on primary actions (`PRIMARY` + `ArrowChip`).

5. **Action Pills & Buttons (`src/components/site/plates.tsx`:41-68)**:
   - `PRIMARY`: pressed blue pill with white inner `<ArrowChip />`, bevel shadow `shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(11,26,74,0.35),0_1px_2px_rgba(16,24,64,0.14)]`, tactile depression `active:translate-y-px active:scale-[0.98]`.
   - `SECONDARY`: flat grey pill `bg-surface-3 hover:bg-surface-4 text-ink`.
   - `ON_PLATE`: white card pill `bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.07)]` when standing on a grey plate.

6. **The Premium Card Anatomy (`oa_design_temp.md`:229-245 & `TemplateCard.tsx`, `LiveCard.tsx`)**:
   - Outer squircle: `bg-card, border border-border, p-1, resting shadow`.
   - Header strip: `pb-2 pl-3.5 pr-2 pt-1.5`, 16px muted icon + `text-sm font-medium text-foreground/80` title + "See all ›" link.
   - Inner squircle: `bg #f6f6f6, border, rounded-[22px] sm:rounded-[44px]`, FIXED height (`h-44`), overflow hidden.
   - Overflow indicator: 24px chevron chip bottom-right, bobbing `y:[0, 2.5, 0]` (1.4s easeInOut loop), fading out at scroll end.
   - Rows: 32px full-bleed hover rows, `tabular-nums` values.

7. **Dashboard & Bottom Dock Architecture (`AccountShell.tsx`, `dock.tsx`, `InsightsPage.tsx`, `SettingsView.tsx`)**:
   - Navigation: floating bottom dock (`DOCK_BAR`, `rounded-[26px] bg-[#252528]/95 backdrop-blur-xl`), active tab expands label via CSS grid `grid-template-columns: 0fr -> 1fr`, profile switcher cross-fades into account face.
   - Page container: `max-w-[1080px] pb-36` to reserve clearance for the dock.
   - Stats Band: `plate-corners grid grid-cols-2 sm:grid-cols-4 bg-surface-2 p-1.5` with inner white cards `plate-corners-sm bg-surface`.
   - Tables: `divide-y divide-edge/[0.06] text-ink`, header `font-normal text-ink-7 bg-surface-2`, `tabular-nums` right-aligned.
   - In-place confirmations: deletion changes button label via `TextMorph` to "Click again to delete" rather than popping a modal.

8. **Motion & The 7 Named Springs (`oa_design_temp.md`:340-349 & `presets.ts`:59-67)**:
   - `PANEL` (550 / 38): dropdowns, menus, boards, toggles
   - `LAYOUT` (550 / 40): measured height/width, sliding tabs
   - `POP` (400 / 26): modal entrance
   - `POP_EXIT` (380 / 28): modal exit
   - `BANNER` (400 / 30): floating status pills, page banners
   - `FLICK` (900 / 50): icon micro-moves, swipe gestures
   - `CHART` (300 / 25-30): tooltips, scrubber crosshairs

---

## 2. Logic Chain

1. **Layout Logic**:
   - Observation 1 & 2 establish that sections are discrete grey plates on a white page, separated solely by vertical space (`gap-28 sm:gap-40` on landing, `gap-6 sm:gap-8` in dashboard).
   - Therefore, `restoreimgpro` should eliminate all full-bleed `<hr>` lines and boxy containers, converting each page section into a plate or plate group adhering to `COLUMN = 'mx-auto w-full max-w-[1200px] px-4 sm:px-6'`.

2. **Corner Geometry Logic**:
   - Observation 3 shows `founderdada` achieves squircle curvature via standard `.plate-corners` classes with `@supports (corner-shape: squircle)` fallback.
   - Observation 6 shows the authentic `oa-design` card anatomy requires an outer squircle (`p-1` or `p-1.5`) and an inner recessed squircle of fixed height.
   - Therefore, `restoreimgpro` should adopt `plate-corners` (44px/20px) for plates/cards and `plate-corners-sm` (28px/13px) for raised cards/inner containers, avoiding complex SVG clipping while gaining native squircle acceleration on modern engines.

3. **Color & Hierarchy Logic**:
   - Observation 1 & 4 prove that the font weight ceiling is strictly 500, meaning visual hierarchy cannot rely on `font-bold` (700) or `font-semibold` (600).
   - Contrast is achieved purely through size (`clamp(...)`), spacing, and the single ink scale (`--ink` to `--ink-10`), with TwoTone headings (`text-ink` statement + `text-ink-6` aside).
   - Blue (`#305dde`) is strictly reserved for primary action pills (`PRIMARY` + `<ArrowChip />`) and primary data lines.
   - Therefore, `restoreimgpro` must strip all `font-bold` and `font-semibold` classes, replace blue text links with dashed hairline ink links (`INLINE_LINK`), and restrict the blue accent to the core tool action ("Restore Image") and pricing CTA.

4. **Dashboard & Tool Logic**:
   - Observation 7 proves that `founderdada` replaces traditional cumbersome left-sidebar navigation with a sleek, responsive floating bottom dock (`dock.tsx`) that behaves identically on mobile and desktop.
   - The image restoration tool workspace in `restoreimgpro` will benefit enormously from this layout: it maximizes the central screen viewport for the before/after image canvas while keeping image restoration toolbars in the thumb's reach via the bottom dock.

---

## 3. Caveats

1. **Browser Squircle Support**: While `@supports (corner-shape: squircle)` is implemented in Safari 18.2+ and Chrome Canary, standard Chrome/Firefox will render the 20px / 13px border-radius fallback. This is intentional and visually harmonious.
2. **Reduced Motion**: All spring and translation interactions must be wrapped in `motion-reduce:transition-none` and `motion-reduce:transform-none` to honor system accessibility preferences.
3. **No Source Modification**: In accordance with Explorer role constraints, no modifications were made to production code in either repository.

---

## 4. Conclusion

The founderdada codebase delivers an exact, production-validated blueprint of OpenLabs `oa-design`. The complete architectural specification, token system, component primitives, card anatomy, and dashboard layouts have been extracted and documented in:
`E:\tutorial\restoreimgpro\.agents\teamwork\explorer_founderdada\founderdada_report.md`

This specification is directly applicable to `restoreimgpro`, providing the exact Tailwind classes, JSX structures, and design tokens needed to author `design.md` and build the preview components.

---

## 5. Verification Method

To independently verify these findings:

1. **Verify `plates.tsx` Primitives**:
   - Open and inspect `E:\tutorial\founderdada\src\components\site\plates.tsx`.
   - Confirm constants: `COLUMN` (line 11), `PLATE` (line 14), `RAISED` (line 17), `PRIMARY` (line 41), `ArrowChip` (line 47), `SECONDARY` (line 59), `ON_PLATE` (line 65), `TwoTone` (line 98).
2. **Verify Squircle & CSS Tokens**:
   - Open and inspect `E:\tutorial\founderdada\src\app\globals.css`.
   - Confirm `@supports (corner-shape: squircle)` (lines 199–212).
   - Confirm ink scale `--ink` through `--ink-10` and surface tokens (lines 44–63).
3. **Verify Dashboard Shell & Dock**:
   - Open `E:\tutorial\founderdada\src\components\account\AccountShell.tsx` and `src/components/site/dock.tsx`.
   - Confirm bottom dock structure, `DOCK_BAR`, and dynamic grid tab expansion.
4. **Verify Report Artifact**:
   - Inspect `E:\tutorial\restoreimgpro\.agents\teamwork\explorer_founderdada\founderdada_report.md`.
