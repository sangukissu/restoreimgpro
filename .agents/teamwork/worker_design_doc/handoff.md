# Handoff Report: Master Design Specification (`design.md`)

**Agent**: Design Document Worker (`worker_design_doc`)  
**Target File**: `E:\tutorial\restoreimgpro\design.md`  
**Date**: 2026-10-31  

---

## 1. Observation

1. **User Requirements**:
   - The original user request and subsequent course corrections (`ORIGINAL_REQUEST.md`) directed the team to deliver an exhaustive, production-grade `design.md` adapting OpenLabs `oa-design` and the sibling `founderdada` Plates theme for `restoreimgpro`.
   - The user emphasized component-level comparisons, a deep dive into the **OA Premium Card Layout** (outer squircle, `p-1`/`p-1.5`, header strip, recessed inner squircle `h-44`, 24px bobbing chevron, 32px full-bleed hover rows, tabular numerals), the dashboard feel, and concrete before-vs-after section comparisons across all 5 core views without modifying existing production site files during this phase.

2. **Source Artifacts Inspected**:
   - `E:\tutorial\restoreimgpro\.agents\teamwork\PROJECT.md`
   - `E:\tutorial\restoreimgpro\.agents\teamwork\explorer_oa_spec\oa_spec_report.md`
   - `E:\tutorial\restoreimgpro\.agents\teamwork\explorer_founderdada\founderdada_report.md`
   - `E:\tutorial\restoreimgpro\.agents\teamwork\explorer_restoreimgpro\codebase_audit.md`
   - `E:\tutorial\founderdada\CLAUDE.md` and `E:\tutorial\founderdada\src\components\site\plates.tsx`

3. **Output Generated**:
   - Created `E:\tutorial\restoreimgpro\design.md` (939 lines, 62,524 bytes).

---

## 2. Logic Chain

1. **Surface & Stage Reconciliation**:
   - Based on `oa_spec_report.md` and `founderdada_report.md`, the root viewport requires a pure white body (`#ffffff`) to maintain overscroll bounce integrity, while quiet grey stage plates (`--surface-2: #f5f5f5` / `--background: #f6f6f6`) and recessed card insets form the functional layer.
   - White raised cards (`--surface: #ffffff`) sit on grey plates with hairline edge borders and resting shadows.

2. **Continuous-Curvature Squircle Mathematics**:
   - Standard circular arcs create tangent pinching ($C^0/C^1$). `design.md` establishes both the exact CSS `shape()` 10-point clip-path specification (`--card-clip-radius`, `--card-clip-handle`) and the `@supports (corner-shape: squircle)` progressive enhancement classes (`plate-corners`, `plate-corners-sm`, `plate-corners-xs`) with fallback radii for standard browsers.

3. **Single Ink Derivation**:
   - Derives all hairlines, borders, inputs, and hover washes from `--ink: #262626` (light) / `#ededed` (dark) using strict percentage mix formulas: `color-mix(in srgb, var(--ink) X%, transparent)` (borders 12%, inputs 14%, hover washes 5%).
   - Establishes a 10-level typography ink ramp (`--ink` through `--ink-10`).

4. **Typography & Strict Weight Ceiling ($\le 500$)**:
   - Enforces `font-weight <= 500` across all UI and marketing surfaces (`font-normal` 400, `font-medium` 500). Semibold (600) and bold (700+) are strictly prohibited.
   - Highlights the necessary remediation in `app/globals.css` to remove the forced `font-weight: 700 !important;` rule.
   - Adopts self-hosted Inter Tight and Geist Mono, with mandatory `tabular-nums` for all metrics, prices, and timestamps.

5. **Single Blue Accent & Action Pills**:
   - Restricts `--primary: #305dde` strictly to the primary action a view exists for, the primary chart series (`--chart-1`), and focus rings (`focus-visible:ring-primary/35`).
   - Action pills enforce kinetic depression physics: `active:translate-y-px active:scale-[0.98]`.
   - Incorporates the crafted indigo bevel on `PRIMARY`, the forward-sliding `<ArrowChip />`, flat grey `SECONDARY`, and white `ON_PLATE`.

6. **The 7 Named Springs**:
   - Establishes the authoritative constants table for `PANEL` (550/38), `LAYOUT` (550/40), `POP` (400/26), `POP_EXIT` (380/28), `BANNER` (400/30), `FLICK` (900/50), and `CHART` (300/28).

7. **Deep Dive into the Premium Card Layout**:
   - Fully documents the two-layer sandwich card architecture.
   - Solves multi-column baseline breaking via the invariant fixed height `h-44` (176px = five 32px rows + `py-2`), with internal scrolling and a 24px bobbing chevron overflow indicator that fades out at scroll bottom.
   - Provides full production-grade TypeScript/JSX code for `PremiumCard.tsx`.

8. **Core Views Specifications & Before-vs-After Matrices**:
   - Provides section-by-section and component-level transformations with before/after comparison tables for all 5 core views:
     1. Landing Page (Header Morph, Hero Plate, How It Works Plate, Showcase Plate, Benefits Plate, Footer)
     2. Image Restoration Tool Workspace (Canvas, hairline split comparison slider, floating control pill dock, batch queue)
     3. User Dashboard (Centered `max-w-[1080px] pb-36` shell, floating bottom dock `AccountDock`, 4-column stats band, 8 squircle tool cards, dividerless table)
     4. Pricing Table (3-tier squircle plates, blue accent hairline on recommended tier, traveling toggle, tabular prices)
     5. Authentication Flow (Centered squircle card, capsule inputs, magic link primary pill, turnstile, social oauth)

9. **Staged Implementation Rollout Plan**:
   - Formulates a non-breaking 5-phase rollout strategy detailing file-by-file component migration, dependency order, risk mitigation, and automated quality gates without touching live production site files during the current phase.

---

## 3. Caveats

- No live production site files in `app/` or `components/` were modified during this phase, adhering strictly to the prompt mandate.
- Visual previews and screenshot generation are allocated to the downstream visual preview worker and challenger agents according to `PROJECT.md`.

---

## 4. Conclusion

`E:\tutorial\restoreimgpro\design.md` is complete, production-grade, authoritative, and exhaustive. It fully unifies OpenLabs `oa-design` and the `founderdada` Plates theme into a concrete, actionable blueprint ready for component scaffolding and visual preview rendering.

---

## 5. Verification Method

To independently verify the deliverable:
1. Inspect file existence and size:
   ```powershell
   Get-Item E:\tutorial\restoreimgpro\design.md | Select-Object Name, Length, LastWriteTime
   ```
2. Verify section coverage:
   ```powershell
   Select-String -Path E:\tutorial\restoreimgpro\design.md -Pattern "^# "
   ```
3. Verify inclusion of key tokens and primitives:
   ```powershell
   Select-String -Path E:\tutorial\restoreimgpro\design.md -Pattern "h-44|ArrowChip|TwoTone|plate-corners|#305dde|550"
   ```
