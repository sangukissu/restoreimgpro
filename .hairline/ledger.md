# Ledger

Every page built in this project. Before choosing a concept or system, read this and make the new page differ on each line, or write in the brief why it shares one.

### Christmas memorial, restore gift and blog — on the homepage system (2026-11-09)
- Product: seasonal SEO pages and the WordPress-fed blog
- Concept: shared on purpose with Homepage v4 (the owner asked for one system): the seam between before and after
- Hero: centred head, primary action, large slider. Blog posts: centred head over one plate-framed image
- Signal colour / page: cognac for actions only, white page, parchment plates
- Type: Open Runde 500. Articles 18px at 1.72 line height in one reading column
- Shape language: squircle plates, inset visuals, pill controls
- Signature mechanics: sliders on every before/after; tool CTAs placed between article sections by topic; sticky contents and tool rail on desktop
- Product UI style: new AI-made example photos, labelled as examples on the page

### Dashboard v1 — one workspace kit (2026-11-01)
- Product: the signed-in app (Restore, Family portrait, Add a person, Remove a person, Animate, Nostalgic Hug, My Media)
- Concept: one workspace for every tool, mirroring the homepage hero the owner liked: canvas left, numbered steps right, one cost-labelled action
- Navigation: no sidebar, no home page; /dashboard opens Restore. Tool switcher = pill bar on desktop, 3 × 2 grid on phones (never scrolls). Bottom dock: Home, My Media, credits, account panel
- Kit: components/workspace/kit.tsx (Workspace, DropZone from Hairline UI, ToolHeader, Step, Choice, ActionBar, Working, PhotoTile, CanvasCompare with the owner's Compare slider)
- Signal colour: cognac only on the button that spends credits and the placement marker
- Working states: components/workspace/stage.tsx, one scene per tool (restore seam sweep, portrait prints gathering, person gliding into the photo, painted area shimmering, portrait moving over a timeline, two prints meeting), title and clock only
- Kept out: icon-in-a-square tiles, landing-style cards and images, collapsed wizard steps, sideways-scrolling tabs, spinning demo buttons, percentage and phase-name loaders

### Homepage v4 — "The seam", one system (2026-11-01)
- Product: restores, reunites and animates old family photos; pay-once credits
- Concept: unchanged from v3 (the seam between then and now), now carried by one uniform card system
- Hero: centred head over the tabbed BringBack workspace; panel shows only real controls
- Signal colour / page: cognac #cd6928 for the primary action and the restoring seam, white page, parchment #f7f6f3 plates
- Type: Open Runde 500, centred two-tone h2 in every section, h3 + paragraph in every card
- Shape language: squircle plates, inset squircle visuals, pill controls
- Signature mechanics: four draggable seams; prints fanning then restoring; preset clips playing in view; closing strip restoring print by print
- Effects used: clip-path wipes, CSS transitions, in-view video playback
- Product UI style: real photos and clips; the workspace frame is the only drawn UI

### Homepage v3 — "The seam between then and now" (2026-11-01)
- Product: restores, reunites and animates old family photos; pay-once credits
- Concept: every photo on the page has a seam where the damaged past meets the restored present; the visitor moves it
- Hero: left-aligned two-tone headline with lead + CTAs on the right, full-width brand film stage below, quiet proof line
- Signal colour / page: cognac #cd6928 = the primary action and the "restored" seam, on white #ffffff with parchment #f7f6f3 plates
- Type: Open Runde (500) throughout, tabular numerals for credits and timings
- Shape language: squircle surfaces, pill controls, owner's oa-design system
- Signature mechanics: draggable restoration seam with damage selector; auto-advancing three-step process with a filling seam; portrait animation gallery that plays in view; tool index with credit costs and hover previews; closing shoebox strip where prints restore one by one
- Effects used: clip-path wipes, CSS progress seams, in-view video playback
- Product UI style: real customer-style photos and real product video; no drawn mockups

### Homepage v2 — Gemini pass (before 2026-11-01, replaced)
- Concept: none; colour swap onto the old layout
- Hero: centred pill badge, two-tone h1, two CTAs, three metric tiles, film in a dark dithered plate
- Signal colour / page: cognac on white, parchment plates
- Signature mechanics: grey plate + white card wrapping every section; identical section headers
