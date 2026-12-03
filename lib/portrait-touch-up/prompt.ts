import type { HeadBox } from "@/lib/family-portrait/close-up"
import { LOOK_DETAILS, type LookDetailId } from "./shared"

/**
 * The GPT Image 2.6 edit prompt for a touch-up. It follows the prompt from the 3 Dec 2026 test word for word where it
 * can: that one redrew the two marked faces, kept the other four people in place, and removed every mark. Image 1 is
 * the portrait with the marks the page drew; Image 2 onward are the marked people's own photos, one each, in order.
 */

export type PromptTarget = {
  head: HeadBox
  /** A plain label from the head finder ("a person with long wavy hair and a scarf"), if there is one. */
  who: string | null
  details: LookDetailId[]
  note: string | null
  /** Their photo shows other people too, and the page circled them in it. */
  markedInPhoto: boolean
}

function where(head: HeadBox): string {
  const centre = (head[1] + head[3]) / 2
  return centre < 380 ? "on the left" : centre > 620 ? "on the right" : "in the middle"
}

function lookPhrase(target: PromptTarget): string {
  const parts = target.details.map((id) => LOOK_DETAILS.find((d) => d.id === id)?.phrase).filter(Boolean) as string[]
  if (target.note) parts.push(target.note)
  return parts.length ? ` This person ${parts.join(", and ")}.` : ""
}

export function touchUpPrompt(targets: PromptTarget[]): string {
  const one = targets.length === 1
  const lines = targets.map((target, i) => {
    const image = i + 2
    const label = target.who ? ` (${target.who})` : ""
    const inPhoto = target.markedInPhoto ? ", the one circled in red in that photo" : ""
    return `- The person circled ${where(target.head)} and marked "Image ${image}"${label} must be exactly the person in Image ${image}${inPhoto}: their own face shape, eyes, eyebrows, nose, mouth, smile and skin, as recognisable as in their photo.${lookPhrase(target)}`
  })
  const hairNoted = targets.some((t) => t.details.some((d) => d.endsWith("_hair")) || /\bhair\b/i.test(t.note ?? ""))
  return [
    `Image 1 is a finished family portrait with red marks drawn on it. The red circle${one ? " shows one face" : `s show ${targets.length} faces`} that came out wrong; everything else in the portrait is right.`,
    "",
    `Fix only ${one ? "that face" : `those ${targets.length} faces`}:`,
    ...lines,
    "",
    `Keep everything else in Image 1 exactly as it is: the other people and their faces, every person's ${hairNoted ? "hair (except as noted above), " : "hair, "}clothes, pose and position, the lighting, colours, background and framing. Keep each fixed face at the same size, angle and position, so it still fits the head and hair around it.`,
    "",
    "Then remove every red circle, arrow and label completely, restoring what was underneath them, so the result is a clean photograph with no marks.",
  ].join("\n")
}
