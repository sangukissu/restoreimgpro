/**
 * Portrait touch-ups: the rules the touch-up page and its API share. No server-only imports.
 *
 * A customer whose family portrait has someone who doesn't look like themselves marks that person, picks their own
 * photo, and GPT redraws only that face (lib/portrait-touch-up/prompt.ts). The server then pastes the redrawn head back
 * onto the original (paste-back.ts), so nobody else in the portrait can change.
 *
 * Customer-facing copy says "touch-up", never "fix", and it is never advertised: on a pricing page it would read as
 * "the tool fails" (owner, 3 Dec 2026). Free touch-ups come with each purchase (see touch_ups_left in
 * supabase/migrations/20261203c_portrait_touch_ups.sql); when they run out the chat can only send the case to the team.
 */

import type { HeadBox } from "@/lib/family-portrait/close-up"

/** People one touch-up can redraw at once. More makes the prompt long and every face a little worse. */
export const MAX_TOUCH_UP_PEOPLE = 3
/** Longest typed message or note. */
export const MAX_TOUCH_UP_TEXT = 200
/** Typed messages a customer can send in a day (each one is a small Gemini call). */
export const DAILY_TYPED_LIMIT = 30
/** Send-to-team requests a customer can have open at once. */
export const MAX_OPEN_TEAM_REQUESTS = 3
/** The colour of the marks the page draws. GPT is told to remove them; paste-back checks it did. */
export const MARK_RGB: [number, number, number] = [235, 20, 20]

/** What the customer says is wrong, from a button or sorted out of what they typed. */
export type TouchUpTopic = "face" | "people" | "other"

/** Detail buttons for the person being touched up. They go into the prompt word for word. */
export const LOOK_DETAILS = [
  { id: "glasses", label: "Wears glasses", phrase: "wears glasses" },
  { id: "no_glasses", label: "No glasses", phrase: "does not wear glasses" },
  { id: "darker_hair", label: "Darker hair", phrase: "has darker hair" },
  { id: "lighter_hair", label: "Lighter hair", phrase: "has lighter hair" },
  { id: "older", label: "Looks older", phrase: "looks older" },
  { id: "younger", label: "Looks younger", phrase: "looks younger" },
] as const
export type LookDetailId = (typeof LOOK_DETAILS)[number]["id"]

/** One head the page found or the customer placed: where it is (0-1000 of the picture) and a plain label. */
export type FoundHead = { head: HeadBox; who: string }

/** One person to touch up, as the page sends it. */
export type TouchUpTargetInput = {
  /** Where they are in the portrait. */
  head: HeadBox
  /** Their photo: one of the portrait's kept uploads, or one uploaded now (a temp/ key). */
  photoKey: string
  /** The same photo with them marked, when it shows more than one person (a temp/ key). */
  markedPhotoKey?: string | null
  /** Detail buttons pressed. */
  details?: LookDetailId[]
  /** The look note, already sorted by /api/portrait-touch-up/say. */
  note?: string | null
}

/** A step in the conversation, stored so the customer can come back and the admin can see what happened. */
export type ChatEvent = {
  at: string
  by: "bot" | "customer" | "system"
  step: string
  text?: string
  data?: Record<string, unknown>
}

/** One attempt as the page sees it. */
export type TouchUpAttempt = {
  id: string
  kind: "face" | "remake"
  portraitId: string
  resultId: string | null
  status: "processing" | "completed" | "failed" | "starting"
  resultUrl: string | null
  verdict: "good" | "bad" | null
  used: boolean
  people: number
  createdAt: string
}

/** A photo the portrait was made from, offered to pick the person's own photo from. */
export type SourcePhoto = { key: string; url: string; number: number; people: number | null }

/** Everything the touch-up page needs for one portrait. */
export type TouchUpState = {
  root: { id: string; url: string; createdAt: string }
  /** The portrait being touched up now: the original, or a touch-up they were happy with. */
  base: { id: string; url: string; width: number | null; height: number | null; faces: FoundHead[] | null }
  photos: SourcePhoto[]
  /** False once the 30 days are up and the photos are gone (a new photo can still be uploaded). */
  photosKept: boolean
  remakeAvailable: boolean
  attempts: TouchUpAttempt[]
  events: ChatEvent[]
  touchUpsLeft: number
  sentToTeam: boolean
}

/** A portrait the customer can pick on the touch-up page. */
export type TouchUpChoice = { id: string; url: string; createdAt: string; photosKept: boolean; touchedUp: boolean }

/** Reads a list of detail ids from untrusted JSON. */
export function parseDetails(raw: unknown): LookDetailId[] {
  if (!Array.isArray(raw)) return []
  const ids = new Set(LOOK_DETAILS.map((d) => d.id as string))
  return [...new Set(raw.filter((v): v is LookDetailId => typeof v === "string" && ids.has(v)))]
}

/** Cleans a customer's typed text to one short line. */
export function cleanTyped(raw: unknown, max = MAX_TOUCH_UP_TEXT): string {
  return typeof raw === "string" ? raw.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : ""
}
