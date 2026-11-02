# BringBack homepage: design brief

(Kept here rather than as `DESIGN.md` beside the page: the repo root already has the owner's `design.md`, and Windows treats the two names as the same file.)

## Facts
- Does: repairs torn, faded and water-damaged family photos, joins relatives who were never photographed together, and adds gentle motion to old faces.
- For: the family member holding the shoebox; "I want to see grandma's face properly again", without learning Photoshop or paying a studio $50–200 a print.
- Proof: real before/after pairs and product videos in `/public`; owner's own line "3,100+ family archives restored". No quotes used (none supplied).
- Deal: pay-once credit packs ($4.99 / $9.99 / $21.99), credits never expire; primary action: "Restore a photo" → `/old-photo-restoration`.

## Concept
**The seam between then and now.** Every photo on the page has a line where the damaged past meets the restored present, and the visitor can move it.

Candidates considered:
- Darkroom tray: images develop as you scroll. Pretty, but passive and close to the "film develops" pattern.
- Shoebox: sections are prints pulled from a box. Reads as props.
- The seam (chosen): it is literally the product's proof, it can drive four different mechanics, and the owner's single cognac accent gets one meaning.

What the visitor does: drags the seam on their choice of damage, picks a motion style, hovers a tool to see its result.

## System
- Colour: page #ffffff, plates #f7f6f3, ink #262422; cognac #cd6928 = the primary action, and the seam/progress that means "restored".
- Type: Open Runde 500 (owner's system), h1 60, h2 36, tabular numerals for credits and times.
- Shape: squircle surfaces, pill controls (owner's system).
- Imagery: owner's real photo pairs and product videos only. The Unsplash stock images from v2 are cut.

## Section map (v5, 2026-11-01: one system after the owner's "every section follows a different layout" verdict)
System: every section = centred head (eyebrow, two-tone h2, lead) → plate cards (inset visual, optional number, h3, real paragraph) → one centred exit line + quiet link. Only the number of cards per row changes. The hero keeps its tabbed workspace (the page's only selector). No floating cards; Before/After and style-name tags are the only overlays. Every control drawn in the hero workspace exists in the app.

| Section | Proves | Cards | Mechanic |
| --- | --- | --- | --- |
| Hero | what it is, one click to start | workspace frame | tool tabs switch canvas + real settings panel |
| How it works | three steps, no skills | 3 up | one photo throughout: the B&W family print tops the stack, restores under the seam, then plays as the Smile + Wave clip |
| Restoration | it handles your damage | 2 up × 2 | the owner's Compare slider (components/ui/compare.tsx) in each card, mounted in view so its intro sweep is seen |
| Family portrait | relatives can share one portrait | 1 wide | 2×2 inputs beside the result (a real memorial case) |
| Photo animation | faces move naturally | 1 wide | five real preset clips play only in view |
| Nostalgic Hug | one more embrace | 1 wide + 3 up | real video, click-to-load |
| Principles | we keep the original honest | 2 up × 2 | Compare on a face; B&W vs colour pair; Compare on a badly faded print; My Media grid |
| Every tool | every tool has a known cost | 4 up × 2 | linked cards with credit cost |
| Pricing | the deal | owner's cards, unchanged | — |
| FAQ | doubts answered | plate rows | accordion; same text published as FAQPage data |
| Closing | the shoebox can come back | one rounded plate | head, two actions, five prints restoring one after another |

## Motion
Big moments: showcase seam, how-it-works auto-advance, closing strip sweep. Loops: how-it-works advance and video tiles run only in view and hold on hover. Reduced motion: no auto-advance, closing strip shows restored prints, videos stay on posters.

## Kept out on purpose
- Pill badge + cognac dot above every heading.
- Metric tiles and trust tiles in white-card sandwiches.
- Icon-in-a-tinted-square on every feature.
- Unsplash stock portraits standing in for product output.
- Dark dithered glow behind the hero film.

## Checked / not checked (2026-11-01)
Checked: desktop 1440 and phone 390 screenshots of every section; no horizontal overflow; seam drag, arrow keys and FAQ toggle in headless Chromium; all five animation clips play in view; FAQPage JSON-LD has the same 9 questions as the page; no page errors (two 403s are the analytics beacon refusing localhost).
Not checked: dark-mode rendering of the new sections; motion smoothness on a real mid-range phone (stills only); reduced-motion pass by eye; real touch-drag on a phone.
