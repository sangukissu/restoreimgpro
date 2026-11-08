# Internal sales data (production, read-only aggregates, pulled 2026-11-08)

Source: BringBack production database: `payments`, `checkout_attempts`, `admin_user_summary`, `admin_generations`. Aggregates only. Dates are UTC.

## Limits of this data
- The `payments` table is the only sales source checked. The Dodo dashboard and any Android or Google Play purchases were not checked. Deleted accounts may have removed some rows. Treat the Dodo dashboard as the final check on revenue.
- There is no web traffic in this data. Sign-ups are the closest proxy. Search Console exports begin 2026-02-08, so there is no Nov-Dec 2025 search data.
- `admin_generations` is sparse before March 2026 (26 rows in Dec 2025), so tool usage from last Christmas cannot be measured reliably.
- `checkout_attempts` starts 2026-09-30.
- Recent sign-up cohorts have had less time to buy, but this matters little: buyers usually buy within minutes.
- Monthly order counts are small, so week-to-week swings are noisy.

## All time
4,545 users, 266 buyers (5.9%), 402 completed orders, $3,521.64 revenue. 4,232 users (93%) are in stage `signed_up`, meaning they never progressed.

## Monthly completed orders, revenue, sign-ups
| Month | Orders | Revenue | AOV | New buyers | Repeat orders | Sign-ups | Sign-ups who ever paid |
|---|---:|---:|---:|---:|---:|---:|---:|
| 2025-10 | 15 | $46.42 | $3.09 | 6 | 9 | 43 | 6 |
| 2025-11 | 27 | $169.73 | $6.29 | 15 | 12 | 124 | 15 |
| 2025-12 | 36 | $454.64 | $12.63 | 20 | 16 | 258 | 20 |
| 2026-01 | 20 | $134.80 | $6.74 | 16 | 4 | 369 | 16 |
| 2026-02 | 17 | $149.83 | $8.81 | 15 | 2 | 369 | 15 |
| 2026-03 | 34 | $336.66 | $9.90 | 23 | 11 | 408 | 23 |
| 2026-04 | 27 | $240.73 | $8.92 | 16 | 11 | 385 | 16 |
| 2026-05 | 25 | $259.75 | $10.39 | 19 | 6 | 439 | 20 |
| 2026-06 | 28 | $293.72 | $10.49 | 21 | 7 | 322 | 19 |
| 2026-07 | 36 | $406.64 | $11.30 | 21 | 15 | 373 | 21 |
| 2026-08 | 27 | $213.73 | $7.92 | 22 | 5 | 359 | 22 |
| 2026-09 | 34 | $280.66 | $8.25 | 22 | 12 | 480 | 22 |
| 2026-10 | 60 | $471.40 | $7.86 | 39 | 21 | 444 | 39 |
| 2026-11 (to 8th) | 7 | $44.93 | $6.42 | 6 | 1 | 115 | 6 |

## Finding 1: the database does not support "last year had 3x the sales"
October 2026 is the best month on record for orders (60) and revenue ($471.40). It beat December 2025 ($454.64, 36 orders). Nov+Dec 2025 combined was $624.37 from 63 orders. Sign-ups in Oct 2026 (444) were 1.7x Dec 2025 (258). The owner's memory may reflect a different source (Dodo, GA, other traffic). This needs reconciling, but on this table sales are not 3x lower than last year.

## Finding 2: the recent drop is real but very recent, and traffic-like signals did not fall as much
| Period | Sign-ups/day | Checkouts/day | Orders/day | Revenue/day | AOV |
|---|---:|---:|---:|---:|---:|
| Oct 1 - Oct 31 | 14.3 | 3.74 | 1.94 | $15.21 | $7.86 |
| Oct 18 - Oct 31 | 17.5 | 4.36 | 2.36 | $17.76 | $7.54 |
| Nov 2 - Nov 8 | 13.0 | 2.14 | 1.00 | $6.42 | $6.42 |

Sign-ups are about 9% below the October average, but orders are about 48% below it. This matches the owner's "static traffic, lower sales". Timing coincides with the 2026-11-02 front-end revamp and further dashboard and marketing-page changes on 11-03 and 11-08. **This is a correlation, not a proven cause.** At 1.94 orders/day, 7 orders in 7 days has roughly a 3% probability by chance (Poisson estimate), but similar quiet weeks happened on 2026-09-14 (3 orders) and 09-21 (5 orders), before the revamp. The checkout-to-order rate is similar (Oct 52%, Nov 2-8 about 47%), so the drop is mainly fewer people starting checkout, i.e. upstream of the payment page.

## Finding 3: last Christmas was driven by a higher-priced outcome, concentrated in two weeks
Weekly orders/revenue (week starting Monday):
| Week of | Sign-ups | Orders | Revenue | Pack mix |
|---|---:|---:|---:|---|
| 2025-11-03 | 17 | 2 | $7.48 | |
| 2025-11-10 | 19 | 3 | $14.97 | |
| 2025-11-17 | 35 | 16 | $77.34 | |
| 2025-11-24 | 49 | 6 | $69.94 | $9.99 x4, $4.99 x1, $24.99 x1 |
| 2025-12-01 | 53 | 6 | $54.94 | $4.99 x3, $14.99 x2, $9.99 x1 |
| 2025-12-08 | 55 | 13 | $184.87 | **$14.99 x12**, $4.99 x1 |
| 2025-12-15 | 49 | 11 | $144.89 | **$14.99 x8**, $9.99 x2, $4.99 x1 |
| 2025-12-22 | 74 | 4 | $44.96 | $9.99 x3, $14.99 x1 |
| 2025-12-29 | 58 | 2 | $24.98 | |

- Dec 8-21 produced 73% of the month's revenue. Sales collapsed from Dec 22, even as sign-ups rose (74 that week, 4 orders).
- The $14.99 pack accounted for 24 of December's 36 orders. In Oct 2026 the $4.99 pack accounted for 40 of 60 orders. AOV fell from $12.63 to $7.86 (-38%).
- **Correction after the code audit:** the $14.99 pack was a dated Family-pack Christmas promo (see `internal_product_audit.md`: $14.99 until 12-25, then $17.99 until 01-01), shown with a countdown. The strongest explanation for the December AOV peak is therefore a limited-time deal on the biggest pack, possibly helped by the hug feature added to the landing page on 2025-11-27 to 29. Generation logs from that period are too sparse to separate the two. The countdown and promo UI were deleted in the 2026-11-02 revamp.
- Hug and animation have since collapsed: Oct 2026 had 0 hug and 0 animation generations (of 255 total); Sep had 0 hug and 3 animation. The 2026 Search diagnosis shows `/ai-photo-animation` clicks fell about 80%. Current pack design: hug costs 19 credits, the $4.99 pack has 4.

## Finding 4: the largest leak is sign-up to first value
| Sign-up cohort | Sign-ups | Generated anything | Paid |
|---|---:|---:|---:|
| 2026-08 | 359 | 21 | 22 |
| 2026-09 | 480 | 21 | 22 |
| 2026-10 | 444 | 38 | 39 |
| 2026-11 to date | 115 | 6 | 6 |

- About 91-95% of sign-ups never generate anything. "Generated" nearly equals "paid" because there is no free tier (confirmed in `lib/featuresdata.ts:307`: "BringBack has no free tier or free trial").
- `lib/watermark.ts` exists, so a watermarked preview may be feasible (internal audit to confirm).
- Hours from sign-up to first payment (266 buyers): median 0.1 hours (6 minutes), p75 0.22 hours, p90 1.06 hours. 238 of 266 paid within 1 hour, 258 within 24 hours, only 2 after 7 days. Buying is decided in the first session.
- Some compare-page copy says users can "review the side-by-side result" and pay only "if you love it" (`lib/comparedata.ts:805`, also lines 1007, 1210, 1870, 2071), which appears to conflict with the no-free-tier statement. Needs checking.

## Finding 5: country and checkout
Checkouts from 2026-09-30 onward (started / completed): US 59/37, India 19/1, Australia 13/11, UK 7/2, Canada 6/4, South Africa 5/2, Croatia 3/3, Germany 3/2, Israel 3/2, UAE 3/0, Indonesia 2/0, Spain 2/0.
- India starts many checkouts but almost never completes them (1 of 19): check payment methods and pricing. Small sample.
- Only 5 exit reasons recorded (too_expensive 2, unsure_results 2, not_ready 1). Too few to use.

## Tool mix, October 2026 (255 generations, 45 active users)
Family portrait 144, restore 76, add person 35, animation 0, hug 0. Family portrait is the current engine, which suits the Christmas card and family photo outcome.

## Seasonal baseline
Week of Nov 3-9: 2025 = 2 orders, $7.48. 2026 (Nov 2-8) = 7 orders, $44.93. Sales are ahead of the same week last year, though last year's product was much younger.
