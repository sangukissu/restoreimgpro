# Project: restoreimgpro Front-End UI/UX Transformation

## Architecture
- **Design System**: OpenLabs `oa-design` language adapted via Hairline Plates Architecture (Archival Heritage Edition).
- **Surface Philosophy & Dual-Theme Architecture**:
  * **Light Mode**: Pure white body (`#ffffff`), quiet warm parchment stage plates (`--surface-2: #f7f6f3`, `plate-corners bg-surface-2 p-2 sm:p-2.5 gap-2 sm:gap-2.5`), white squircle cards (`--surface: #ffffff`, `plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]`).
  * **Dark Mode**: Charcoal stage / body background (`--background: #0c0c0b`), layered dark surfaces (`--surface-2: #181816`, `--surface: #262624`, `--surface-3: #30302d`, `--surface-4: #3a3a36`), warm dark ink (`--ink: #eae7e3`), hairline edge borders (`color-mix(in srgb, var(--ink) 14%, transparent)`).
  * Page background is unified pure white (`#ffffff` light / `#0c0c0b` dark) across the entire page with no full-width colored section backgrounds.
- **Typography**: Self-hosted Open Runde throughout; font-weight ceiling strictly $\le 500$ (`font-normal` 400, `font-medium` 500). Absolute prohibition on semibold/bold (> 500). Geist Mono for code. Mandatory `tabular-nums` on all metrics, prices, and timestamps.
- **Palette**: Warm archival cognac (`--primary: #cd6928`, `--primary-bevel-border: color-mix(in srgb, var(--primary) 76%, #2a1408)`, `--primary-bevel-bg: color-mix(in srgb, var(--primary) 92%, #2a1408)`), warm umber base ink (`#262422`, dark: `#eae7e3`). Zero blue, zero purple, zero pink, zero cyan, zero legacy `#FF4D00`.
- **Action Pills**:
  * Primary action button: `h-11 rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#2a1408)] bg-[color-mix(in_srgb,var(--primary)_92%,#2a1408)] pl-5 pr-[5px] text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(42,20,8,0.35),0_1px_2px_rgba(42,20,8,0.14)]` with a white circular badge (`size-[33px]`) containing `ArrowRight`.
  * Secondary action button: `h-11 rounded-full bg-surface-3 px-5 text-[15px] font-medium text-ink`.
- **The 7 Named Springs**: `PANEL` (550/38), `LAYOUT` (550/40, $\zeta=0.8528$), `POP` (400/26), `POP_EXIT` (380/28), `BANNER` (400/30), `FLICK` (900/50), `CHART` (300/28).
- **Content & SEO Preservation**: Strictly preserve all heading texts, body copy, SEO metadata, canonical links, OpenGraph tags, and JSON-LD structured schemas verbatim.

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Global Tokens & Keyframe Animations | Map `--shadow-plate`, add `@keyframes oa-arrive`, adjust `h1` color to `var(--ink)` & weight <= 500 | M1 (DONE) | Survey |
| 2 | Primitives Expansion (`plates.tsx`) | Export `TwoTone`, `ArrowChip`, `PRIMARY`, `PRIMARY_SM`, `SECONDARY`, `ON_PLATE`, `FIELD`, `INLINE_LINK`, `H2_SMALL` | M1 (DONE) | Survey |
| 3 | Master `PremiumCard` Component | Standardized `components/ui/premium-card.tsx` with fixed `h-44` inset, bobbing chevron, squircle shape | M1 (DONE) | Survey |
| 4 | Motion Spring Tokens (`lib/tokens.ts`) | Export 7 named springs (`PANEL`, `LAYOUT`, etc.) for Framer Motion and CSS curves | M1 (DONE) | Survey |
| 5 | Shared Navigation & Footer Chrome | Ensure `Navbar.tsx` and `Footer.tsx` strictly conform to warm cognac, weight <= 500 | M1 (DONE) | Survey |
| 6 | `/login` Flow Redesign | Replace `border-6 border-gray-200` with squircle card, capsule inputs, primary cognac pill | M2 (DONE) | Survey & R1 |
| 7 | `/pricing` Page Transformation | White canvas, sanitize purple tokens, align typography <= 500, preserve `OfferCatalog` schema | M2 (DONE) | Survey & R1 |
| 8 | `/family-memory-book` Transformation | Convert hero, pillars, FAQs to OA plates, sanitize pencils-svg, preserve schemas | M2 (DONE) | Survey & R1 |
| 9 | `/old-photo-restoration` Transformation | Replace `#FF4D00`, `font-[850]`, blue tokens in hero, damage types, guide, FAQ; preserve WebApplication & HowTo schemas | M3 (DONE) | Survey & R1 |
| 10 | `/colorize-photos` Transformation | Convert hero, how it works, features, FAQ; replace `#FF4D00`; preserve schemas | M3 (DONE) | Survey & R1 |
| 11 | `/ai-photo-animation` Transformation | Convert hero, styles grid, features, FAQ; replace `#FF4D00`; preserve VideoObject schemas | M3 (DONE) | Survey & R1 |
| 12 | `/denoise-photos` Transformation | Convert hero, showcase, features, FAQ; replace `#FF4D00`, blue tokens; preserve schemas | M3 (DONE) | Survey & R1 |
| 13 | `/ai-family-portrait` Transformation | Convert hero, real examples, features, FAQ; eradicate purple/blue tokens; preserve schemas | M4 (DONE) | Survey & R1 |
| 14 | `/add-person-to-photo` Transformation | Convert hero, real examples, guide, comparison, FAQ; eradicate blue/rose tokens; preserve schemas | M4 (DONE) | Survey & R1 |
| 15 | `/remove-person-from-photo` Transformation | Convert hero, guide, inpainting guide, comparison, FAQ; eradicate blue tokens; preserve schemas | M4 (DONE) | Survey & R1 |
| 16 | `/ai-christmas-family-photo` Transformation | Convert hero, settings, guide, FAQ; replace `#FF4D00`; preserve BreadcrumbList schemas | M4 (DONE) | Survey & R1 |
| 17 | `/about` Transformation | Pure white background, squircle plate wrapper, weight <= 500, preserve copy verbatim | M5 (DONE) | Survey & R1 |
| 18 | `/blog` & `/blog/[slug]` Transformation | Convert blog card, renderer, page shells; eradicate blue tokens; preserve schemas | M5 (DONE) | Survey & R1 |
| 19 | `/compare` & `/compare/[slug]` Transformation | Convert comparison hub and child tables to OA plates; replace `#FF4D00` and `font-[850]` | M5 (DONE) | Survey & R1 |
| 20 | `/editorial-policy` Transformation | OA squircle plates, weight <= 500, preserve editorial text verbatim | M5 (DONE) | Survey & R1 |
| 21 | `/guides` & Child Guides (6 pages) | Convert guide layout, table of contents, breadcrumbs; replace `font-[850]`, `brand-orange` | M5 (DONE) | Survey & R1 |
| 22 | `/methodology` Transformation | Convert 2-column claim tables to OA plates; weight <= 500, preserve copy | M5 (DONE) | Survey & R1 |
| 23 | `/restoration-benchmark` Transformation | Convert quality benchmark & demo cases to OA plates; preserve `TechArticle` schema | M5 (DONE) | Survey & R1 |
| 24 | `/dashboard` & Tool Workspaces | Replace `bg-purple-500`, `bg-pink-500`, `bg-blue-500`, and `#FF4D00`; adopt `PremiumCard` | M6 | Survey & R1 |
| 25 | Ancillary & Legal Pages | Convert `/terms`, `/privacy`, `/refunds`, `/examples`, `/features`, `/referral` | M6 | Survey & R1 |
| 26 | Automated Quality & Verification Gate | Zero banned color tokens, weight <= 500, padding consistency, `tsc` 0 errors, build exit 0 | M7 | Verification & Gate |
| 27 | Multi-Reviewer, Challenger & Audit Gate | 2 Reviewers, 2 Challengers, and Forensic Auditor verification | M7 | System Constraints |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Batch 0: Design Primitives & Global Chrome | `globals.css`, `plates.tsx`, `premium-card.tsx`, `lib/tokens.ts`, `Navbar.tsx`, `Footer.tsx` | Survey Complete | DONE |
| M2 | Batch 1: Conversion & Authentication Core | `/login`, `/pricing`, `/family-memory-book` | M1 | DONE |
| M3 | Batch 2: Flagship Feature Landing Pages | `/old-photo-restoration`, `/colorize-photos`, `/ai-photo-animation`, `/denoise-photos` | M1 | DONE |
| M4 | Batch 3: Composite & Multi-Subject Landing Pages | `/ai-family-portrait`, `/add-person-to-photo`, `/remove-person-from-photo`, `/ai-christmas-family-photo` | M1 | DONE |
| M5 | Batch 4: Informational & Editorial Pages | `/about`, `/blog`, `/compare`, `/editorial-policy`, `/guides`, `/methodology`, `/restoration-benchmark` | M1 | DONE |
| M6 | Batch 5: User Flows & Workspaces | `/dashboard`, tool workspaces, ancillary legal pages (`terms`, `privacy`, `refunds`, etc.) | M1 | IN_PROGRESS |
| M7 | Batch 6: Final Verification & Forensic Audit Gate | Automated compliance check, `tsc --noEmit`, `npm run build`, Reviewers, Challengers, Forensic Auditor | M2, M3, M4, M5, M6 | PLANNED |

## Interface Contracts
### Primitives Contract (`components/site/plates.tsx`)
- Exports: `COLUMN`, `PLATE`, `RAISED`, `PRIMARY`, `PRIMARY_SM`, `SECONDARY`, `ON_PLATE`, `FIELD`, `INLINE_LINK`, `ArrowChip`, `TwoTone`, `H1`, `H2`, `H3`, `H2_SMALL`, `BODY`, `LEAD`, `EYEBROW`, `FOCUS`.

### Component Contract (`components/ui/premium-card.tsx`)
- Standardized Card component with outer squircle, header strip, fixed `h-44` recessed scroll area, and bobbing chevron.

### Token Contract (`lib/tokens.ts`)
- Framer Motion transitions and CSS spring variables for `PANEL`, `LAYOUT`, `POP`, `POP_EXIT`, `BANNER`, `FLICK`, `CHART`.

## Code Layout
- `app/globals.css`: Master design tokens, squircle shapes, keyframe animations.
- `components/site/plates.tsx`: Foundation layout, plate, typography, and button primitives.
- `components/ui/premium-card.tsx`: Master OA Premium Card component.
- `lib/tokens.ts`: Spring physics motion tokens.
- `components/landing/`: Navigation, Footer, Root Landing Page, Shared Pricing & FAQ.
- `components/old-photo-restoration/`: Feature components for `/old-photo-restoration`.
- `components/pages/`: Feature components for `/colorize-photos` and `/denoise-photos`.
- `components/ai-photo-animation/`: Feature components for `/ai-photo-animation`.
- `components/ai-family-portrait/`: Feature components for `/ai-family-portrait`.
- `components/add-person/`: Feature components for `/add-person-to-photo`.
- `components/remove-person/`: Feature components for `/remove-person-from-photo`.
- `components/ai-christmas-family-photo/`: Feature components for `/ai-christmas-family-photo`.
- `components/memory-book-page/`: Conversion components for `/family-memory-book`.
- `app/login/`: Authentication flow.
- `app/dashboard/`: User dashboard and workspace flows.
- `app/about/`, `app/blog/`, `app/compare/`, `app/editorial-policy/`, `app/guides/`, `app/methodology/`, `app/restoration-benchmark/`: Editorial and informational pages.
- `.agents/teamwork/explorer_survey_build/verify_design_compliance.mjs`: Automated compliance script.
