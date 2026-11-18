/**
 * Who is in each family portrait reference photo. Written by the photo check (one Gemini call, only for
 * customers with credits), adjusted by the customer in "Who's in it", then sent with the generation request.
 * No server-only imports here: the browser and the API both use these rules.
 */

import { MAX_PORTRAIT_SUBJECTS } from "./themes"

export interface CastPerson {
  /** Same letter in two photos means the check thinks it's the same person. */
  id: string
  /** Short label of plainly visible details, e.g. "a man with a dark beard and a black cap". Never an age. */
  who: string
  sunglasses: boolean
  /** Face is small, blurry or partly hidden. */
  unclear: boolean
}

export interface CastPhoto {
  /** Every face in the photo, background strangers included. */
  faces: number
  /** The people the photo is clearly of, left to right. */
  people: CastPerson[]
  pets: string[]
  /** The customer's own count for this photo, from +/– or "It's a person". Overrides `people` for the total. */
  peopleOverride?: number
  /** The customer said this photo's people are not the same as a look-alike in another photo. */
  distinct?: boolean
}

const keyFor = (photoIndex: number, photo: CastPhoto, person: CastPerson) =>
  photo.distinct ? `${photoIndex}:${person.id}` : person.id

/** Earlier photo number (1-based) holding the same person, if this photo only repeats someone. */
export function repeatsPhoto(photos: CastPhoto[], index: number): number | null {
  const photo = photos[index]
  if (!photo || photo.distinct || typeof photo.peopleOverride === "number" || photo.people.length === 0) return null
  for (let i = 0; i < index; i++) {
    const earlier = photos[i]
    if (typeof earlier.peopleOverride === "number") continue
    if (photo.people.every((p) => earlier.people.some((e) => keyFor(i, earlier, e) === keyFor(index, photo, p)))) return i + 1
  }
  return null
}

/** People and pets in the finished portrait: each person once, even if they are in two photos. */
export function castTotals(photos: CastPhoto[]): { people: number; pets: number } {
  const seen = new Set<string>()
  let people = 0
  let pets = 0
  photos.forEach((photo, index) => {
    pets += photo.pets.length
    if (typeof photo.peopleOverride === "number") {
      people += photo.peopleOverride
      return
    }
    for (const person of photo.people) {
      const key = keyFor(index, photo, person)
      if (!seen.has(key)) {
        seen.add(key)
        people += 1
      }
    }
  })
  return { people, pets }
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

/**
 * Reads a cast from untrusted JSON (the Gemini answer, or the browser's request). Returns null unless it has
 * exactly one entry per photo. Descriptions are trimmed and stripped, since they go into the image prompt.
 */
export function parseCast(raw: unknown, photoCount: number): CastPhoto[] | null {
  if (!Array.isArray(raw) || raw.length !== photoCount) return null
  return raw.map((entry: any) => {
    const people: CastPerson[] = (Array.isArray(entry?.people) ? entry.people : [])
      .slice(0, MAX_PORTRAIT_SUBJECTS * 2)
      .map((p: any) => ({
        id: cleanText(p?.id, 4).toUpperCase(),
        // If stripping ages leaves nothing, keep the person with a neutral label rather than dropping them.
        who: cleanText(p?.who, 120) ? stripAgeWords(cleanText(p?.who, 120)) || "a person" : "",
        sunglasses: p?.sunglasses === true,
        unclear: p?.unclear === true,
      }))
      .filter((p: CastPerson) => p.id && p.who)
    const pets = (Array.isArray(entry?.pets) ? entry.pets : []).slice(0, 5).map((p: unknown) => cleanText(p, 80)).filter(Boolean)
    const photo: CastPhoto = { faces: Math.max(clampInt(entry?.faces, 0, 99), people.length), people, pets }
    if (entry?.peopleOverride !== undefined && entry?.peopleOverride !== null) {
      photo.peopleOverride = clampInt(entry.peopleOverride, 0, MAX_PORTRAIT_SUBJECTS)
    }
    if (entry?.distinct === true) photo.distinct = true
    return photo
  })
}
