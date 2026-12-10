/**
 * Who is in each family portrait reference photo. Written by the photo check (one Gemini call, only for
 * customers with credits), then labelled and corrected by the customer in "Who's in it", then sent with the
 * generation request. If the check fails, the customer fills it in by hand, so the prompt never guesses.
 * No server-only imports here: the browser and the API both use these rules.
 */

import { MAX_PORTRAIT_SUBJECTS } from "./themes"
import { parseHeadBox, type HeadBox } from "./close-up"

/** Roles a customer can give a person. They go into the prompt as the customer's own words. */
export const PERSON_ROLES = [
  "Mom",
  "Dad",
  "Grandma",
  "Grandpa",
  "Daughter",
  "Son",
  "Baby",
  "Sister",
  "Brother",
  "Aunt",
  "Uncle",
  "Partner",
  "Friend",
] as const
export type PersonRole = (typeof PERSON_ROLES)[number]

/** Couples the prompt can safely pose together, because the roles say so. */
const COUPLES: [PersonRole, PersonRole][] = [
  ["Mom", "Dad"],
  ["Grandma", "Grandpa"],
  ["Aunt", "Uncle"],
]

export interface CastPerson {
  /** Same id in two photos means the check thinks it's the same person. Customer-added people start with "M". */
  id: string
  /** Short label of plainly visible details from the check, e.g. "a person with a dark beard". Empty if added by hand. */
  who: string
  role?: PersonRole
  sunglasses: boolean
  /** Face is small, blurry or partly hidden. */
  unclear: boolean
  /** The customer added this person; the check didn't find them. */
  added?: boolean
  /** The check thinks this person might also be in that photo (1-based). Only a hint: never merged automatically. */
  maybeSameAs?: number
  /** Where the check saw their head, for a closer view when they are small in the photo. */
  head?: HeadBox
  /**
   * Other photos (1-based) whose person the check thinks looks so much like this one that GPT could mix up their
   * faces: an aunt and a grandmother with the same glasses and short dark hair. The prompt names them together.
   */
  looksLike?: number[]
  /**
   * The check sees a baby too young to sit up or hold up their own head. The prompt has an adult cradle them the way
   * they lie in their photo instead of posing them upright facing the camera, which propped a sleeping newborn up
   * between her parents and invented her open eyes and a laugh (28 Nov 2026, "looks fake"). The role "Baby" alone
   * doesn't decide it: customers give it to toddlers too.
   */
  infant?: boolean
  /**
   * Which side of their photo their face is turned or their head tilted toward, as you look at it; missing if they
   * face the camera. The prompt places them on the other side of the group, so the angle GPT keeps turns inward.
   */
  facing?: "left" | "right"
  /**
   * Roughly how old a child looks, in years. Only for someone the check labels a child or a baby: the prompt uses it
   * to say how tall they are next to an adult. Adults never get an age, which makes GPT redraw them older or younger.
   */
  age?: number
}

export interface CastPhoto {
  /** Every face in the photo, background strangers included. */
  faces: number
  /** The people to include from this photo. From the check left to right, then anyone the customer added. */
  people: CastPerson[]
  pets: string[]
  /** The customer said this photo's people are not the same as a look-alike in another photo. */
  distinct?: boolean
  /** An old print or a scan of one: GPT invented freckles from its printed dots and sharpened or smoothed the face. */
  oldPrint?: boolean
}

const keyFor = (photoIndex: number, photo: CastPhoto, person: CastPerson) =>
  photo.distinct || person.added ? `${photoIndex}:${person.id}` : person.id

/** Earlier photo number (1-based) holding the same person, if this photo only repeats someone. */
export function repeatsPhoto(photos: CastPhoto[], index: number): number | null {
  const photo = photos[index]
  if (!photo || photo.distinct || photo.people.length === 0 || photo.people.some((p) => p.added)) return null
  for (let i = 0; i < index; i++) {
    const earlier = photos[i]
    if (photo.people.every((p) => earlier.people.some((e) => keyFor(i, earlier, e) === keyFor(index, photo, p)))) return i + 1
  }
  return null
}

/** People and pets in the finished portrait: each person once, even if they are in two photos. */
export function castTotals(photos: CastPhoto[]): { people: number; pets: number } {
  const seen = new Set<string>()
  let pets = 0
  photos.forEach((photo, index) => {
    pets += photo.pets.length
    for (const person of photo.people) seen.add(keyFor(index, photo, person))
  })
  return { people: seen.size, pets }
}

/** Couples among the labelled roles, e.g. [["Mom","Dad"]]. Only these may be posed as a couple. */
export function labelledCouples(photos: CastPhoto[]): [PersonRole, PersonRole][] {
  const roles = new Set(photos.flatMap((photo) => photo.people.map((p) => p.role).filter(Boolean)))
  return COUPLES.filter(([a, b]) => roles.has(a) && roles.has(b))
}

const cleanText = (value: unknown, max: number) =>
  typeof value === "string" ? value.replace(/[\r\n"`<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : ""

/**
 * Removes age guesses from a label ("about 45", "in her 60s", "elderly", "middle-aged"). The label goes into the
 * image prompt, and a wrong age there makes GPT redraw the person older or younger. Boy, girl and baby stay.
 */
export function stripAgeWords(label: string): string {
  return label
    .replace(/\b(?:in|into)\s+(?:his|her|their)\s+(?:early\s+|mid\s+|late\s+)?\d+\s*'?s\b/gi, " ")
    .replace(/\b(?:about|around|aged|approximately|roughly|maybe|age)?\s*\d+\s*(?:-|\s)?(?:years?(?:\s*|-)old|yrs?|y\/?o|s)?\b/gi, " ")
    .replace(/\b(?:elderly|older|old|young|younger|teenage|teen|middle-aged|senior|adult|mature)\b/gi, " ")
    .replace(/\s+,/g, ",")
    .replace(/\b(a|an)\s+(?=[aeiou])/gi, (m, art) => (art.toLowerCase() === "a" ? `${art === "A" ? "An" : "an"} ` : m))
    .replace(/\b(an)\s+(?=[^aeiou\s])/gi, (_m, art) => (art === "An" ? "A " : "a "))
    .replace(/\s+/g, " ")
    .trim()
}

const clampInt = (value: unknown, min: number, max: number) => {
  const n = Math.round(Number(value))
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min
}

const isRole = (value: unknown): value is PersonRole => typeof value === "string" && (PERSON_ROLES as readonly string[]).includes(value)

/** An empty entry for each photo, for the customer to fill in when the check couldn't. */
export function emptyCast(photoCount: number): CastPhoto[] {
  return Array.from({ length: photoCount }, () => ({ faces: 0, people: [], pets: [] }))
}

/**
 * Reads a cast from untrusted JSON (the Gemini answer, or the browser's request). Returns null unless it has
 * exactly one entry per photo. Descriptions are trimmed and stripped, since they go into the image prompt.
 */
export function parseCast(raw: unknown, photoCount: number): CastPhoto[] | null {
  if (!Array.isArray(raw) || raw.length !== photoCount) return null
  return raw.map((entry: any, photoIndex: number) => {
    const people: CastPerson[] = (Array.isArray(entry?.people) ? entry.people : [])
      .slice(0, MAX_PORTRAIT_SUBJECTS * 2)
      .map((p: any) => {
        const label = cleanText(p?.who, 140)
        const person: CastPerson = {
          id: cleanText(p?.id, 4).toUpperCase(),
          // If stripping ages leaves nothing, keep the person with a neutral label rather than dropping them.
          who: label ? stripAgeWords(label) || "a person" : "",
          sunglasses: p?.sunglasses === true,
          unclear: p?.unclear === true,
        }
        if (isRole(p?.role)) person.role = p.role
        if (p?.added === true) person.added = true
        const same = Number(p?.maybeSameAs)
        if (Number.isInteger(same) && same >= 1 && same <= photoCount) person.maybeSameAs = same
        const head = parseHeadBox(p?.head)
        if (head) person.head = head
        const alike = Array.isArray(p?.looksLike)
          ? [...new Set<number>(p.looksLike.map(Number))].filter((n) => Number.isInteger(n) && n >= 1 && n <= photoCount && n !== photoIndex + 1).slice(0, 3)
          : []
        if (alike.length) person.looksLike = alike
        if (p?.infant === true) person.infant = true
        if (p?.facing === "left" || p?.facing === "right") person.facing = p.facing
        const age = Number(p?.age)
        if (Number.isInteger(age) && age >= 1 && age <= 17 && /^an? (child|baby)\b/i.test(person.who)) person.age = age
        return person
      })
      // A person needs an id and something to call them by: the check's label, a role, or "added by hand".
      .filter((p: CastPerson) => p.id && (p.who || p.role || p.added))
    const pets = (Array.isArray(entry?.pets) ? entry.pets : []).slice(0, 5).map((p: unknown) => cleanText(p, 80)).filter(Boolean)
    const photo: CastPhoto = { faces: Math.max(clampInt(entry?.faces, 0, 99), people.length), people, pets }
    if (entry?.distinct === true) photo.distinct = true
    if (entry?.oldPrint === true) photo.oldPrint = true
    return photo
  })
}
