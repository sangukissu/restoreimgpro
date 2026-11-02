## 2026-10-31T13:47:08Z
You are the Design Document Worker.
Your working directory is: E:\tutorial\restoreimgpro\.agents\teamwork\worker_design_doc\

You MUST read: E:\tutorial\restoreimgpro\.agents\teamwork\ORIGINAL_REQUEST.md before beginning work.

Read the synthesis and explorer reports:
- E:\tutorial\restoreimgpro\.agents\teamwork\PROJECT.md
- E:\tutorial\restoreimgpro\.agents\teamwork\explorer_oa_spec\oa_spec_report.md
- E:\tutorial\restoreimgpro\.agents\teamwork\explorer_founderdada\founderdada_report.md
- E:\tutorial\restoreimgpro\.agents\teamwork\explorer_restoreimgpro\codebase_audit.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Your task:
Write the comprehensive, production-grade master specification document `design.md` at the project root: `E:\tutorial\restoreimgpro\design.md`.

The document must be exhaustive, highly detailed, concrete, and cover:
1. Executive Summary & Design System Identity (OpenLabs oa-design + Founderdada plates architecture).
2. Complete Design Token Specification:
   - Surface hierarchy (pure white body `#ffffff`, quiet grey stage `--surface-2: #f5f5f5` / `--background: #f6f6f6`, white raised cards).
   - Continuous-curvature squircle mathematics (CSS `shape()` 10-point clip path, `@supports (corner-shape: squircle)`, fallback radii).
   - Single Ink System (`--ink: #262626` / `#292929`, mathematical percentage derivations for borders, inputs, text tints, muted).
   - Font weight ceiling strictly <= 500 (Inter Tight 400/500, no semibold/bold > 500 anywhere, Geist Mono for code, tabular numbers).
   - Single blue accent token (`--primary: #305dde`) with strict rules (reserved only for primary action + chart line).
   - Action pills (`PRIMARY` + `<ArrowChip />`, `SECONDARY`, `ON_PLATE`) with kinetic depression physics (`active:translate-y-px active:scale-[0.98]`).
   - The 7 named springs with exact stiffness/damping/mass constants and designated usage contexts.
3. Plates Layout System & Structural Primitives:
   - `COLUMN`, `PLATE`, `RAISED`, `H1`, `H2`, `H3`, `BODY`, `TwoTone`, `FIELD`, `CHIP`, `INLINE_LINK`.
   - The Single Divider Rule (page gap between plates is the sole divider, no `<hr>` or `border-b`).
4. Deep Dive into the Premium Card Layout (User Priority):
   - Exact anatomy: outer squircle (`p-1` / `p-1.5`), header strip (icon + title + see all pill), recessed grey inner squircle with strict fixed height `h-44` (176px = five 32px rows + `py-2`), 24px bobbing chevron overflow indicator, 32px full-bleed hover rows, tabular numerals.
   - Exact JSX structure and CSS token classes.
5. Specifications for All 5 Core Views with Component-Level & Section-Level Comparisons (Before vs After):
   - Landing page (Hero plate, Feature plates, Comparison Showcase, Pricing plate, Footer)
   - Image restoration tool workspace (canvas, squircle floating toolbar, single-ink slider, batch queue)
   - Dashboard (centered `max-w-[1080px] pb-36`, floating dock navigation, 4-column stats band, squircle tool cards, dividerless tables)
   - Pricing table (3-tier plates, recommended tier with single blue accent hairline, annual toggle, tabular pricing)
   - Authentication flows (centered card modal/page, magic link pill, turnstile, google oauth pill)
6. Staged Implementation Rollout Plan:
   - Detailed phased migration matrix (Phase 1: Tokens & Primitives; Phase 2: Core Shared Components; Phase 3: Core Views migration; Phase 4: Final Polishing & Verification) without modifying existing production site files during this phase.

Deliverables:
- Write `E:\tutorial\restoreimgpro\design.md`
- Write `E:\tutorial\restoreimgpro\.agents\teamwork\worker_design_doc\handoff.md`
- Send completion message to parent when done.
