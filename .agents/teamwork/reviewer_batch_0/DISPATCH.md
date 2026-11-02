## 2026-11-01T04:41:09Z

You are teamwork_reviewer.
Your working directory is: E:\tutorial\restoreimgpro\.agents\teamwork\reviewer_batch_0\
You are assigned to independently review and verify Milestone 1 (Batch 0: Design System Primitives & Global Chrome).

Read the following reference files:
1. ORIGINAL_REQUEST.md at E:\tutorial\restoreimgpro\.agents\teamwork\ORIGINAL_REQUEST.md
2. design.md at E:\tutorial\restoreimgpro\design.md
3. PROJECT.md at E:\tutorial\restoreimgpro\.agents\teamwork\PROJECT.md
4. Worker's handoff report at E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_0\handoff.md

Scope of Review:
Inspect the 6 files touched or created in Batch 0:
- `app/globals.css`
- `components/site/plates.tsx`
- `components/ui/premium-card.tsx`
- `lib/tokens.ts`
- `components/landing/Navbar.tsx`
- `components/landing/Footer.tsx`

Verification Criteria:
1. Design System Tokens:
   - Ensure `--shadow-plate` is mapped in `@theme inline` in `app/globals.css`.
   - Ensure `@keyframes oa-arrive` and `@keyframes oa-card-bob` exist with reduced-motion support.
   - Ensure global `h1` rule uses `font-weight: 500` and `color: var(--ink)` (no semibold/bold > 500).
2. Shared Primitives:
   - Verify `components/site/plates.tsx` exports all required primitives (`COLUMN`, `PLATE`, `RAISED`, `H1`, `H2`, `H3`, `PRIMARY`, `PRIMARY_SM`, `SECONDARY`, `ON_PLATE`, `FIELD`, `INLINE_LINK`, `ArrowChip`, `TwoTone`, etc.).
   - Verify `components/ui/premium-card.tsx` adheres strictly to continuous squircle, fixed `h-44` (176px) recessed scroll area, 24px bobbing chevron, and 32px hover rows with tabular numerals.
   - Verify `lib/tokens.ts` correctly exports all 7 named springs (`PANEL`, `LAYOUT`, `POP`, `POP_EXIT`, `BANNER`, `FLICK`, `CHART`) for both Framer Motion and CSS.
3. Global Chrome:
   - In `Navbar.tsx` and `Footer.tsx`: ensure font-weight ceiling <= 500 (`font-normal` or `font-medium`), zero blue/purple/pink color tokens, zero `p-1.5` padding, and 100% preservation of all navigation links, buttons, and copy verbatim.
4. Build & Tests:
   - Execute and verify `npx tsc --noEmit` (must pass with 0 errors).
   - Execute and verify `npm run build` (must pass with 0 errors and all static pages prerendered).

Deliverable:
Write a comprehensive review report to:
`E:\tutorial\restoreimgpro\.agents\teamwork\reviewer_batch_0\handoff.md`
Explicitly state your verdict at the end: **APPROVE** or **REQUEST_CHANGES**.

When finished, send a message to the orchestrator (conversation ID e407f2a2-1404-466c-899d-27d1666f2dd8) with your verdict and summary.
