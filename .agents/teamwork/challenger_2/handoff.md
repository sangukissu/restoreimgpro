# Handoff Report: Empirical Challenge 2 (Baseline Grid Lock, Fixed Height h-44 & Overflow Behavior)

**Agent**: Challenger 2 (`challenger_2`)  
**Role**: Empirical Challenger (critic, specialist)  
**Date**: 2026-10-31T14:12:00Z  
**Parent Conversation ID**: `c717bd37-f878-4cca-93ce-bccab8e2a2d6`  
**Milestone**: M1 / R1 & R2 Empirical Review Gate  
**Verdict**: **`REQUEST_CHANGES`** (4 Confirmed Defects Identified & Empirically Verified)

---

## 1. Observation

We executed automated empirical stress harnesses, headless Chrome layout measurements (`scripts/run_empirical_harness.mjs`), AST/code audits (`scripts/audit_after_weights.mjs`, `scripts/audit_tabular_nums.mjs`), and TypeScript compiler checks (`tsc --noEmit`). The following facts were directly observed:

### 1.1 Multi-Column Baseline Lock & Fixed Height `h-44`
1. **Chrome Headless Layout Verification**:
   - We spawned Headless Chrome (`127.0.0.1:4567`) rendering a multi-column grid containing 6 OA Premium Cards under extreme variance loads (0, 1, 3, 5, 8, and 25 items).
   - Direct DOM measurements via `getBoundingClientRect()`:
     * Card (0 items): `cardHeight = 224.00px`, `cardBottom = 367.81px`, `insetHeight = 176.00px`, `insetBottom = 362.81px`
     * Card (1 item): `cardHeight = 224.00px`, `cardBottom = 367.81px`, `insetHeight = 176.00px`, `insetBottom = 362.81px`
     * Card (3 items): `cardHeight = 224.00px`, `cardBottom = 367.81px`, `insetHeight = 176.00px`, `insetBottom = 362.81px`
     * Card (5 items): `cardHeight = 224.00px`, `cardBottom = 367.81px`, `insetHeight = 176.00px`, `insetBottom = 362.81px`
     * Card (8 items): `cardHeight = 224.00px`, `cardBottom = 367.81px`, `insetHeight = 176.00px`, `insetBottom = 362.81px`
     * Card (25 items): `cardHeight = 224.00px`, `cardBottom = 367.81px`, `insetHeight = 176.00px`, `insetBottom = 362.81px`
   - Result: Invariant baseline lock confirmed. Height variance across all loads is **0.00px**.
   - Control group (Legacy unconstrained cards): Card (1 item) = `126.53px`, Card (3 items) = `168.53px`, Card (8 items) = `273.53px`. Baseline was shattered across columns by `147.00px`.
2. **Defect in Vector Mockup Geometry (`card-preview.svg`)**:
   - In `public/previews/card-preview.svg`:
     * Line 120 comment states: `<!-- 3. Recessed Inner Squircle: bg-surface-2 (#f6f6f6), fixed height h-44 (176px) -->`
     * Line 122 geometry: `<rect x="0" y="0" width="492" height="198" rx="28" fill="#f6f6f6" ... />`
     * Line 185 dimension pin: `<text x="540" y="155" ...>h-44 (176px)</text>`
   - Observation: Despite dimension annotations labeling the inset `h-44 (176px)`, the actual SVG element has `height="198"`, creating a **22px geometric discrepancy** in the reference vector visual asset.

### 1.2 Overflow Indicator Behavior & Bobbing Chevron
1. **Static Rendering Defect in HTML Showcase (`preview-showcase.html`)**:
   - In `public/previews/preview-showcase.html`, line 1488:
     ```html
     <!-- 24px Bobbing Chevron Overflow Indicator -->
     <div class="oa-bobbing-chevron" id="cardChevron" title="Scroll for more">
       <svg width="12" height="12" ...><path d="m6 9 6 6 6-6"/></svg>
     </div>
     ```
   - Scroll listener implementation (lines 2244–2253):
     ```javascript
     function handleCardScroll(viewport) {
       const chevron = document.getElementById('cardChevron');
       if (!chevron) return;
       const atBottom = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight <= 6;
       if (atBottom) chevron.classList.add('dismissed');
       else chevron.classList.remove('dismissed');
     }
     ```
   - Observation: `handleCardScroll` is wired *only* to `onscroll`. It is never executed on initial page load. Consequently, if a card has 0, 1, 2, or 3 items (`scrollHeight <= clientHeight`, no overflow), the chevron chip is rendered visible and bobs over empty space indefinitely. The spec mandates: *"verify it only shows when content overflows"*.
2. **Keyframe Animation Mismatch in Next.js Component (`PremiumCardPreview.tsx`)**:
   - In `components/preview/PremiumCardPreview.tsx`, line 189:
     ```tsx
     canScrollMore 
       ? "opacity-100 translate-y-0 animate-[bounce_1.4s_infinite]" 
       : "opacity-0 scale-75"
     ```
   - Observation: Tailwind's default `animate-bounce` uses `@keyframes bounce { 0%, 100% { transform: translateY(-25%); } 50% { transform: none; } }`. It jumps **upward** by `-25%` (-6px) with an abrupt bounce curve. The OA specification requires an ambient **downward bob** (`y: [0, 2.5, 0], 1.4s easeInOut loop`).
3. **Keyframe Translation Distance in HTML (`preview-showcase.html`)**:
   - In `preview-showcase.html`, lines 690–693:
     ```css
     @keyframes bobbingAnimation {
       0%, 100% { transform: translateY(0); }
       50% { transform: translateY(3px); }
     }
     ```
   - Observation: Displacement is `3px`, whereas the OA specification specifies `2.5px`.

### 1.3 Tabular Numerals Alignment
1. **Monospace & Tabular Digit Equivalence**:
   - Chrome headless rendering verified that with `tabular-nums` / `font-mono`, the width of `'11111111'` and `'88888888'` is strictly identical (`width difference = 0.00px`).
   - In proportional sans-serif, width difference was `12.47px`.
2. **Preview Implementation**:
   - In `DashboardPreview.tsx`: Metrics (`1,284`, `342`, `14.8 GB`, `48 rem`) and table metadata (`42.4 MB`, `10m ago`) correctly use `font-mono tabular-nums`.
   - In `PricingPreview.tsx`: Tier pricing (`$0`, `$31`, `$39`, `$199`) correctly uses `font-mono tabular-nums`.
   - In `card-preview.svg` and `dashboard-preview.svg`: All numerical metadata explicitly sets `font-family="'Geist Mono', monospace"`.
   - Observation: Tabular numerals specification is properly applied to data values.

### 1.4 Font Weight Ceiling ($\le 500$)
A full AST regex scan across all preview code, HTML, CSS, and SVG mockups revealed the following:
1. **SVG Mockups (`public/previews/*.svg`)**:
   - All 5 vector SVGs strictly obey `font-weight <= 500` in their OA / AFTER sections. The only weights $> 500$ are strictly confined to the legacy "BEFORE: EXISTING" demonstration graphics (illustrating the old 800/850 weights).
2. **Standalone HTML (`public/previews/preview-showcase.html`)**:
   - All OA / AFTER CSS classes strictly obey `font-weight <= 500`.
3. **Preview TSX Components (`components/preview/*.tsx`)**:
   - Four distinct violations of the $\le 500$ weight ceiling exist in non-legacy code:
     * **Violation 1**: `components/preview/PremiumCardPreview.tsx:117`
       ```tsx
       <span className="text-xs font-semibold uppercase tracking-wider text-[#305dde]">oa-design Specification</span>
       ```
       Uses `font-semibold` (weight 600) on the OA section badge.
     * **Violation 2**: `components/preview/PremiumCardPreview.tsx:200`
       ```tsx
       <strong className="text-blue-950 block font-semibold">oa-design Architectural Highlights:</strong>
       ```
       Uses `font-semibold` (weight 600) and unconstrained `<strong>`.
     * **Violation 3**: `components/preview/SectionPlatePreview.tsx:82`
       ```tsx
       <span className="text-xs font-semibold uppercase tracking-wider text-[#305dde]">After: Modified Section Plate</span>
       ```
       Uses `font-semibold` (weight 600) on the OA section badge.
     * **Violation 4**: `components/preview/PreviewShell.tsx:28`
       ```tsx
       <div className="size-7 rounded-lg bg-neutral-900 text-white flex items-center justify-center font-bold text-xs">
         RB
       </div>
       ```
       Uses `font-bold` (weight 700) on the navigation header logo.

---

## 2. Logic Chain

1. **Premise 1**: The user and system constraints mandate an invariant baseline lock where cards in a multi-column grid maintain uniform baseline alignment regardless of item count (fixed recessed inner squircle `h-44` = 176px).
   - *Empirical Test*: Headless Chrome layout verification on a 6-column grid loaded with 0, 1, 3, 5, 8, and 25 items proved `cardHeight = 224px` and `insetHeight = 176px` with 0.00px variance.
   - *Inference*: The CSS architectural pattern (`p-1`, header strip, `h-44` inset) successfully accomplishes the invariant baseline lock. However, `card-preview.svg` drew `<rect height="198">`, conflicting with the 176px specification.

2. **Premise 2**: The 24px bobbing chevron overflow indicator must *only* show when content overflows (`scrollHeight > clientHeight`) and fade out at scroll bottom. It must bob gently with `y: [0, 2.5, 0]` on a 1.4s `easeInOut` loop.
   - *Empirical Test*:
     * In `preview-showcase.html`, the element is hardcoded in the HTML without an initial overflow check. For $\le 5$ items, `scrollHeight <= clientHeight` (174px <= 174px), yet the chevron is rendered on page load.
     * In `PremiumCardPreview.tsx`, line 189 applies Tailwind's `animate-bounce` which translates upward by `-25%` (-6px), violating the `y: [0, 2.5, 0]` downward bob trajectory.
   - *Inference*: The overflow indicator requires an initialization check on mount (`if (el.scrollHeight <= el.clientHeight) hide()`) and custom keyframes for the authentic 2.5px downward bob.

3. **Premise 3**: OpenLabs `oa-design` imposes a strict font weight ceiling $\le 500$ (`font-normal` [400] or `font-medium` [500]). Any `font-semibold` (600) or `font-bold` (700) in new/preview code is a violation.
   - *Empirical Test*: Static AST analysis identified 4 instances of `font-semibold` (600) and `font-bold` (700) in `PremiumCardPreview.tsx`, `SectionPlatePreview.tsx`, and `PreviewShell.tsx`.
   - *Inference*: Even though headings and card bodies respect `font-medium`, auxiliary badges, callout titles, and logo marks inadvertently retained `font-semibold` and `font-bold`.

4. **Premise 4**: Tabular numerals must be applied to all numbers, metrics, credits, and prices.
   - *Empirical Test*: Monospace tabular digit equality test yielded exactly 0.00px width variance between `11111111` and `88888888`. All stats cards, pricing tiers, and SVG annotations systematically utilize Geist Mono / tabular-nums.
   - *Inference*: Tabular numerals requirement is fully compliant.

---

## 3. Caveats

- **Scope Boundary**: Legacy "Before" demonstration sections (`Existing RestoreImgPro`, `HowItWorks.tsx`) intentionally display heavy weights (800/850) and orange badges to illustrate existing architectural flaws. These legacy mockups are excluded from violation counts because their explicit purpose is counter-example contrast.
- **Progressive Squircle Support**: Squircles render using CSS `@supports (corner-shape: squircle)` with fallback to SVG clip-paths and high-radius borders. This does not affect vertical baseline metrics.
- **Production Code Isolation**: In compliance with our review-only constraint, we did not edit production files or overwrite the worker's preview code. All tests were executed non-destructively.

---

## 4. Conclusion

### Explicit Verdict: **`REQUEST_CHANGES`**

While the core baseline grid lock (`h-44` / 176px invariant) and tabular numerals are mathematically sound and empirically verified, changes are requested to resolve the following 4 specific defects before final sign-off:

1. **Defect 1 (Font Weight Ceiling Breaches)**:
   - Change `font-semibold` to `font-medium` in `components/preview/PremiumCardPreview.tsx:117` and `components/preview/PremiumCardPreview.tsx:200`.
   - Change `font-semibold` to `font-medium` in `components/preview/SectionPlatePreview.tsx:82`.
   - Change `font-bold` to `font-medium` in `components/preview/PreviewShell.tsx:28`.
2. **Defect 2 (Overflow Indicator Initial Visibility Bug)**:
   - In `public/previews/preview-showcase.html`, add an initial check on load:
     ```javascript
     function initCardChevron() {
       const vp = document.querySelector('.oa-card-scroll-viewport');
       const ch = document.getElementById('cardChevron');
       if (vp && ch && vp.scrollHeight <= vp.clientHeight) {
         ch.classList.add('dismissed');
       }
     }
     window.addEventListener('load', initCardChevron);
     ```
   - In `components/preview/PremiumCardPreview.tsx`, update initial state:
     ```tsx
     const [canScrollMore, setCanScrollMore] = useState(false) // default false until measured
     ```
     and inside `handleScroll`:
     ```tsx
     const hasOverflow = el.scrollHeight > el.clientHeight
     const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= 6
     setCanScrollMore(hasOverflow && !isAtBottom)
     ```
3. **Defect 3 (Bobbing Keyframe Mismatch in React)**:
   - In `components/preview/PremiumCardPreview.tsx:189`, replace `animate-[bounce_1.4s_infinite]` with custom keyframe style:
     ```tsx
     style={{
       animation: canScrollMore ? "oaBob 1.4s ease-in-out infinite" : "none"
     }}
     ```
     where `@keyframes oaBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(2.5px); } }`.
4. **Defect 4 (SVG Mockup Geometric Inaccuracy)**:
   - In `public/previews/card-preview.svg`, line 122: adjust `<rect height="198">` to `<rect height="176">` and adjust outer rect at line 106 to `<rect height="214">` so the vector mockup geometry matches its `h-44 (176px)` annotation.

---

## 5. Verification Method

To independently reproduce all empirical measurements and verify the defects:

### 1. Run the Headless Chrome Layout & Baseline Harness
```powershell
node scripts/run_empirical_harness.mjs
```
Expected output:
- `allCardsSameHeight: true`
- `allInsets176: true`
- `allBaselinesAligned: true`
- `tabularDigitsWidthDifference: 0`
- `legacyBroken: true`

### 2. Run the Strict Font Weight Auditor
```powershell
node scripts/audit_after_weights.mjs
```
Reports the 4 violations in `PremiumCardPreview.tsx`, `SectionPlatePreview.tsx`, and `PreviewShell.tsx`.

### 3. Verify TypeScript Compilation
```powershell
npx tsc --noEmit
```
Exits with code 0.

### 4. Interactive Browser Inspection
```powershell
Start-Process "E:\tutorial\restoreimgpro\public\previews\preview-showcase.html"
```
Navigate to Tab 1 ("1. OA Premium Card") and scroll the inner inset to visually inspect chevron dismissal and baseline alignment.
