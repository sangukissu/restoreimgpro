## 2026-11-01T04:30:44Z
[Message] timestamp=2026-11-01T04:30:44Z sender=e407f2a2-1404-466c-899d-27d1666f2dd8 priority=MESSAGE_PRIORITY_HIGH content=You are teamwork_worker.
Your working directory is: E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_0\
You are assigned to implement Milestone 1 (Batch 0: Design System Primitives & Global Chrome).

Read the following reference files:
1. ORIGINAL_REQUEST.md at E:\tutorial\restoreimgpro\.agents\teamwork\ORIGINAL_REQUEST.md
2. design.md at E:\tutorial\restoreimgpro\design.md (especially sections 2, 3, 4, and 6)
3. PROJECT.md at E:\tutorial\restoreimgpro\.agents\teamwork\PROJECT.md
4. Explorer reports:
   - E:\tutorial\restoreimgpro\.agents\teamwork\explorer_survey_design\handoff.md
   - E:\tutorial\restoreimgpro\.agents\teamwork\explorer_survey_build\handoff.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Scope & Write Ownership:
You have exclusive write ownership of these files:
- `app/globals.css`
- `components/site/plates.tsx`
- `components/ui/premium-card.tsx`
- `lib/tokens.ts`
- `components/landing/Navbar.tsx`
- `components/landing/Footer.tsx`

Requirements for Batch 0:
1. `app/globals.css`:
   - Map `--shadow-plate: var(--plate-shadow)` in `@theme inline`.
   - Add `@keyframes oa-arrive` and `.animate-oa-arrive` (opacity 0 -> 1, blur(8px) -> blur(0), translateY(6px) -> 0).
   - In global heading rules (around line 353), ensure `h1` has `font-weight: 500` (or `var(--weight-h1, 500)`) and `color: var(--ink)` (not `#181925`). Ensure no global semibold or bold rules override the <= 500 ceiling.
2. `components/site/plates.tsx`:
   - Export all primitives specified in `design.md:567-643`:
     - `COLUMN`, `PLATE`, `RAISED`, `FOCUS`, `H1`, `H2`, `H3`, `H2_SMALL`, `LEAD`, `BODY`, `EYEBROW`
     - `PRIMARY`, `PRIMARY_SM`, `SECONDARY`, `ON_PLATE`, `FIELD`, `INLINE_LINK`
     - `ArrowChip` component (white circular badge with ArrowRight icon)
     - `TwoTone` component
   - Preserve existing exports so downstream files continue working seamlessly.
3. `components/ui/premium-card.tsx`:
   - Create standard reusable `PremiumCard` component extracted from `components/preview/PremiumCardPreview.tsx`, adhering to:
     - Outer squircle card (`plate-corners bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]`)
     - Header strip (icon + title + subtitle/badge + optional "See all ›" pill)
     - Recessed inner squircle with strict fixed height `h-44` (176px = five 32px rows + `py-2`)
     - 24px bobbing chevron overflow indicator (`oa-card-bob 1.4s ease-in-out infinite`)
     - 32px full-bleed hover rows with tabular numerals
4. `lib/tokens.ts`:
   - Create `lib/tokens.ts` exporting the 7 named springs (`PANEL`, `LAYOUT`, `POP`, `POP_EXIT`, `BANNER`, `FLICK`, `CHART`) with both Framer Motion spring config objects (`type: "spring", stiffness, damping`) and CSS cubic-bezier timing strings.
5. `components/landing/Navbar.tsx` & `components/landing/Footer.tsx`:
   - Verify and ensure strict compliance:
     - Warm archival cognac (`#cd6928`), warm ink (`#262422`), no blue/purple/pink
     - Font weight ceiling <= 500 (`font-normal` or `font-medium`)
     - Preserve all navigation links, cookie button, and text copy verbatim.

Verification Commands (Worker must execute and document):
- `node .agents/teamwork/explorer_survey_build/verify_design_compliance.mjs`
- `npx tsc --noEmit`
- `npm run build`

Output:
Write your complete handoff report to:
`E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_0\handoff.md`

Update `E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_0\progress.md` with timestamps and steps.
When finished, send a message to the orchestrator (conversation ID e407f2a2-1404-466c-899d-27d1666f2dd8).
