/**
 * The movements "Animate a photo" offers, shared by the page and the API so the two never drift apart.
 *
 * The customer says who is in the photo (one person, two people, or three or more), and only the movements that suit
 * it are offered, in words written for it. Written after a six-person 1960s wedding photo came back with all six
 * breaking into the same wide grin at the same moment, teeth invented where mouths had been closed and faces redrawn
 * as someone else; "Smile + Look Around" turned all six heads toward profiles the photo never showed (27 Nov 2026,
 * rated down). So every movement is small, people in a group move at their own moments, mouths stay close to the
 * photo, and the face, hair and camera stay put: every pixel the model has to invent is a chance to change who
 * someone is. Re-made on 29 Nov: Gentle Smile kept all six faces; Warm Gaze still turned a row of six toward
 * profile, whatever the prompt said, so looking at each other is offered only for two people, whose faces are large
 * and for whom that glance is the point.
 * No server-only imports: the page lists these and the API sends them.
 */

/** Who is in the photo, as the customer says. */
export type PhotoPeople = "one" | "two" | "group"

export const PHOTO_PEOPLE: { id: PhotoPeople; label: string }[] = [
  { id: "one", label: "One person" },
  { id: "two", label: "Two people" },
  { id: "group", label: "Three or more" },
]

export interface AnimationPreset {
  id: string
  name: string
  description: string
  /** Who it is offered for. */
  offeredFor: PhotoPeople[]
  /** The words for one person. */
  one?: string
  /** The words for two people or more (each person, at their own moment). */
  many?: string
}

const ALL: PhotoPeople[] = ["one", "two", "group"]

export const ANIMATION_PRESETS: AnimationPreset[] = [
  {
    id: "gentle-smile",
    name: "Gentle Smile",
    description: "A warm smile that grows slowly",
    offeredFor: ALL,
    one: "The person's smile grows slightly warmer, slowly, and holds. Their mouth stays close to how it is in the photo, with no wide grin.",
    many: "Each person's smile grows slightly warmer, one at a time, and holds. Mouths stay close to how they are in the photo, with no wide grins. Between their moments everyone stays still, breathing gently.",
  },
  {
    id: "peaceful-presence",
    name: "Peaceful Presence",
    description: "Breathing, blinks and tiny shifts, as if they're really there",
    offeredFor: ALL,
    one: "The person shows only quiet signs of life: gentle breathing, a natural blink, a tiny shift of the shoulders.",
    many: "Everyone shows only quiet signs of life, each at their own moment: gentle breathing, natural blinks, tiny shifts of posture.",
  },
  {
    id: "soft-nod",
    name: "Soft Nod",
    description: "One slow, gentle nod",
    offeredFor: ALL,
    one: "The person gives one slow, small nod and blinks naturally, breathing gently.",
    many: "Each person gives one slow, small nod at their own moment, not together, breathing gently and blinking naturally.",
  },
  {
    id: "blink-tilt",
    name: "Subtle Blink + Head Tilt",
    description: "Natural blinks and a slight tilt of the head",
    offeredFor: ALL,
    one: "The person blinks naturally and tilts their head a few degrees, then settles.",
    many: "People blink naturally at their own moments, and one or two tilt their heads a few degrees, then settle.",
  },
  {
    id: "loving-recognition",
    name: "Loving Recognition",
    description: "Eyes soften, a hint of a smile",
    offeredFor: ALL,
    one: "The person's eyes soften as if they recognise someone they love, and a hint of a smile appears.",
    many: "One at a time, people's eyes soften as if they recognise someone they love, and a hint of a smile appears.",
  },
  {
    id: "warm-gaze",
    name: "Warm Gaze",
    description: "A warm glance at each other",
    offeredFor: ["two"],
    many: "The two people glance warmly at each other with soft smiles, then back, their eyes moving more than their heads.",
  },
  {
    id: "smile-look",
    name: "Smile + Look Around",
    description: "A light smile and a glance to the side",
    offeredFor: ["one"],
    one: "The person smiles slightly and glances to one side and back, their head turning only a few degrees, never to profile.",
  },
  {
    id: "smile-wave",
    name: "Smile + Wave",
    description: "A smile and a small, friendly wave",
    offeredFor: ["one"],
    one: "The person smiles a little more and raises one hand in a small, friendly wave, then lowers it, their face turning no more than slightly.",
  },
  {
    id: "serene-moment",
    name: "Gentle Talking",
    description: "A few quiet words, lips barely moving",
    offeredFor: ["one", "two"],
    one: "The person says a few quiet words to the camera, lips moving slightly, with small, natural expressions.",
    many: "The two people talk quietly to each other, lips moving slightly, with small, natural expressions.",
  },
]

/** Said after every movement: the likeness and the frame stay as they are. */
const KEEP = " Faces, features, hair and clothes stay exactly as in the photo, and the camera does not move."

/** What Kling must avoid, named after what went wrong (changed faces, grins, profiles, everyone moving at once). */
export const ANIMATION_NEGATIVE_PROMPT =
  "blur, distortion, low quality, changing faces, a different person, exaggerated expressions, wide grins, everyone moving in unison, heads turned to profile, morphing, camera movement, zoom"

export const presetsFor = (people: PhotoPeople) => ANIMATION_PRESETS.filter((p) => p.offeredFor.includes(people))

export const isPhotoPeople = (value: unknown): value is PhotoPeople => value === "one" || value === "two" || value === "group"

/**
 * The prompt for a movement and a photo, or null when that movement isn't offered for that photo. A tab opened before
 * this change sends no answer: it gets the words for several people when there are some, as gentle on one face.
 */
export function animationPrompt(presetId: string, people: PhotoPeople | null): string | null {
  const preset = ANIMATION_PRESETS.find((p) => p.id === presetId)
  if (!preset || (people && !preset.offeredFor.includes(people))) return null
  const words = people === "one" ? preset.one : people ? preset.many : preset.many ?? preset.one
  return words ? words + KEEP : null
}
