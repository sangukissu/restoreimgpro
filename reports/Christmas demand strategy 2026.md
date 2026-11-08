# Fix the funnel, then sell Christmas

Your database does not show a business that has lost two-thirds of its sales: **October 2026 was the best month on record at 60 orders and $471.40, ahead of December 2025 at 36 orders and $454.64**, and all of last November and December together came to $624.37. The "3x last year" belief is not supported by the payments table, although that table is not final until you reconcile it with the Dodo dashboard and any Google Play sales. The problem you can feel is real but narrower: since 2 November orders have run about 48% below October while sign-ups are only about 9% below, which is seven days of small numbers that merely coincide with the revamp. The larger, older leak is that **91-95% of recent sign-ups never generate anything, and 4,232 people have signed up and never progressed**. Last Christmas's money came from one thing you can repeat: a dated $14.99 Family pack promo that took 24 of December's 36 orders, with 73% of December revenue landing between 8 and 21 December. So the order of work is to verify and repair the funnel this week, email the people who already signed up, re-run that offer honestly, ship the memorial page by 19 November and a watermarked preview by about 1 December, then freeze titles and URLs. Google and AI search will add only modest traffic by December, and the permanent pages mostly pay off in 2027. My planning target for 9 November to 31 December is about $1,700 against $624 last November and December, and that number is an estimate rather than a forecast.

**How to read this report.** **Measured** means your own production data, repo or Search Console exports. **Third-party** means an outside source, cited inline, and often vendor-grade. **Judgement** means my inference. Internal sources are the research notes `internal_sales_data.md` (sales data) and `internal_product_audit.md` (audit). All build days come from the audit and assume one experienced developer with AI help, unless marked otherwise. They exclude content and vendor waits.

## October was a record, and the November drop is one week old

| What you believe | What the record shows (Measured) | Verdict |
|---|---|---|
| Last year had about 3x the sales | Nov + Dec 2025: 63 orders, $624.37. Oct 2026 alone: 60 orders, $471.40 | Not supported by the payments table |
| Last year had about 3x the traffic | No web traffic in the database. Sign-ups, the closest proxy: 258 in Dec 2025, 444 in Oct 2026 (1.7x higher now). No stored Search Console data for Nov-Dec 2025 | Not supported, not directly testable yet |
| Traffic is static | Sign-ups 14.3/day in Oct, 13.0/day on 2-8 Nov. Search clicks 981 (Mar) to 879 (Jul), about 29.5/day in the export ending near 6 Oct | Broadly true, though search data stops in early October |
| Sales are down | Orders 1.94/day in Oct, 1.00/day on 2-8 Nov. Revenue $15.21/day, then $6.42/day | True for one week |

The 3x figure may come from comparing a peak with a trough. **Judgement:** 8-21 December last year ran at $23.55 a day, which is 3.7x the last week's $6.42 and only 1.5x October's $15.21. That would explain why it feels like 3x without any 3x in the annual picture. Sales for the same week are in fact ahead of last year: 7 orders and $44.93, against 2 orders and $7.48, though last year's product was much younger (sales data).

**Reconcile this before you act on any belief about last year.** Export monthly gross revenue from Dodo for October 2025 to November 2026, check Google Play Console (Android billing was added in September 2026 and sits outside this data), and pull November-December 2025 clicks from the live Search Console interface. Search Console normally keeps about 16 months of data (general product knowledge, not from the notes), and Google says clicks were unaffected by the logging error. If Dodo truly shows 3x, then your payments table is missing sales, which would be a serious webhook problem in its own right. One known distortion runs the other way: the webhook stores the list price, so any sale made with a discount code is overstated (audit).

**The recent drop is real, small and unexplained.** Checkouts fell from 3.74 to 2.14 a day while checkout-to-order held at about 52% then 47%, so the loss sits upstream of the Dodo payment page (sales data). The timing matches the 2 November revamp of 386 files, plus changes on 3 and 8 November, and that is correlation only. How unusual the week looks depends on the baseline. **Judgement, recalculated:** at October's record pace, 7 or fewer orders in 7 days has about a 4% chance, close to the note's 3%. At the August-October average of 1.32 orders a day it has about a 30% chance. Quiet weeks of 3 and 5 orders also happened in September, before the revamp. The window includes today's partial day. The monthly and period tables also imply 1 November had about 24 sign-ups and no orders, before the revamp shipped. October itself may be flattered, since it followed the 30 September launch of checkout recovery and win-back emails (audit). That is a hypothesis, and an encouraging one for email.

**The old leak is much bigger than the new one.** Only 21 of 359, 21 of 480 and 38 of 444 sign-ups generated anything in the August, September and October cohorts, and generated nearly equals paid because there is no free tier. Buying is decided at once: the median buyer pays 6 minutes after signing up, 238 of 266 pay within an hour, and only 2 paid after a week. Order value has fallen too, from $12.63 in December 2025 to $7.86 in October 2026, because the $4.99 pack now makes up 40 of 60 orders (sales data).

### Where the notes disagree, and what this plan uses

| Conflict | Resolution used here |
|---|---|
| Search Console impressions fell from 96.8K (Mar) to 31.1K (Jul) | **Do not read this as lost visibility.** Google says a logging error distorted impressions from 13 May 2025 until 27 April 2026, and clicks were unaffected ([Google](https://support.google.com/webmasters/answer/6211453?hl=en)). March is inside that window. Implied CTR rising from 1.0% to 2.8% on near-flat clicks fits the fix. **But the clean months also fell:** May 61.8K to July 31.1K, down 50%, with clicks down 14%. Two real causes contribute: FAQ rich results stopped on 7 May ([Google](https://support.google.com/webmasters/answer/6211453?hl=en)), and `/ai-photo-animation` went from position 9.7 to 17.3. Use only data after 27 April as a baseline |
| December's $14.99 peak: was it a price point, or the hug feature? | **It was a dated promo on the Family pack**: $14.99 (shown as 40% off $24.99) to 25 December, with a countdown, per the correction in the sales data. Hug may have helped, but logs are too sparse to tell. The promo UI was deleted on 2 November |
| A Family discount over 20% is unsafe (unit economics note), yet $14.99 was last year's only proven lever | The 20% guardrail assumes every credit goes on restoration. **On October's real tool mix, 60 credits cost about $2.18-$4.22 to generate**, leaving $9.77-$11.81 at $14.99 (Judgement, calculated from published fal prices). The all-restoration stress case still clears $4.63. I use $14.99 |
| Free preview cost is "unknown" (audit) | The later note supplies published rates of about $0.06-$0.12 per portrait. At 14-20 sign-ups a day for 47 days, that is about $40-$113 if every sign-up takes one preview (Judgement). Retries and abuse remain unknown, so it needs limits rather than a veto |
| Digital gifts should peak 18-24 December (search and channel notes) | **Your own data outranks the theory.** Orders fell from 11 in the week of 15 December to 4 in the week of 22 December, despite 74 sign-ups. Treat "no shipping needed" as a test, and put the effort into 8-21 December |
| Black Friday as peak email period (channel note) | Last year's Black Friday week was 6 orders and $69.94. Run it, keep it small, and save the main push for 8-21 December |
| Non-discount messaging for 1-14 December (channel note) | Last year's strong weeks had the promo live, so the offer stays on through 24 December |
| Publish by 14 November, or 20 November, or 1 December | 14 November is the target for refreshing existing URLs, 20 November is the last date for new URLs, and 1 December is the freeze |
| Engaged segments first (channel note), or the 4,232 first | Email comes first among channels, and the 4,232 are its largest audience. Inside email, a small warm-up send goes to buyers a day earlier, then the 4,232 go out newest first, all before 19 November |
| Priority Mail Express last date: 21 December or 19 December | Use **19 December**, from the USPS release ([USPS newsroom](https://about.usps.com/newsroom/national-releases/2026/0922-usps-recommends-2026-holiday-mailing-shipping-dates.htm)). Recheck before publishing any date |
| Gift build days: 3-6 or 4-6 plus 1-2 | Audit figures are used |
| Memory Book listed as an asset for gift and recap ideas | You have retired it and `/family-memory-book` returns 410. It is excluded throughout, and I replaced it with a print or send route |

## Nine fixes come before any new build

These protect sales you already earn. All can ship by Friday 13 November, ahead of the 14 November refresh date.

| # | Fix | Why it protects sales | Days | By |
|---|---|---|---:|---|
| 1 | **Verify the funnel since 2 November.** On a real phone, go logged out from `/ai-christmas-family-photo` through Google and magic link, then theme, Buy Credits, plan picker, Dodo, return. Compare `plan_viewed` and `checkout_started` per sign-up before and after 2 November, and watch Clarity recordings | Checkouts fell 43%. If you find a defect, fix that defect. If you find none, do not revert a 386-file revamp on seven days of data | 0.5 (my estimate) | 9 Nov |
| 2 | **Fix bare `/login` links in landing Pricing** (`components/landing/Pricing.tsx:93,173,253`). Pass `next` or the working `?buyPlan=` | The Christmas page embeds this block, and its clicks end at Restore | 0.25-0.5 | 9 Nov |
| 3 | **Correct "up to 12 people and pets up to 5"** (`lib/christmas-family-photo.ts:131`). The enforced total is 8 | A buyer of 9 hits a wall after believing the page | Within #6 | 9 Nov |
| 4 | **Fix the compare-page claim.** Seven lines in `lib/comparedata.ts` (805, 1007, 1210, 1870, 2071, 2272, 2473; two more than the note listed) describe reviewing a result and paying after. With no free tier, that is a promise you do not keep | Trust and consumer-law exposure. Replacement copy is in the content section | 0.25 (my estimate) | 9 Nov |
| 5 | **Return buyers to the tool they came from, with state preserved.** `return_url` is fixed to `/dashboard?payment=success`, which lands on Restore, and portrait files and theme are lost | Hits people who just paid, and repeat orders are 34% of all orders. Cheapest high-value repair found | 1-2 | 11 Nov |
| 6 | **Replace Christmas page placeholders with real outputs**, and settle draft 508 (see below) | The product page for your main outcome still shows placeholder images. Only one theme is truly Christmas, and `cozy-fireplace` uses autumn knitwear | 1 | 12 Nov |
| 7 | **Link the Christmas page from home, nav or footer** | It has almost no internal links, and a push is needed for a recrawl | 0.25 | 12 Nov |
| 8 | **Add `cta_click` to seasonal pages, plus animate and hug events** | Otherwise you cannot attribute anything this season | 0.5 | 13 Nov |
| 9 | **Remove the Memory Book benefit from the Family pack** (`lib/pricing.ts:127`) and **check print output.** Download a real portrait and measure it against the 1500 x 2100 px claim | You are about to sell this pack hard, so it must not promise a retired feature. Print claims must hold | 0.25 (my estimate) | 13 Nov |

**Draft 508.** Check WordPress first. If it is not live, publish it by 13 November as advice ("kind ways to include someone at Christmas", with non-AI options such as a candle or framed photo), linking to the new landing page. This prevents two pages competing for the same transactional query.

**Three non-code checks start on 9 November.** First, confirm the lawful basis for marketing email to sign-ups, especially UK and EU addresses (audit), and hold back any group you cannot justify. Second, reconcile Dodo revenue. Third, ask Dodo in writing about the items below. Dodo's policy says it supports digital delivery only, names gift cards as unsupported under its merchant-of-record model, and lists face-swap features among privacy violations ([Dodo](https://docs.dodopayments.com/miscellaneous/merchant-acceptance)). **Judgement:** the face-swap line matters more than gifting, because add-a-person and portrait tools are your engine, and an account hold in December would stop all revenue. Raising it does invite scrutiny, and that trade-off is yours, but I would rather learn the answer in November.

> Hello. BringBack (bringback.pro) sells pay-once digital credits for AI photo restoration and family portraits. Please confirm in writing: (1) May we sell a fixed digital credit pack as a gift that a recipient claims by link, given items 7 and 30 of your Merchant Acceptance policy? (2) Our tools combine people from a customer's own family photos at the customer's request, with no celebrity or impersonation use. Is this outside the face-swap wording in item 22? (3) We will not sell physical goods through Dodo. May we link to an independent print shop? Thank you.

## People need three outcomes this Christmas that you can actually deliver

| Rank | Outcome | Evidence | Fit |
|---:|---|---|---|
| 1 | **Everyone in one Christmas picture, from separate photos** | Measured: family portrait was 144 of 255 October generations, and `/ai-family-portrait` took 1,240 of 2,686 clicks in the 3-month export. Third-party: merged family cards feature in current AI guides ([Atlas Cloud](https://www.atlascloud.ai/blog/tips/ai-christmas-photo-trend)) | Core product, up to 8 in total |
| 2 | **Include someone who has died in this year's family picture** | Measured: `/features/add-deceased-loved-one-to-photo` at position 5.97 with 487 clicks. Third-party estimate from one Etsy-framed tool: "add person to photo" 880 in October, 1,600 in December ([RankHero](https://www.rankhero.com/keywords/add-person-to-photo)). Christmas pages checked barely address it ([FamilyPhotoMaker](https://www.familyphotomaker.com/ai-christmas-family-photo-generator), [Kinpict](https://kinpict.com/family-christmas-photo-generator/)) | Add-a-person tool, needs care |
| 3 | **An old photo restored as the gift** | Third-party: 47% prefer one meaningful gift ([Deloitte](https://www.deloitte.com/us/en/about/press-room/deloitte-holiday-spending-set-to-increase.html)); restoration gifts sell on Etsy, size unknown ([Etsy](https://www.etsy.com/market/restored_photo_gift)). The plain query shows no December lift in one tool ([RankHero](https://www.rankhero.com/keywords/restore-old-photos)), so the gift framing must do the work. No restoration-first rival checked has Christmas content | Restore and colorize |
| 4 | **A pet in the picture** | Third-party, secondhand: Etsy pet gifting searches about doubled ([Ritner](https://www.ritnerdigital.com/blog/craftmas-merrymaxxing-and-holiday-trends-what-etsys-2026-search-data-means-for-sellers)) | A section on the main page, not a product |
| 5 | **A card ready before the post closes** | Third-party: 27% of US adults mailed cards ([YouGov](https://yougov.com/en-us/daily-results/20251211-5062f-1)). Kinpict states it makes no card layouts or PDFs ([Kinpict](https://kinpict.com/family-christmas-photo-generator/)) | Partly, through a guide today |
| 6 | **A meaningful gift after shipping closes** | Third-party, old: digital was 80% of gift card purchases in the last six days of December 2013 ([InComm](https://www.retailitinsights.com/doc/incomm-holiday-highlights-increased-demand-for-digital-gift-cards-0001)). Your own late-December sales argue caution | Message, not a product |
| 7 | **Video reveal, Santa, year recap** | Thin. Measured: 0 hug and 0 animation generations in October. No Santa tool exists | Skip this season |

**Who buys.** **Judgement:** mostly an adult child buying for an older parent, plus bereaved spouses buying for themselves. Reviews fit that pattern, but the 40-70 age range was supplied by the business and is unconfirmed. Mobile delivered 72% of search clicks (audit), so every flow must work on a phone. **The buyer's real fear is giving a parent a face that looks wrong in front of the family**, and that fear has mainstream support: How-To Geek found ChatGPT restorations changed faces and advises comparing every result ([How-To Geek](https://www.howtogeek.com/ai-photo-restoration-is-erasing-your-familys-real-history/)). The other strong objection is billing. Remini's Trustpilot page is full of weekly-charge complaints, though Trustpilot does not fact-check reviews ([Trustpilot](https://www.trustpilot.com/review/remini.ai)). "One payment, nothing renews" belongs next to every buy button.

**Against free AI.** Free tools now cover the casual version of most of this, with Gemini free images at 1K ([Atlas Cloud](https://www.atlascloud.ai/blog/tips/ai-christmas-photo-trend)) and group shots prone to blended faces. I found no direct evidence that free AI cut specialist sales, so it stays a plausible partial cause. **Judgement:** your defensible ground is several people from separate photos, adding someone missing, and no prompt writing. Price is not your weak point: Etsy memorial edits run about $5-50 and human restoration about $25-60 ([Etsy](https://www.etsy.com/market/deceased_person_add), [Damaged Photo Restoration](https://damagedphotorestoration.com/photo-restoration-prices)). Your entry ticket is the lowest among verified pay-once tools. One portrait on Starter costs $2.50, however, against under $0.30 at [SparkPix](https://sparkpix.ai/ai-christmas-photo) and about $0.53 at [Kinpict](https://kinpict.com/pricing/). At $14.99 for 60 credits you reach $0.50.

## One ranked build list, ordered by expected sales in this window

Rank reflects expected Christmas revenue. Ship order differs slightly, because pages have earlier search deadlines than the preview. Expected impact is **Judgement**, as additional revenue from 9 November to 31 December.

| Rank | Build | Customer outcome | Evidence | Expected impact | Days (audit) | Ship by | Skip |
|---:|---|---|---|---|---:|---|---|
| 1 | **Christmas Family Pack with honest countdown** | A clear, generous reason to buy the big pack | Measured: 24 of 36 December orders were the promo pack | High: $200-$400 through order value | 0.5-1, or 2 with countdown | Code 19 Nov; public 27 Nov | Second-chance price after 25 Dec. Separate 40-credit hug bundle, since 60 credits already fund a hug and retry |
| 2 | **Free watermarked preview, signed-in, family portrait first** | "Will it look like Mum?" answered before paying | Measured: 91-95% never generate, and "free" was 12% of visible query clicks. Third-party: [Kinpict](https://kinpict.com/pricing/) offers a watermarked preview and [RestorePhotos](https://restorephotosapp.com/) 2 free restorations | High but uncertain: -$50 to +$500 | 5-7 | 1 Dec, stop at 4 Dec | Anonymous preview (+3-4 days). The dormant preview route has no auth, so do not reuse it |
| 3 | **"First Christmas without them" page plus preset** | Include someone who has died, gently | Measured: strongest existing search asset. Third-party: unserved on Christmas pages | Medium now ($50-$250), high in 2027 | 2-3 page and preset | 19 Nov | The 4-5 day guided flow. Countdown, pop-ups or hug on this page |
| 4 | **Restored photo as a Christmas gift page, including old Christmas photos** | A gift for a parent or grandparent | Third-party: no restoration-first rival shows Christmas content | Low-medium: $30-$150 | 0.5-1 (my estimate, not in audit) | 20 Nov | A second page for "old Christmas photos". One URL, one section |
| 5 | **Print partner link and card guide** | A card in the post on time | Third-party: dated cut-offs. Measured: guide already exists | Low: $20-$80, protects trust | 0.5 | 25 Nov | Any promise of a print result before fix 9 passes |
| 6 | **Card maker, MVP** | Portrait to finished greeting card | Third-party: rival has a free card maker, and chat tools stop at the image | Medium if on time: $50-$200 | 3-4 | 7 Dec or drop | Start only if the preview shipped by 1 Dec. The 6-8 day editor |
| 7 | **Digital gift voucher** | Give credits to someone else | Third-party: common at Mixbook, Storyworth, Remento. No peer evidence at this price. Dodo risk | Low: $0-$100 | 4-6, +1-2 guest | Default skip | Build only if Dodo approves in writing by 16 Nov and the list above is on schedule |
| 8 | **Surprise-reveal page** | A Christmas-morning reveal | Third-party: mechanics exist, no measured lift. Measured: 0 video use in October | Very low | 3-5 | Skip for 2026 | Video has no public URL today, and the shared code sits inside a retired feature |
| 9 | **Print fulfilment by API** | A physical gift | Third-party: Prodigi has good dates, but Dodo cannot take physical orders | Negative this season | 10-15, 20+ | Skip for 2026, revisit for Mother's Day 2027 | Second checkout, tax and support inside the window |
| 10 | **Memory book, digital or printed** | Family album gift | You have retired it | None | 3-5 after gift | Skip | Do not reverse this for Christmas |

**Free preview is the largest bet, so it gets a gate.** Before building, query daily sign-up and purchase data for 15-23 February 2026, when a preview ran for 8 days. Monthly figures show nothing visible (Jan 16 new buyers from 369 sign-ups, Feb 15 from 369), but monthly is too coarse, and that test was restore-only. The audit suggests a week on restore before portraits. **Judgement:** skip that step, because a week holds about 13 orders and teaches little, and the Christmas page leads to portraits. Generate one watermarked portrait per account at the lowest workable resolution, and say what is free before upload, because paywalls after upload anger people ([Trustpilot](https://www.trustpilot.com/review/remini.ai)). Ship behind a kill switch, and judge it on sign-up-to-paid after at least 150 sign-ups. Keep it if the rate holds at 7% or better while generation rises. The preview also makes your compare-page promise true and gives you an honest answer to "free" searches. Note that any visitor who can see free output may leave satisfied, which is why it has a downside.

**The Christmas offer repeats what worked and drops what could cause harm.** There are three states, each with a real end date, and Family at $21.99 is a genuine reference price, in effect since February. From 19 to 26 November, an email-only code (`FAMILY1499`, Family only, one per customer) gives $14.99. From 27 to 30 November the public offer is $14.99 with 20 bonus credits, which suits the finding that average Black Friday discounts fell while sales rose ([Klaviyo](https://www.klaviyo.com/blog/why-big-results-dont-need-big-discounts)). From 1 to 24 December the public offer is $14.99 for 60 credits. On 25 December it returns to $21.99 with no extension, because last year's follow-up $17.99 price with a new countdown is the kind of pattern regulators have pursued ([CMA, via Mondaq](https://www.mondaq.com/uk/consumer-law/1796514/misleading-sales-practices-dont-sleep-on-the-cmas-recent-settlement)). Fix the webhook amount before the code goes live, and keep `payment_plans` and `lib/pricing.ts` aligned.

**Other ideas I would leave out.** Skip a pre-checkout bump, which adds 2-3 days for attach rates that come only from sellers of such tools. Skip Santa video, generic card generators and prompt pages, which are crowded. Do not enable Dodo's default India PPP, which loses money under stress ([Dodo](https://docs.dodopayments.com/features/purchasing-power-parity)). India's 1 of 19 completed checkouts deserves a payment-method check first. Referral capture is 1-2 days and should wait, since a "forward this" line in email costs nothing.

**Capacity check.** Upper-bound effort is about 23 working days against 24 available up to 10 December, so there is almost no slack. If anything slips, drop rank 6 first, and stop all new builds on 10 December.

## Search can add assist traffic by December, and most of the payoff lands in 2027

**Indexing is no longer the constraint, and ranking is.** Google's Gary Illyes reportedly gave typical timings of about 20 hours for new URL discovery, about 30 days to re-read a known URL, 1-2 days for a title change and 3-6 months for core update recovery, as a community recap of a conference talk ([SEJ](https://www.searchenginejournal.com/google-crawling-indexing-recovery-timing-ranges/591829/)). In one Ahrefs study reported secondhand, only 1.74% of new pages reached the top 10 within a year ([Rankite](https://rankite.com/blog/how-long-does-it-take-to-rank-in-google)). Core updates hit in December in both 2024 and 2025, and none has been announced for late 2026 as of today ([Google](https://status.search.google.com/summary)).

| Date | What is realistic (Judgement) |
|---|---|
| By 14 Nov | Refresh existing URLs and request indexing, since an unpushed edit may wait a month |
| By 20 Nov | New permanent URLs can index and win low-competition long-tail phrases |
| 1 Dec onward | **Freeze titles and URLs** through January. Body text can still change, which is how late-gift messages go in |
| By 25 Dec | Expect perhaps 100-400 extra clicks in total from new Christmas pages. A move from position 7 to the top 3 on head terms is unlikely |
| 2027 | Keep every seasonal URL live and indexable. Google has long advised one recurring URL over dated ones ([SEJ](https://www.searchenginejournal.com/google-recommends-permanent-urls-for-black-friday-pages/386384/)). Christmas 2027 is the real return |

**AI search is an assist, not a December revenue channel.** Google says AI Overviews and AI Mode need nothing beyond being indexed and eligible for a snippet, and no special schema ([Google](https://developers.google.com/search/docs/appearance/ai-features)). Schema did not measurably lift already-cited pages in Ahrefs's study ([Elevarus](https://elevarus.com/schema-markup-ai-citations-ahrefs-study-may-2026/)). Being cited does help compared with being left out, but informational clicks still ran 38% below a result with no AI Overview in Seer's data, and Seer cannot claim causation ([Seer](https://www.seerinteractive.com/insights/aio-impact-on-google-ctr-2026-update)). In Pew's panel, links inside summaries were clicked on 1% of visits ([Presenc AI](https://presenc.ai/research/ai-overviews-ctr-impact-2026)). Adobe saw AI referrals to retail up 693% and converting 31% better last season, without saying how small the base was ([Adobe](https://business.adobe.com/blog/ai-driven-traffic-surges-across-industries)). No study covers sentimental consumer gifts, so all of this is extrapolated.

**What to do anyway.** Put a direct answer with price, process and limits in the first third of visible text, use real before-and-after examples, and answer "what is it not" plainly. One 40-60 second YouTube demo embedded on the main page enters a pool Google cites often ([Ahrefs](https://ahrefs.com/blog/ai-overview-citations-top-10)). Do not write a self-promotional "best tools" list, because in a B2B sample AI Overviews left the brand out of the recommendation 69% of the time ([GoGoChimp](https://www.gogochimp.com/blog/what-chatgpt-actually-cites-2026)). Your best existing openings are at positions 4-15, led by "add deceased loved one to photo" (4,398 impressions, position 6.54, 5 clicks), but `config/url-policy.json` rightly warns that low CTR at a good position usually means the results page changed. Change at most one title per page and leave `/ai-family-portrait` and the memorial feature page titles alone, given the rewrites of July and August.

## Email comes first, and paid media barely belongs

| Order | Channel | Why | Yield (Judgement) | Rule |
|---:|---|---|---|---|
| 1 | Email to 266 buyers | Repeat orders are 34% of all orders. Admin tracks unspent credits | 15-40 orders | Warm-up send first |
| 2 | **Email to 4,232 never-activated sign-ups** | Near-zero cost, addresses were validated at sign-up by Google or magic link. Admin cap of 1,000 per send gives natural throttling | 20-85 orders, or 0.5-2% | All before 19 Nov. Only 2 of 266 buyers ever bought after a week, so expect the low end. Published win-back rates of 2-5% are for lapsed buyers ([Darkroom](https://www.darkroomagency.com/observatory/customer-winback)) |
| 3 | Existing checkout recovery emails | Already built | Keep running | Check they still work after the revamp |
| 4 | Refreshed Google pages | Free, slower | About 100-400 clicks | Dates above |
| 5 | Meta retargeting and exact-match Google Ads | Paid search CTR held up on AI Overview queries ([Seer](https://www.seerinteractive.com/insights/aio-impact-on-google-ctr-2026-update)) | Small test | Cap at $150 in total, Family pack only, 1-21 Dec |
| 6 | Pinterest pins, one YouTube demo, Facebook sharing | Facebook reaches 71% of ages 50-64 ([Pew](https://www.pewresearch.org/internet/fact-sheet/social-media/)). Organic pins need 45-90 days ([Zolyp](https://www.zolyp.com/blog/pinterest-seasonal-marketing)), so they are mostly a 2027 asset | Low | Pin only to permanent URLs |
| Skip | Cold Meta, TikTok or UGC, newsletters, Reddit promotion, genealogy communities | At a $1.25 click, a $5 sale needs a conversion rate near 28%. Genealogy groups ban promotion and many distrust AI edits ([FamilySearch](https://www.familysearch.org/help/helpcenter/article/community-code-of-conduct)) | Negative | Avoid |

Stop any cold batch if bounces pass about 2% or spam complaints pass about 0.1%, which are common industry guides and not from these notes. Check them against your email provider. If your tool cannot segment by clicks, send offers only to buyers and sign-ups from the last 60 days. Never send memorial content to a broad list.

## Calendar: 9 November to 2 January, built around 8-21 December

| Date | Build and site | Email and channels | Deadlines and checks |
|---|---|---|---|
| Mon 9 Nov | Fixes 1-4 | Dodo message, consent check | Snapshot baselines, reconcile Dodo |
| 10-11 Nov | Fix 5, return to tool | Load E0 and E1 | |
| Thu 12 Nov | Fixes 6-7, real images, refresh Christmas page | **E0** buyers and last 60 days | |
| Fri 13 Nov | Fixes 8-9, seasonal blocks on two top pages | **E1** batch 1, newest 1,000 | Publish or retitle draft 508 |
| Sat 14 Nov | Request indexing on all refreshed URLs | E1 batch 2 | **Refresh deadline** |
| 15-17 Nov | Memorial page and preset start Mon 16 | E1 batches 3-5, oldest last | Dodo answer needed by 16 Nov for gift decision |
| 18-19 Nov | Memorial page live by 19th. Webhook amount fix | **Thu 19: E2** early code to buyers and E1 clickers | Query February preview test |
| Fri 20 Nov | Gift page and `/christmas-offer` live | | **Last date for new URLs** |
| Mon 23 Nov | Countdown UI, begin preview | | Prodigi UK-to-US cards close ([Prodigi](https://www.prodigi.com/christmas-delivery-dates/)). Recheck rival offers |
| Wed 25 Nov | Print partner link live | | Terms checked |
| Fri 27 Nov | Black Friday rows live at 12:00 am ET | **E3** at 9-10 am ET | Black Friday |
| Mon 30 Nov | | **E4** last day | Bonus ends 11:59 pm ET. Cyber Monday |
| Tue 1 Dec | Christmas row live. Preview live behind switch | Paid test starts | **Freeze titles and URLs.** Check Google status page |
| 2-7 Dec | Card maker, only if preview shipped on time | | Drop on 7 Dec if not passing QA |
| Thu 3 Dec | | **M1** memorial segment only | |
| **Tue 8 Dec** | | **E5** | **Peak window opens** |
| Wed 9 Dec | | | USPS First-Class Package International and Priority Mail International close ([USPS](https://www.usps.com/holiday/holiday-shipping-dates.htm)) |
| Thu 10 Dec | **All new builds stop** | | FamilyPhotoMaker print deadline ([site](https://www.familyphotomaker.com/prints)) |
| Mon 14 Dec | | **E6** cards | Preview go or no-go |
| Wed 16 Dec | | | Shutterfly economy and standard ([Shutterfly](https://www.shutterfly.com/ideas/last-minute-holiday-shipping-guide/)) |
| Thu 17 Dec | Swap page body to "no shipping" | **E7** | USPS Ground Advantage and First-Class |
| 18-19 Dec | | | USPS Priority (18), Priority Express (19), Royal Mail 2nd Class (18) ([Royal Mail](https://www.royalmail.com/christmas/last-posting-dates)) |
| Mon 21 Dec | | | Royal Mail 1st Class. **Last year's window closes.** Compare with $329.76 |
| Wed 23 Dec | | | Royal Mail Special Delivery, Canada Post Priority, Australia Post Express |
| Thu 24 Dec | | **E8** morning | Offer ends 11:59 pm ET |
| Fri 25 Dec | Body shows offer ended, $21.99 returns | No email | |
| Mon 28 Dec | | **E9** | |
| Sat 2 Jan | Keep all URLs live | | Season review, Dodo reconciliation, 2027 list |

## The content, ready to paste

**Check before publishing.** Four claims depend on things not verified here: print sharpness at 5x7 (fix 9), typical wait time (do not state one until measured), upload deletion and "not used for training" (confirm against your policy and code, marked **[verify]**), and any retry or refund promise. Lines marked **[after preview]** go live only when it ships. No testimonials, customer counts or usage statistics appear below, and none should be added without real, consented sources.

### Page 1: Christmas family photo (refresh by 14 November)

**URL:** `/ai-christmas-family-photo` (existing). **Title:** AI Christmas Family Photo From Separate Photos | BringBack. **Meta:** Put everyone in one Christmas family photo, even if you live apart. Upload separate photos of up to 8 people and pets. Pay once, no subscription. **H1:** One Christmas family photo, even when you can't all be in the same room.

**Direct answer (place straight after the hero):** To make a Christmas family photo from separate photos, upload one clear photo of each person or pet, up to 8 in total, and choose a Christmas scene. BringBack creates one group picture. Check every face against your originals before you use it. Each attempt costs 2 credits, and packs start at $4.99 for 4 credits, paid once with no subscription. You download the image, then print or send it yourself.

**Outline:** hero with a real Christmas Holiday output and CTA; direct answer; what photos work best (one person per photo, face toward the camera, good light); three scenes (Christmas Holiday, Winter Snow Day, and either correct Cozy Fireplace's knitwear or drop it); family who live apart; add the dog or cat (up to 8 in total); "Someone missing because they have died?" linking to page 2; check the faces; turn it into a card with sizes, greeting ideas and post dates; what each pack makes; can free AI do this; FAQs; final CTA.

**Free AI section:** ChatGPT and Gemini can make a good single portrait if you write a careful prompt. They get harder with several people from separate photos, where faces can blend or change. BringBack is built for that job, with no prompt to write. If a free tool gets it right for your family, use it. Either way, compare every face before you print.

**FAQs**
- *How many people can be in the photo?* Up to 8 in total, including pets.
- *Do we need to be in the same photo?* No. Upload a separate photo of each person.
- *Can I include my dog?* Yes. A pet counts toward the 8.
- *How much does it cost?* Each attempt costs 2 credits. Starter is $4.99 for 4 credits, Value is $9.99 for 20, and Family is $21.99 for 60.
- *Is it free?* BringBack is pay-once, with no free tier and no subscription. You can choose your scene before you pay. **[after preview]** You can see one watermarked preview after signing up, and you only pay to download.
- *Will everyone look like themselves?* AI can change small details, especially from small or blurry photos. Compare each face with the original. Credits are only used after a successful result.
- *Can I print it?* Yes, you download the file and print it at home or at a photo counter. Sizes are listed above **[publish size guidance after fix 9]**.
- *Does anything get shipped?* No. You get a digital file.

**CTA:** Make our Christmas photo, linking to `/dashboard/family-portrait?theme=christmas-magic`. Beneath it: One payment. Nothing renews.

### Page 2: Christmas memorial picture (new, live by 19 November)

**URL:** `/christmas-memorial-family-photo`. **Title:** Add a Deceased Loved One to a Christmas Photo | BringBack. **Meta:** A gentle way to make a Christmas keepsake that includes someone who has died, using photos you already have. Clearly an AI-made image. **H1:** A Christmas family picture that includes someone you miss.

**Opening:** The first Christmas without someone can be very hard, and so can the tenth. You don't have to do anything about that, and you don't have to make this picture. If it would mean something to you, here is how it works and what it is.

**Direct answer:** You can include someone who has died in a Christmas family picture by uploading a clear photo of them and a photo of your family, then using BringBack's add-a-person tool. The result is a new AI-made image, so it is a keepsake and not a record of a real moment. Each attempt costs 2 credits, with packs from $4.99, paid once. No voice, movement or words are added.

**Outline:** opening; "Before you start" check; three quiet ways to include them; other ways that use no AI (candle, empty chair, ornament, donation, linking to the draft 508 guide); how it works in three steps; what this is and is not; words for a card; sharing it with family; price, with no countdown; FAQs; CTA.

**"Before you start" block (a gentle note, not a legal form):** Would they have liked this? Would the family? Not everyone is ready for it, and some people will never want it. It's okay to wait, and okay to decide this isn't for you. If the picture is a gift, consider asking first.

**Three quiet ways:** *In a framed photo,* a real photo of them on the mantel, with your family around it. This is the gentlest option, and it doesn't show them doing anything new. *At the table,* a candlelit Christmas setting with a place for them. *Beside you,* in the group, from a photo you choose.

**What this is and is not:** BringBack works on photos. It can't bring anyone back, and it doesn't try to. This is a picture made by AI from the photos you provide. Your original stays exactly as it was. If the face doesn't feel right, please don't use it. **[verify]** You can delete your uploads, and we never use them for training or marketing.

**Words for a card (choose what fits you):** In loving memory of [Name]. Remembering [Name] this Christmas. Thinking of [Name], today and always. Keeping a place for [Name]. *If your family shares a faith:* Watching over us. Forever in our hearts and prayers.

**Sharing it:** People grieve differently, and a brother or sister may feel differently from you. You could show one person first, or keep it to yourself.

**FAQs**
- *Is this disrespectful?* It depends on the person and the family. Some people find comfort in a picture like this, and others don't want one. Both are fine.
- *Will it look like them?* It may not. A clear photo helps, and very small or damaged photos are harder. Restoring the photo first can help.
- *Should I say it's AI-made?* We'd suggest it, especially for anyone who might take it for a real photograph.
- *Can you make them speak or move?* This page makes still pictures only, and we won't add words they never said.
- *Do I need a particular belief?* No. Choose words that fit your family, or use none.

**CTA:** Start with a photo you love, linking to `/dashboard/add-person`. **Secondary link:** Not ready? Read kind ways to remember someone at Christmas.

**Page rules:** no countdown, no sale banner, no pop-up, no hug or video promotion, no celebrities, no customer bereavement story without written consent. Link to and from `/features/add-deceased-loved-one-to-photo` so the pages divide intent. Never use: reunite, resurrect, "they're back", "one more hug", "as if they never left", "bring them back", "don't let her be missing". Use instead: a picture of everyone, a keepsake, include them, remember them.

### Page 3: Restored photo as a gift (new, live by 20 November)

**URL:** `/restore-old-photo-christmas-gift`. Avoid the `/restore/` prefix, since 149 such pages were removed in June. **Title:** Restore an Old Family Photo as a Christmas Gift | BringBack. **Meta:** Turn a faded or damaged family photo into a gift for a parent or grandparent. Compare it with the original, then print it or send it. Pay once. **H1:** Restore an old family photo as a Christmas gift.

**Direct answer:** To give a restored photo at Christmas, scan or photograph the original, restore it with BringBack for 1 credit, compare it with the original, then print and frame it or send the file. Packs start at $4.99 for 4 credits, paid once. AI restoration can change small details, so check every face before you wrap it. Nothing ships, so you are not waiting on a delivery.

**Outline:** hero showing a real before and after, framed; direct answer; photos that make the best gifts (their own parents, a wedding day, a tiny photo from a wallet, a childhood Christmas morning); old Christmas photos, faded tree and Polaroid colour; how to photograph a print on a phone; restore, then colorize if wanted; check the faces; print and frame; printable gift note; FAQs; CTA.

**Printable gift note (a static PDF, no build):** I found this photo and had it restored for you. Merry Christmas, with love from [Name].

**Post-17 December body swap:** The post may have closed, but this doesn't need it. Restore the photo today, then print it at a local photo counter or send it to their phone.

**FAQs**
- *Is a phone photo of the print good enough?* Often, if the light is even and the photo is flat.
- *Will it change their faces?* It can, especially on very damaged or tiny originals. Compare the result carefully, and keep your original.
- *Can I add colour?* Yes. Colorizing is 1 credit, and the colours are the AI's best guess.
- *Do you print and ship?* No. You get a digital file and print it wherever you like.
- *Do credits expire?* No, your credits stay on your account.

**CTA:** Restore the photo, linking to `/dashboard/restore`.

### Page 4: Offer page (new, permanent URL, live by 20 November)

**URL:** `/christmas-offer`. **Title:** BringBack Christmas Offer on Pay-Once Photo Credits. **Meta:** This year's Christmas offer on BringBack's pay-once credits for family portraits and photo restoration. No subscription, nothing renews. **H1:** This year's Christmas offer. The title and meta avoid dates and prices so they survive the freeze.

**Direct answer (1-24 Dec body):** BringBack's 2026 Christmas offer is the 60-credit Family Pack for $14.99, usually $21.99. It ends at 11:59 pm ET on 24 December 2026. Sixty credits make up to 30 family portraits or 60 photo restorations. It is one payment with no subscription, and your credits don't expire.

**Outline:** offer; what 60 credits make; which pack suits you; how it works; terms; link to pages 1 and 3 (not page 2). **After 24 December:** The 2026 offer has ended, and the Family Pack is $21.99. **FAQs:** Is it a subscription? No. Can I use credits on any tool? Yes, costs are listed for each tool. What happens after the offer? The price returns to $21.99. **CTA:** Get the Family Pack, linking to `?buyPlan=` for the Christmas plan.

### Seasonal blocks and correction copy

**Add to `/ai-family-portrait` (keep the title):** Making this year's Christmas photo? Our Christmas page has festive scenes, card sizes and post dates for family who live apart. *Link to page 1.*

**Add to `/features/add-deceased-loved-one-to-photo` (keep the title):** If you're thinking about Christmas, we've written a gentler guide for that time of year. *Link to page 2.*

**Replace the compare-page lines:** Buy credits once, then review each result side by side with your original in your account. Use 1 credit per restoration. **[after preview]** Replace with: See a watermarked preview first, then use credits to download the full file.

### Email sequence

Every email carries a plain unsubscribe link and your postal address. Plain text style, sent from a person's name.

**E0, 12 Nov, buyers and last 60 days, no discount.** Subject: *Your Christmas photo, while there's still time.* Alternate: *A small idea for this Christmas.* Preview: Everyone in one picture, even if you live apart.
> Hi [first name], Christmas is six weeks away, and getting everyone into one photo is still as hard as ever. BringBack can make one family picture from separate photos of up to 8 people and pets. You still have [credits] credits on your account, and they don't expire. Make this year's photo here: [link]. Thank you for using BringBack.

(Remove the credits sentence where the balance is zero.)

**E1, 13-17 Nov, 4,232 never-activated, five batches, no discount.** Subject A: *You signed up to fix a photo. Christmas is a good reason.* Subject B: *Did you get the photo you came for?* Preview: Nothing renews. You pay once.
> Hi, you created a BringBack account a while ago and didn't get as far as making anything. No problem. If there's a photo you had in mind, Christmas might be the time: a family picture made from separate photos, or an old photo restored for a parent or grandparent. There's no subscription. Packs start at $4.99 and nothing renews. Start here: [link]. If you'd rather not hear from us, unsubscribe below and we'll stop.

**E2, 19 Nov, buyers and E1 clickers.** Subject: *Early price on the Family Pack, ends 26 November.* Preview: 60 credits for $14.99.
> Before our Christmas offer opens to everyone, here's early access. Use code FAMILY1499 at checkout and the 60-credit Family Pack is $14.99 instead of $21.99. That's up to 30 family portraits or 60 restorations. One payment, nothing renews. The code ends at 11:59 pm ET on 26 November. [link]

**E3, 27 Nov.** Subject: *Black Friday: 80 credits for $14.99.* Alternate: *The Family Pack, plus 20 extra credits.* Preview: The extra credits end Monday.
> This weekend only, the Family Pack comes with 20 extra credits: 80 credits for $14.99, usually 60 for $21.99. Use them on Christmas portraits, old photos or both. The extra credits end at 11:59 pm ET on 30 November. The $14.99 price continues until 24 December. [link]

**E4, 30 Nov.** Subject: *Last day for the 20 extra credits.* 
> A quick reminder: the 20 extra credits end tonight at 11:59 pm ET. After that, the Family Pack stays at $14.99 for 60 credits until 24 December. [link]

**M1, 3 Dec, only people who used add-a-person or visited the memorial page. No offer.** Subject: *If this Christmas is a harder one.* Preview: A short note, nothing to buy today.
> Hi [first name], Christmas can be hard when someone is missing. We wrote a short page about ways to include them, including some that have nothing to do with AI or with us. Please only read it if it would help: [link]. Take care of yourself.

**E5, 8 Dec.** Subject: *One photo of everyone, ready for Christmas.* Alternate: *Who needs to be in this year's photo?*
> Now's a good time to make this year's family picture. Upload one photo of each person or pet, choose a Christmas scene, and check every face against your originals. The Family Pack is $14.99 until 24 December. **[after preview]** You can see a watermarked preview first. [link]

**E6, 14 Dec.** Subject: *Sending cards by post? This is the week.* 
> If you're mailing cards in the US, the USPS recommends 17 December for First-Class Mail. Other countries differ, so please check your own post office. Make your picture today, then print it locally or order your cards. Our guide covers sizes and greetings: [link].

**E7, 17 Dec.** Subject: *Missed the post? This gift doesn't need it.* Alternate: *Nothing to ship, nothing to wait for.*
> The post may be closing, but a restored photo or family picture doesn't need it. Make it today, then print it at a local photo counter or send it to their phone. The Family Pack is $14.99 until 24 December. [link]

**E8, 24 Dec, morning.** Subject: *The Christmas price ends tonight.* 
> Just so you know: the $14.99 Family Pack ends at 11:59 pm ET tonight, and the price goes back to $21.99. There's no extension. If you've a photo to finish, here it is: [link]. Merry Christmas from BringBack.

**E9, 28 Dec, buyers.** Subject: *How did it go?* 
> We hope the photo did its job. If you'd be willing to tell us what worked or didn't, please just reply. If you're happy for us to use your words or picture in future, tell us that too, and we'll ask you to confirm in writing first. Your credits are still there whenever you need them.

### Black Friday and offer copy

**Banner:** Black Friday: 80 credits for $14.99. Ends Monday 30 November, 11:59 pm ET.

**Pricing card:** Family Pack. $14.99, usually $21.99. Up to 30 family portraits or 60 restorations. One payment, nothing renews. *(Black Friday only: 20 extra credits.)*

**Countdown label (not on memorial pages):** Black Friday extra credits end in [timer]. *(From 1 Dec:)* Christmas price ends 24 December in [timer].

**Terms:** Family Pack $14.99 from 12:00 am ET on 27 November 2026 until 11:59 pm ET on 24 December 2026. 20 bonus credits apply only to purchases from 27 to 30 November. Regular price $21.99. The timer shows the real end date and won't restart.

### Social and Pinterest captions

**Pinterest, family apart:** One Christmas photo, even when everyone lives somewhere different. Upload separate photos of up to 8 people and pets. Links to page 1.

**Pinterest, restored gift:** A faded family photo, restored and framed. A simple Christmas gift for a parent or grandparent. Links to page 3.

**Facebook, pet:** Yes, the dog can be in the Christmas photo. Add one photo of each family member and pet. Pay once, nothing renews.

**Facebook, cards:** Want everyone on this year's card but can't get them in one place? Make the picture from separate photos, then print it your way.

**Pinterest or Facebook, organic only, never an ad:** Ways to remember someone at Christmas: a candle at the table, a favorite ornament, a framed photo, or a keepsake picture of the family. Links to the advice guide.

**Facebook, after 17 December:** Post closed? A restored family photo doesn't need it. Make it today and print it locally or send it to their phone.

## Targets are estimates, and the tracking stays small

| Metric | Baseline (Measured) | Target (Estimate) |
|---|---|---|
| Revenue, 9 Nov-31 Dec | Nov + Dec 2025: $624.37 | Floor $1,000, plan $1,700, stretch $2,500 |
| Orders, 9 Nov-31 Dec | Nov + Dec 2025: 63 | Floor 90, plan 150, stretch 210 |
| Orders and revenue, 8-21 Dec | 24 orders, $329.76 | 60 orders, $750 |
| December order value | $12.63 (2025), $7.86 (Oct 2026) | At least $11 |
| Family pack share of December orders | 24 of 36 last year, promo pack | At least 40% |
| Checkouts per day | 2.14 (2-8 Nov), 3.74 (Oct) | At least 3.7 by 20 Nov |
| Checkout to order | About 47-52% | At least 50% |
| Sign-up to generate | 8.6% (Oct cohort) | 12% after fixes, 30% with preview |
| Sign-up to paid | 8.8% (Oct cohort) | Hold at 7% or better with preview |
| Orders from the 4,232 | None | 40 (range 20-85) |
| Search clicks per day | About 29.5 (to early Oct) | About 40 in December |
| AI referrals | Not tracked | Track only, no target |

A $1,700 season is meaningful for this product, but it sets the scale: spending more than about $150 on media, or weeks on a print operation, cannot be justified by the Christmas revenue. **Each Monday, spend 30 minutes** on one sheet with Dodo revenue, orders by pack, checkouts started and completed, sign-ups, sign-ups with a first generation, email clicks and unsubscribes per batch, and search clicks for the four pages. Use `cta_click`, `plan_viewed`, `checkout_started` and `purchase`. With about two orders a day, do not react to a single week unless something is visibly broken.

## What is measured, what is borrowed and what could not be verified

**Measured:** order, revenue, sign-up, checkout and pack figures (production aggregates, payments table only); code, price history and build facts (repo read, app not run); Search Console exports to about 6 October. Generation logs are sparse before March 2026.

**Third-party:** market forecasts, carrier dates, competitor pages and search studies, as cited. Much of it comes from vendors with something to sell, and many items were read only in summaries. Keyword volumes come from single tools and are not comparable with each other.

**Judgement:** peak timing, impact ranges, revenue targets, email yields, and the likely origin of the 3x belief.

**Could not be verified:**
- Dodo dashboard revenue, Google Play sales and the effect of deleted accounts, so the 3x question stays open until you reconcile it.
- Whether the revamp caused the drop. Conversion rates by step were not available.
- Why the February preview was removed and how it performed.
- Google Trends curves, Keyword Planner volumes, live rankings, AI Overview citations, and whether the Christmas page is indexed. No November-December search data is stored, so all peak timing is inferred.
- Actual output resolution, wait times, retry rates, and hug costs.
- Dodo's position on gift products and on face-swap wording.
- Consent basis for marketing email, and consumer or likeness law by country. A bereavement professional should review the memorial copy before it is presented as best practice.
- Whether draft 508 is published, and print partner or affiliate terms.
- One anomaly: the December table needs a $14.99 order in the week of 29 December, after the promo moved to $17.99 on 26 December, which suggests the production price and the code history differ.
- The channel note cites 7.3% vs 0.47% CTR by position and 4,825 impressions with no clicks. The underlying exports were not in these notes, so I did not rely on them.
- UK, Canada and Australia demand timing. No first-hand Reddit or grief-forum voice was reachable, and no rival tool was tested hands-on.

## Conclusion

The useful surprise is that the business is not in the hole it feels like it is in. It has a record month behind it, a one-week wobble in front of it, and a list of 4,232 people who wanted something and never got to see it. Your constraint is the distance between signing up and seeing a result, and Christmas demand arrives on top of whichever funnel you have by 8 December.

The season's lasting value is likely to be larger than its revenue. A repaired funnel, a tested preview, a clean offer you can run again, and permanent pages indexed a year ahead are what would make next Christmas a genuinely different size. The first decision to make is the cheapest one: export Dodo on Monday and settle what last year really was.
