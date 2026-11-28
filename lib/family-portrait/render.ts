/**
 * How big and how carefully GPT Image draws the portrait. The fal presets come out at 1088x608 (16:9) or 1024x768
 * (4:3): fine for four people, but eight faces in 1088x608 are about 60 to 80 pixels tall, too small for a likeness.
 * Bigger groups get about 2.4 megapixels at high quality, so each face keeps roughly twice the pixels across.
 */

export type PortraitAspectRatio = "1:1" | "3:4" | "4:3" | "16:9"

/** From this many people and pets together, the portrait is drawn large and at high quality. */
export const LARGE_GROUP_FROM = 5

const PRESET_SIZE: Record<PortraitAspectRatio, string> = {
  "1:1": "square_hd",
  "3:4": "portrait_4_3",
  "4:3": "landscape_4_3",
  "16:9": "landscape_16_9",
}

/** About 2.4 megapixels each, sides in multiples of 16 as GPT Image requires. */
const LARGE_SIZE: Record<PortraitAspectRatio, { width: number; height: number }> = {
  "1:1": { width: 1536, height: 1536 },
  "3:4": { width: 1344, height: 1792 },
  "4:3": { width: 1792, height: 1344 },
  "16:9": { width: 2048, height: 1152 },
}

export const PORTRAIT_ASPECT_RATIOS = Object.keys(PRESET_SIZE) as PortraitAspectRatio[]

export function isPortraitAspectRatio(value: unknown): value is PortraitAspectRatio {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(PRESET_SIZE, value)
}

export function renderSettings(subjects: number, aspectRatio: PortraitAspectRatio) {
  return subjects >= LARGE_GROUP_FROM
    ? { image_size: LARGE_SIZE[aspectRatio], quality: "high" as const }
    : { image_size: PRESET_SIZE[aspectRatio], quality: "medium" as const }
}
