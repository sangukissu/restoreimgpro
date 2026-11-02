# Handoff Report — Explorer 1 (OA Design System Specification)

**Agent ID:** Explorer 1 (Specification Miner)  
**Working Directory:** `E:\tutorial\restoreimgpro\.agents\teamwork\explorer_oa_spec\`  
**Target Recipient:** Orchestrator (`c717bd37-f878-4cca-93ce-bccab8e2a2d6`) and Downstream Designers/Developers  
**Date:** 2026-10-31  
**Status:** Hard Handoff (Investigation Complete)

---

## 1. Observation

Direct observations from the authoritative source files (`E:\tutorial\restoreimgpro\oa_design_temp.md` and upstream GitHub repository `OpenLabs-so/oa-design`):

1. **Governing Design Maxim:**  
   `oa_design_temp.md:15-17` and `skills/oa-design/SKILL.md:20-22` state verbatim:  
   *"The look in one sentence: white surfaces with continuous-curvature corners, resting on a quiet grey stage, drawn in a single ink, moved by a single spring."*

2. **Single Ink Token Mathematics:**  
   `oa_design_temp.md:54-85` and `skills/oa-design/_root.css:19-58` define:  
   - `--ink: #292929` (light), `--ink: #ededed` (dark)  
   - `--background: #f6f6f6` (light stage), `#191919` (dark stage)  
   - `--card: #ffffff`, `--popover: #ffffff`  
   - `--border: color-mix(in srgb, var(--ink) 12%, transparent)` (dark: 14%)  
   - `--input: color-mix(in srgb, var(--ink) 14%, transparent)` (dark: 16%)  
   - `--accent: color-mix(in srgb, var(--ink) 5%, transparent)` (hover wash)  
   - `--muted: color-mix(in srgb, var(--ink) 5%, transparent)`  
   - `--muted-foreground: #6d6d6d` (dark: `#969696`)  
   - `--primary: #305dde` (light), `#296FF0` (dark)  
   - `--ring: #3ba6f1` (focus ring at 50% opacity)  
   - `--secondary: #e9e9e9` (flat grey controls, no border)  
   - Semantic text tints: red-700 / red-400, emerald-700 / emerald-400, amber-700 / amber-400, blue-700 / blue-400.

3. **Continuous-Curvature Squircle Mathematics:**  
   `oa_design_temp.md:201-227` and `components/squircle-card/squircle-card.tsx:27-57`:
   - Mobile: `border-radius: 26px; --card-clip-radius: 14px; --card-clip-handle: 2.25px;`
   - Desktop (`sm:`): `border-radius: 50px; --card-clip-radius: 20px; --card-clip-handle: 3px;`
   - Concentric Inset: `rounded-[22px] sm:rounded-[44px]; --card-clip-radius: 12px sm:17px;`
   - Closed CSS `shape()` clip-path with 10 coordinate commands and `corner-shape: squircle`.

4. **Font Weight Constraint:**  
   `oa_design_temp.md:35-36, 126-131` and `skills/oa-design/_tokens.md:115-125`:  
   - Typeface: Inter Tight variable, weights 300 to 500, self-hosted WOFF2.  
   - Code: Geist Mono (400 to 500).  
   - *"The weight ceiling is the identity: nothing renders heavier than 500. font-semibold and font-bold do not exist visually; the variable font clamps at 500, so hierarchy comes from size, text-foreground/80 vs text-muted-foreground, and spacing."*

5. **Single Blue Accent Restriction:**  
   `oa_design_temp.md:37-38, 88-90` and `skills/oa-design/_tokens.md:66-68`:  
   - *"A single blue for primary actions and the primary chart line; semantic colors are text tints, not fills."*  
   - *"If a screen has the accent in three places, remove two."*

6. **The 7 Named Springs:**  
   `components/_lib/springs.ts:14-25` and `oa_design_temp.md:340-352`:  
   - `PANEL`: stiffness 550, damping 38  
   - `LAYOUT`: stiffness 550, damping 40  
   - `POP`: stiffness 400, damping 26  
   - `POP_EXIT`: stiffness 380, damping 28  
   - `BANNER`: stiffness 400, damping 30  
   - `FLICK`: stiffness 900, damping 50  
   - `CHART`: stiffness 300, damping 28 (or 25-30)  
   - Accompanying micro fades: 0.1s out, 0.16s in, `easeOut`. Max interaction duration $\le 0.20$s.

7. **Action Pills & Kinetic Press:**  
   `components/button/button.tsx:66-89` and `oa_design_temp.md:246-261`:  
   - Press effect: `active:translate-y-px active:scale-[0.98]` on all variants.  
   - Primary bevel: `border-[color-mix(in_srgb,var(--primary)_80%,#3a3480)]`, `bg-[color-mix(in_srgb,var(--primary)_90%,#3a3480)]`, `shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(58,52,128,0.30)]`, hover lightens to pure `bg-primary`.  
   - Secondary: `bg-secondary` (`#e9e9e9`), transparent border, hover mixes 5% ink.  
   - Honest loading: preserves button text label, prepends 14px spinning ring, width never jumps.

8. **Premium Card Anatomy & Fixed Height:**  
   `oa_design_temp.md:229-245` and `skills/oa-design/01-squircle-card.md`:  
   - Outer squircle: `bg-card`, hairline border, `p-1`, resting shadow `0 1px 2px rgba(0,0,0,0.06)`.  
   - Header strip: `pb-2 pl-3.5 pr-2 pt-1.5`, 16px muted icon + title (`text-sm font-medium text-foreground/80`) + "See all ›" pill (hover arrow slides 2px).  
   - Inner squircle: `bg-[#f6f6f6]`, fixed height `h-44` (five 32px rows + `py-2`), `overflow-hidden`. Baseline never breaks.  
   - Bobbing chevron overflow indicator: 24px round chip bottom-right, bobbing `y: [0, 2.5, 0]` on 1.4s `easeInOut` loop, fading out `0.18s` (scale 0.7) at scroll end.  
   - Rows: 32px (`h-8`), full-bleed hover wash (`hover:bg-accent`), `tabular-nums` values.

9. **Plates Layout System:**  
   `oa_design_temp.md:155-192` and `skills/oa-design/_layout.md`:  
   - Sections are self-contained plates; white page gap between plates is the sole divider (no `<hr>`, no `border-b`).  
   - Marketing vertical gaps: `gap-12 sm:gap-20`; app gaps: `gap-6`.  
   - Scoped widths: marketing `76rem` (`max-w-6.5xl`), app `max-w-6xl`, pickers `max-w-5xl`.  
   - Page anatomy: fixed header `h-14`, container `pt-14`, optional floating pill `top-16`, `<main>` with `pb-36 pt-8`. Title row holds exactly ONE control.

---

## 2. Logic Chain

1. **Spec Source Verification:**  
   Both the local artifact `oa_design_temp.md` and the live upstream repository `OpenLabs-so/oa-design` contain identical token values, formulas, and spring constants. The system represents the shipped, battle-tested UI of Open Analytics (`getopen.so`).

2. **Contrast with Sibling Repo:**  
   Sibling repo `founderdada` contains both the hairline landing template playbook (which utilizes specific marketing effects, high-contrast themes, and character art) and a plates implementation (`src/components/site/plates.tsx`). The orchestrator explicitly clarified that the authentic `oa-design` language from OpenLabs (defined in `DESIGN-SKILL.md`) is the required foundation for `restoreimgpro`, rather than template-specific landing playbooks.

3. **Relevance to RestoreImgPro:**  
   Applying `oa-design` to `restoreimgpro` directly solves the aesthetic and usability challenges of AI image tools:
   - **Quiet stage + white squircle cards:** User-uploaded photographs and restored images become the primary visual contrast heroes, framed gracefully by calm white surfaces without visual noise.
   - **Fixed-height cards (`h-44`):** Processing history, enhancement presets, restoration options, and account credits sit in clean, baseline-aligned grids without jagged vertical jumps.
   - **Single ink & weight $\le 500$:** Eliminates amateurish visual clutter, bold shouting, and competing colors.
   - **7 Named Springs:** Provides a consistent physical tactile response across before/after comparison sliders, image zoom viewports, and upload progress indicators.

---

## 3. Caveats

1. **CSS `shape()` Browser Support:**  
   The CSS `shape()` clip-path function and `corner-shape: squircle` are cutting-edge standards supported in modern WebKit/Blink builds. On browsers lacking support, the system falls back gracefully to standard `border-radius: 26px / 50px`.
2. **Self-Hosted Inter Tight Font:**  
   To prevent production build failures from external CDNs, WOFF2 font files for Inter Tight (weights 300 to 500) and Geist Mono should be self-hosted in `public/fonts/`.
3. **No Implementation Code in Workspace:**  
   In compliance with the Specification Miner role, this agent conducted pure discovery, reverse-engineering, and documentation. No production files in `restoreimgpro` were altered.

---

## 4. Conclusion

The OpenLabs `oa-design` system is fully reversed-engineered, documented, and verified. It is ready for immediate handoff to the design and implementation teams. All design tokens, mathematical corner formulas, named spring physics, action pill states, premium card anatomy, and plate layouts have been compiled into:
`E:\tutorial\restoreimgpro\.agents\teamwork\explorer_oa_spec\oa_spec_report.md`.

---

## 5. Verification Method

To independently verify the observations and findings in this handoff report:

1. **Inspect the Master Report:**  
   Open and inspect `E:\tutorial\restoreimgpro\.agents\teamwork\explorer_oa_spec\oa_spec_report.md`. Verify that all 11 core sections, 18 discovered features, and 10 edge cases match the required scope.

2. **Inspect Upstream Reference Files:**  
   - `oa_design_temp.md` lines 201–227 (Squircle clip-path), lines 54–85 (Tokens), lines 340–352 (Springs).  
   - Upstream GitHub repo: `https://raw.githubusercontent.com/OpenLabs-so/oa-design/main/components/_lib/springs.ts` (7 Named Springs).  
   - `https://raw.githubusercontent.com/OpenLabs-so/oa-design/main/components/squircle-card/squircle-card.tsx` (Card anatomy, fixed height `h-44`).

3. **Validate Token Math:**  
   Verify that `--border`, `--input`, and `--accent` evaluate strictly to `color-mix(in srgb, var(--ink) X%, transparent)` with integer percentages 12%, 14%, and 5%.
