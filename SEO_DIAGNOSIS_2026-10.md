# BringBack.pro — SEO Diagnosis, October 2026

**Date:** 2026-10-06
**Data:** GSC export, last 3 months (Web), Pages + Queries + *Page with redirect* + *Crawled – currently not indexed*. Raw files in `GSC/2026-10/`.
**Compared against:** the 6-month export from August (`GSC/Performance-on-Search/`) and every commit since 2026-07-01.
**Follows:** [SEO_DIAGNOSIS_2026-08.md](SEO_DIAGNOSIS_2026-08.md) → [SEO_CHANGELOG_2026-08-09.md](SEO_CHANGELOG_2026-08-09.md)

> Caveat: the export has no `Chart.csv`, so I assumed the window is ~91 days. Live checks against bringback.pro were not possible from this environment, so everything below is read from the code and the CSVs.

---

## TL;DR

1. **Clicks are not falling. Impressions are.** About 29.5 clicks/day now vs 30.1/day over the previous 6 months. Impressions went from 2,173/day to 1,290/day (−41%). Part of the August fix worked: `/features/add-deceased-loved-one-to-photo` went from 3.1 to 5.4 clicks/day and is now your #2 page.
2. **Most of the "high impressions, zero clicks" is not winnable.** About 20% of query impressions are people looking for a *different product* (photojoiner.net). Another 24% are question-style queries that AI Overviews answer. 4,825 impressions are AI Overview citations of your blog headings, with 0 clicks.
3. **Some damage is self-inflicted and still live in the code:**
   - `robots.txt` blocks `/_next/` for every crawler, including Googlebot. Since 2026-06-22 Google cannot fetch your CSS, JS or optimized images.
   - Blog meta descriptions are raw WordPress HTML, and every blog title carries the brand twice. This affects 22.8K impressions.
   - On 2026-09-25, six `/features/*` URLs were switched to **410 Gone**, the same mistake the August doc identified. That breaks the policy written in `config/url-policy.json`.
4. **The real ranking losses are in two clusters:** animation (`/ai-photo-animation` moved from position 9.7 to 17.3, clicks −80%) and restoration (weighted position 36, unchanged since August).
5. **Your own brand doesn't rank #1.** "bringback" shows at average position 6.6 (744 impressions).

---

## 1. What "lots of impressions, no clicks" is made of

Query export: 1,000 rows, 29,821 impressions, **346 clicks**. That is only **13% of your 2,686 page clicks**. The other 87% come from anonymized long-tail queries GSC won't show. So the query table makes the site look worse than it is: `/ai-family-portrait` has 1,240 clicks, but its visible queries add up to only about 75.

| Bucket | Impressions | CTR | Winnable? |
|---|---:|---:|---|
| "photo joiner / oldphotojoiner / photojoiner old" | 6,026 | 0.45% | **No.** These are navigational searches for photojoiner.net's old version, a collage tool you don't sell. The page is now 410, so this bucket will disappear. Don't count it as lost traffic. |
| Question queries (how/what/why/can/is…) | 7,116 | 0.51% | **Mostly no.** AI Overviews answer them. |
| `#fragment` URLs (AI Overview / jump-link citations) | 4,825 | 0.00% | No clicks, but it shows Google trusts these passages. The 1200-DPI and restoration-cost posts are cited the most. |
| Conversational AI-Mode prompts ("yes", "which app can i use", 30-word prompts) | 642 | 3.1% | They do produce clicks. Your pages appear inside AI Mode. |
| **"add deceased loved one to photo"** (head term) | 4,398 | **0.11%** | **Yes. This is the biggest single opportunity.** It sits at position 6.5 on the most commercial query you rank for. |
| Animation cluster | 2,386 | 0.96% | **Yes.** Weighted position 16.9. You need to get back to page 1. |
| Restoration cluster | 1,983 | 0.30% | **Yes, but slowly.** Weighted position 36. You aren't really on the SERP. |

Non-brand CTR by position: 1–3 = 7.3%, 3–5 = 1.4%, **5–10 = 0.47%**. 17.6K of your query impressions sit at positions 5–10, where an AI Overview plus video and "People also ask" blocks push you below the fold. Moving from 6 to 3 matters more than any title tweak.

---

## 2. Page-level movement (per day, previous 6 months → last 3 months)

| Page | Clicks/day | Impr/day | Position | Read |
|---|---|---|---|---|
| `/ai-family-portrait` | 12.0 → **13.6** | 578 → 428 | 6.7 → 6.9 | Healthy. Fewer impressions, more clicks. |
| `/features/add-deceased-loved-one-to-photo` | 3.1 → **5.4** | 62 → 149 | 6.0 → 6.0 | August revert worked. |
| `/add-person-to-photo` | 0.2 → **1.5** | 5 → 33 | 11.0 → 7.5 | Improving. |
| `/guides/why-ai-changes-faces` | 0.03 → **0.47** | 3 → 62 | 8.2 → 6.6 | New winner. |
| `/app/back-to-life-photo-app` | 0.8 → 1.05 | 20 → 27 | 6.9 → 7.4 | Stable. |
| **`/ai-photo-animation`** | **4.7 → 0.9** | 313 → 47 | **9.7 → 17.3** | **Biggest loss on the site.** |
| `/` (home) | 5.2 → 3.2 | 202 → 107 | 6.0 → 6.9 | Brand and generic both weaker. |
| `/blog/how-to-restore-old-photos-online` | 0.38 → 0.02 | 92 → 20 | 31 → **48.6** | Gone. |
| `/old-photo-restoration` | 0.35 → 0.25 | 25 → 13 | 10.5 → 10.8 | Never absorbed the `/restore/*` equity. |

The animation money page is now outranked by its own blog post. `/blog/how-to-use-ai-photo-animation-to-make-old-photos-move-and-smile` has 4,680 impressions at position 8.0, against 4,242 at 17.3 for `/ai-photo-animation`. Google has picked the blog as the better answer for the cluster. `ai photo animation`, the page's own head term, is at **position 48.6**. Between Jul 19 and Jul 22 the H1 was rewritten 4 times and the meta description became "Turn one family portrait into a five-second silent video with a selectable motion preset". It's accurate, but it contains none of the words people search with ("bring photos to life", "animate old photos", "make photos move").

---

## 3. Technical defects found in the code

### 🔴 3.1 `robots.txt` blocks `/_next/` for Googlebot (since 2026-06-22, `b77ee93`)

`app/robots.ts` → `PRIVATE_PATHS` includes `"/_next/"`, and it applies to `userAgent: "*"`. That blocks:
- `/_next/static/*`: all CSS and JS. Google renders pages with these. Blocking them is a documented cause of rendering and "mobile-friendly" problems.
- `/_next/image?url=…`: every `next/image` on the site (70 usages). Those images can't be crawled, so they can't appear in Google Images or as **result thumbnails in mobile SERPs**, which directly lowers CTR.

**Fix:** remove `"/_next/"` from `PRIVATE_PATHS`. No other change is needed.

### 🔴 3.2 Blog snippets are broken (22,834 impressions, 0.49% CTR)

`app/blog/[slug]/page.tsx`:
- `description: post.excerpt` passes the WPGraphQL excerpt straight through. That excerpt is **rendered HTML** (`<p>…[&hellip;]</p>`). The JSON-LD on line 158 strips the tags, but the meta description doesn't. Google typically ignores a description like this and writes its own snippet.
- `title: \`${seoTitle} - BringBack Blog\`` passes through the layout template `"%s | BringBack"` and becomes **"… - BringBack Blog | BringBack"**. This is the same double-brand bug fixed on 29 pages in August, but the blog was missed. Long WP titles get truncated before the keyword.

**Fix:** strip tags and decode entities from the excerpt, cap it at about 155 characters, and set `title: post.title` only.

### 🔴 3.3 Six URLs switched to HTTP 410 on 2026-09-25 (`26619bb`)

`proxy.ts` `GONE_410_PATHS` plus `config/url-policy.json` → `gone410Paths`, with a 7-day `immutable` cache:

| URL | Last 3 months | Better handling |
|---|---|---|
| `/features/individual-photos-into-group` | **45 clicks**, 1,016 impr | 301 → `/ai-family-portrait` (exact intent match) |
| `/features/photo-joiner` | 42 clicks, 7,834 impr (mostly navigational for another product) | 410 is defensible, or 301 → `/ai-family-portrait` |
| `/features/merge-images`, `father-and-child-portrait`, `black-and-white-composite`, `ai-image-combiner` | small, but they were already 301s carrying equity | Keep them as 301s. Turning a 301 into a 410 throws away equity that was already moving to the destination. |

This contradicts the rule recorded in `url-policy.json` itself and repeats the June 410 pattern on a smaller scale. Once the GSC export catches up, these will show in the *Not found (404)* report.

### 🟠 3.4 Smaller items
- **Sitemap `lastmod`** is the fixed value `2026-08-09` for every URL, including blog posts and pages edited in September. Google stops trusting lastmod that never changes. Use `post.modified` for blog posts and real dates for pages.
- **`/dashboard`** (no trailing slash) appears under *Crawled – not indexed*. robots only disallows `/dashboard/`. Add `/dashboard` or set `noindex` on the dashboard layout.
- **Localized pages** `/de/…` and `/pt-br/…` are *Crawled – not indexed*. The code comments say the hreflang cluster is incomplete (`app/[lang]/[slug]/page.tsx:43`). Either finish hreflang with en/x-default reciprocity or accept that they won't index.
- **Homepage** now loads a 7 MB MP4 with `preload="auto"` (`HeroFilm.tsx`, added Sep 28). The poster image protects LCP, but on mobile data this wastes bandwidth. Use `preload="metadata"`.

---

## 4. Index-coverage reports, interpreted

**Page with redirect (35 URLs):** all intentional (`/restore/*`, the 7 deleted blog posts, retired `/app/*`). This report is informational, not an error. **No action needed**, except the 410 change in §3.3.

**Crawled – currently not indexed (22 URLs):**
- **Stale, will clear on their own:** `/restore/*` (crawled Mar–May, before the redirects), `/features/add-person-to-photo`, `/features/ai-image-combiner`.
- **Thin or seasonal blog posts:** `free-vs-paid-old-photo-restoration-apps`, `how-to-colorize-…-genealogy-research`, `gift-animated-photos-to-parents…`, `christmas-gifts-for-grandparents`. Improve them or merge them into a stronger post. Don't add more posts like these.
- **Slug change without a redirect:** `/blog/how-to-create-a-video-of-you-hugging-someone-you-lost` is not indexed, while `/blog/how-to-create-a-video-of-you-hugging-loved-ones` is live. Add a 301 from the old slug to the new one in `retiredBlogPaths`.
- **Localized pages** and **`/dashboard`**: see §3.4.

---

## 5. Brand: you don't own "bringback"

| Query | Impr | CTR | Pos |
|---|---:|---:|---:|
| bringback | 744 | 4.7% | **6.58** |
| bring back | 710 | 0.28% | 6.04 |
| bringback ai | 64 | 82.8% | 1.0 |

"bringback" is a common word and other entities share it ("bringbacknickgr" appears in your queries). Google hasn't connected the bare word to you. The `Organization` schema lists `sameAs: x.com/AINotSoSmart`, which isn't a brand-matched profile, plus Trustpilot. Add the Google Play listing (the Android app exists, per the Sep 20 policy update), brand-named social profiles, and a consistent "BringBack AI" name across them. Brand search is the one channel AI Overviews can't take.

---

## 6. Process: too much churn

Major SEO restructures shipped on Jul 19, 21, 22 (×4), Aug 9 (×3), Aug 12, Sep 25 and Sep 29. Each one changed titles, H1s, URL status or internal links before Google had re-evaluated the previous one, which takes 2–6 weeks. `/ai-photo-animation` is the clearest casualty. **Suggest a change freeze** on money-page titles, H1s and URL status: one batch of changes, then 4 weeks of measurement.

---

## 7. Action list, in priority order

| # | Action | File | Effort | Why |
|---|---|---|---|---|
| 1 | Remove `"/_next/"` from robots `PRIVATE_PATHS` | `app/robots.ts` | 1 line | Rendering and image indexing |
| 2 | Clean the blog meta description and remove the double-brand title | `app/blog/[slug]/page.tsx` | small | 22.8K impressions with broken snippets |
| 3 | Turn the 410s back into 301s (at least `individual-photos-into-group`) | `proxy.ts`, `config/url-policy.json` | small | Stop discarding equity |
| 4 | 301 the old "hugging-someone-you-lost" slug | `config/url-policy.json` | 1 line | Orphaned URL |
| 5 | Real `lastmod` in the sitemap | `app/sitemap.ts` | small | Recrawl signal |
| 6 | Recover `/ai-photo-animation`: put search vocabulary back in the title, description and H1; link from the ranking blog post to the money page with exact anchor text; settle the `/app/back-to-life-photo-app` overlap | page + blog (WP) | medium | Biggest click loss (~3.8/day) |
| 7 | Push "add deceased loved one to photo" from 6.5 to the top 3: stronger first-screen proof, a direct answer under a question H2, links from `/add-person-to-photo` and the home page | `lib/featuresdata.ts` | medium | Most valuable query (4.4K impressions) |
| 8 | Brand entity: fix `sameAs`, add the Play Store listing | `app/layout.tsx` | small | Own "bringback" |
| 9 | Restoration cluster: a few genuinely expert pages, not templated ones | content | large | Weighted position 36 |
| 10 | Then freeze and measure for 4 weeks | n/a | n/a | Let Google settle |

Items 1–5 are mechanical code fixes with no content risk and can ship together.

---

## 8. Applied on 2026-10-06

| # | Fix | Files |
|---|---|---|
| 1 | Removed `/_next/` from robots `PRIVATE_PATHS`. CSS, JS and `next/image` URLs are crawlable again. This has no effect on `blog.bringback.pro`, which is a separate host. | `app/robots.ts` |
| 2 | `/dashboard/` changed to `/dashboard`, so the bare URL is covered too. The redundant `/api/memory-books/share/` entry was dropped because `/api/` already covers it. | `app/robots.ts` |
| 3 | Blog `<title>` is now just the post title (entities decoded). The layout template adds "\| BringBack" once. | `app/blog/[slug]/page.tsx` |
| 4 | Blog meta description: HTML stripped, entities decoded, "[…]" removed, cut to ≤155 characters at a word break. Falls back to the post content. JSON-LD uses the same text. | `lib/wordpress.ts` (`toMetaDescription`), `app/blog/[slug]/page.tsx` |
| 5 | **Decision: the six 410s stay.** The owner confirmed they were duplicate-intent pages competing with the money pages, so §3.3's recommendation is withdrawn. | none |
| 6 | `proxy.ts` now reads the 410 list from `config/url-policy.json` (`gone410Paths`) instead of a hand-copied set. | `proxy.ts` |
| 7 | 301 `/blog/how-to-create-a-video-of-you-hugging-someone-you-lost` → `/blog/how-to-create-a-video-of-you-hugging-loved-ones`. | `config/url-policy.json` |
| 8 | Sitemap `lastmod` is now true per page. Blog posts use WP `modifiedGmt`, the `/blog` index uses the newest post, compare pages use `lastUpdated`, and every other page comes from git history via `npm run sitemap:lastmod` → `config/sitemap-lastmod.json`. | `app/sitemap.ts`, `lib/wordpress.ts`, `scripts/update-sitemap-lastmod.mjs`, `config/sitemap-lastmod.json`, `package.json` |
| 9 | Hero film changed to `preload="none"`. The poster covers first paint, and the 7 MB MP4 loads only when it plays. | `components/landing/HeroFilm.tsx` |
| 10 | `Organization.sameAs` now lists only the brand's own Trustpilot page. The unrelated X handle was removed. | `app/layout.tsx` |

**Keeping lastmod honest:** after changing a page's content, run `npm run sitemap:lastmod` and commit the updated JSON. The script needs full git history, so it refuses to run on a shallow clone.

**WordPress side (manual, not in this repo):** on `blog.bringback.pro`, keep noindex on HTML pages, don't `Disallow: /`, allow `/wp-content/uploads/`, turn off the WP sitemap, and check that images don't carry an `X-Robots-Tag: noindex` header.
