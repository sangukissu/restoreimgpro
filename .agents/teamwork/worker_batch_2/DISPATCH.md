## 2026-11-01T05:04:04Z
You are teamwork_worker.
Your working directory is: E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_2\
You are assigned to implement Milestone 3 (Batch 2: Flagship Feature Landing Pages).

Read the following reference files:
1. ORIGINAL_REQUEST.md at E:\tutorial\restoreimgpro\.agents\teamwork\ORIGINAL_REQUEST.md
2. design.md at E:\tutorial\restoreimgpro\design.md (especially sections 2, 3, 5.1, 5.2, and 6)
3. PROJECT.md at E:\tutorial\restoreimgpro\.agents\teamwork\PROJECT.md
4. Explorer reports:
   - E:\tutorial\restoreimgpro\.agents\teamwork\explorer_survey_routes\handoff.md
   - E:\tutorial\restoreimgpro\.agents\teamwork\explorer_survey_build\handoff.md
5. Batch 0 & 1 handoffs for reference:
   - E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_0\handoff.md
   - E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_1\handoff.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Scope & Write Ownership:
1. `/old-photo-restoration`:
   - `app/old-photo-restoration/page.tsx`
   - `components/old-photo-restoration/*` (`Hero.tsx`, `DamageTypes.tsx`, `HowItWorks.tsx`, `RealResults.tsx`, `RestorationGuide.tsx`, `Benefits.tsx`, `Comparison.tsx`, `FAQ.tsx`, `CTA.tsx`)
2. `/colorize-photos`:
   - `app/colorize-photos/page.tsx`
   - `components/pages/colorize-hero.tsx`, `components/pages/colorize-showcase-section.tsx`, `components/pages/colorize-how-it-works.tsx`, `components/pages/colorize-features-section.tsx`, `components/pages/colorize-quality-section.tsx`, `components/pages/colorize-faq-section.tsx`
3. `/ai-photo-animation`:
   - `app/ai-photo-animation/page.tsx`
   - `components/ai-photo-animation/*` (`hero.tsx`, `how-it-works.tsx`, `styles-grid.tsx`, `features.tsx`, `faq.tsx`)
4. `/denoise-photos`:
   - `app/denoise-photos/page.tsx`
   - `components/pages/denoise-hero.tsx`, `components/pages/denoise-showcase-section.tsx`, `components/pages/denoise-how-it-works-section.tsx`, `components/pages/denoise-features-section.tsx`, `components/pages/denoise-technology-section.tsx`, `components/pages/denoise-faq-section.tsx`

Detailed Requirements for Batch 2:
1. Design System Compliance:
   - Page background: unified pure white (`#ffffff` light, `#0c0c0b` dark). Remove colored section bands (e.g. `bg-brand-bg`).
   - Surfaces & Plates: Layered plates architecture. Outer stage plate is `plate-corners bg-surface-2 p-2 sm:p-2.5` with `gap-2 sm:gap-2.5`. Inner raised cards use `plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]`.
   - Padding consistency: Strictly enforce `p-2 sm:p-2.5` padding and `gap-2 sm:gap-2.5` gap (eradicate any `p-1.5`).
   - Action Buttons: Primary action button must be `PRIMARY` with `<ArrowChip />` (warm archival cognac `#cd6928` with circular badge containing ArrowRight). Secondary buttons must be `SECONDARY` (`h-11 rounded-full bg-surface-3 px-5 text-[15px] font-medium text-ink`).
   - Colors: Zero blue, zero purple, zero pink, zero cyan, zero indigo, zero legacy orange (`#FF4D00` / `brand-orange`).
   - Typography: Open Runde throughout, font-weight ceiling <= 500 (`font-normal` or `font-medium`). Replace all `font-[850]`, `font-bold`, `font-extrabold`. All metrics, prices, and timestamps must use `tabular-nums`.
2. Strict Content and SEO Preservation:
   - Preserve 100% of all heading texts, subtitles, body paragraphs, and FAQ Q&As verbatim.
   - Preserve 100% of all Next.js metadata exports (`title`, `description`, `canonical`, `keywords`, `languages`/hreflangs, `openGraph`).
   - Preserve 100% of all JSON-LD structured schemas (`webAppJsonLd`, `howToJsonLd`, `faqJsonLd`, `videoJsonLd` array) verbatim.

Verification Commands (Worker must execute and document):
- Compliance check on all modified files: zero banned colors, font-weight <= 500, no `p-1.5`.
- `npx tsc --noEmit`
- `npm run build`

Output:
Write your complete handoff report to:
`E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_2\handoff.md`

Update `E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_2\progress.md` with timestamps and steps.
When finished, send a message to the orchestrator (conversation ID e407f2a2-1404-466c-899d-27d1666f2dd8).
