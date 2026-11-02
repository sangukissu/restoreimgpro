## 2026-11-01T06:06:23Z
You are teamwork_worker.
Your working directory is: E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_4\
You are assigned to implement Milestone 5 (Batch 4: Informational & Editorial Pages).

Read the following reference files:
1. ORIGINAL_REQUEST.md at E:\tutorial\restoreimgpro\.agents\teamwork\ORIGINAL_REQUEST.md
2. design.md at E:\tutorial\restoreimgpro\design.md (especially sections 2, 3, 5.1, and 6)
3. PROJECT.md at E:\tutorial\restoreimgpro\.agents\teamwork\PROJECT.md
4. Explorer reports:
   - E:\tutorial\restoreimgpro\.agents\teamwork\explorer_survey_routes\handoff.md
   - E:\tutorial\restoreimgpro\.agents\teamwork\explorer_survey_build\handoff.md
5. Batch 0, 1, 2, 3 handoffs for reference:
   - E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_0\handoff.md
   - E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_1\handoff.md
   - E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_2\handoff.md
   - E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_3\handoff.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Scope & Write Ownership:
1. `/about`: `app/about/page.tsx`
2. `/blog` & `/blog/[slug]`: `app/blog/page.tsx`, `app/blog/[slug]/page.tsx`, `components/blog-card.tsx`, `components/blog-content-renderer.tsx`
3. `/compare` & `/compare/[slug]`: `app/compare/page.tsx`, `app/compare/[slug]/page.tsx`, `components/pages/compare-layout.tsx`
4. `/editorial-policy`: `app/editorial-policy/page.tsx`
5. `/guides` & child guides: `app/guides/page.tsx`, `components/guides/guide-layout.tsx`, and the 6 child guide pages (`choose-source-photos-for-likeness`, `family-photo-metadata-checklist`, `restore-only-vs-colorize`, `scan-family-photos-safely`, `subtle-vs-exaggerated-animation`, `why-ai-changes-faces`)
6. `/methodology`: `app/methodology/page.tsx`
7. `/restoration-benchmark`: `app/restoration-benchmark/page.tsx`

Detailed Requirements for Batch 4:
1. Design System Compliance:
   - Unified pure white canvas (`bg-background text-ink selection:bg-primary`). Zero full-width colored section bands.
   - Stage plates architecture: `plate-corners bg-surface-2 p-2 sm:p-2.5 gap-2 sm:gap-2.5` outer wrappers, containing `plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]` inner raised cards.
   - Padding consistency: Strictly enforce `p-2 sm:p-2.5` padding and `gap-2 sm:gap-2.5` gap (zero `p-1.5`).
   - Action buttons: Primary action buttons must use `PRIMARY` with `<ArrowChip />` in warm archival cognac (`#cd6928`). Secondary buttons must use `SECONDARY` (`h-11 rounded-full bg-surface-3 px-5 text-[15px] font-medium text-ink`).
   - Palette: Zero blue, zero purple, zero violet, zero indigo, zero pink, zero cyan, zero rose, zero fuchsia, zero legacy orange (`#FF4D00` / `brand-orange`). Eradicate all `blue-` classes in `blog-content-renderer.tsx` and legacy orange in `compare-layout.tsx` and `guide-layout.tsx`.
   - Typography: Open Runde throughout, font-weight ceiling <= 500 (`font-normal` or `font-medium`). Eradicate all `font-[850]`, `font-bold`, `font-extrabold` in `/about`, `/editorial-policy`, `/methodology`, `/restoration-benchmark`, and `/compare`. All metrics, dates, and numbers must use `tabular-nums`.
2. Strict Content and SEO Preservation:
   - Preserve 100% of all headings, paragraphs, articles, tables of contents, founder bylines, claim tables, benchmark glossary items, and FAQ items verbatim.
   - Preserve 100% of all Next.js metadata exports (`title`, `description`, `canonical`, `keywords`, `openGraph`, dynamic WP/compare metadata).
   - Preserve 100% of all JSON-LD structured schemas (`ItemList` on `/compare`, `TechArticle` on `/restoration-benchmark`, `BreadcrumbList` on guides) verbatim.

Verification Commands (Worker must execute and document):
- Compliance check on all modified files: zero banned colors, font-weight <= 500, no `p-1.5`.
- `npx tsc --noEmit`
- `npm run build`

Output:
Write your complete handoff report to:
`E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_4\handoff.md`

Update `E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_4\progress.md` with timestamps and steps.
When finished, send a message to the orchestrator (conversation ID e407f2a2-1404-466c-899d-27d1666f2dd8).
