# Gift monetization and physical fulfilment for BringBack, Christmas 2026

All figures were checked on 2026-11-08 unless a different date is given. Prices and cut-offs can change. "Estimated" means a calculation or assumption made for these notes, not a published number. "Repo" means the BringBack codebase read at `E:/tutorial/restoreimgpro`.

## Print-on-demand APIs: products, base costs, integration effort and Christmas 2026 cut-offs

### Takeaway
Prodigi is the only vendor checked with a published, region-by-region Christmas 2026 table and a modern order API, so it is the best fit if BringBack ships anything this year. Because cross-border windows close from 23 November and Dodo cannot take physical orders (see next section), a full physical line needs a second checkout and is a tight build for 2026.

### Cited Findings

**Prodigi Christmas 2026 last order dates** (recommended, not guaranteed; the page says more dates will be added as they are finalised) — read from the interactive table at [Prodigi Christmas 2026 delivery dates](https://www.prodigi.com/christmas-delivery-dates/) on 2026-11-08.

| Product | US | UK | Canada | Australia | India | Philippines |
|---|---|---|---|---|---|---|
| Classic greeting cards | Std from UK 23 Nov | Std from UK 17 Dec; Express 18 Dec | Std from UK 23 Nov | Std from UK 23 Nov | Std from UK 23 Nov | Std from UK 23 Nov |
| Hardcover or softcover photo book | Std from US 7 Dec; Express from US 15 Dec; from EU or AU 3 Dec | Std from UK 14 Dec; from EU 11 Dec | Std from Canada 10 Dec; from EU or AU 3 Dec | Std from AU 11 Dec (NT, WA, TAS 8 Dec); Express 15 Dec | From EU or AU 3 Dec | From EU or AU 3 Dec |
| Framed prints (global EMA) | Std 15 Dec; Express 17 Dec; Overnight 21 Dec (from US) | Budget 15 Dec; Std 17 Dec; Express and Overnight 21 Dec | Express from UK 17 Dec | Std 15 Dec (WA, TAS, NT 13 Dec); Express 17 Dec (WA, TAS, NT 16 Dec) | Express from UK 12 Dec; from AU 7 Dec | Express from UK 12 Dec; from AU 7 Dec |
| Stretched canvas | Std 14 Dec; Express 16 Dec; Overnight 18 Dec (from US) | Budget 14 Dec; Std 16 Dec; Express and Overnight 18 Dec | Budget 10 Dec; Std 11 Dec; Express 14 Dec (from Canada) | Std 15 Dec (WA, TAS, NT 13 Dec); Express 17 Dec (WA, TAS, NT 16 Dec) | Std and Express from UK 11 Dec; Express from AU 7 Dec | Std and Express from UK 11 Dec; Express from AU 7 Dec |
| Ceramic ornaments | Std from UK 3 Dec | Budget and Std 12 Dec; Express 14 Dec | Std from UK 3 Dec | Std from UK 30 Nov | Std from UK 30 Nov | Std from UK 30 Nov |
| Calendars | Std from US 7 Dec; Express 15 Dec | Std from UK 15 Dec; from EU 11 Dec | Std from Canada 10 Dec | Std from AU 11 Dec (NT, WA, TAS 8 Dec); Express 15 Dec | From EU or AU 25 Nov | From EU or AU 25 Nov |

- For fine art prints and jigsaw puzzles the same table shows "Usual delivery times and SLAs apply" for India and the Philippines, meaning no Christmas date is offered — [Prodigi](https://www.prodigi.com/christmas-delivery-dates/).

**Other vendors' 2026 cut-off status**
- Gelato: its [order-deadlines page](https://www.gelato.com/order-deadlines) was still titled "Holiday order deadlines 2025" on 2026-11-08, so no 2026 dates could be confirmed. Its filterable table did not populate in text. A snippet of the 2025 Japanese version gave a UK standard cut-off of 17 Dec 2025 for acrylic, metal, wood and foam products — [Gelato JA](https://www.gelato.com/ja/order-deadlines).
- Gelato says local production can let sellers "sell up to 7 days longer", which is a vendor claim — [Gelato](https://www.gelato.com/order-deadlines).
- Printful: the [deadline guide](https://www.printful.com/blog/your-holiday-shipping-and-order-deadline-guide) was still labelled 2025 (published 2025-11-06). Its 2025 US-fulfilled, US-destination dates were 11 Dec standard and 16 Dec express for home and living. Non-US-fulfilled to US was 26 Nov standard and 14 Dec express. These are last year's dates and should not be used for 2026.
- Printify: its [Holiday Hub](https://printify.com/holiday-hub/) links cut-offs to its [network status page](https://printify.com/network-fulfillment-status/#order-submission), which showed no 2026 cut-off table in the portion read on 2026-11-08. A third-party calendar estimates 12–14 Dec for US standard, but that is unconfirmed — [POD Directory](https://printondemanddirectory.com/blog/q4-print-on-demand-calendar-2026/).
- Lulu, Peecho and Cloudprinter: I found no published Christmas 2026 cut-offs. Lulu has print facilities in Australia, Canada, France, India, the UK and the US, and offers a shipping calculator — [Lulu shipping FAQ](https://help.api.lulu.com/en/support/solutions/articles/64000290027-shipping-faq).

**Carrier 2026 deadlines (official pages unless stated)**
- USPS, contiguous US: Ground Advantage and First-Class Mail 17 Dec; Priority Mail 18 Dec; Priority Mail Express 19 Dec. International: First-Class Package and Priority Mail International 9 Dec; Priority Mail Express International 16 Dec. These are recommended dates — [USPS](https://www.usps.com/holiday/holiday-shipping-dates.htm).
- Royal Mail inland: 2nd Class 18 Dec; Tracked 48 19 Dec; 1st Class and Tracked 24 21 Dec; Special Delivery Guaranteed 23 Dec — [Royal Mail](https://www.royalmail.com/christmas/last-posting-dates).
- Canada Post domestic parcels: Regular Parcel 21 Dec local, 16 Dec regional, 10 Dec national; Expedited 22, 18, 14 Dec; Xpresspost 23, 22, 22 Dec; Priority 23 Dec. Domestic cards: 22, 21, 18 Dec. To the US: Xpresspost 17 Dec, Expedited 14 Dec, Small Packet 11 Dec. To India: Xpresspost 11 Dec, Small Packet 9 Dec — [Canada Post](https://www.canadapost-postescanada.ca/cpc/en/our-company/holiday-sending-guidelines.page).
- Australia Post: Parcel Post metro mostly 21 Dec, same state 22 Dec, WA 14–18 Dec, NT 14–17 Dec; Express Post 23 Dec (22 Dec to WA, to NT and from WA). Cards: interstate 18 Dec, same state 21 Dec. International Standard parcels: USA 7 Dec, Canada 8 Dec, UK 11 Dec, East and Southeast Asia 7 Dec, rest of world 1 Dec — [Australia Post](https://auspost.com.au/christmas).

**Products and published base costs**

| Vendor | Product fit | Published costs seen 2026-11-08 | Integration notes |
|---|---|---|---|
| Prodigi | Cards, framed prints, canvas, ceramic ornaments, photo books, calendars | Fine art greeting cards from £0.75 ([Prodigi](https://prodigi.com/products/stationery/fine-art-greetings-cards)); framed canvas from £18, 72–120 hours production ([Prodigi](https://www.prodigi.com/products/canvas/framed-canvas/framed-canvas/)); hardcover book 24–500 pages, 120 hours production, price not public ([Prodigi](https://www.prodigi.com/products/books-and-magazines/hardcover-photo-book/)) | API v5 has draft orders, quotes (product, shipping, tax), asset checks, sandbox, idempotency keys and per-order callbacks; 1,000 requests per hour; webhook subscriptions are not in v5 ([Prodigi FAQ](https://www.prodigi.com/faq/print-api/)) |
| Printful | Posters, framed posters, canvas, ornaments | Framed poster from $19.75 ([Printful](https://www.printful.com/custom/wall-art/framed-posters)); shipping for one item: small framed $10.89 US, $7.29 UK, $11.79 Canada, $9.59 AU/NZ; ceramic ornament $5.49 US, $9.89 UK, Canada and AU/NZ; $0.40 US surcharge from 15 Oct 2026 to 17 Jan 2027 ([Printful shipping](https://www.printful.com/shipping)) | Catalog and price endpoints in [v2 API](https://developers.printful.com/docs/v2-api); v2 pricing endpoint details came via a third party, so confirm them |
| Printify | Ornaments, cards, canvas, framed posters | Ceramic ornament from $4.90 ($3.85 with Premium) ([Holiday Hub](https://printify.com/holiday-hub/)); stretched canvas from $11.48 ([catalog](https://printify.com/app/products/1297/generic-brand/canvas-stretched-0-75/)); framed posters from about $27.91 (search snippet of the catalog, not opened); shipping extra; prices changed 27 Aug 2026 ([network status](https://printify.com/network-fulfillment-status/#order-submission)) | Same $0.40 US surcharge through 17 Jan 2027; new €2 EU handling fee on non-EU goods, absorbed by Printify through 2026 ([network status](https://printify.com/network-fulfillment-status/#order-submission)) |
| Gelato | Cards, wall art, calendars, photo books | Prices not public without login; 140+ production partners in 32 countries; India local production claimed ([Gelato India](https://www.gelato.com/nl/print-on-demand/india)) | API available; integration detail not verified this session |
| Lulu | Photo books, calendars | API has no setup fee; per-order print, shipping and fulfilment fee ([Lulu](https://help.api.lulu.com/en/support/solutions/articles/64000254631-are-there-fees-to-use-lulu-s-print-api-)); exact cost via [price calculator](https://developers.lulu.com/price-calculator) | Book-focused; India print facility |
| Peecho | Photo books, magazines | Free API, product plus shipping pricing; photo book creator may cost extra ([Peecho](https://www.peecho.com/print-api)) | Prodigi says it has taken over Peecho's photo book network ([Prodigi](https://www.prodigi.com/blog/photo-books-now-available/)) |
| Cloudprinter | Books, cards, posters | Free API; prices shown in its portal ([Cloudprinter](https://knowledge.cloudprinter.com/where-can-i-find-the-prices)) | Paid support tiers are reported by a third party only |

- Retail price pressure: on 2026-11-08 Snapfish advertised 8x10 unframed canvas at $9.99 and tabletop framed prints at $34.99 ([Snapfish](https://www.snapfish.com/home)). Mixbook's promotion ran "up to 55% off" with free shipping on $79+ ([Mixbook](https://www.mixbook.com/shipping)).

### Inferences
- Printful's 8x10 framed base plus US shipping and surcharge is about $31 (estimated: $19.75 + $10.89 + $0.40). At an illustrative $39 retail, and assuming 2.9% + $0.30 processing, about $6.53 remains. At $49, about $16.24 remains. Selling $39–49 prints needs the AI portrait to be the reason for buying, since Snapfish's mass-market prices sit far below.
- A practical physical shortlist for 2026 is framed prints and canvas in the US, UK, Canada and Australia, where local production keeps dates in mid-December. Cards shipped from the UK to the US, Canada and Australia close on 23 November, which is effectively too soon. India and the Philippines should get no physical promise this year.
- Estimated integration: 2–3 developer weeks for Prodigi v5 with print-file preparation, quoting, a separate payment path, order tracking and refunds. That lands about 22–29 November if started now, leaving roughly two weeks of selling before the US and UK standard windows close.
- A lower-effort alternative is to sell print-ready digital files and link to consumer print services. Mixbook lists an affiliate programme in its footer ([Mixbook](https://www.mixbook.com/shipping)), but the terms were not checked.

### Gaps
- 2026 cut-offs for Gelato, Printful, Printify, Lulu, Peecho and Cloudprinter were not published or not readable on 2026-11-08.
- SKU-level costs for Gelato, Lulu and Prodigi need account or live quote access. No sign-up was done.
- India Post and PHLPost holiday dates were not researched. Philippine parcel reliability is unknown.

## Dodo Payments: discounts, gifting, physical goods, tax and regional pricing

### Takeaway
Dodo handles discounts, regional pricing and tax well for digital goods, but its policy excludes physical goods, even as part of a digital bundle. Its policy also names gift cards as unsupported, so BringBack should get written confirmation before launching any gift product.

### Cited Findings
- **Physical goods are not supported.** "We only support digital delivery", and the restriction includes merchandise packaged with digital bundles — [Merchant acceptance](https://docs.dodopayments.com/miscellaneous/merchant-acceptance). The docs also list physical goods as a reason to use a PSP instead of an MoR — [MoR intro](https://docs.dodopayments.com/features/mor-introduction). A WordPress plugin listing mentions physical shipping, which conflicts with this, so treat the official docs as controlling — [WordPress listing](https://ido.wordpress.org/plugins/?p=231964).
- **Gift cards are named as unsupported.** Item 30 (marketplaces, resale model) lists selling gift or other benefit cards as "not supported under our MoR structure". Item 7 excludes services involving stored value — [Merchant acceptance](https://docs.dodopayments.com/miscellaneous/merchant-acceptance).
- **No native gifting feature found.** Searches of the docs found entitlements and credits but no gift purchase feature — [Entitlements](https://docs.dodopayments.com/features/entitlements/introduction).
- **Face-swap wording.** Item 22 lists "facial recognition tech, face-swap features" in privacy violations, and AI image tools need review and must avoid impersonation or deepfakes — [Merchant acceptance](https://docs.dodopayments.com/miscellaneous/merchant-acceptance).
- **Discount codes.** Percentage (with per-currency caps) or fixed amount; start and expiry dates; total and per-customer limits; product restrictions; first-time, existing or specific-customer eligibility; per-currency minimums; up to 20 stacked codes; full API; can hide the code field — [Discount codes](https://docs.dodopayments.com/features/discount-codes).
- **Checkout building blocks.** Up to 20 products in a cart including several one-time products; up to 5 custom fields (text, number, email, URL, date, dropdown, boolean) returned in webhooks; key-value metadata — [Checkout session](https://docs.dodopayments.com/developer-resources/checkout-session).
- **Add-ons** are documented only for subscriptions — [Add-ons](https://docs.dodopayments.com/features/addons).
- **Adaptive Currency.** Local price at live rates based on billing country; 4% FX fee under $500, 3% to $1,500, 2% above. The customer pays by default, or the merchant absorbs it with Fees Inclusive. INR-to-INR and Localized Pricing matches are always inclusive. FX fees are not refunded. Minimums: INR 5, PHP 50 — [Adaptive currency](https://docs.dodopayments.com/features/adaptive-currency).
- **Purchasing Power Parity.** Each country has a value from 30 to 100, based on World Bank price level data. Examples: US 100, UK 85, Japan 60, Brazil 45, India 30. Opt in per product, works for one-time products, requires Adaptive Currency, applies by billing country. A matching Localized Pricing rule overrides it. Codes stack on top, so a 30% country with a 20% code pays 24% of list — [PPP](https://docs.dodopayments.com/features/purchasing-power-parity).
- **Localized Pricing** gives a fixed price per currency, and per-country price rules arrived in v1.106.0 (July 2026) — [Integration guide](https://docs.dodopayments.com/api-reference/integration-guide); [Changelog](https://docs.dodopayments.com/changelog).
- **Tax.** Dodo collects and remits VAT, GST and US sales tax as merchant of record. Examples imply tax is added on top of the listed price, and fees are charged on the tax-inclusive total — [MoR intro](https://docs.dodopayments.com/features/mor-introduction).
- **Fees (undated page).** US 4% + $0.40; India 4% + $0.15; international +1.5%; PayPal +3%; BNPL +3%; refunds $1; disputes $30. The page shows free payouts in its table and a $5 fee under $1,000 in its FAQ, which conflict — [Pricing](https://dodopayments.com/pricing).

### Inferences
- Physical items must use a separate merchant account and checkout. BringBack would then probably carry sales tax, VAT, refunds and chargebacks for that channel itself. This needs professional checking.
- A named digital product such as "Family Pack gift" with a claim link looks less like stored value than a dollar-balance card, but it could still fall under Dodo's "gift cards" wording. Ask Dodo in writing before launch.
- Dodo's custom fields can carry recipient email, send date, gift message and sender name. A `payment.succeeded` webhook can then drive BringBack's own scheduler.
- An order bump can be built before checkout by adding a second one-time product to `product_cart`, since add-ons are subscription-only. Only one fixed fee appears to apply per transaction, so bigger baskets lower the fee share.
- Use Localized Pricing rather than PPP defaults for India and the Philippines, so promo codes and a 30% default do not combine into a loss.

### Gaps
- Dodo's page gives no last-updated date, and I did not contact Dodo. Whether a credit-pack gift is permitted is unresolved.
- Whether BringBack's portrait and add-person tools have been cleared against the "face-swap" wording is unknown and should be confirmed.
- The default PPP percentage for the Philippines is not in the docs example. Discount codes on top of Localized Pricing rules are not documented in the pages read.

## What photo-gift companies do at Christmas and which ideas transfer

### Takeaway
The transferable pattern is a date-picked email, a printable fallback, and a personal message. These are simple to build and well established among peers. No competitor publishes conversion data, so which feature converts best has to be tested.

### Cited Findings
- **Mixbook gift card:** $25–$500, email or "Print it myself", 200-character message, "Right away" or "Schedule ahead". No expiry or fees, non-refundable, excluded from promotional offers — [Mixbook gift cards](https://www.mixbook.com/gift-cards).
- **Mixbook deadlines:** US softcover 8.5x8.5: standard 15 Dec, expedited 17 Dec, rush 18 Dec. Foil cards and layflat need a day more (14 Dec standard). Sale banner on 2026-11-08: up to 55% off, ending 9 Nov — [Mixbook shipping](https://www.mixbook.com/shipping).
- **Shutterfly deadlines (updated 2026-11-04):** Economy and Standard 16 Dec; Expedited 18 Dec; Rush 19 Dec by 4pm PT; Super Rush 21 Dec by 4pm PT. Guaranteed arrival applies by the date shown in the cart for tracked services. Mail For Me takes 5–10 business days — [Shutterfly](https://www.shutterfly.com/ideas/last-minute-holiday-shipping-guide/).
- **Snapfish:** code-based, product-specific deals, such as an 8x11 hardcover book at $11.99 (regular $44.99) and 75% off cards — [Snapfish](https://www.snapfish.com/home).
- **Storyworth:** the buyer picks the date the gift email is sent, emails go early that morning, same-day delivery is possible for one-year gifts, and a printable card is included — [Storyworth FAQ](https://welcome.storyworth.com/ca/faq). A deal site says it can be ordered as late as Christmas Day, which I could not confirm with Storyworth — [Hip2Save](https://hip2save.com/?p=11026250).
- **Remento:** date picker at checkout, changeable later from settings; same-day gifts send within 15 minutes; gift cards can be redeemed by the recipient — [Remento help](https://help.remento.co/en/articles/8634394-guide-to-gifting-remento). It can also be forwarded or printed from the confirmation email — [Remento gift cards](https://help.remento.co/en/articles/8855741-how-to-purchase-a-gift-card). A holiday code MERRY15 offered $15 off (seen in a search result) — [Remento](https://www.remento.co).
- **Aura frames:** a gift setup code lets the giver preload photos and a message before the recipient opens the frame — [Aura guide](https://medium.com/aura-frames/aura-holiday-gift-guide-cc98449ce008). Aura's help centre, seen through search excerpts only because the article blocked direct reading, says the recipient uses a separate claim code and should not scan the box code — [Aura help](https://help.auraframes.com/hc/en-us/articles/18972006839575).
- **Baymard:** most benchmarked sites score mediocre or worse on gifting, and some shoppers won't wait until checkout to learn gift options exist — [Baymard](https://baymard.com/blog/gifting-flow). Delivery dates work better than shipping speed labels — [Baymard](https://marketing-site-78zahjm59-baymard.vercel.app/blog/shipping-speed-vs-delivery-date). A secondary article attributes to Baymard that 53% of gift senders added a message — [Domaine](https://domaineworldwide.com/insights/commerce-insights/7-ways-to-effectively-implement-gifting-features/).

### Inferences
Ranked by likely value for a digital product, with no public conversion data to confirm the order:
1. **Scheduled gift email with personal message.** Storyworth, Remento and Mixbook all use it, and it directly removes the shipping problem.
2. **Print-at-home gift certificate.** Needed for gifts handed over in person. Cheap to build.
3. **Pre-loaded gift, the Aura idea.** The giver restores or creates the portrait first, then sends a reveal. This is BringBack's strongest difference: the gift is the finished memory, not a voucher.
4. **Delivery date shown near the "buy" action.** The Baymard evidence supports using a date such as "Arrives by email on 24 December".
5. **Exclude gifts from sale codes,** as Mixbook does, if margin testing shows the need.

### Gaps
- Artifact Uprising and Minted pages could not be read. Minted returned a bot-check and Artifact Uprising's guessed paths returned 404, so their 2026 terms are unverified.
- Shutterfly's first-party gift-card scheduling terms were not found, only reseller pages.

## Digital last-minute gift patterns and evidence of growth after shipping cut-offs

### Takeaway
The best direct evidence is old but clear: digital gift card share climbs as shipping closes. Treat the direction as reliable and the size as unknown for 2026.

### Cited Findings
- InComm's December 2013 ecommerce data: physical card sales peaked on 17 Dec and fell each day after, digital peaked on 24 Dec, and digital was 80% of purchases in the six days before Christmas against 57% across December — [Retail IT Insights](https://www.retailitinsights.com/doc/incomm-holiday-highlights-increased-demand-for-digital-gift-cards-0001).
- Rise.ai reported that US retailers' digital gift card units rose 106.1% year over year in December 2020, across 1,528 retailers, attributing it partly to earlier shipping cut-offs. The search summary is the only access I had, since the page blocked fetching, and 2020 was unusual — [Rise.ai](https://rise.ai/blog/gift-card-program/2020-a-gift-card-of-a-year/).
- More recent adjacent evidence: Salesforce data put store pickup at about a fifth of 2025 holiday online orders, rising to about a third in the five days before Christmas and peaking at 35% on 22 December. This is a proxy for late shoppers avoiding delivery, not digital gift data — [Digital Commerce 360](https://www.digitalcommerce360.com/article/online-holiday-sales/amp/). Adobe measured $257.8B in US online holiday spending, up 6.8% — [Adobe PDF](https://news.adobe.com/news/downloads/pdfs/2026/01/010726-2025-holiday-shopping-season.pdf).
- Reveal mechanics exist commercially: Snappy shows a wrapping animation before a greeting ([Snappy](https://help.snappy.com/en/articles/9854164-customizing-the-gift-experience)), Rise.ai offers tear strip, flip card and ribbon styles ([Rise.ai help](https://intercom.help/internal-303707/en/articles/14443843-the-rise-ai-gift-card-greeting-experience-a-complete-guide)), and Tillo offers an unwrap feature ([Tillo](https://www.tillo.com/blog/unwrapping-the-digital-gift-experience-spotlight-on-tillos-wrappr-delivery)). None of these reported measured lift.
- 2026 digital gift calendar anchors come from carrier dates above: USPS Ground Advantage 17 Dec, Royal Mail 2nd Class 18 Dec, Royal Mail 1st Class 21 Dec, Royal Mail Special Delivery 23 Dec, Canada Post Priority 23 Dec, Australia Post Express 23 Dec.

### Inferences
- Run two gift periods. Up to about 16 December, sell "ready to print or send". From 17 December, shift to "no shipping needed, arrives on Christmas morning".
- Offer a reveal page that shows the restored photo or portrait as the gift, with a before-and-after and the giver's note. Evidence shows the mechanics are common, but not that they raise sales.
- Send the "gift email" early on the chosen date, and in the recipient's local timezone if collected, so it fits a Christmas morning.

### Gaps
- No post-2021 first-party data on digital gift timing was found.
- No measured conversion lift from unwrap or reveal pages was found.
- No data specific to digital photo gifts or small credit packs was found.

## Pricing and offer evidence for low-priced one-time digital products

### Takeaway
Shallow, clearly dated offers fit the evidence better than deep cuts. For BringBack, bonus credits and pack upgrades are cheaper than price reductions, because a credit's generation cost is well below its selling price.

### Cited Findings
- **Black Friday depth:** Klaviyo reported average discounts fell from 29.6% to 26.2% in 2025, while same-site sales rose 11% and AOV rose 3%. Brands offering the smallest discounts saw some of the healthiest growth. Low-AOV brands' email open rates peaked at 20–29% off — [Klaviyo](https://www.klaviyo.com/blog/why-big-results-dont-need-big-discounts). The press release is the primary company statement — [BusinessWire](https://www.businesswire.com/news/home/20251202774732/en). Another source gives 29.1% for 2024 — [Power Retail](https://powerretail.com.au/bfcm-2025-loyalty-and-ai-drive-growth-as-discounts-drop/). Klaviyo's data are for its ecommerce customers, not low-priced digital goods.
- **Bundles:** A field experiment with a large US retailer covering 164,469 users found conversion and revenue statistically indistinguishable across bundle types — [arXiv](https://arxiv.org/pdf/2002.00100). A vendor case study reported a 2X conversion lift from lower list prices rather than discounts, which should be treated cautiously — [Intelligems](https://www.intelligems.io/resources/customer-stories/testing-reduced-product-prices-versus-discounts).
- **Order bumps:** Teachable quotes a practitioner targeting 30% or higher for bumps ([Teachable](https://teachable.com/blog/how-to-price-an-order-bump)). Focus Digital claims 37.8% for bumps, but its method is unverified ([Focus Digital](https://focus-digital.co/average-upsell-conversion-rate-2026-report/)). Kajabi gives 15–25% for post-purchase upsells ([Kajabi](https://kajabi.com/blog/digital-product-upsells-and-bundles)). All come from sellers of such tools, and on products priced well above BringBack's.
- **Regional pricing:** the strongest India example was one mobile game whose paying-player rate rose from 0.1% to 0.65% and in-app purchases rose 6.5 times after a purchasing-power cut. This is a single blog account with no full revenue data — [Rodinhoods](https://www.therodinhoods.com/post/google-play-offered-ppp-we-took-it-on-and-boom-boom/?amp=1).
- **Honest urgency:** The UK CMA's Emma Sleep case concerned resetting countdown timers and "high demand" claims ([Mondaq](https://www.mondaq.com/uk/consumer-law/1796514/misleading-sales-practices-dont-sleep-on-the-cmas-recent-settlement)). The Wowcher case concerned timers and "Running out!" claims ([SCL](https://www.scl.org/wowcher-to-change-practices-and-issue-refunds-after-cma-investigation/)). UK enforcement powers now include direct penalties ([Gowling](https://gowlingwlg.com/insights-resources/articles/2026/misleading-sales-practices-dont-sleep-on-the-cma)). Italy fined a retailer €2M over a renewed fake countdown ([Concurrences](https://www.concurrences.com/fr/bulletin/news-issues/preview/the-italian-competition-authority-fines-an-e-commerce-home-furnishings-retailer)). Singapore acted against false timers and visitor counts ([CCS](https://www.ccs.gov.sg/media-and-events/newsroom/announcements-and-media-releases/three-online-retailers-caught-using-false-urgency-tactics-and-misleading-claims-to-pressure-shoppers/)).
- **Competitor practice this week:** Mixbook's site showed a "flash sale" timer while it also carried a separate sale ending 9 Nov — [Mixbook](https://www.mixbook.com/shipping). Whether its timers reset was not tested.

### Inferences
- Honest urgency for BringBack can rest on things that are true: Black Friday pricing ending at a stated time on 30 November (with no extension), and published carrier dates for print gifts. The digital gift has no real deadline, so it should be sold on the opposite claim, "still arrives in time".
- Prefer bonus credits to price cuts. On the Family Pack, 20 bonus credits cost at most $1.60–$3.12 if all are used for restorations, whereas 20% off gives up $4.40 of revenue. Unused credits cost nothing.
- Keep the anchor clear: the $9.99 and $21.99 packs are well priced per credit ($0.50 and $0.37) against $1.25 for Starter, so show the per-credit cost and what each pack can make.
- For India and the Philippines, launch fixed local prices and A/B test against current checkout pricing. The single game case does not establish what a family-photo product can expect.

### Gaps
- I found no published rigorous tests of anchoring or decoys on $5–$25 one-time digital packs.
- US FTC rules on countdown timers and fee disclosure were not confirmed from an official source. UK, US, EU, Canadian, Australian, Indian and Philippine consumer law all need local checking.
- Gift-credit rules differ by market and need legal review. Australia has a three-year minimum expiry for gift cards supplied since 1 November 2019 ([Bird & Bird](https://twobirds.com/en/insights/2019/australia/tis-the-season-for-giving-new-rules-for-gift-cards-in-australia)), Canadian rules vary by province ([Giftogram](https://knowledge.giftogram.com/en/help-center/international-gift-card-expirations)), and the US five-year figure was not confirmed in the pages read. BringBack's existing "credits never expire" position may reduce this risk, but it should be checked.

## Unit economics: generation costs and margin floors by pack

### Takeaway
The main cost risk is restoration-heavy use of the large pack. At fal's public rates the Family Pack retains about 72% contribution at base cost and about 50–52% under a stress case, so discounts deeper than 20–30% on it, and India's default 30% PPP setting, need care.

### Cited Findings
**Models and credit charges (repo, read 2026-11-08):** restore uses `fal-ai/nano-banana-2/edit` at 1 credit; portrait uses `openai/gpt-image-2/edit` at medium quality for 2 credits; add-person uses `openai/gpt-image-2.5/sunburst/edit` at medium for 2 credits; remove-person uses `google/nano-banana-lite/edit` for 2 credits; animation uses `fal-ai/kling-video/v2.5-turbo/pro/image-to-video`, 5 seconds, for 10 credits; hug uses a private fal workflow for 19 credits.

**Published prices:**
- Nano Banana 2 Edit: $0.08 per image at 1K, $0.12 at 2K, $0.16 at 4K — [fal](https://fal.ai/models/fal-ai/nano-banana-2/edit).
- GPT Image 2 Edit medium, one input image: $0.043–$0.068 depending on size, with token charges for added images — [fal](https://fal.ai/models/openai/gpt-image-2/edit).
- GPT Image 2.5 Sunburst Edit medium: $0.009–$0.014 before about $0.008 per reference image — [fal](https://fal.ai/models/openai/gpt-image-2.5/sunburst/edit).
- Kling 2.5 Turbo Pro: $0.35 for 5 seconds, $0.07 per added second — [fal](https://fal.ai/models/fal-ai/kling-video/v2.5-turbo/pro/image-to-video).
- Nano Banana (standard) edit: $0.0398 per image, used here only as a proxy for the Gemini second pass — fal pricing API, 2026-11-08.

**Estimated cost per credit (2026-11-08):**

| Feature | Cost per run | Credits | Cost per credit | Status |
|---|---|---|---|---|
| Restore, 1K | $0.08 | 1 | $0.080 | Published |
| Restore, 2K, 30% retries (stress) | $0.156 | 1 | $0.156 | Estimated |
| Family portrait | $0.06–$0.12 | 2 | $0.03–$0.06 | Estimated (multi-image input) |
| Add person | $0.03–$0.04 | 2 | About $0.02 | Estimated |
| Animation | $0.35 | 10 | $0.035 | Published |
| Hug video (private workflow) | $0.45–$1.50 | 19 | $0.024–$0.079 | Estimated |

**Payment fees (from [Dodo pricing](https://dodopayments.com/pricing)):** Starter $0.60 US (12.0%) or $0.67 international (13.5%); Pro $0.80 (8.0%) or $0.95 (9.5%); Family $1.28 (5.8%) or $1.61 (7.3%). If tax is added on top, fees apply to the tax-inclusive total, so actual fees would be higher where tax applies ([MoR intro](https://docs.dodopayments.com/features/mor-introduction)).

**Contribution if all credits go to restoration (estimated, US card, excluding tax effects, hosting and refunds):**

| Pack | Price | Per credit | COGS at 1K | Net at 1K | COGS stress | Net stress |
|---|---|---|---|---|---|---|
| Starter (4) | $4.99 | $1.25 | $0.32 | $4.07 (82%) | $0.62 | $3.77 (75%) |
| Pro (20) | $9.99 | $0.50 | $1.60 | $7.59 (76%) | $3.12 | $6.07 (61%) |
| Family (60) | $21.99 | $0.37 | $4.80 | $15.91 (72%) | $9.36 | $11.35 (52%) |

**Price floors for 50% contribution, all-restoration use (estimated, US fee):** Starter $1.57 (base) to $2.23 (stress); Pro $4.35 to $7.65; Family $11.30 to $21.22. Break-even prices: Starter $0.75 to $1.07; Pro $2.08 to $3.67; Family $5.42 to $10.17.

**Discount scenarios (estimated, US card):**

| Offer | Price | Net base | Net stress |
|---|---|---|---|
| Pro 30% off | $6.99 | $4.71 (67%) | $3.19 (46%) |
| Family 20% off | $17.59 | $11.69 (66%) | $7.13 (41%) |
| Family 30% off | $15.39 | $9.58 (62%) | $5.02 (33%) |
| Family 40% off | $13.19 | $7.47 (57%) | $2.91 (22%) |

**Regional scenarios (estimated, all-restoration):**

| Market and price | Fee basis | Net base | Net stress |
|---|---|---|---|
| India 30% (Dodo default): Family $6.60 | 4% + $0.15 | $1.38 (21%) | -$3.18 (loss) |
| India 30%: Pro $3.00 | 4% + $0.15 | $1.13 (38%) | -$0.39 (loss) |
| India 50%: Family $10.99 | 4% + $0.15 | $5.61 (51%) | $1.05 (10%) |
| India 60%: Family $13.19 | 4% + $0.15 | $7.72 (58%) | $3.16 (24%) |
| Philippines 50%: Family $10.99 | 5.5% + $0.40 | $5.19 (47%) | $0.63 (6%) |
| Philippines 50%: Pro $5.00 | 5.5% + $0.40 | $2.73 (55%) | $1.21 (24%) |
| Philippines 50%: Starter $2.50 | 5.5% + $0.40 | $1.64 (66%) | $1.34 (54%) |

### Inferences
**Pricing guardrails**
- Keep the Family Pack at 20% off or a bonus-credit offer. A 30% cut stays profitable, but it looks thin under heavy restoration use.
- Do not enable Dodo's default India 30% PPP on Pro or Family. Start around 50–60% of list using Localized Pricing, and restrict sale codes so they cannot stack on top.
- Philippines checkouts carry a high fixed-fee share at low prices, so favour Pro over Starter and avoid very low prices.

**Ranked Christmas options (all timelines and effort are estimates)**

| Priority | Option | Dates | Est. build | Main risk |
|---|---|---|---|---|
| 1 | Written Dodo confirmation on gift products | This week | Hours | Refusal would need a redesigned offer |
| 2 | Gift flow: date-picked email, message, printable certificate, reveal page, claim link | Live by 20 Nov, sell through 25 Dec | 3–6 dev days | Dodo policy, consumer rules |
| 3 | Black Friday bonus credits with fixed end | 27 Nov 00:00 to 30 Nov 23:59 | 1–2 dev days | Restoration-heavy users |
| 4 | Pre-checkout bump: extra credits or holiday card file, added as a second one-time product | Launch with Black Friday | 2–3 dev days | Low attach on small baskets |
| 5 | Regional prices for India and the Philippines | A/B test from about 20 Nov | 1 dev day plus analysis | Margin, abuse via billing country |
| 6 | Print-ready download plus partner print links | Live by 25 Nov | 2–3 dev days | Print quality, affiliate terms |
| 7 | Prodigi pilot on a separate checkout, framed prints and canvas in US, UK, CA, AU only | Sell until about 11–15 Dec | 2–3 dev weeks | Tax, support, thin selling window |

Item 7 is better deferred to Mother's Day 2027 unless the team specifically wants a Christmas test, given the late start, the need for a second payment path and the separate tax exposure.

**Honest-deadline calendar:** print cut-off messaging should use each vendor's table above; 27–30 November for Black Friday; 17 December onward for "no shipping needed"; 24–25 December for same-day digital delivery.

### Gaps
- BringBack's actual usage mix, unused-credit rate, retry rate, refund rate and country mix were not read, and these determine real margin. They could be obtained from production data.
- The hug workflow's internal steps and cost are private, so that figure is estimated. The second restoration pass's actual frequency and Google list price were not verified.
- Remove-person cost is token-based and was not converted to a per-image figure.
- No resolution parameter appeared in `app/api/restore/route.ts`, so 1K is the base-case assumption and should be verified against the actual call and fal invoices.
- Cost figures exclude storage, hosting, email, support, tax effects and any fal volume discounts.
