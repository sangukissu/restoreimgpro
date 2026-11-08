# BringBack internal product audit for Christmas 2026 (47-day window from 2026-11-08)

Scope and method. Read-only audit of the local repo at E:/tutorial/restoreimgpro, its git history (485 commits, HEAD d15ac7e) and stored CSVs. No .env file was opened. The app was not run, and no production service (Supabase, Dodo, fal, WordPress, analytics) was contacted. Sources are repo paths with line numbers or commit hashes. "Cited Findings" means read directly from code, git or CSV. "Inferences" are hypotheses unless marked otherwise. Migration files show intended schema, not what production currently has.

## Funnel: marketing page to signup to upload to first result to payment

### Takeaway
There is no free preview or free first generation today: every generation needs signup and purchased credits, so a visitor sees no result of their own before paying. The sharpest fixable leak is after payment: a buyer on the Christmas flow is returned to the Restore tool and loses their selected photos and theme.

### Cited Findings
**Path, step by step (verified)**
1. Marketing CTA. `/ai-christmas-family-photo` hero links to `/dashboard/family-portrait?theme=christmas-magic` — [components/ai-christmas-family-photo/hero.tsx:15](components/ai-christmas-family-photo/hero.tsx), [lib/christmas-family-photo.ts:26-29](lib/christmas-family-photo.ts). Other pages use `DASHBOARD_CTA` tool URLs — [lib/site-copy.ts:36-45](lib/site-copy.ts).
2. Auth wall. Logged-out `/dashboard*` redirects to `/login?next=<path+query>` — [utils/supabase/middleware.ts:134-148](utils/supabase/middleware.ts). `next` is kept through magic link and Google — [app/login/actions.ts:19-21,47-49](app/login/actions.ts); [lib/auth/redirect.ts](lib/auth/redirect.ts) permits `/dashboard` and `/admin` prefixes. Sign-in methods are only Google and email magic link — [app/login/actions.ts:26,53](app/login/actions.ts). The theme deep link survives login and is read at [app/dashboard/family-portrait/page.tsx:35-38](app/dashboard/family-portrait/page.tsx).
3. Zero starting credits. New-user trigger sets `credits` to 0 and the trial column is reverted — [supabase/migrations/revert_free_preview.sql:7-20](supabase/migrations/revert_free_preview.sql); dashboard reads `credits` only — [app/dashboard/layout.tsx:41-47](app/dashboard/layout.tsx).
4. Pick theme and files (allowed before paying). Files sit in browser state; a user with under 2 credits is stopped before any upload — [components/family-portrait-client.tsx:176-182](components/family-portrait-client.tsx). The generate button becomes "Buy Credits to Generate" — [components/family-portrait/generation-step.tsx:246-251](components/family-portrait/generation-step.tsx). Same pattern on the shared action bar — [components/workspace/kit.tsx:253-266](components/workspace/kit.tsx) and Restore — [components/dashboard-client.tsx:504-508](components/dashboard-client.tsx). Animate hard-stops at under 10 credits — [components/animate-dashboard-client.tsx:311-312](components/animate-dashboard-client.tsx).
5. Server gate. Family portrait returns 401 without login and 402 `INSUFFICIENT_CREDITS` under 2 credits — [app/api/family-portrait/route.ts:44-47,60-66](app/api/family-portrait/route.ts). Credits are deducted only after a successful result — [route.ts:284-288](app/api/family-portrait/route.ts). Animate requires 10 — [app/api/fal/animate/route.ts:120](app/api/fal/animate/route.ts).
6. Plan picker to Dodo hosted checkout. `/api/checkout/session` requires login — [app/api/checkout/session/route.ts:48-56](app/api/checkout/session/route.ts) — and the client does a full-page redirect — [components/payment-plan.tsx:129,159](components/payment-plan.tsx).
7. Return. `return_url` is fixed to `/dashboard?payment=success` — [checkout/session/route.ts:113](app/api/checkout/session/route.ts) — and `/dashboard` redirects to `/dashboard/restore` keeping only the query string — [app/dashboard/page.tsx:4-17](app/dashboard/page.tsx).
8. Credits land by webhook, keyed on `metadata.user_id` — [app/api/webhooks/dodopayments/route.ts:147-149,233-240](app/api/webhooks/dodopayments/route.ts).

**Where value is gated (verified)**
- The Christmas page says it outright: "No. BringBack is pay-once, with no free tier and no subscription" — [lib/christmas-family-photo.ts:219](lib/christmas-family-photo.ts).
- No localStorage, sessionStorage or IndexedDB use in `components/family-portrait-client.tsx` (grep). Restore alone has a session mechanism — [components/dashboard-client.tsx:142-193](components/dashboard-client.tsx). So family-portrait files and theme are not persisted across the Dodo redirect.
- Landing `<Pricing />`, which is embedded on the Christmas page ([app/ai-christmas-family-photo/page.tsx:127](app/ai-christmas-family-photo/page.tsx)), links each pack to bare `/login` — [components/landing/Pricing.tsx:93,173,253](components/landing/Pricing.tsx). No `next`, plan or tool context is passed, so those clicks end at Restore.
- `?buyPlan=` deep links work — [components/dashboard/payment-controller.tsx:62-70](components/dashboard/payment-controller.tsx) — but landing pricing does not use them.
- Legacy `/api/create-payment` is unused (only `/api/checkout/session` is called, grep) and has a hard-coded San Francisco billing address — [app/api/create-payment/route.ts:47-54](app/api/create-payment/route.ts).
- Free second-pass restore logic exists in [app/api/rerestore/route.ts:53-62](app/api/rerestore/route.ts), but `rerestoreImage` in [lib/api-client.ts:218](lib/api-client.ts) has no component caller (grep), so it looks unreachable from the UI.

### Inferences
- Hypothesis: asking a first-time visitor to sign up, then pay, with no sample of their own face, is the main structural limit, especially for "will it look like Mum" memorial intent. Free-intent search is material (see Search data).
- Hypothesis: the post-payment landing on Restore directly costs first-generation completion for Christmas and portrait buyers. This is the cheapest high-value fix found.
- Likely but unverified: pack clicks from the Christmas page's pricing block leak to the wrong tool.

### Gaps
- Actual step conversion is unknown. Rates live in production (admin views, OpenAnalytics, GA, Clarity), none queried here.
- Whether `revert_free_preview.sql` ran in production is unverified; the code no longer reads those columns except the dormant preview route.

## Pricing history and mismatches

### Takeaway
List prices moved five times in 12 months, and the July 2026 changes left a $4.99 pack that cannot buy any video product. A free preview existed for only 8 days (2026-02-15 to 2026-02-23). The commit "removed enahnce" removed an API route, not a free offer.

### Cited Findings
`lib/pricing.ts` only exists from 2026-07-19 ([5183c44](lib/pricing.ts)); earlier history below comes from [components/landing/Pricing.tsx](components/landing/Pricing.tsx), [components/payment-plan.tsx](components/payment-plan.tsx) and migrations.

| Date | Commit | Starter | Pro/Plus/Value | Family | Other |
|---|---|---|---|---|---|
| Pre 2025-11-23 | 9de74f3; [16_update_pricing_plans.sql:1,9-13,33-34](supabase/migrations/16_update_pricing_plans.sql) | $2.49 / 5 | $4.99 / 15 | none | Earlier single plan $2 / 5 ([11_clean_payment_schema.sql:27-28](supabase/migrations/11_clean_payment_schema.sql)) |
| 2025-11-23 | 0c02dbd, a190a03 | $4.99 / 5 | $9.99 / 15 then 20 | $24.99 / 60 added | |
| 2025-12-02 | 6d5a40f (modal 7777900) | same | same | **$14.99, was $24.99, "40% OFF", ends 2025-12-25** | Christmas promo with countdown |
| 2025-12-26 | 344691a | same | same | **$17.99, "28% OFF", ends 2026-01-01** | |
| 2026-02-15 | e6b8813; [18_update_family_plan.sql](supabase/migrations/18_update_family_plan.sql) | same | same | $21.99 / 60 | Promo removed |
| 2026-02-15 | 6dbe15f | | | | **Free preview added**: 1 `trial_credits` on signup ([20260215_trial_credits.sql](supabase/migrations/20260215_trial_credits.sql)), watermarked restore, payment to unlock; touched 20 files, +1219/-285 |
| 2026-02-23 | 3f14770 | | | | **Free preview removed** (+[revert_free_preview.sql](supabase/migrations/revert_free_preview.sql)). No reason in the commit or root docs |
| 2026-07-04 | a3cab24 | $5.99 / 10 | $12.99 / 30 | $21.99 / 60 | Removed "one free re-restoration" note and "Free Digital Frames" perk. No migration in this commit |
| 2026-07-17 | 88b8745, merged 9f26086 / afac6b8 | **$4.99 / 4** | **$9.99 / 20** | $21.99 / 60 | Migration titled "Margin Protector": [19_update_pricing_plans_margin_protector.sql](supabase/migrations/19_update_pricing_plans_margin_protector.sql) |
| 2026-11-02 | 3f39424 | same | same | same | `isPromo`, `promoEndDate`, countdown and discount badge UI deleted from Pricing.tsx |

- Current: [lib/pricing.ts:66-131](lib/pricing.ts). Costs: restore, colorize, denoise 1; family portrait, add person, remove person 2; animate 10; hug 19 — [lib/pricing.ts:24-35](lib/pricing.ts).
- `5b7c643` (2026-09-10, "removed enahnce") only deleted `app/api/fal/enhance/route.ts`, 154 lines. No offer or price text changed. The refund policy added 10 days later still lists "enhance & upscale: 1 credit" (e9b6a25, app/refunds/page.tsx).
- Computed from pricing.ts: per credit $1.25 Starter, $0.50 Value, $0.37 Family. One portrait costs $2.50 / $1.00 / $0.73. One animation costs $5.00 / $3.67 on Value / Family. One hug costs $9.49 / $6.96.

**Mismatches (verified)**
- Starter (4 credits) cannot fund animation (10) or hug (19) — [lib/pricing.ts:73,80-83](lib/pricing.ts). The 10-credit Starter of 2026-07-04 to 07-17 could fund exactly one animation.
- Value (20 credits) funds one hug and leaves 1 credit ([lib/pricing.ts:104](lib/pricing.ts) comment). Its `equivalents` list omits the hug ([lib/pricing.ts:97-102](lib/pricing.ts)) even though `includesHug` is true. Hug credits are refunded only on provider failure — [app/api/nostalgic-hug/webhook/route.ts:10-13](app/api/nostalgic-hug/webhook/route.ts).
- Commit 88b8745 says it will "lower the entry barrier", but credits per dollar fell by more than half for Starter (10 for $5.99 to 4 for $4.99).
- Starter gives 2 Christmas portrait attempts ([lib/christmas-family-photo.ts:32,219](lib/christmas-family-photo.ts)).
- `memoryBook` still priced and `includesMemoryBook: true` on Family — [lib/pricing.ts:36-40,127](lib/pricing.ts), while the feature is being retired (see Reusable capabilities).

### Inferences
- Hypothesis: the Starter pack blocks video trial at the low price, so buyers of animation or hug must jump to $9.99, and a poor hug result needs a second pack. Test via a Christmas bundle sized for one hug plus retries.
- Hypothesis: the December 2025 Family discount is the only tested seasonal lever. Its impact cannot be read from this repo.
- The July 4 then July 17 reversal within 13 days implies pricing was being tuned in response to something (margin per the migration title). Whether conversion or revenue moved is unknown.

### Gaps
- The July 4 change has no migration; production `payment_plans` between 07-04 and 07-17 is unverified. Current production rows were not queried; [lib/pricing.ts:3-4](lib/pricing.ts) only asserts alignment.
- Reason for removing the free preview, its conversion result and its fal cost are not recorded in the repo.
- Provider unit costs per generation are not in the repo, so margin on a preview or bundle cannot be computed.

## Product changes in the past 12 months that could reduce conversion (hypotheses)

### Takeaway
Candidates are listed below, but stored data cannot confirm any. The last GSC export predates the 2026-11-02 redesign and no conversion data was accessible. Treat all as hypotheses to check against admin and analytics.

### Cited Findings (the change itself is verified; the conversion effect is not)
| Date | Change | Source | Hypothesised effect |
|---|---|---|---|
| 2026-02-23 | Free preview removed after 8 days | 3f14770 | Lost "see it first" trust step |
| 2026-02-28 | Restoration moved to nano-banana-2 | 9c7fbfb; [app/api/restore/route.ts:208](app/api/restore/route.ts) | Result quality or likeness shift |
| 2026-06-02 to 06-08 | PostHog added, then `/restore/*` cluster of 149 pages deleted | 06e2bc0; [proxy.ts:6-16](proxy.ts) | Lost long-tail traffic |
| 2026-07-04, 07-17 | Two pricing resets | a3cab24, 88b8745 | Starter became poorer value; guarantee copy removed |
| 2026-07-19 to 22, 08-09 | Repeated SEO rewrites | see [SEO_DIAGNOSIS_2026-10.md:125](SEO_DIAGNOSIS_2026-10.md) | Ranking loss; the same doc records `/ai-photo-animation` going from position 9.7 to 17.3 |
| 2026-07-23 | Series of dashboard auth hotfixes | d7f0f09, f6829f5 | Possible short-lived login failures |
| 2026-08-02 | Family portrait moved to GPT Image 2, `quality: 'medium'` | 2a10eca; [app/api/family-portrait/route.ts:26,219](app/api/family-portrait/route.ts) | Likeness or sharpness change on the top landing page's product |
| 2026-09-09 | Add person moved to `openai/gpt-image-2.5/sunburst/edit` | c048b19; [app/api/add-person/route.ts:404](app/api/add-person/route.ts) | As above, for memorial traffic |
| 2026-09-20 | Android app and Google Play billing added to policies (package `pro.bringback.app`) | e9b6a25 | Android source is not in this repo; may split purchases off web |
| 2026-09-25 | Six `/features/*` URLs set to 410 | [config/url-policy.json:30-36](config/url-policy.json) | `/features/individual-photos-into-group` had 45 clicks in the 3-month export |
| by 2026-09-30 | Timed dashboard discount popup removed in favour of emails | [WINBACK_EMAILS.md:34-35](WINBACK_EMAILS.md) | Fewer impulse discounts (could equally help margin) |
| 2026-11-01 | `/family-memory-book` 410, feature being retired | [SEO_URL_REGISTRY.md:55-61](SEO_URL_REGISTRY.md) | Removes a Family pack differentiator |
| 2026-11-02 | Front-end revamp: 386 files, +35,140/-17,058 | 3f39424 | Unmeasured change to every page and the dashboard |
| 2026-11-08 | Dashboard loader, dock, gallery, video-job resume | 759f3d8, 746c9b8, 6ae3961 | Unmeasured; likely neutral to positive |

### Inferences
- Hypothesis, ordered by plausible impact: (1) no free preview, (2) July Starter reduction, (3) ranking loss on animation, (4) unmeasured redesign.
- `tried_free` still appears as a lifecycle stage and segment ([lib/admin/segments.ts:7,33](lib/admin/segments.ts)), so admin reporting may carry a leftover free-trial concept.

### Gaps
- No before-and-after conversion series was available. The GSC export ends before the redesign.
- Android app performance and code are outside this repo.
- Whether model changes changed perceived quality needs blind sample comparison, not code reading.

## Seasonal assets: what is finished

### Takeaway
The Christmas landing page is code-complete and in the sitemap, but its images are still placeholders by the file's own comments and by git dates. Only one theme is truly Christmas. There is no Christmas-specific product beyond a preselected theme.

### Cited Findings
| Asset | Status | Evidence |
|---|---|---|
| Landing page `/ai-christmas-family-photo` | Built, 11 sections, schema, FAQ. In sitemap | [app/ai-christmas-family-photo/page.tsx:100-147](app/ai-christmas-family-photo/page.tsx); [app/sitemap.ts:100](app/sitemap.ts). Added 2026-10-06 (9ae1744) |
| Page components | All 10 present: hero, example, who-its-for, settings, how-it-works, copy-message, choose-method, card-guide, final-cta, section-label | `components/ai-christmas-family-photo/` |
| Page images | **Still placeholders** | Comments at [lib/christmas-family-photo.ts:16-18,36,42,91](lib/christmas-family-photo.ts). No referenced image changed after the page was added: `christmas-composite.jpg` and `christmas-before-exact.jpg` 2026-07-22, `separate-family-portrait-combined.jpg` 2026-07-22, `winter-snow-day.webp` 2026-08-02, `family-portrait.png` 2025-11-08 |
| Image quality check | Hero is a plausible Christmas-tree family scene (viewed). It is the same picture as wizard preview `fp-c4-combined.jpg`; the separate-photos example uses non-Christmas output | [lib/family-portrait/scene-previews.ts:10](lib/family-portrait/scene-previews.ts); `public/christmas-composite.jpg` |
| Blog draft 508, "Add a deceased loved one to your Christmas family photo" | WordPress draft, marked "Publish by November 1" | [blog-drafts/add-deceased-loved-one-to-christmas-family-photo.md:3,8](blog-drafts/add-deceased-loved-one-to-christmas-family-photo.md). No internal link to the slug in app/components/lib (grep), suggesting that follow-up was not done |
| Blog draft 516 | Superseded, must not be published | [blog-drafts/christmas-family-photo-from-separate-photos.md:1-3](blog-drafts/christmas-family-photo-from-separate-photos.md); [SEO_URL_REGISTRY.md:71](SEO_URL_REGISTRY.md) |
| Outreach list | Compiled 2026-10-06, not Christmas-specific; targets unverified by its own note | [blog-drafts/outreach-targets.md:3](blog-drafts/outreach-targets.md) |

**Themes** — [lib/family-portrait/themes.ts](lib/family-portrait/themes.ts): 24 total. Seasonal: `christmas-magic` "Christmas Holiday" (:284-295) and `winter-snow-day` "Winter Snow Day" (:236-246). `cozy-fireplace` (:138-149) is category Cozy with "autumn knitwear" (:146) and the page presents it as a third Christmas option. No memorial, New Year, or card-layout theme.

**Findability** — References to the page exist only in the sitemap, its own files, [components/ai-family-portrait/hero.tsx](components/ai-family-portrait/hero.tsx), and one dashboard page (grep). Not in landing, nav or footer components checked.

**Errors in the page (verified)**
- "up to 12 people and pets up to 5" at [lib/christmas-family-photo.ts:131](lib/christmas-family-photo.ts) conflicts with the enforced total of 8 — [lib/family-portrait/themes.ts:16](lib/family-portrait/themes.ts), [lib/christmas-family-photo.ts:215](lib/christmas-family-photo.ts).
- Page CTA has no analytics event (hero.tsx uses plain `Link`).
- The print table asks for 1500 × 2100 px for 5×7 ([lib/christmas-family-photo.ts:156](lib/christmas-family-photo.ts)), but generation uses size presets at `quality: 'medium'` ([app/api/family-portrait/route.ts:28-33,219-220](app/api/family-portrait/route.ts)) and no upscaler exists in `app/api` (grep). Real output pixels were not measured.

### Inferences
- High confidence: real Christmas Holiday inputs and output, plus the 12-vs-8 fix, are a same-week job and should precede any new build.
- Timeline copy says "Early November" for the first step ([lib/christmas-family-photo.ts:161](lib/christmas-family-photo.ts)), so the page's own schedule has already begun.

### Gaps
- Whether draft 508 was published cannot be checked without WordPress access.
- Whether the output resolution meets the print table needs a downloaded sample.
- Whether Google has indexed the page is unknown; no GSC data after 2026-10.

## Reusable capabilities, and payment support for discounts, gifts and physical goods

### Takeaway
Discount codes work today through Dodo and need no code. Gift purchase and physical fulfilment do not exist anywhere in the code. The best reusable parts are the sharp overlay pipeline, the PIN-protected share system and the admin email segments, but the share system sits inside a feature the owner is retiring.

### Cited Findings
**Payments**
- Discount codes: enabled at checkout — `feature_flags: { allow_discount_code: true, allow_customer_editing_email: true }` at [app/api/checkout/session/route.ts:116](app/api/checkout/session/route.ts). Existing codes `COMEBACK10` and `WELCOME15` apply to Pro and Family only — [WINBACK_EMAILS.md:11-17](WINBACK_EMAILS.md).
- Revenue reporting risk: the webhook inserts the list price from metadata as `amount_cents` — [webhooks/dodopayments/route.ts:147,166-172](app/api/webhooks/dodopayments/route.ts); admin sums that field — [20261022_admin_panel.sql:200-201](supabase/migrations/20261022_admin_panel.sql). Discounted sales are overstated.
- Gift purchases and physical fulfilment: none. Regex `gift_|voucher|redeem|recipient_|shipping_address|prodigi|printful|gelato|lulu|peecho` over `app/api`, `lib`, `supabase/migrations`, `package.json` found nothing. Checkout requires a signed-in buyer and credits always go to `metadata.user_id`.
- New plan is mostly data: checkout loads by `planId` from `payment_plans` — [checkout/session/route.ts:67-71](app/api/checkout/session/route.ts); plans are listed from the DB — [app/api/payment-plans/route.ts:9-11](app/api/payment-plans/route.ts). Marketing packs are separate in [lib/pricing.ts](lib/pricing.ts).
- Credit writes are read-then-write and non-atomic — [webhooks/dodopayments/route.ts:233-240](app/api/webhooks/dodopayments/route.ts); [family-portrait/route.ts:284-288](app/api/family-portrait/route.ts).

**Image and output**
- Sharp SVG compositing with tiled watermark and corner badge: [lib/watermark.ts:78-97](lib/watermark.ts) (sharp 0.33.5 in package.json). Currently unused by any route (grep). Same technique suits card text overlay, but it relies on system fonts ([lib/watermark.ts:33](lib/watermark.ts)).
- No PDF library in package.json (no pdf-lib, jspdf or react-pdf).

**Preview**
- [app/api/restorations/[id]/preview/route.ts:10-23](app/api/restorations/[id]/preview/route.ts) still exists, has no auth check and uses the admin client, selecting columns the revert drops. Dormant, but it should not be reused as is.

**Sharing and recipient link**
- Memory book share: `/m/[shareId]` with 6-digit PIN, noindex and rate limiting — [app/m/[shareId]/page.tsx:9-31,47-49](app/m/[shareId]/page.tsx); [share-pin/route.ts:13-15](app/api/memory-books/[id]/share-pin/route.ts); [share/[shareId]/unlock/route.ts:52-66](app/api/memory-books/share/[shareId]/unlock/route.ts); crawler blocking at [proxy.ts:97-111](proxy.ts).
- Image and video proxies require login — [app/api/video-proxy/route.ts:12-15](app/api/video-proxy/route.ts), [app/api/image-proxy/route.ts:13-16](app/api/image-proxy/route.ts). So a video has no public or recipient URL today. [components/share-button.tsx](components/share-button.tsx) exists but has no importer (grep).
- Memory book status: marketing page gone and feature "being retired" — [SEO_URL_REGISTRY.md:55-61](SEO_URL_REGISTRY.md). Publishing UI says Family Plan — [memory-book-curator.tsx:369-370](components/memory-book/memory-book-curator.tsx), yet the trigger grants entitlement on any completed payment — [20260618_family_heritage_keepsakes.sql:211-226](supabase/migrations/20260618_family_heritage_keepsakes.sql). No later redefinition in migrations (grep).

**Referral** ([REFERRAL_SYSTEM.md](REFERRAL_SYSTEM.md))
- Backend exists and the webhook calls `process_referral_reward` — [webhooks/dodopayments/route.ts:248,356-362](app/api/webhooks/dodopayments/route.ts). Defaults are referrer 2, referred 1 — [setup_referral_system_complete.sql:61-62](supabase/migrations/setup_referral_system_complete.sql); the doc says 1 for referrer.
- `?ref=` capture is documented but not found: `applyReferralCode` is defined at [hooks/use-referrals.ts:75](hooks/use-referrals.ts) with no caller, and there is no `get('ref')` in app, components or hooks (grep).

**Win-back** ([WINBACK_EMAILS.md](WINBACK_EMAILS.md))
- Two emails with `COMEBACK10`, `WELCOME15`; attempts tracked in `checkout_attempts` with self-reported `exit_reason` — [20260930_checkout_recovery.sql:2-18](supabase/migrations/20260930_checkout_recovery.sql). Functions in `supabase/functions/send-winback-email-1` and `-2`.

**Admin and analytics**
- Admin overview shows users, customers, conversion %, revenue, 7-day purchases, generations, failures, stuck jobs, unspent credits — [app/admin/page.tsx:32-62](app/admin/page.tsx).
- Segment email tool exists, with segments including abandoned checkout, never paid, all paying customers; cap 1000 recipients — [lib/admin/segments.ts:31-47](lib/admin/segments.ts); [app/admin/emails/page.tsx:12](app/admin/emails/page.tsx).
- Events (grep of `trackEvent`/`trackConversion`): `cta_click` (6 call sites, homepage and nav only), `auth_started`, `auth_completed`, `signup_completed`, `image_selected`, `portrait_style_selected`, `portrait_generation_started/completed`, `portrait_downloaded`, `restoration_started/completed`, `image_downloaded`, `plan_viewed`, `plan_modal_closed`, `checkout_started`, `purchase`, `feedback_modal_opened`, hero and demo events. **No animate or hug events found.**
- Loaders: OpenAnalytics, GA, Clarity under consent — [components/consent/analytics-loader.tsx](components/consent/analytics-loader.tsx). Signup and payment linkage since 2026-10-29 (e817456), so history is short.

### Inferences
- Cheap Christmas levers: a code in Dodo (config only), a segment email, and a one-off bundle row.
- Hypothesis: "Everyone" and "customers" segments are the fastest revenue test, given `Unspent credits` is already tracked. Consent basis for marketing mail should be checked.
- Do not build new Christmas flows on memory-book code unless the owner reverses retirement.

### Gaps
- Dodo dashboard product and coupon config not inspected. Whether Dodo permits physical goods is not established here.
- User counts, customer counts and segment sizes are production data, not checked.

## Search data

### Takeaway
There are no Christmas, gift or card queries in either export's visible top 1,000. The site's closest demand is family-photo-from-separate-photos and add-a-deceased-loved-one intent, both already ranking at positions 4-15, with mobile delivering 72% of clicks.

### Cited Findings
**Data limits**
- `GSC/Performance-on-Search/` covers 2026-02-08 to 2026-08-07 (Chart.csv), Web, "Last 6 months" (Filters.csv). So it has **no Nov-Dec 2025 period**.
- `GSC/2026-10/` is a roughly 3-month export with no Chart.csv; window assumed about 91 days ending near 2026-10-06 — [SEO_DIAGNOSIS_2026-10.md:4,8](SEO_DIAGNOSIS_2026-10.md). It predates the Christmas page being indexable in any meaningful way.
- Query rows are capped at 1,000. Visible query clicks are 1,452 of 5,473 page clicks (6-month) and 346 of 2,686 (3-month, 13%). Query analysis is therefore partial.

**Trend (Chart.csv)** clicks / impressions: Mar 981 / 96,790; Apr 948 / 79,223; May 1,021 / 61,816; Jun 905 / 42,281; Jul 879 / 31,141. Clicks steady, impressions down 68% March to July. 3-month export is about 29.5 clicks/day.

**Devices (6-month)** — Mobile 3,915 clicks (72%), 151,104 impressions, CTR 2.59%, pos 6.93. Desktop 1,443, 211,240, CTR 0.68%, pos 9.78. Tablet 72.

**Countries (6-month, clicks / impressions)** — US 1,368 / 165,089 (CTR 0.83%, pos 9.78); India 913 / 27,773; UK 419 / 20,967; Philippines 211 / 9,011; Canada 197 / 10,238; Australia 164 / 7,111; Germany 111; South Africa 85; UAE 82; Pakistan 63. US+UK+CA+AU = 2,148 clicks (40%) and 56% of impressions.

**Top pages**
| Page | 6-month clicks / impr / pos | 3-month clicks / impr / pos |
|---|---|---|
| /ai-family-portrait | 2,185 / 105,198 / 6.74 | 1,240 / 38,923 / 6.93 |
| /features/add-deceased-loved-one-to-photo | 569 / 11,206 / 5.96 | 487 / 13,527 / 5.97 |
| / | 940 / 33,771 / 6.0 | 288 / 9,483 / 6.88 |
| /add-person-to-photo | 38 / 936 / 10.97 | 139 / 3,009 / 7.45 |
| /app/back-to-life-photo-app | 146 / 3,680 / 6.9 | 96 / 2,478 / 7.43 |
| /ai-photo-animation | 853 / 56,953 / 9.73 | 84 / 4,242 / 17.28 |
| /pricing | 20 / 2,687 / 3.94 | 5 / 515 |

Note: `/features/photo-joiner` and `/features/individual-photos-into-group` are now 410 and should be excluded from forward planning.

**Intent groups (regex on visible queries; 6-month / 3-month: queries, clicks, impressions)**
- Christmas, xmas, holiday, santa, festive, winter: 0 / 0. Greeting or card: 0 / 0.
- Gift: effectively 0 (one false positive, "fully present").
- Hug: 0 / 0.
- Memorial or deceased: 42 / 98 / 2,892 and 72 / 47 / 5,715.
- Family portrait or photo: 180 / 362 / 21,940 and 194 / 67 / 8,020.
- Separate, individual, combine, merge, together: 66 / 174 / 13,136 and 80 / 57 / 8,475 (3-month includes navigational "photo joiner" terms).
- **"free"**: 69 / 178 / 3,982 and 51 / 18 / 633. That is 12% of visible query clicks in the 6-month export.
- Page-level Christmas and gift traces only: `/blog/christmas-gifts-for-grandparents` 3 impressions; `/blog/perfect-50th-wedding-anniversary-gift` 4 clicks / 341 impr (6-month), 2 / 57 (3-month); `/blog/gift-animated-photos-to-parents-for-their-anniversary` 7 impressions.

**Conversion-relevant queries at positions 4-15 (3-month export unless noted: clicks, impressions, position)**
| Query | Clicks | Impr | Pos |
|---|---:|---:|---:|
| add deceased loved one to photo | 5 | 4,398 | 6.54 |
| how to create a family portrait with ai | 0 | 3,319 | 8.68 |
| how to edit a family picture together | 0 | 725 | 9.49 |
| ai family photo generator | 3 | 183 | 12.86 |
| ai family portrait generator | 7 | 174 | 11.18 |
| create a family portrait from individual photos | 8 | 158 | 7.46 |
| ai family portrait from individual photos | 4 | 133 | 9.42 |
| how to add a deceased loved one to a photo | 3 | 92 | 5.73 |
| ai family portrait from individual photos online free | 1 | 89 | 7.44 |
| how to make a family photo with separate photos | 3 | 80 | 5.95 |
| create family portrait from multiple photos | 2 | 79 | 8.77 |
| add loved one to photo | 2 | 76 | 13.0 |
| add deceased loved one to photo free | 3 | 71 | 7.25 |
| add deceased loved one to photo ai | 3 | 69 | 4.77 |
| family portrait from individual photos free | 0 | 66 | 10.03 |
| ai family portrait generator uk | 0 | 61 | 8.02 |
| family reunion photo generator | 0 | 49 | 10.47 |
| adding deceased person to photo | 3 | 48 | 9.42 |
| how to make a picture with someone who passed away | 0 | 44 | 7.84 |
| family photo generator | 3 | 41 | 6.8 |
| photo restoration cost | 1 | 55 | 8.98 |
| back to life app | 0 | 296 | 8.53 |

Six-month export additions at positions 4-15: ai family photo generator 32 / 1,201 / 9.83; ai family portrait from individual photos online free 17 / 872 / 5.71; family portrait from individual photos free 20 / 678 / 5.11; add deceased loved one to photo 5 / 800 / 7.92; add deceased loved one to photo free 18 / 213 / 9.27; add deceased loved one to photo ai free 15 / 200 / 7.22; animate old photos free 14 / 181 / 13.16.

### Inferences
- Moderately confident: zero Christmas queries reflects no Christmas page in the data window and no Nov-Dec coverage. It is not evidence of absent demand. External keyword research must supply seasonal volume.
- Moderately confident: "add deceased loved one" (largest single query, CTR 0.11% at 6.54) is the strongest existing asset for a memorial Christmas angle.
- Hypothesis: "free" modifiers on portrait and memorial queries indicate that an honest free preview could win clicks that a "no free tier" page does not. Check whether the page title or snippet can state this truthfully only if a preview ships.
- Mobile dominates clicks, so any new flow must be mobile-first. The desktop-weighted US CTR suggests lower-intent US impressions.

### Gaps
- No Nov-Dec seasonality anywhere in stored data. No November 2026 data.
- Anonymised queries hide most clicks. Revenue by country or device is not in these files.

## Build effort estimates (days)

### Takeaway
Fastest revenue candidates are checkout-return repair, bundle, Christmas image swap and a memorial page. Print-through-API and printed books are unsafe inside the window. Estimates are hypotheses for one experienced developer with AI help, including basic QA, and exclude review wait, vendor approvals and content.

### Cited Findings
Facts driving estimates are cited in earlier sections.

| Candidate | Days (MVP / fuller) | Reuse | New work | Main risk |
|---|---|---|---|---|
| (a) Christmas card maker, text overlay, print-ready | 3-4 / 6-8 | `lib/watermark.ts` sharp approach, CARD_SHAPES, PRINT_SIZES, My Media | Templates, editor, bundled fonts, PDF (new dep), upscale step | Output resolution unmeasured; print claims must hold |
| (b) Buy-as-gift credits or voucher | 4-6 / 7-9 | Dodo checkout, Resend, webhook | Code table, atomic redeem, webhook branch, recipient email; guest buyer adds 1-2 days since checkout requires login | Credit-grant code path is user-bound; refunds of unredeemed codes |
| (c) Free watermarked preview before payment | 3-5 restore only / 5-7 with family portrait | `lib/watermark.ts`, prior 6dbe15f logic (20 files) | Re-implement against revamped UI (cherry-pick unlikely after 3f39424), abuse limits, new columns; anonymous preview adds 3-4 | Unknown fal cost; previously removed after 8 days for unknown reason; security of dormant route |
| (d) "First Christmas without them" memorial flow | 2-3 page + preset / 4-5 guided flow | Add-person tool, top memorial page, draft 508, Christmas theme | New page, prompt preset, sensitive copy | Tone and likeness; must avoid cannibalising `/features/add-deceased-loved-one-to-photo` |
| (e) Christmas-morning surprise video share page | 3-5 / 6-7 with scheduling and reveal | Memory-book share and PIN patterns, video in R2 | Share token table, public signed media route (proxies require login today), reveal page | Privacy of shared grief content; do not couple to retired feature |
| (f) Seasonal bundle pack | 0.5-1 / 2 with countdown UI restored | `payment_plans`, Dodo product, `lib/pricing.ts`, prior promo UI in git | Plan row, pricing copy; Christmas code is config only | Keep DB and `lib/pricing.ts` aligned; fix webhook amount for discounted reporting |
| (g) Print ordering through an API | 10-15 / 20+ | None | Vendor integration, address capture, tax and shipping, order tracking, support, DPI validation | No physical payment path; Dodo suitability unverified; December shipping cut-offs |
| (h) Gift-your-parents memory book | 3-5 digital, after (b) / 12+ printed | Memory book engine, `/m/[shareId]` PIN sharing | New landing URL (old is 410), gifting flow, owner reversal of retirement | Owner is removing this feature; printed version shares (g) risks |

**Others noticed (days)**
| Candidate | Days | Why |
|---|---|---|
| Return buyers to originating tool with state preserved | 1-2 | `return_url` fixed to `/dashboard`; portrait files lost |
| Fix landing `<Pricing />` links to pass `next` or `buyPlan` | 0.25-0.5 | Currently bare `/login` |
| Real Christmas images, fix 12-vs-8 copy, publish draft 508 and its link | 1 | Page is otherwise done |
| Link Christmas page from home, nav or footer in season | 0.25 | Only one in-page link found |
| Add `cta_click` to seasonal pages and animate or hug events | 0.5 | Cannot attribute Christmas funnel otherwise |
| Christmas segment email using admin tool plus a Dodo code | 0.5 | Tool exists; templates needed |
| Wire referral `?ref=` capture | 1-2 | Backend exists, capture absent |
| Hug starter bundle (for example 40 credits) | Included in (f) | Solves the 19-of-20 retry trap |
| Link out to a print partner | 0.5 | Safe alternative to (g) |

### Inferences
- Suggested sequencing for the strategist (hypothesis): week 1 fixes and assets; week 2 bundle, Christmas code and segment email; weeks 2-4 choose at most two of (c), (d), (e), (a); cut off new builds by about 2026-12-10 to leave time for testing and for purchase intent before Christmas.
- (c) carries the largest upside and the largest unknown cost. Measure one week on restore-only before extending to portraits.
- (g) and printed (h) should be dropped this season unless a partner link-out suffices.

### Gaps
- Estimates are not based on team velocity data, and no provider cost per generation was available.
- Dodo capabilities for gifting and physical goods, and any vendor lead times, require external confirmation.
- Whether the owner still plans to retire memory books before Christmas is a decision, not something code can answer.
