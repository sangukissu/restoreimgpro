# BRIEFING — 2026-10-31T14:15:00Z

## Mission
Comprehensive update of `design.md` for RestoreImgPro to reflect the new Heritage Archival Cognac / Warm Amber / Deep Sepia Bronze palette, strict exclusion of blue/purple/pink, and incorporate Challenger 1 feedback (spring damping zeta = 0.8528, mobile horizontal nav scrolling).

## 🔒 My Identity
- Archetype: worker_design_doc_r2
- Roles: implementer, qa, specialist
- Working directory: E:\tutorial\restoreimgpro\.agents\teamwork\worker_design_doc_r2\
- Original parent: c717bd37-f878-4cca-93ce-bccab8e2a2d6
- Milestone: Design System R2 - Heritage Archival & Challenger 1 Integration

## 🔒 Key Constraints
- STRICT NO to blue, purple, pink, or any combination of them! DO NOT use #305dde or any blues/purples/pinks.
- Context: Family history, heritage, vintage memory preservation, and multi-generational portrait website.
- Primary accent: Heritage Archival Cognac / Warm Amber / Deep Sepia Bronze (`--primary: #a35824` / `#cd6928`, dark: `#c67d3e`), crafted warm cognac bevel and warm ring (`--ring: #c67d3e/40`).
- Single ink neutral scale with warm heritage bias: `--ink: #262422` (light) / `--ink: #eae7e3` (dark), with mathematically derived percentage stops.
- Stage surface: `--surface-2: #f7f6f3` (quiet warm parchment grey stage).
- Cards: pure white squircle surfaces `--surface: #ffffff`.
- Strict rules: strictly 1 primary action per view (`PRIMARY` + `<ArrowChip />`).
- Challenger 1 finding: Section 2.7 `LAYOUT` spring damping notation: zeta = 0.8528 (quasi-critically damped, underdamped, 0.59% overshoot) rather than purely "critically damped".
- Mobile viewport horizontal scrolling for navigation.
- No shortcuts, no dummy/facade implementations.

## Current Parent
- Conversation ID: c717bd37-f878-4cca-93ce-bccab8e2a2d6
- Updated: 2026-10-31T14:15:00Z

## Task Summary
- **What to build**: Update `E:\tutorial\restoreimgpro\design.md` comprehensively with the new Heritage Archival design tokens, layout math, color philosophy, before-vs-after 5 views, and Challenger 1 clarifications.
- **Success criteria**: Complete specification, zero blue/purple/pink traces, exact token derivation, all 5 views documented, spring damping zeta=0.8528 explained, mobile nav documented, handoff.md written.
- **Interface contracts**: design.md
- **Code layout**: Root `design.md`

## Key Decisions Made
- Replaced the single accent with Heritage Archival Cognac (`--primary: #a35824` light / `#c67d3e` dark), warm burnt umber bevel base (`#4a240d`), and warm ring (`--ring: #c67d3e/40`).
- Replaced the neutral scale base with warm heritage bias: `--ink: #262422` light / `#eae7e3` dark, with 10-level warm ramps.
- Stage surface set to quiet warm parchment grey `--surface-2: #f7f6f3` (dark: `#171615` / `#1e1c1a`), with pure white squircle cards (`#ffffff`).
- Clarified `LAYOUT` spring dynamics: stiffness $k=550$, damping $c=40$, mass $m=1.0$, critical damping $c_{\text{crit}} = 46.90\text{ Ns/m}$, damping ratio $\zeta = 0.8528$ (quasi-critically damped, 0.59% overshoot, settling in 179.6ms at 2%).
- Added Section 2.8 covering mobile viewport horizontal scrolling (`overflow-x: auto; scrollbar-width: none;`) to prevent nav clipping under root `overflow-x: clip;` and added WCAG 2.3.3 `motion-reduce:active:transform-none` for tactile pills.
- Updated all 5 core views (Landing, Workspace, Dashboard, Pricing, Auth) and their Before-vs-After comparison matrices to reflect the Heritage Archival design.
- Enforced absolute prohibition of blue, purple, pink, cyan, and indigo across all active tokens and specifications.

## Artifact Index
- `E:\tutorial\restoreimgpro\design.md` — Complete Design System specification (v2.0.0 Archival Heritage Edition).
- `E:\tutorial\restoreimgpro\.agents\teamwork\worker_design_doc_r2\handoff.md` — Handoff report.

## Change Tracker
- **Files modified**: `E:\tutorial\restoreimgpro\design.md` — updated completely to v2.0.0 Heritage Archival edition with Challenger 1 clarifications.
- **Build status**: Complete & verified
- **Pending issues**: None

## Quality Status
- **Build/test result**: Pass (Specification verified via text analysis and ripgrep)
- **Lint status**: Clean (Markdown validated)
- **Tests added/modified**: N/A (specification document)

## Loaded Skills
- None
