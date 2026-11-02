## 2026-11-01T06:35:43Z
You are teamwork_worker.
Your working directory is: E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_5\
You are assigned to implement Milestone 6 (Batch 5: User Flows & Workspaces).

Read the following reference files:
1. ORIGINAL_REQUEST.md at E:\tutorial\restoreimgpro\.agents\teamwork\ORIGINAL_REQUEST.md
2. design.md at E:\tutorial\restoreimgpro\design.md (especially sections 2, 3, 4, 5.3, and 6)
3. PROJECT.md at E:\tutorial\restoreimgpro\.agents\teamwork\PROJECT.md
4. Explorer reports:
   - E:\tutorial\restoreimgpro\.agents\teamwork\explorer_survey_routes\handoff.md
   - E:\tutorial\restoreimgpro\.agents\teamwork\explorer_survey_build\handoff.md
5. Batch 0 through 4 handoffs for reference:
   - E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_0\handoff.md
   - E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_4\handoff.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Scope & Write Ownership:
1. Dashboard Hub:
   - `app/dashboard/layout.tsx` & `app/dashboard/page.tsx`
   - `components/main-dashboard-client.tsx`
   - `components/dashboard/app-sidebar.tsx`
   - `components/dashboard/payment-controller.tsx`
2. Workspace Views:
   - `app/dashboard/restore/page.tsx` & `components/dashboard-client.tsx`
   - `components/image-comparison.tsx`
   - `components/animate-dashboard-client.tsx`
   - `components/family-portrait/family-portrait-generator.tsx`
   - `components/add-person/add-person-workspace.tsx`
   - `components/remove-person/remove-person-workspace.tsx`
   - `components/nostalgic-hug-client.tsx`
3. Ancillary Customer-Facing Pages:
   - `app/terms/page.tsx`
   - `app/privacy/page.tsx`
   - `app/refunds/page.tsx`
   - `app/examples/page.tsx`
   - `app/features/page.tsx`
   - `app/referral/page.tsx` & `components/referral-public-page.tsx`

Detailed Requirements for Batch 5:
1. `/dashboard` & Tool Hub Overhaul (`components/main-dashboard-client.tsx`):
   - ERADICATE banned colors:
     * Line 99: `bg-purple-500` -> replace with warm cognac `bg-[var(--primary)]` (or emerald-600)
     * Line 256: `bg-pink-500` -> replace with warm cognac `bg-[var(--primary)]`
     * Line 285: `bg-blue-500` -> replace with warm cognac `bg-[var(--primary)]`
     * Replace all `#FF4D00` with `var(--primary)` (#cd6928).
   - Convert Bento tool cards into continuous squircle cards (using `plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]` or master `PremiumCard`).
   - Clean dark mode layered surfaces (`--background: #0c0c0b`, `--surface-2: #181816`, `--surface: #262624`, `--surface-3: #30302d`, `--surface-4: #3a3a36`), ensuring cards never blend into canvas.
   - Clean 4-column stats band and floating bottom dock.
   - Strictly preserve all tool links, credit badges, and upload/workspace hooks.
2. Workspace Views:
   - In `components/image-comparison.tsx` and workspace clients: ensure hairline comparison slider, grab capsule, floating action pill toolbar, and warm archival cognac accents.
3. Ancillary Customer-Facing Pages:
   - `/privacy`: Eradicate purple classes (`border-purple-100`, `bg-purple-50/40`), wrap in clean white squircle stage plate.
   - `/refunds`: Eradicate `bg-blue-50 text-blue-500`, `bg-purple-50 text-purple-500`, wrap in clean white squircle stage plate.
   - `/referral`: Eradicate purple/blue classes in `components/referral-public-page.tsx`.
   - `/terms`, `/examples`, `/features`: Wrap in clean white squircle stage plates, enforce font-weight <= 500, zero banned colors.
   - Strictly preserve all text, schemas, and policy language verbatim.

Verification Commands (Worker must execute and document):
- Compliance check on all modified files: zero banned colors, font-weight <= 500, no `p-1.5`.
- `npx tsc --noEmit`
- `npm run build`

Output:
Write your complete handoff report to:
`E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_5\handoff.md`

Update `E:\tutorial\restoreimgpro\.agents\teamwork\worker_batch_5\progress.md` with timestamps and steps.
When finished, send a message to the orchestrator (conversation ID e407f2a2-1404-466c-899d-27d1666f2dd8).
