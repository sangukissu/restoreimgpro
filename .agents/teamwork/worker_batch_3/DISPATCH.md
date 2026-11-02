## 2026-11-01T05:37:30Z
You are teamwork_worker.
Your working directory is: E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_3\
You are assigned to implement Milestone 4 (Batch 3: Composite & Multi-Subject Feature Landing Pages).

Read the following reference files:
1. ORIGINAL_REQUEST.md at E:\tutorial\restoreimgpro\.agents\teamwork\ORIGINAL_REQUEST.md
2. design.md at E:\tutorial\restoreimgpro\design.md (especially sections 2, 3, 5.1, 5.2, and 6)
3. PROJECT.md at E:\tutorial\restoreimgpro\.agents\teamwork\PROJECT.md
4. Explorer reports:
   - E:\tutorial\restoreimgpro\.agents\teamwork\explorer_survey_routes\handoff.md
   - E:\tutorial\restoreimgpro\.agents\teamwork\explorer_survey_build\handoff.md
5. Batch 0, 1, 2 handoffs for reference:
   - E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_0\handoff.md
   - E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_1\handoff.md
   - E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_2\handoff.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Scope & Write Ownership:
1. `/ai-family-portrait`:
   - `app/ai-family-portrait/page.tsx`
   - `components/ai-family-portrait/*` (`hero.tsx`, `real-examples.tsx`, `styles-grid.tsx`, `pet-family-portraits.tsx`, `features.tsx`, `faq.tsx`, `final-cta.tsx`)
   - `components/family-portrait/quantity-selector.tsx`
2. `/add-person-to-photo`:
   - `app/add-person-to-photo/page.tsx`
   - `components/add-person/*` (`hero.tsx`, `real-examples.tsx`, `how-it-works.tsx`, `guide.tsx`, `harmonization-guide.tsx`, `comparison.tsx`, `faq.tsx`, `use-cases.tsx`)
3. `/remove-person-from-photo`:
   - `app/remove-person-from-photo/page.tsx`
   - `components/remove-person/*` (`hero.tsx`, `how-it-works.tsx`, `guide.tsx`, `use-cases.tsx`, `inpainting-guide.tsx`, `comparison.tsx`, `faq.tsx`)
4. `/ai-christmas-family-photo`:
   - `app/ai-christmas-family-photo/page.tsx`
   - `components/ai-christmas-family-photo/*` (`hero.tsx`, `separate-photos-example.tsx`, `who-its-for.tsx`, `christmas-settings.tsx`, `how-it-works.tsx`, `choose-method.tsx`, `card-guide.tsx`, `final-cta.tsx`)

Detailed Requirements for Batch 3:
1. Design System Compliance:
   - Page canvas: unified pure white (`bg-background text-ink selection:bg-primary`). Zero colored section bands.
   - Stage plates architecture: `plate-corners bg-surface-2 p-2 sm:p-2.5 gap-2 sm:gap-2.5` outer wrappers, containing `plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]` inner raised cards.
   - Padding consistency: Strictly enforce `p-2 sm:p-2.5` padding and `gap-2 sm:gap-2.5` gap (zero `p-1.5`).
   - Action buttons: Primary action buttons must use `PRIMARY` with `<ArrowChip />` in warm archival cognac (`#cd6928`). Secondary buttons must use `SECONDARY` (`h-11 rounded-full bg-surface-3 px-5 text-[15px] font-medium text-ink`).
   - Palette: Zero blue, zero purple, zero violet, zero indigo, zero pink, zero cyan, zero rose, zero fuchsia, zero legacy orange (`#FF4D00` / `brand-orange`). Specifically eradicate purple badges in `real-examples.tsx`, blue in `quantity-selector.tsx`, blue/rose/indigo in `add-person/guide.tsx`, `add-person/use-cases.tsx`, and `remove-person/guide.tsx`.
   - Typography: Open Runde throughout, font-weight ceiling <= 500 (`font-normal` or `font-medium`). Replace all `font-[850]`, `font-bold`, `font-extrabold`. All metrics, numbers, step indices, and prices must use `tabular-nums`.
2. Strict Content and SEO Preservation:
   - Preserve 100% of all headings, subtitles, copy, step descriptions, and all FAQ items verbatim.
   - Preserve 100% of all Next.js metadata exports (`title`, `description`, `canonical`, `keywords`, `languages`/hreflangs, `openGraph`).
   - Preserve 100% of all JSON-LD structured schemas (`familyPortraitWebAppJsonLd`, `familyPortraitHowToJsonLd`, `familyPortraitFaqJsonLd`, `webAppJsonLd`, `howToJsonLd`, `faqJsonLd`, `breadcrumbJsonLd`) verbatim.

Verification Commands (Worker must execute and document):
- Compliance check on all modified files: zero banned colors, font-weight <= 500, no `p-1.5`.
- `npx tsc --noEmit`
- `npm run build`

Output:
Write your complete handoff report to:
`E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_3\handoff.md`

Update `E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_3\progress.md` with timestamps and steps.
When finished, send a message to the orchestrator (conversation ID e407f2a2-1404-466c-899d-27d1666f2dd8).
