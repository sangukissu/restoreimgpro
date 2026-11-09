# Taste — BringBack (restoreimgpro)

The owner's verdicts first, then the skill's seed verdicts. Where they conflict, the owner's entries win.

## Owner's verdicts

### Card maker exports must be truly printable (2026-11-09)
Verdict: "The quality of exported media is very poor.. my original photo are good in quality but exported one has lower size, lower resolution and grainy and noisy feel. They are not printable." / "There is no way to adjust photo position, sometimes it just keep showing legs" / "it takes around 8-10 sec to load the uplaod area"
Trigger: a paper-grain layer over every photo that also blocked dragging, 1500×2100 files with photos resized twice, and a first screen that waited for all fonts and samples.
Rule: never lay texture or noise over a customer's photo. Print files are 600 dpi, cut straight from the original. Every photo window has visible position controls. The first screen works before the heavy code arrives.

### Mobile tools: no jumps, one clear step at a time (2026-11-09)
Verdict: "Most of the times drop downs don't work, I open one and if want to close it doesn't need to click the next one.. I click the next one.. ti scrolls to the end. So again I have to scroll back. Please think carefully about the ux on mobile bcoz most of my visitors comes form mobile... This needs to be perfect with no irritation, no zig zags, smooth flow, let them do whatever they want to do... And clear precise steps."
Trigger: the card maker's accordion on phones: sections that couldn't close, tall sections collapsing above the one tapped, a dropdown inside, and fields that made iPhones zoom.
Rule: no accordions on phones. Show one step at a time with every step always tappable, keep the preview and Next fixed, and let only the step's own area scroll. Use visible choices instead of dropdowns. Text fields are 16px or more.

### Nothing may interrupt the generation animation (2026-11-09)
Verdict: "When restoration is happening, and our new premium geenrtaion time animations are running. And then a toast comes up your restoration has started... And it messes up with animation, it freezes , lags and feels very bad."
Trigger: a "Restoration started" toast over the stage, fired at the same moment the photo's address changed and the scene restarted.
Rule: once a generation scene is running, nothing restarts it. No toast while the stage already says what's happening.

### Slider curve was too much (2026-11-09)
Verdict: "This is too much curve . This is not perfect work"
Trigger: the seam bowing up to about 70 px on a fast drag, with a soft wobble on release.
Rule: the curve is a slight lean: at most 4% of the height and 24 px, with no visible wobble. When adding motion, start subtle.

### Slider must not feel like a magnet (2026-11-09)
Verdict: "I want to make it feel smooth.. currently it feels like magnet. Make it smooth but improve the curve which is built during drag and better minimal particles over the image, not just slider line. And remove the blur of the image when u slide."
Trigger: components/ui/compare.tsx: the seam chased the finger with lag and jumped to the press point, a kinked two-part curve, six dots on the line, a blur filter on both photos while dragging.
Rule: the seam stays exactly under the finger. Never blur a photo during interaction. The curve is one clean arc driven by speed. Particles are a few fine motes drifting across the photo. Nothing animates at rest.

### Headlines must read one way only (2026-11-09)
Verdict: "Aren't these headline confusing... They have become double meaning 1..has died to a Christmas photo. 2..has passed to your Christmas family photo."
Trigger: "Add a loved one who has passed to your Christmas family photo" and "How to add someone who has died to a Christmas photo".
Rule: never put "who has died", "passed" or "lost" directly before "to" or "in". Read every headline aloud and stop at each word. Use "a deceased loved one" where the search phrase is needed.

### Seasonal pages can't be thin; make new photos for them (2026-11-09)
Verdict: "These are the most thin content pages... Here is nothing in them. No photos... No content. No targeting of right intent and keywords." / "Dont use these photos.. tell me what photos u need and we will create them. Or u can use fal ai sunburst model at low settings to create the images."
Trigger: /christmas-memorial-family-photo and /restore-old-photo-christmas-gift as text-only plate cards under one slider, using photos already seen across the site.
Rule: every card on a seasonal page has its own photo made for that page. Generate them with fal GPT Image 2.6 Sunburst at low quality and low reasoning. Use a mask when an edit must keep the framing for the slider. The H1 carries the search phrase, and the page answers what that searcher needs next.

### Blog can't be old stacked cards (2026-11-09)
Verdict: "the blog pages are still so pathetic... They follows the old layered card stacks. Which I don't want. Look at my main landing, this was perfectly modified." / "find a way to include tools CTAs here and there on the blog pages"
Trigger: article and post cards as a grey plate holding a white card holding a bordered box, with uppercase icon meta and italic excerpts.
Rule: blog pages use the landing system: white page, centred head, one plate per item, no nested cards. Articles carry tool CTAs between sections, chosen by topic, using real results.

### Phone tool switchers at the top look cheap (2026-11-01)
Verdict: on the 3×2 grid: "does this tabbing feels visually good on mobiles???"; on a one-row icon bar with a dark pill: "this really doesnt look good for me... it gets down you whole prmeium desing and UI/UX"; on choosing: "i am worried if i choose the dock.. people will struggle to find them and may be i devalue other tools... please choose the best for me, for my audience."
Trigger: a grey 3×2 block of icon tiles, then a Material-style row of six icons with wrapping 11px labels, both above every tool on phones.
Rule: no tab strips or icon rows at the top on phones. Switch tools from the dock: the current tool by name, opening a rich panel where every tool shows a real result, a plain line and its cost, so tools look valuable and stay one tap away.

### Loaders: one per tool, no jargon; phones must be compact (2026-11-01)
Verdict: "i think gemini generated one was idiitoc... you cant use the same one everywhere... there are differnt toosl wth differnt purpose,, and i hate such loaders wiht lot of idiitoc text." / "when there is generation hapepning... dont a iditiotic loader...cover that full area with th new animated laoder... it should be eye grabbing." / "we can literally reduce the size of text and unnecessary headings on mobiles... clear up some gaps, space, paddings on mobiles only so that user have to scroll less."
Trigger: a canvas "emulsion" loader with a looping fake percentage, phase names ("Crystallizing silver-halide grain"), three floating pills and a spinner, reused for every tool; tool pages on phones with a repeated tool title, notes under waiting steps and thick nested frames.
Rule: while a tool works, its whole canvas shows that tool's own scene acting out what it does with the family's photos (components/workspace/stage.tsx). Text is a short title and an honest clock only. On phones, drop anything the tab already says, show waiting steps as titles only, and keep frames thin so each tool fits one screen.

### Tool choices must show what you'll get; long tool forms are a mess (2026-11-01)
Verdict: "family tool becomes a whole long scrollign mess. any better UX idea?? and for the settings/presets.. suer have no idea with those gradeint and clamped texts... they need ot know or see what this actually will look like... if i am ther for the first tiem... i never will be able ot udnertsand what the hell is this and what i will get"
Trigger: Family portrait as one panel with every control stacked (counts, 24 gradient swatches with truncated names, clothes, shape), so the page scrolled far past the canvas; the people counter allowed 12 people + 5 pets though the product limit is 8.
Rule: split a long tool into stages (people first, then the look), keep finished steps as one-line summaries with a Change link, and show choices as real example results in the big canvas, never gradient swatches or truncated labels. Controls enforce the product's real limits.

### A tab bar is not a revamp; tools must be obvious to normal people (2026-11-01)
Verdict: "adding a tab doesnt mean revamp.... adn this si not good at all.. not ressnsive,, normal people dont know if this needs scrollign to reveal more tools.. please think bro... theya r enormal peopels... and amke sure whole tools UI/UX feels consistent and premium... youc an use ui/ux from https://hairlineui.com/ui/drop-zone.md  i need best tool UX for every tool. current one are too confusing."
Trigger: a pill tab bar added above the old tool pages, scrolling sideways on phones to reveal half the tools; the tool pages underneath left as they were.
Rule: never hide navigation behind horizontal scroll; on phones every tool must be visible at once. A revamp means each tool's own flow is redesigned on one shared kit (the Hairline drop zone, the same step layout, the same action bar), not a new wrapper around old screens. Design for people who have never used an editing app.

### Icon tiles on the dashboard Home (2026-11-01)
Verdict: "ddint liekd it.. not good one"
Trigger: dashboard Home as a 3×2 grid of grey tiles, each with an icon in a rounded square (Restore's filled cognac), a name, a credit cost and a grey one-line description.
Rule: no icon-in-a-square tool tiles (the brief already bans icon-in-a-tinted-square). The dashboard needs its own idea, not a generic SaaS launcher grid.

### The dashboard is not a landing page (2026-11-01)
Verdict: "fuck,, dont make the dahboard looks like a landing page section... too much big cards adn images... it should feel minimal bro... less scrolls, less navigatiosn,,"
Trigger: dashboard Home built from the homepage's plate cards: a big before/after Compare card, a big looping video card, four image cards, then a row of large photo thumbnails; plus a dock with Home, Tools, current tool, My Media, credits and account.
Rule: app screens are minimal and fit one screen. Tools are compact rows or tiles (icon, name, cost), never marketing cards with big photos or video. Show the user's own photos small. Keep navigation to the fewest items: Home is the tool picker, so the dock carries only Home, the current tool, My Media, credits and account.

### The homepage shouldn't say everything (2026-11-01)
Verdict: "naah this was overdone... i dont want the ladning page to talk everyhting,,, there are specific pages..."
Trigger: a second row of four occasion cards (Christmas, wedding group, three generations, the dog) under the Family portrait story card.
Rule: each homepage section makes one point with one strong example, then links to its dedicated page. Use cases, galleries and variations belong on the feature pages, not the homepage.

### Write for families, not a tech audience (2026-11-01)
Verdict: "is there any chance that this section can be improved. ??? think creatively, and professionally in balanced manner.. that layout looks clean, but visually premium while targeting the right not tech audience family members... yeah that's our audience considering what we sell."
Trigger: Family portrait shown as an input → output grid with role tags (Grandfather / Father / Daughter / Son → One portrait) and a feature-style caption.
Rule: lead with the human story and the occasion ("The photo they never got to take", Christmas with everyone home, the wedding group, the dog comes too), using real results. Keep the shared card system; change the storytelling, not the layout language.

### Remove the Memory Book and Digital Frames (2026-11-01)
Verdict: "remove any content referring to family book. i am going to remove this feature completely soon, also the digital frames..."
Rule: never show, link or promise the Family Memory Book or Digital Frames on public pages. /family-memory-book is 410 in config/url-policy.json.

### One photo through How it works; owner's slider everywhere; richer principles; boxed CTA (2026-11-01)
Verdict: "for how it works section.. use the images whichc is in video... for consistency as the main driver...in step and 2 you ahve have different front images... and video is of differnt photo / replace the comapre sldier wiht my new animated slider wherver slider is used. / make the "our picnisple " section better / need a rounded box for CTA, it should feel liek CTA, rest ui is good in CTA."
Trigger: steps 1–2 showed a 1962 family print while step 3's clip animated a different family; the homepage Restoration grid used a hand-made seam instead of the owner's `components/ui/compare.tsx`; principles were text-only cards; the closing CTA sat loose on the white page.
Rule: a step sequence follows ONE photo from upload to result. Every before/after on the site uses `Compare` (the owner's animated, bending slider). Text-only cards are too plain: give them a real visual. The closing CTA lives in one rounded plate so it reads as a CTA.

### Tool index as list rows, principles as split hairline text (2026-11-01)
Verdict: "compltely out of the desing aesthetic.. doesnt feel eye soothign and visually premium..."
Trigger: "Every tool" as a two-column list of rows (72px rounded thumbnail, name, one truncated grey line, credit count, arrow) and "Our principles" as a left heading beside a 2×2 of hairline-ruled text.
Rule: no list rows with tiny thumbnails and truncated text. Tools are shown as the shared plate cards with a real photo large enough to see; principles sit in the same cards under a centred head.

### Every section a different layout (2026-11-01)
Verdict: "again your every sections follwos differnt design layout,,, intially you are centered.. then in one different header.. then in another ... differnt layotu of cards... what the fuck is goign on."
Trigger: section heads switching between centred, split (title left / lead right) and stacked-left beside a visual; card shapes switching between HIW scene cards, a 7/5 bento, a split text + composition, a dark band, hairline text columns and an index list.
Rule: ONE system for the whole homepage. Every section head is the centred head used by the hero and How it works (eyebrow, two-tone h2, lead). Every block of content is the same plate card: inset visual on top, then optional number, h3 and a paragraph. Only the column count changes (1, 2, 3 or 4 up). Section exits are one centred line plus a quiet link. No dark bands, no split heads, no side-by-side text columns. This overrides the skill's "vary composition" rule for this owner.

### No floating cards, even in How it works (2026-11-01)
Verdict: "no flaoting cards lie them,, keep teh layout clean but visually rich..."
Trigger: How it works step 3 scene: a white rounded card floating over the result photo with Download / Generate Video / Add to Memory Book rows (and its text wrapping inside the pills); the same floating-card pattern on the upload list and the restoring-progress card.
Rule: no floating UI cards over or beside photos anywhere on the homepage. Richness comes from the real photos, motion (wipes, clips) and a clean grid; the explaining goes in the text under the visual. Small Before/After or style-name tags on an image are the only overlays. UI may appear only docked inside a full product frame (the hero workspace).

### Invented features in the product mockups (2026-11-01)
Verdict: "visually rich didnt mean you will also do this type of BS. in the anme of visually rich.. it added things which are not offered my our saas at all,, and it confuses users and reduces trust too."
Trigger: hero Restore panel with repair toggles (Rejoin tears & cracks, Lift water stains, Sharpen faces, Keep film grain) and "Found in this print" counts; Showcase "Found in this print" checklist (Motion blur removed / Face detail rebuilt / Skin texture kept); Photo animation card with Intensity and Length sliders and an "Animate photo" button; also colorize decade/palette sliders, portrait backdrop toggles, JPG/MP4 download options and a "Keep the original too" toggle that the app does not have.
Rule: every control, option, number and label drawn in a mockup must exist in the real app. Check the dashboard code before drawing it (restore: up to 5 photos, crop, "Preserve original colors", compare slider, PNG download, add to Memory Book; animate: the 9 named presets, no sliders). When the real UI is sparse, show less UI and more photograph.

### Floating cards, tabs everywhere and wrong assets after How it works (2026-11-01)
Verdict: "in hero and how it works its kind of in right direction,, but after that it fuck up... wrong assets, wrong layout... not good... unnecessary floating elements and tabs here and there... didint take care of layout,, how a premium layout looks like..."
Trigger: Showcase bento with a damage tab bar floating on the photo, a floating checklist card, a face-crop cell whose "Original/Restored" labels collided with its heading, and a grain cell with an empty gap under it and a war-film still (restored-film-grain.webp) as its image; Photo animation stage with two floating cards and a floating status pill; Nostalgic Hug with floating photo cards and dashed connectors around the video.
Rule: one selector per page at most (the hero's). Nothing floats over a photo except its own Before/After labels. Cells are sized to their content with no dead space, and nothing overlaps. Only family photos from the product's own results; look at every image before using it. Premium = a strict grid, big real imagery, generous whitespace, short type.

### How it works cards need body text (2026-11-01)
Verdict: "how it works card might have deascrption text also,, for better seo... you just used h2s with extended words only..."
Trigger: step cards with only a two-tone heading ("Upload from anywhere a scan, a phone photo, an old file") and no paragraph.
Rule: every card and step gets a short heading plus a real descriptive paragraph (two sentences, plain words people search for). Two-tone headings alone are not content.

### Hero and How it works are on the right track (2026-11-01)
Verdict: "in hero and how it works its kind of in right direction"
Trigger: centred hero over the tabbed BringBack workspace; How it works as three equal cards, each a composed scene from the app.
Rule: keep these structures. Fix their honesty and copy, don't redesign them.

### Too basic, not visually rich (2026-11-01)
Verdict: "you are gooing in wrong direction. everyhthing feels too basic... not premium or visually rich"
Trigger: sections built as centred heading + a photo (or 2x2 photos, or 3 photos) + plain captions. Nothing layered: no product interface, no composed scenes, no depth or detail to explore.
Rule: every section needs a composed, detailed visual: BringBack's own interface built in HTML with real-shaped data (tool panels, settings, credit counts, file names, dates), layered with the real photos, floating UI pieces and bento cells of different sizes. A photo with a caption is never enough on its own. Reference level: promptwatch.com product sections.

### Tabbed how-it-works with a mock upload form (2026-11-01)
Verdict: "in the current layout , the how it works section looks worst"
Trigger: a grey plate split into a step list (only the active step expanded, the others as faint titles, a progress line under it) and a stage showing a drawn upload form (dashed drop zone, filename, progress bar) over a dot grid. The left column was mostly empty space.
Rule: show the process with the real photos and real output, all steps visible at once, balanced columns. No drawn form mockups, no collapsed steps that hide the explanation.

### Centered hero only, under a floating nav (2026-11-01)
Verdict: "wiht a flaoting nav,.. this type of sections dont work... the centered layout is the only thing that will work. look at https://promptwatch.com/ hero.."
Trigger: split (left headline / right lead) hero compositions, offered again as an option.
Rule: the hero is centred under the floating nav. Reference for the hero feel: promptwatch.com. Take its structure and rhythm, never its content or colours.

### Left-aligned split hero with plain film plate (2026-11-01)
Verdict: "worst hero,, thsi patehitc thna old one,,, this is not what i want"
Trigger: hero rebuilt as a left-aligned two-tone h1 with lead + two CTAs in a right column, the brand film in a plain parchment plate below, and a small caption line ("The BringBack film, 0:57. Tap it for sound.") with a dotted proof list. It replaced a centred hero (badge, centred headline, CTAs, metric tiles, film on a dark dithered stage).
Rule: do not ship a quieter or more stripped hero than the previous one. The hero must feel more striking than what it replaces. Confirm the hero direction with the owner before rebuilding it again.

### Swapped colours and two-layer cards everywhere (2026-11-01)
Verdict: "it just updated the sections and layouts as it by just swaping colors and new two layer cards. but the ladning page still dont feel modern, premium, minimal and clean"
Trigger: the previous homepage pass: every section opened with the same pill badge + two-tone h2 + side paragraph, and every section wrapped its content in a grey plate holding white cards (metric tiles, trust tiles, step cards, benefit cards).
Rule: each section gets its own composition. The grey-plate + white-card sandwich is only for staging a real photo, video or running demo. Text is held by type and whitespace, not boxes. No pill badge on every section heading.

### Pricing cards are good (2026-11-01)
Verdict: "dont change the pricing cards..they are good"
Trigger: the three pricing cards in components/landing/Pricing.tsx (grey plate card, cognac border on the featured one, white credit inset with bar segments).
Rule: leave the pricing cards as they are. Restyle only around them (section head, trust row).

### Owner's design system overrides the seed palette ban (2026-11-01)
Verdict: the owner wrote their own system in design.md (oa-design, Archival Heritage edition): Open Runde, weights ≤ 500, cognac #cd6928 as the single accent, parchment grey #f7f6f3 plates, squircle surfaces, pill controls, no blue/purple/pink.
Trigger: the seed's "tasteful-AI look" entry bans a terracotta/orange accent.
Rule: the owner's palette stands. Keep the parts of the seed that still apply: no editorial italic serif, no mono uppercase kickers everywhere, no cream paper page (the page stays white).

## Seed — Looks

### The tasteful-AI look (seed)
Verdict: "why do you always build sites in Claude style"
Trigger: warm cream paper, editorial italic serif headings, a terracotta or orange accent, mono uppercase kickers everywhere.
Rule: never this kit. If the product is warm or crafted, find its own warmth from its world.

### Purple (seed)
Verdict: violet "looks very bad"; the owner "hates purple".
Trigger: a `#6c4dff` accent; gradients that pass through violet.
Rule: no violet or purple accents, gradients or tinted backgrounds. Pick a signal colour that means something in the concept.

### Cards everywhere (seed)
Verdict: "pathetic, noob work"
Trigger: cards everywhere, drop shadows, chips on every label, a card nested in a card, coloured icons (blue checks, green shield, amber callout).
Rule: typography and whitespace do the work. Hairlines instead of boxes, one solid button where an action is needed, and an element only when it earns its place.

### Stark minimal (seed)
Verdict: "more pathetic"
Trigger: everything stripped to black and white hairlines, no brand colour, no surfaces.
Rule: clean means decluttering *inside* a real identity, not removing the identity.

### Toy props (seed)
Verdict: reads as "a kid's playground"
Trigger: skeuomorphic printers, rubber stamps, X-ray films, a crowd of eyes.
Rule: maturity comes from typography and motion. Take a reference's vision and motion quality, never its props.

### Flat mascot (seed)
Verdict: "not so good"
Trigger: a geometric SVG blob with dot eyes as a character.
Rule: characters are illustrated with shading and detail, and rigged in code (breathing, blinking, leaning). Every pose must be reachable within a few seconds of a normal visit.

### Swapped poses (seed)
Verdict: "pathetic… I can clearly distinguish frames of different photos"
Trigger: a character acting through six separate still poses swapped in place.
Rule: an action needs in-between frames or continuous motion in code, never a slideshow of stills.

## Seed — Structure

### Explainer as hero (seed)
Verdict: "I haven't seen any landing page with this type of hero"
Trigger: a full-width playable cutaway diagram with stage tabs as the first section.
Rule: the hero is a headline, a promise, a CTA and one striking visual. The explainer goes in section two or three.

### Popups on a landing page (seed)
Verdict: "what do these popups even mean on a landing page"
Trigger: integration "blueprints", plan reviews, fake reports and tours opening in modals.
Rule: links go somewhere and demos run in place. A mobile nav menu is fine.

### Library look inside a page (seed)
Verdict: the component library was "everywhere"
Trigger: the hero phone, an editor, a versions card, the testimonial and the pricing card were all rebuilt from habit in one house component style (white panel, 1px ring, 36px pills, sliding segmented thumbs).
Rule: every mockup and control gets a visual language invented from this page's concept. Compare against your own past work and redesign whatever matches.

### Off-shape control (seed)
Verdict: "for pricing toggle... you used round pill... WTF"
Trigger: a round pill toggle on a square, cut-corner page, and two arrow buttons in different styles side by side.
Rule: one shape language, swept across every control. Paired buttons become one plate.

### Decoration that says nothing (seed)
Verdict: cut in an honest-opinion round
Trigger: a halftone photo band and a side column of event logs that had nothing to do with the product.
Rule: every section must say something about the product. If it only looks designed, cut it.

### Repeated blocks (seed)
Verdict: "the repeats weren't" fine
Trigger: one section repeating three covers at full width after a grid already showed them.
Rule: no section says what another already said.

## Seed — Motion

### Jitter on phones (seed)
Verdict: "vibrating too much… irritates", "I want smooth experience while scrolling"
Trigger:
- A wave whose speed was computed as time × a changing rate.
- A fixed element chasing a scrolling one from JS.
- UI placed only after hydration.
- Two animations for one landing.
- Lazy-loaded pose images.
- Reactions starting after the visitor had scrolled past.
Rule: follow `motion.md` to the letter, and check on a phone-sized viewport.

### Broken-looking transitions (seed)
Verdict: "page transitions are literally pathetic"
Trigger: 16 tiled CSS mask layers, 12px dither cells and a black veil on every load.
Rule: one canvas, 4px cells or smaller, paper-coloured, under 0.8s, never blocking the first paint.

### Effects as defaults (seed)
Verdict: "there are more effects and style for these things in the world... we don't have to use them every time"
Trigger: the same text morph, rolling numbers and morphing buttons on every page.
Rule: choose each page's effects from its concept, different from the last page's.

## Seed — Honesty

### Overclaiming (seed)
Verdict: "you hallucinated"
Trigger: reporting a check as proof when it covered less than claimed, and pitching an idea as a signature without evidence.
Rule: say only what was looked at. State each check's blind spots, and never call anything verified that you didn't see.

### Fake proof (seed)
Trigger: invented congratulations, round stats, testimonials from "Sarah Chen, TechCorp".
Rule: real proof verbatim, or specific realistic demo content in a template, or a marked placeholder for a real product.
