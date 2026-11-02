## 2026-11-01T04:46:31Z
You are teamwork_worker.
Your working directory is: E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_1\
You are assigned to implement Milestone 2 (Batch 1: Conversion & Authentication Core).

Read the following reference files:
1. ORIGINAL_REQUEST.md at E:\tutorial\restoreimgpro\.agents\teamwork\ORIGINAL_REQUEST.md
2. design.md at E:\tutorial\restoreimgpro\design.md (especially sections 2, 3, 5.4, 5.5, and 6)
3. PROJECT.md at E:\tutorial\restoreimgpro\.agents\teamwork\PROJECT.md
4. Explorer reports:
   - E:\tutorial\restoreimgpro\.agents\teamwork\explorer_survey_routes\handoff.md
   - E:\tutorial\restoreimgpro\.agents\teamwork\explorer_survey_build\handoff.md
5. Batch 0 handoffs:
   - E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_0\handoff.md
   - E:\tutorial\restoreimgpro\.agents\teamwork\reviewer_batch_0\handoff.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Scope & Write Ownership:
- `app/login/login-form-client.tsx` & `app/login/page.tsx`
- `app/pricing/page.tsx`, `components/landing/Pricing.tsx`, `components/landing/FeatureDirectory.tsx`, `components/Guarantee.tsx`
- `app/family-memory-book/page.tsx`, `components/memory-book-page/hero.tsx`, `components/memory-book-page/archival-pillars.tsx`, `components/memory-book-page/faq.tsx`
- `components/memory-book/pencils-svg.tsx`

Detailed Requirements for Batch 1:
1. `/login` Flow Redesign:
   - In `app/login/login-form-client.tsx`:
     * Replace `bg-white border-6 border-gray-200 rounded-xl p-8` with clean white squircle card (`plate-corners bg-surface shadow-[var(--float-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] max-w-[420px] p-6 sm:p-8 mx-auto`).
     * Replace rectangular input with capsule input (`FIELD`: `h-11 rounded-full bg-surface-2 px-5 text-[15px] ...`).
     * Primary action button: use `PRIMARY` with `<ArrowChip />` for magic link submission.
     * Secondary action button: use `SECONDARY` (`h-11 rounded-full bg-surface-3 px-5 text-[15px] font-medium text-ink`) for Google OAuth.
     * Eradicate all purple/blue classes (e.g., `border-purple-600` line 207, `text-blue-600` line 227 -> use `border-border` and warm cognac `text-[var(--primary)]`).
     * Font-weight ceiling <= 500 throughout.
     * Strictly preserve all authentication logic, Turnstile container, redirects, error messages, and copy verbatim.
2. `/pricing` Page Transformation:
   - In `app/pricing/page.tsx` and child components (`components/landing/Pricing.tsx`, `components/landing/FeatureDirectory.tsx`, `components/Guarantee.tsx`):
     * Page background: unified pure white (`#ffffff` light, `#0c0c0b` dark). Remove colored section bands.
     * Ensure 3-tier cards use OA stage plates and raised squircle cards (`plate-corners bg-surface-2 p-2 sm:p-2.5 gap-2 sm:gap-2.5`, `plate-corners-sm bg-surface`). Recommended tier has warm cognac border highlight (`border-2 border-[#cd6928]`).
     * Action buttons: Primary `PRIMARY` with `<ArrowChip />` on recommended tier, `SECONDARY` on other tiers.
     * Sanitize purple tokens in `FeatureDirectory.tsx` (replace with warm cognac/ink tokens).
     * Sanitize legacy orange in `Guarantee.tsx` (use `var(--primary)`).
     * Font-weight ceiling <= 500 throughout. All prices, numbers, and credits must use `tabular-nums`.
     * Strictly preserve `pricingJsonLd` (`OfferCatalog`) and all text copy verbatim.
3. `/family-memory-book` Transformation:
   - In `app/family-memory-book/page.tsx` and `components/memory-book-page/*`:
     * Convert Hero, 3 Archival Pillars, and FAQs into OA stage plates (`plate-corners bg-surface-2 p-2 sm:p-2.5 gap-2 sm:gap-2.5`, `plate-corners-sm bg-surface`).
     * Replace legacy orange (`brand-orange`, `#FF4D00`) with warm archival cognac (`var(--primary)`, `PRIMARY` buttons with `<ArrowChip />`).
     * In `components/memory-book/pencils-svg.tsx`: replace hex codes `#db2777` and `#f43f5e` with warm archival tones (`#cd6928`, `#b86d3d`).
     * Font-weight ceiling <= 500 throughout.
     * Strictly preserve `webAppJsonLd`, `faqJsonLd`, and all text copy verbatim.

Verification Commands (Worker must execute and document):
- Check compliance on modified files: zero banned colors, font-weight <= 500, no `p-1.5`.
- `npx tsc --noEmit`
- `npm run build`

Output:
Write your complete handoff report to:
`E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_1\handoff.md`

Update `E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_1\progress.md` with timestamps and steps.
When finished, send a message to the orchestrator (conversation ID e407f2a2-1404-466c-899d-27d1666f2dd8).
