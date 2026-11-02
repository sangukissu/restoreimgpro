# Original User Request

## Initial Request — 2026-11-01T04:06:01Z

Plan the upgrade into batches, put the subagents on work, and assign them different tasks or batches with clear instructions and design.md to revamp this front end today. Update the front end of all customer-facing pages across restoreimgpro as per our new design system with utmost precision and quality, prioritizing quality UI/UX without haste, while strictly preserving all text content and SEO integrity.

Working directory: E:\tutorial\restoreimgpro
Integrity mode: development

## Reference Material
- Master Design Specification: `e:\tutorial\restoreimgpro\design.md` (Version 2.0.0 Master Design Specification, OpenLabs oa-design System & Hairline Plates Architecture, Archival Heritage Edition)
- Global Styles & Design Tokens: `e:\tutorial\restoreimgpro\app\globals.css`

## Requirements

### R1. Front-End UI/UX Transformation Across Customer-Facing Pages
Update the front end of all customer-facing pages across `restoreimgpro` as per the new design system (`design.md`) with utmost precision and quality. The pages to update include:
- Feature landing pages: `/old-photo-restoration`, `/colorize-photos`, `/ai-family-portrait`, `/ai-photo-animation`, `/remove-person-from-photo`, `/denoise-photos`, `/add-person-to-photo`, `/ai-christmas-family-photo`
- Conversion & product pages: `/pricing`, `/family-memory-book`
- Informational & editorial pages: `/about`, `/blog`, `/compare`, `/editorial-policy`, `/guides`, `/methodology`, `/restoration-benchmark`
- User flows: `/login`, `/dashboard`

Enforce the core design system rules from `design.md`:
- Typography: Self-hosted Open Runde throughout; font-weight ceiling <= 500 (`h1` = 60px desktop / 34px mobile, `h2` = 36px desktop / 28px mobile, `h3` = 18px desktop / 16px mobile, body copy = 16px, all numbers/dates using `tabular-nums`).
- Surfaces & Plates: Layered plates architecture. Outer stage plate is `plate-corners bg-surface-2 p-2 sm:p-2.5` with `gap-2 sm:gap-2.5`. Inner raised card is `plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]`.
- Padding Consistency: All plates and card blocks must strictly use `p-2 sm:p-2.5` padding and `gap-2 sm:gap-2.5` gap (no `p-1.5`).
- Buttons: Primary action button must be `h-11 rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#2a1408)] bg-[color-mix(in_srgb,var(--primary)_92%,#2a1408)] pl-5 pr-[5px] text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(42,20,8,0.35),0_1px_2px_rgba(42,20,8,0.14)]` with a white circular badge (`size-[33px]`) containing `ArrowRight`. Secondary action button must be `h-11 rounded-full bg-surface-3 px-5 text-[15px] font-medium text-ink`.
- Palette: Warm archival cognac (`--primary: #cd6928`), warm umber base ink (`#262422`, dark: `#eae7e3`). Zero blue, zero purple, zero pink.
- Dark Mode: Layered dark surfaces (`--background: #0c0c0b`, `--surface-2: #181816`, `--surface: #262624`, `--surface-3: #30302d`, `--surface-4: #3a3a36`), ensuring cards never blend into the canvas.
- Background: Unified pure white background (`#ffffff` in light mode, `#0c0c0b` in dark mode) across the entire page with no full-width colored section backgrounds.

### R2. Strict Content and SEO Preservation
Do not alter text content; use that as it is while updating pages. Strictly preserve:
- All heading texts and body copy verbatim.
- All SEO metadata exports, OpenGraph tags, and canonical links.
- All JSON-LD structured data schemas.
- All internal and external page links and route structures.
Do not invent anything that could harm SEO.

### R3. Structured Batched Execution
Plan the front-end upgrade into structured batches and delegate tasks to subagents with clear instructions and `design.md`. Verify each batch before proceeding to subsequent batches.

## Verification Resources
- TypeScript compilation check: `npx tsc --noEmit`
- Production Next.js build: `npm run build`
- Automated checks for zero blue/purple/pink color tokens, font-weight ceiling <= 500, and SEO tag parity.

## Acceptance Criteria

### Code Quality and Build
- [ ] TypeScript check (`npx tsc --noEmit`) passes with 0 errors across the entire project.
- [ ] Next.js production build (`npm run build`) succeeds with zero build or SSR errors.

### Design System Compliance
- [ ] Zero instances of blue, purple, or pink color classes or hex codes across all updated pages.
- [ ] All typography across modified pages uses Open Runde and respects the font-weight ceiling <= 500.
- [ ] All stage plates and card blocks strictly use `p-2 sm:p-2.5` padding and `gap-2 sm:gap-2.5` gap.
- [ ] Action buttons conform to the primary badge and secondary pill specifications from `design.md`.
- [ ] Dark mode surface hierarchy renders cleanly with visible contrast between stage plate and card surfaces.
- [ ] Page background remains unified pure white (`#ffffff` in light mode, `#0c0c0b` in dark mode) with no full-width colored section bands.

### Content and SEO Parity
- [ ] Text content, headings, and copy on all updated pages match the original source text verbatim.
- [ ] All SEO metadata (`title`, `description`, `canonical`, OpenGraph/Twitter tags) and JSON-LD structured data schemas remain intact and valid.

## Follow-up — 2026-11-01T04:17:35Z

Please resume execution: the task prompt has been approved, proceed with dispatching the orchestrator and executing the batched frontend upgrade across all customer-facing pages according to design.md.
