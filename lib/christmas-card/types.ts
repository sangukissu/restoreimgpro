import type { ComponentType } from "react"

/** A card is drawn at 300 pixels per inch: 5×7 inches plus a 1/8 inch printer's bleed on every edge. */
export const CARD_W = 1575
export const CARD_H = 2175
export const CARD_BLEED = 37.5
/** Keep faces and words at least this far from the outer edge, so a printer's trim can't touch them. */
export const CARD_SAFE = 135

export type Palette = {
  name: string
  bg: string
  ink: string
  accent: string
  accent2: string
  soft: string
  gold: string
  /** Words sitting straight on a dark background. */
  contrastInk?: string
  /** Lower end of a sky gradient. */
  soft2?: string
  sand?: string
  deep?: string
}

export type Fields = Record<string, string>

export type Treatment = "natural" | "warm" | "mono" | "sepia" | "faded" | "print"

export type PhotoSlot = { label: string; windowWidth: number; optional?: boolean }

export type FieldDef = { key: string; label: string; multiline?: boolean; maxLength?: number; placeholder?: string }

export type DesignProps = { p: Palette; f: Fields; photoCount: number }

export type BackPattern = "stars" | "pines" | "airmail" | "fans" | "holly" | "snow" | "film" | "waves" | "rules"

export type Collection = "Memories" | "Printmaking" | "Close to home" | "Modern"

export type CardDesign = {
  id: string
  name: string
  blurb: string
  collection: Collection
  photos: PhotoSlot[]
  fields: FieldDef[]
  defaults: Fields
  palettes: Palette[]
  treatment: Treatment
  /** The two colours of this design's own printed look, when it has one. */
  printInk?: (p: Palette) => { style: "halftone" | "duotone"; dark: string; light: string }
  backPattern: BackPattern
  Front: ComponentType<DesignProps>
}

export type PhotoRegion = { sx: number; sy: number; sw: number; sh: number }

export type CardPhoto = {
  url: string
  width: number
  height: number
  zoom: number
  x: number
  y: number
  /** For print files: cuts exactly the part of the original that shows, at exactly the pixels it will fill. */
  render?: (region: PhotoRegion, width: number, height: number) => string
}
