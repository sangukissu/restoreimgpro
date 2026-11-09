import type { Collection } from "./types"

/** Every card's public name and description. Plain data, so the server can show it to search engines. */
export type CatalogEntry = { id: string; name: string; blurb: string; collection: Collection }

export const CARD_CATALOG: CatalogEntry[] = [
  {
    id: "par-avion",
    name: "Par Avion",
    blurb: "A stamp from home, postmarked for whoever couldn't be there.",
    collection: "Memories",
  },
  {
    id: "slide-night",
    name: "Slide Night",
    blurb: "The projector comes out. Your family, in a cardboard slide mount.",
    collection: "Memories",
  },
  {
    id: "on-the-line",
    name: "On the Line",
    blurb: "Three prints, pegged up under the fairy lights.",
    collection: "Memories",
  },
  {
    id: "family-gazette",
    name: "The Family Gazette",
    blurb: "Your year, reported on the front page.",
    collection: "Memories",
  },
  {
    id: "julekort",
    name: "Julekort",
    blurb: "A two-colour Norwegian block print, knitwear and all.",
    collection: "Printmaking",
  },
  {
    id: "atomic-noel",
    name: "Atomic Noël",
    blurb: "1957. A tinsel tree and a very good sofa.",
    collection: "Printmaking",
  },
  {
    id: "rose-window",
    name: "Rose Window",
    blurb: "Your family, set in leaded glass and lit from behind.",
    collection: "Printmaking",
  },
  {
    id: "holly-gilt",
    name: "Holly & Gilt",
    blurb: "An engraved Victorian wreath, with real weight to it.",
    collection: "Printmaking",
  },
  {
    id: "grand-hotel",
    name: "Grand Hotel",
    blurb: "Gilded Art Deco, for a family that dresses for dinner.",
    collection: "Printmaking",
  },
  {
    id: "the-24th-door",
    name: "The 24th Door",
    blurb: "An advent calendar, open at the only door that matters.",
    collection: "Close to home",
  },
  {
    id: "all-on-one-tree",
    name: "All on One Tree",
    blurb: "One photo of each person, up to eight, all on the same tree.",
    collection: "Close to home",
  },
  {
    id: "parol",
    name: "Parol",
    blurb: "The star lantern that lights up Manila and every porch in Kerala.",
    collection: "Close to home",
  },
  {
    id: "southern-summer",
    name: "Southern Summer",
    blurb: "For everyone having Christmas lunch in a swimsuit.",
    collection: "Close to home",
  },
  {
    id: "one-candle",
    name: "One Candle",
    blurb: "A quiet card, for a Christmas when someone is missed.",
    collection: "Close to home",
  },
  {
    id: "north-light",
    name: "North Light",
    blurb: "Aurora over a silent forest, and all of you beneath it.",
    collection: "Modern",
  },
  {
    id: "big-noel",
    name: "Big Noël",
    blurb: "One word, one photograph. Nothing to get in the way.",
    collection: "Modern",
  },
  {
    id: "two-inks",
    name: "Two Inks",
    blurb: "Risograph on uncoated stock, slightly and deliberately off-register.",
    collection: "Modern",
  },
]

export function catalogEntry(id: string): CatalogEntry {
  const entry = CARD_CATALOG.find((item) => item.id === id)
  if (!entry) throw new Error(`Unknown card: ${id}`)
  return entry
}

/** A rendered preview of each card, with the sample family, used wherever drawing it live isn't needed. */
export const cardPreviewSrc = (id: string) => `/christmas-cards/${id}.webp`
