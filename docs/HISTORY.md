# History

Finished and dropped work, newest first, a line or two each. Open work lives in [TODO.md](TODO.md).
The full text of every deleted plan is still in git. Read one with `git show 54a0faf:<file name>`.

## Lessons that still apply

1. **Retire a URL only when it targets the same primary query as its destination.** Never retire one for low CTR: AI Overviews push CTR down even at good positions. Every redirect goes through `config/url-policy.json`, as recorded in [SEO_URL_REGISTRY.md](../SEO_URL_REGISTRY.md).
2. **Never mass-410 or mass-redirect pages that earned clicks.** Doing that between June and July 2026 cost about half the site's clicks.
3. **Don't keep rewriting the titles and H1s of pages that rank.** Wait 2–6 weeks after a change before judging it.
4. **Put the brand once in a title.** The root template already adds "| BringBack".
5. **Never block `/_next/` in robots.txt.** Google needs it to render pages.

## 2026

- **29 Nov: the admin can send videos.** "Send a photo or video" on the admin user page takes MP4 or WebM up to 300 MB as well as photos. A video uploads to the customer's own `videos/` folder and gets a `video_generations` row marked `added_by_admin` (migration `admin_sent_videos`), shown in My Media as "Animated photo", with no credits used and never counted in the stats.
- **29 Nov: Animate asks who's in the photo.** A six-person 1960s wedding photo was rated down: on "Gentle Smile" all six broke into the same wide grin at once, with invented teeth and redrawn faces, and "Smile + Look Around" turned every head to an invented profile. The customer now taps One person, Two people or Three or more (a family portrait hands its answer over), and only the movements that suit the photo are offered, in words written for it: small movements, each person at their own moment, mouths close to the photo, faces and camera unchanged. Turning to look at each other is offered only for two people, because re-made on the same photo, Warm Gaze still turned a row of six toward profile. The presets live in `lib/animation-presets.ts` for both the page and the API, and the negative prompt names these failures. Re-made Gentle Smile kept all six faces.
- **29 Nov: family portraits follow physics.** A family with a newborn, a girl, a cat and a dog rated all three portraits down ("looks fake"): the sleeping newborn came back awake and laughing or propped upright, and the girl and the dog floated at the adults' chests, because the prompt framed standing adults from the waist up and told everyone to pose upright facing the camera. The photo check now flags a baby too young to hold up their head (`infant`). Mom, or the next labelled adult, cradles that baby as they lie in their photo, with the face kept at that angle and the eyes closed if they're asleep. With children or pets in the group, the prompt states real heights and has adults kneel or sit, pets sit on the ground or a lap with a hand on them, and nobody floats. One light falls on everyone, and the sunset light is backlit, as a phone sees it. Theme arrangements no longer say "stand". Re-rendered that family's three portraits and the bulldog family: all grounded, babies cradled.
- **28 Nov: family portrait fix for faces changing in groups of 6 or more and heads too big for bodies.** Anyone small in their photo also goes to GPT as a closer view (head to waist, 3:4, cut from the original before the upload is shrunk), placed by the head box the photo check now returns. Portraits of 5 or more people and pets render at about 2048x1152 on high quality (about $0.40 each, estimated). The prompt names siblings as look-alikes, frames from the waist up, and keeps heads in proportion when a photo shows only the head and shoulders. The upload tip now asks for photos from the waist up. The photo check also flags strong look-alikes (an aunt and a grandmother with the same glasses and hair), and the prompt names them together with siblings. Not tested on paid renders before shipping: TODO item 7 checks the results.
- **21 Nov: animation SEO recovery.** Gemini wrote the plan and Claude verified it before shipping (`9f4503f`, `54a0faf`).
  - **Diagnosis:** the drop started with the July rewrites, not in November.
  - **Pages:** rebuilt `/ai-photo-animation` and added the memorial animation page. Added the Cutout Pro, Revive, D-ID, MyHeritage and Nero compare pages, and fixed the double "| BringBack" on compare titles.
  - **Product:** added an "Animate this photo" button on restore and family portrait results.
  - **Blog:** 2 posts were redirected (both recorded in the URL registry), 3 were set to draft, and links and false claims were fixed in about 10 posts.
  - **Dropped:** the digital-frame blog post (the owner's call) and the "animate without subscription" post (it overlapped the compare pages).
- **19 Nov: Christmas pricing.** Family is $24.99/60 and the Christmas Pack $49.99/150, on sale until 24 Dec. Also: `/christmas-offer` deleted, Trustpilot removed from the site, winback reminder emails switched off.
- **18 Nov: Christmas plan, built part.** The card maker and the "Make it a Christmas card" button went live, along with screen recordings, Christmas page images, indexing requests and product emails in the privacy policy. The plan came from the research of 8 Nov on search intent, competitors, sales data and customer voice. **Dropped:** the YouTube demo and the Add Person memorial preset. The emails still open are in TODO.
- **18 Nov: family portrait prompt v3** tested on GPT Image 2.6 Sunburst. The live prompt is in the code.
- **11 Nov: Nostalgic Hug retired.** It had 2 users in 14 months.
- **2 Nov: front-end revamp.** A multi-agent run built the new homepage and `design.md` (adapted from the Open Analytics "oa-design" guide). The other public pages only got a colour swap, which was rejected. The redo is TODO item 13.
- **6 Oct: SEO diagnosis.**
  - **Numbers:** clicks were flat and impressions down 41%. About 20% of impressions were people looking for photojoiner.net and couldn't be won.
  - **Fixed:** robots.txt blocking `/_next/`, raw HTML in blog meta descriptions, and the brand appearing twice in blog titles.
  - **Losses:** the animation cluster had slipped from position 9.7 to 17.3.
- **12 Aug: compare and guide content plan done** (`5079525`). The VanceAI, EaseUS, PixelBin, PixReunion and Kinpict compare pages were rewritten in depth with honest pricing and privacy. The 3 guides were retitled, and methodology and benchmark were given separate jobs.
- **9 Aug: SEO repair.** 6 wrongly redirected pages came back, among them `/features/add-deceased-loved-one-to-photo`, which earned 569 clicks. `config/url-policy.json` became the single source for redirects.
- **Aug: SEO diagnosis.** Two Google core updates hit the thin `/restore/*` pages. The response did more damage than the updates: about 40 URLs were 410'd or redirected between 8 Jun and 22 Jul, and clicks fell 49%.
