# Brief: revamp BringBack's public pages to the homepage's quality

You are upgrading the public (marketing, SEO and info) pages of BringBack (bringback.pro), batch by batch, so every page feels like the new homepage: minimal, premium and visually rich, written for ordinary families.

**Read this whole file before touching code. Then work one batch at a time and stop for the owner's review after each batch.**

---

## 0. What went wrong last time (do not repeat)

The last attempt **only swapped colours**: same layouts, same cards, same badges, new palette. That is not a revamp, and the owner rejected it.

A revamp means **each section is rebuilt on the homepage's system** (section 3). Its structure, imagery and copy change. If a section still has its old layout after your change, it is not done.

The owner's rejections, so far, in their words:

- "it just updated the sections and layouts as it by just swaping colors and new two layer cards."
- "every sections follows different design layout... initially centered.. then a different header.. then different layout of cards."
- "unnecessary floating elements and tabs here and there... didn't take care of layout, how a premium layout looks like."
- "it added things which are not offered by our saas at all, and it confuses users and reduces trust."
- "completely out of the design aesthetic.. doesn't feel eye soothing and visually premium."
- "i don't want the landing page to talk everything, there are specific pages."
- "how it works card might have description text also, for better seo."

---

## 1. Read these first, every batch

| File | Why |
| --- | --- |
| `.hairline/taste.md` | **The owner's verdicts. These are law.** Newest at the top. If anything in this brief seems to conflict with it, `taste.md` wins. |
| `design.md` | The owner's design system (oa-design, "Archival Heritage"). |
| `app/page.tsx` + `components/landing/*` | **The reference implementation.** Every pattern you need already exists here. Copy its structure. |
| `components/landing/section-head.tsx` | The shared primitives: `SECTION`, `COLUMN`, `BODY_GAP`, `CARD_VISUAL`, `SectionHead`, `PlateCard`, `SectionFoot`, `QuietLink`. |
| `components/landing/in-view-compare.tsx` | The before/after slider (wraps the owner's `components/ui/compare.tsx`). |
| `components/site/plates.tsx` | Buttons: `PRIMARY` + `ArrowChip`, `SECONDARY`, `ON_PLATE`, `FOCUS`. |
| `app/globals.css` | Tokens and the `p.bb-copy` paragraph class (see the gotcha in section 3.6). |
| `lib/pricing.ts` | **The only source** for prices and credit costs. Never type a price or credit number by hand. |
| `config/url-policy.json` + `SEO_URL_REGISTRY.md` | URL rules. You are not changing any URL. |

---

## 2. Who the pages are for

The buyer is a family member holding a shoebox of old photos. Often older, not technical, and sometimes grieving. They want "grandma's face properly again", not an editing app.

So every page must:

- Be **obvious at a glance**: one idea per section, short headings, plain words.
- **Show real results** (real before/after pairs, real portraits, real clips), never abstract icons or diagrams.
- **Be honest**: only features, options, numbers and limits that exist in the product today (section 6).
- Feel **calm and premium**: whitespace, one accent colour, no clutter, no gimmicks.

---

## 3. The design system (the only one allowed)

### 3.1 Look

- **Page:** white `bg-surface`. **Plates:** warm parchment `bg-surface-2` with `plate-corners` (squircle). Inner visuals sit on white `bg-surface` with `plate-corners-sm`.
- **Ink:** `text-ink` for statements, `text-ink-5` / `text-ink-6` for secondary text. Use the tokens, never raw `#hex`, `bg-white`, `text-gray-*` or `text-black`.
- **One accent:** cognac (`primary`, #cd6928). Use it **only** for the main action button (`PRIMARY`) and a few "restored" moments (the restore seam). Nothing else is orange.
- **Type:** Open Runde, **weights 500 and below** (no `font-semibold` / `font-bold`). Two-tone headings: statement in ink, aside in `text-ink-6`.
- **Controls:** pill buttons. One primary per section at most.
- **Banned:** purple/violet/blue accents, gradients as decoration, cream/beige page backgrounds, italic serif headings, mono UPPERCASE kickers, pill badges with a coloured dot above headings, icon-in-a-tinted-square features, drop-shadow-heavy cards, dotted/grid page backgrounds, emoji, "✨".

### 3.2 Section anatomy: every section, every page

```
<section className={SECTION}>              // vertical rhythm
  <div className={COLUMN}>                  // 1200px column
    <SectionHead layout="center"            // ALWAYS centred
      eyebrow="How it works"                // quiet sentence-case label
      title={["Three steps.", "No editing skills needed."]}   // two-tone
      lead="One plain sentence." />
    <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-3`}>
      <PlateCard visual={…} n="01" title="…" body="…" />   // the ONE card
      …
    </div>
    <SectionFoot note="1 credit per photo." href="/…" label="See how restoration works" />
  </div>
</section>
```

Rules:

1. **Every section head is the centred `SectionHead`.** No split heads (title left / text right), no left-aligned heads beside images, no custom header blocks.
2. **Every block of content is `PlateCard`**: an inset visual on top (optional), then an optional number, an `h3`, and a **real paragraph**. Only the number of cards per row changes: 1 wide, 2-up, 3-up or 4-up.
3. **Every section ends the same way** (when it needs an exit): `SectionFoot`, a centred note and a `QuietLink`.
4. **Each section proves one thing.** If you can't say what a section proves in one sentence, cut it or merge it.
5. **Neighbouring sections can use different column counts**, but never different *systems*.

### 3.3 Visuals inside cards

- Real product imagery only (section 5), inside `CARD_VISUAL` frames.
- **Before/after = always `InViewCompare`** (the owner's animated slider). Never a hand-made slider, never two static images labelled "before/after", never `react-compare-*`.
- Video clips: `<video muted loop playsInline preload="none">` with the poster; play only while in view (copy `components/landing/PhotoAnimation.tsx`).
- YouTube: only through `components/consent/youtube-embed.tsx` (click-to-load).
- **The only overlays allowed on a photo** are small Before/After or name tags (`rounded-full bg-black/50 px-2.5 py-1 text-[11px] text-white backdrop-blur-md`). **No floating UI cards, checklists, cursors, badges or stats over or beside images.**
- No tabs or segmented selectors inside sections (the homepage hero has the only one). Show the 2–4 best examples side by side instead.
- No dead space inside cards: size the visual to its content.

### 3.4 Closing CTA

Use the homepage closing pattern (`components/landing/CTA.tsx`): one rounded `plate-corners bg-surface-2` box with a centred `SectionHead`, `PRIMARY` + `ArrowChip`, plus one `ON_PLATE` secondary and an optional strip of real restored prints. Copy text changes per page; the shape does not.

### 3.5 Pricing and FAQ

- `components/landing/Pricing.tsx`: **do not change the three pricing cards.** The owner likes them. Only the head and the line under them follow the system.
- `components/landing/FAQ.tsx` is already on the system: centred head, plate rows, accessible accordion. Reuse it. **If a page publishes FAQPage JSON-LD, its text must be built from the same array the page shows** (see how `app/page.tsx` uses `lib/home-faqs.ts`). Never let schema and visible FAQ drift apart.

### 3.6 Technical gotchas

- `globals.css` styles bare `h1`, `h2`, `h3` and `p` **outside any Tailwind layer**, so they beat utility classes. For body copy use `<p className="bb-copy">` (or `bb-copy bb-copy-sm`). For a custom size on a heading or `p`, use the `!` modifier (`!text-[15px]`) or a `div`.
- Light and dark must both read: use tokens only, check `.dark`.
- Responsive from 360px: no horizontal scroll, and **never hide navigation or options behind sideways scrolling** (ordinary users don't discover it). Grids collapse to 1 or 2 columns.
- Lazy-load below-the-fold images; give videos posters; no animation libraries; respect `prefers-reduced-motion`.
- Accessibility: real headings in order, alt text describing the photo, focus rings (`FOCUS`), buttons are `<button>`, links are `<a>`.

---

## 4. Page recipes

Pick the recipe for the page type. Keep only the sections that prove something for **that** page. Don't pad.

### 4.1 Feature / tool pages (restore, colorize, denoise, family portrait, add/remove person, animation, Christmas)

| # | Section | Proves | Layout |
| --- | --- | --- | --- |
| 1 | Hero | what it does, one click to start | centred `h1` (keep its keywords) + lead + `PRIMARY` to the dashboard tool + `QuietLink` to examples; below it one large real visual (`InViewCompare`, a real result or a clip) in a plate |
| 2 | Real results | it works on your kind of photo | 2-up `PlateCard`s with `InViewCompare` + `h3` + paragraph (4 cards max) |
| 3 | How it works | three steps, no skills | 3-up `PlateCard`s, **one photo followed through all three steps** (as on the homepage), each with a paragraph |
| 4 | The specifics | the real options, honestly | 2-up or 3-up text-and-image cards built only from real options (section 6) |
| 5 | Limits / honesty (if the page has them) | we're straight with you | 2-up `PlateCard`s, short and plain |
| 6 | Pricing | the deal | shared `Pricing` |
| 7 | FAQ | doubts answered | shared `FAQ` with page-specific items |
| 8 | Cross-sell | where to go next | one compact row (rebuilt in Batch 0) |
| 9 | Closing CTA | start now | section 3.4 |

Long SEO "guides" inside feature pages (e.g. `RestorationGuide`, `harmonization-guide`, `inpainting-guide`): keep the text (search needs it), but present it as a readable article block (section 4.2), not as boxes and icons.

### 4.2 Article pages (guides, methodology, editorial policy, about, privacy, terms, refunds, blog posts)

These are for reading. No cards.

- Breadcrumb, then a centred or left `h1` + one-line lead, then a **single text column ~680px wide** (`max-w-[680px] mx-auto`).
- Body: `h2` / `h3` hierarchy, `bb-copy` paragraphs, real lists, `INLINE_LINK` for links, tables with hairline rows (`border-edge/[0.08]`), no zebra fills.
- An optional sticky "On this page" list on desktop only.
- At most one real image or `InViewCompare` where it explains something.
- End with the shared closing CTA (guides, blog) or nothing (legal pages).

### 4.3 Index pages (features, guides index, compare index, examples, blog index)

Centred `SectionHead`, then a grid of `PlateCard` links (image on top for products and examples; text-only cards for guides), 3-up desktop, 1-up phone. Each card has a title, a one-sentence description and, for tools, the real credit cost from `lib/pricing.ts`.

### 4.4 Comparison pages (`/compare`, `/compare/[slug]`)

Article recipe (4.2) plus:

- One comparison table on a plate: hairline rows, a "BringBack" column and a competitor column, and **a plain-text verdict per row, not coloured ticks or crosses**.
- Keep every claim about competitors exactly as written in `lib/comparedata.ts` (it was researched). Change presentation, not facts.

### 4.5 Pricing page

Centred head, the shared `Pricing` cards (unchanged), then "What one credit buys" as a 4-up `PlateCard` grid (tool, real image, credit cost from `FEATURE_CREDIT_COSTS`), the guarantee as a 2-up text card row, the shared `FAQ`, then the closing CTA. Retire `FeatureDirectory` and `landing/Comparison` if they duplicate this.

---

## 5. Images: real only, and look before you use

- **Open and look at every image before you place it.** Check that it shows what the text says. Never place an image by filename alone.
- Only real BringBack inputs and results from `/public`. **No stock photos, no Unsplash, no AI "lifestyle" filler, no avatar faces for testimonials.**
- Don't repeat the same image twice on one page, and don't reuse the homepage hero pair as every page's hero.
- Approved pairs (before → after):
  - `torn.webp` → `torn-restored.webp`
  - `ripped.webp` → `ripped-restored.webp`
  - `water-damaged.webp` → `water-damage-restored.webp`
  - `scratched.webp` → `scratched-restored.webp`
  - `yellowandfaded.webp` → `yellowandfaded-restored.webp`
  - `faded.webp` → `fade-restored.webp`
  - `blurred.webp` → `blurred-restored.webp`
  - `blurred-lady.webp` → `unblurred-lady.webp`
  - `under-exposed.webp` → `under-exposed-restored.webp`
  - `grainy-photo.webp` → `grainy-photo-restored.webp`
  - `color-noise.webp` → `color-noise-removed.webp` (a cat: the denoise page only)
  - `childhood-memories-black-and-white.webp` → `childhood-memories-colorized.webp`
  - `old-image3.webp` → `old-image3-restored-colorized.webp`
  - `vintage-family-portraits.webp` → `vintage-family-portraits-colorized.webp`
  - `historical-wedding-photo.webp` → `historical-wedding-photo-colorized.webp`
  - `old-school-photo.webp` → `colorized-school-photo.webp`
  - `old-military-photo.webp` → `colorized-military-photo.webp`
- **Family portrait** inputs → result:
  - `separate-family-portrait-{father,mother,daughter,son}.jpg` → `separate-family-portrait-combined.jpg`
  - `memorial-family-portrait-{grandfather,father,daughter,son}.jpg` → `memorial-family-portrait-combined.jpg`
  - `three-generation-reunion-*` → `three-generation-reunion-combined.png`
  - `fp-c1…c5-p*.jpg` → `fp-c*-combined.jpg`
  - Also: `family-portrait-with-pets.webp`, `family-portrait-styles/*.webp`, `christmas-composite.jpg`.
- **Add person:** `fam-case*-inputA/B.jpg` → `fam-case*-combined.jpg`, `complete-family-photo-with-girl.webp`. **Remove person:** `remove-person.webp`.
- **Animation:** clips in `/public/videos` with posters in `/public/videos/thumbs`; names and descriptions come from `lib/animation-videos.ts`.
- **Nostalgic Hug:** YouTube `Y0rdFdDdd10` through `YouTubeEmbed`.
- **Never use:**
  - `restored-film-grain.webp` (a war-film still)
  - `digital-frame.webp` (a retired feature)
  - `hero-bg.webp`
  - `avatar*.webp` and `placeholder*`
  - `dashboard-compare.png` and anything in `/public/previews`
  - Screenshots of old UI

---

## 6. Product facts: never contradict, never invent

Every control, option, number and limit you draw or write must exist in the product. When unsure, read the dashboard code (`components/image-upload.tsx`, `components/dashboard-client.tsx`, `components/animate-dashboard-client.tsx`, `components/family-portrait-client.tsx`, `components/add-person-client.tsx`, `components/remove-person-client.tsx`, `components/nostalgic-hug-client.tsx`). If it isn't there, it doesn't go on the page.

- **Prices and credits:** only from `lib/pricing.ts` (`PUBLIC_PLANS`, `FEATURE_CREDIT_COSTS`). Credits never expire; no subscription; 30-day money-back guarantee.
- **Restore:**
  - Up to 5 photos at once.
  - JPG, PNG or WebP up to 10 MB.
  - Crop first (optional).
  - One choice: "Add natural colour" or "Keep the original colours" (*Preserve original colors*).
  - Result shown with a before/after slider; download as PNG.
  - Failed restores refund their credit.
- **Animate:**
  - Nine styles, by their real names in `lib/animation-videos.ts`.
  - Clips are silent and a few seconds long. "Gentle Talking" moves the mouth but makes no voice.
- **Family portrait:**
  - Up to 8 reference photos.
  - **Up to 8 people and pets in total.**
  - 24 settings.
  - Clothes: keep their own clothes, or match the setting.
  - Shapes: Square, Tall, Wide, Extra wide.
  - The result is a new commemorative portrait, not a historical photograph.
- **Add a person / Remove a person:** 2 credits each. Remove works by painting over the area.
- **Nostalgic Hug:** 19 credits; two photos (theirs, yours); the result appears in My Media.
- **Results** stay in My Media while the customer uses their account; after 3 months without a visit we email them, then delete the results a week later. **Uploads** are deleted after 30 days. Family photos are not used to train general-purpose AI models.
- **Never mention or link:**
  - The **Family Memory Book**, keepsakes or **Digital Frames**. These are retired; `/family-memory-book` returns 410.
  - "Archival grade" or "4K" claims, made-up stats ("142,800+ restored", "99.9%"), or fake testimonials.

---

## 7. Copy rules

- Plain, specific, warm. Write for a grandparent, not a developer. "Fix tears, stains and fading" beats "AI-powered restoration engine".
- Headings: short statement + aside (two-tone). Card `h3`: 2–6 words. Card paragraph: 1–3 sentences with the words people search for.
- **Banned words:** unlock, elevate, seamless, supercharge, empower, revolutionise, cutting-edge, game-changer, next-level, magic, stunning, transform your, state-of-the-art, studio-quality, AI-powered (as an adjective), "in seconds" (restoration takes about a minute).
- No round or fake numbers. No exclamation marks. No emoji. British/American spelling: follow the existing page.

---

## 8. SEO: preserve everything that ranks

- **Do not change:** URLs, `metadata` titles/descriptions (unless a fact in them is now false), `canonical`, `alternates`, JSON-LD (other than fixing false facts), or `robots`.
- Keep the **`h1` wording and keywords**. You may restyle it.
- Don't delete text sections that carry search content. Fold their text into `PlateCard` paragraphs or the article column.
- Keep internal links (cross-sell, guides, breadcrumbs). Re-style, don't remove. Don't link to retired URLs (`config/url-policy.json`).
- FAQ schema = visible FAQ text, from one shared array.
- Localized pages (`app/[lang]/[slug]`, `lib/localized/*`): restyle the template only; never machine-translate or rewrite their copy.

---

## 9. Batches (do them in order; stop after each one)

| Batch | Scope |
| --- | --- |
| **0. Shared parts** | Rebuild these once so every later page inherits them: `components/old-photo-restoration/CTA.tsx` (used by ~10 pages; make it the section 3.4 closing CTA with props for copy), `components/seo/product-cross-sell.tsx` (compact row of `PlateCard` links with real thumbnails), `components/site/page-hero.tsx` (centred `h1` + lead), `components/guides/guide-layout.tsx` (article recipe 4.2), `components/seo/site-breadcrumb.tsx`, `components/site/comparison-table.tsx`, `components/site/process-steps.tsx`, `components/Guarantee.tsx`. |
| **1. Restoration** | `/old-photo-restoration` (`components/old-photo-restoration/*`), `/colorize-photos` (`components/pages/colorize-*`), `/denoise-photos` (`components/pages/denoise-*`) |
| **2. Family photos** | `/ai-family-portrait` (`components/ai-family-portrait/*`), `/add-person-to-photo` (`components/add-person/*`), `/remove-person-from-photo` (`components/remove-person/*`), `/ai-christmas-family-photo` (`components/ai-christmas-family-photo/*`) |
| **3. Motion** | `/ai-photo-animation` (`components/ai-photo-animation/*`, `components/pages/animate-*`) and the Nostalgic Hug page if one exists (`components/nostalgic-hug-video/*`) |
| **4. Buying** | `/pricing`, `/features`, `/features/[slug]`, `/app/[slug]` |
| **5. Comparisons** | `/compare`, `/compare/[slug]` |
| **6. Learn** | `/guides` + every guide, `/examples`, `/restoration-benchmark`, `/blog`, `/blog/[slug]` |
| **7. Company and legal** | `/about`, `/methodology`, `/editorial-policy`, `/privacy`, `/terms`, `/refunds`, `/referral`, `not-found.tsx`, the `[lang]` template |

**Out of scope, never touch:** the homepage (`app/page.tsx` and `components/landing/*`, except reusing them), the dashboard (`app/dashboard/*`, `components/workspace/*`, the tool clients), `/login`, API routes and pricing logic.

---

## 10. How to run each batch

1. **Read** every file in the batch and its imports. List each page's current sections.
2. **Write a section map** per page in your report before coding, as a table: *section → what it proves → visual (which real images) → layout (cards per row)*. Cut sections that prove nothing or repeat another.
3. **Build** with the primitives in section 3. Reuse; don't fork new card or header styles. If you need something new, add it to `components/landing/section-head.tsx` or `components/site/plates.tsx` so every page shares it.
4. **Typecheck:** `npx tsc --noEmit -p tsconfig.json` must show no errors in files you touched.
5. **Look at it:** run the dev server and screenshot each page at **1440px and 390px**, light and dark. Open every screenshot. Check for no horizontal scroll and no console errors.
6. **Self-review with the checklist** (section 11). Fix, then re-screenshot.
7. **Report and stop:** the pages done, the section maps, the screenshots, what you couldn't check, and any product fact you were unsure of. **Do not commit or push unless the owner asks.**

---

## 11. Self-review checklist (every page, before reporting)

Search your diff. Each of these must find nothing new:

```
font-semibold|font-bold|uppercase tracking|text-gray-|bg-white|text-black|#FF4D00|brand-orange
radial-gradient\(circle, #000|shadow-lg|shadow-xl|bg-gradient-to
rounded-full bg-primary/10|size-1.5 rounded-full bg-primary      (dot badges)
Memory Book|memory-book|keepsake|Digital Frame|digital-frame
4K|archival grade|in seconds|AI-powered|✨
react-compare|ImageComparison
```

Then by eye:

- [ ] Every section head is the centred `SectionHead`; every content block is a `PlateCard` (or article text on article pages).
- [ ] Each section proves one thing; nothing repeats another section or the homepage.
- [ ] Every card has an `h3` **and** a real paragraph.
- [ ] Every image is a real BringBack input or result that I opened and looked at; no repeats on the page.
- [ ] Every before/after uses `InViewCompare`.
- [ ] Nothing floats over a photo except a small Before/After or name tag.
- [ ] Every option, number, limit and price exists in the product / comes from `lib/pricing.ts`.
- [ ] One `PRIMARY` (cognac) action per section at most; nothing else orange.
- [ ] Reads cleanly at 390px with no sideways scroll; works in dark mode.
- [ ] Metadata, canonical, JSON-LD, `h1` keywords and internal links preserved; FAQ schema matches visible FAQ.
- [ ] **The recolour test:** put the old screenshot next to the new one. If the layout is the same and only the colours changed, the section is not done.

---

## 12. When the owner gives feedback

Write their words, verbatim, at the top of `.hairline/taste.md` *before* fixing anything, in the existing format: **Verdict** (their words), **Trigger** (exactly what caused it), **Rule** (what to do from now on). Then fix and re-screenshot. Their written taste always beats this brief.
