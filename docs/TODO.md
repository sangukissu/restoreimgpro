# To do

Only work that isn't done yet. When something is finished, delete it here and add one line to [HISTORY.md](HISTORY.md).
Last checked: 2026-11-21.

## Rules until January

- **1 Dec – 1 Jan, SEO freeze:** no change to any page title, H1, URL or redirect. Body text can still change. Frequent title rewrites are what cost `/ai-photo-animation` its rankings in July.
- **10 Dec:** stop all new builds. Only fixes after this date.
- **After Christmas:** keep every Christmas page live. Next year's rankings build on them.

## Now (before 1 Dec)

1. **Request indexing in Search Console (you).** Use URL Inspection, then Request indexing. Google allows about 10 a day.
   - Day 1: `/ai-photo-animation`, `/app/back-to-life-photo-app`, `/features/animate-deceased-loved-one-photo`, `/compare/cutout-pro-alternative`, `/compare/revive-app-alternative`, `/compare/d-id-alternative`, `/compare/myheritage-alternative`, `/compare/nero-ai-alternative`, `/guides/subtle-vs-exaggerated-animation`, `/guides/why-ai-changes-faces`
   - Day 2, all under `/blog/`: `how-to-use-ai-photo-animation-to-make-old-photos-move-and-smile`, `can-you-animate-photos-of-deceased-relatives-safely`, `how-to-create-a-live-portrait-from-a-still-old-photo-2026`, `why-your-free-photo-animator-ruins-micro-expressions-and-how-to-fix-it`, `perfect-50th-wedding-anniversary-gift`, `christmas-gifts-from-old-family-photos`
2. **Resubmit the sitemap (you):** `https://bringback.pro/sitemap.xml` in Search Console, then in Bing Webmaster Tools.
3. **Test the new "Animate this photo" button (you).** Finish one restore or family portrait while signed in, click the button, and check that the photo arrives on `/dashboard/animate`. Only the local preview has been tested so far.
4. **Fix the double brand on 2 guides (Claude):** `/guides/why-ai-changes-faces` and `/guides/family-photo-metadata-checklist`. Their titles end "… | BringBack Guide | BringBack". This is a title change, so it has to happen before 1 Dec.
5. **Fix the `/terms/` link (Claude).** Some page links `/terms/`, which costs a 308 redirect. It isn't in the site's code, so it's probably in a WordPress post. Find it and point it at `/terms`.
6. **Christmas emails: decide (you).** The plan in [christmas-2026-emails.md](christmas-2026-emails.md) needs three things the admin composer doesn't have yet: a limit of 20 a day that carries over to the next day, skipping people who already got the email, and the new customer groups. The schedule started 19 Nov, so the first steps have already slipped. Either Claude builds those three things now, or the Christmas emails are dropped.

## December

7. **About 5 Dec (Claude): check the family portrait fix of 28 Nov.** Compare "face changed" and head-size reports on portraits of 5 or more people and pets made after 28 Nov with the ones before (from 14 to 27 Nov, 21 of 24 ratings were thumbs-down). Look at the results too: siblings' faces, head sizes, and which photos got a closer view. Since 29 Nov, also check that babies are cradled, nobody floats, and pets sit on the ground or a lap.
8. **Every Monday until mid-January (you):** in Search Console, open Performance, add a Page filter `ai-photo-animation`, and compare the last 28 days with the previous period. Expect movement in 2–6 weeks.
9. **Optional (you):** Pinterest pins, only if you'll keep posting into 2027. Pinterest is search-driven, so it works without followers, but it's slow. Skip the Facebook page: with no followers it gets almost no reach. Captions are in [christmas-2026-emails.md](christmas-2026-emails.md).
10. **25 Dec (you):** archive the Christmas Pack in Dodo. Pricing on the site drops it by itself after 24 Dec 11:59 pm Pacific.

## January

11. **2 Jan (Claude):** remove the "Gifting a digital photo frame this Christmas?" note from `/ai-photo-animation`.
12. **5 Jan:** refresh the Christmas blog post (same URL) and export Search Console for the Q1 plan.
13. **Public pages revamp (Claude, after the freeze).** Bring every public page up to the homepage's design, batch by batch. Nothing has been built yet: the only attempt (2 Nov) just swapped colours and was rejected. The full brief is in [public-pages-revamp-brief.md](public-pages-revamp-brief.md). It must not change any URL, title or H1 that ranks.

## Reference docs (rules, not plans: keep them up to date)

- [design.md](../design.md): design system. No blue, purple or pink. Cognac `#cd6928` is the accent.
- [SEO_URL_REGISTRY.md](../SEO_URL_REGISTRY.md) + `config/url-policy.json`: every redirect and retired URL, and why.
- [WINBACK_EMAILS.md](../WINBACK_EMAILS.md): how checkout recovery works. Auto reminders have been off since 19 Nov; the code is kept.
- [SECURITY.md](../SECURITY.md)
- `GSC/`: raw Search Console exports (Aug, Oct). Future SEO checks compare against these.
- `APA.md`, `APA/`: due diligence for the sale.
