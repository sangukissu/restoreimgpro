import { GoogleGenAI, type Part } from "@google/genai"
import mime from "mime"
import { transformImage } from "@/lib/cf-images"
import { MAX_PORTRAIT_SUBJECTS } from "@/lib/family-portrait/themes"
import { parseCast, type CastPhoto } from "@/lib/family-portrait/cast"

/** Past this many people in one picture, every image model we tested distorts some of the faces. */
export const MAX_PEOPLE_IN_PHOTO = MAX_PORTRAIT_SUBJECTS

export const TOO_MANY_PEOPLE_CODE = "TOO_MANY_PEOPLE"

export function tooManyPeopleMessage(count: number) {
  return `This comes to about ${count} people. With more than ${MAX_PEOPLE_IN_PHOTO} people in one picture, AI starts to distort faces, so we stopped here and didn't use any credits. Try a smaller group, or crop the photo to the people who matter most.`
}

// Created on first use, so a missing GEMINI_API_KEY in non-prod environments
// doesn't break unrelated code paths.
let genAI: GoogleGenAI | null | undefined
export function getGenAI(): GoogleGenAI | null {
  if (genAI !== undefined) return genAI
  genAI = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null
  return genAI
}

export interface CompressedImage {
  data: Buffer
  mimeType: "image/jpeg" | "image/png"
  originalBytes: number
  compressedBytes: number
}

// Fetches the image at `url` and downscales it to fit within MAX_DIMENSION on
// the longer edge. This keeps the inline payload to Gemini small (<300KB
// typical) so each pre-check call stays cheap.
export async function fetchAndCompressImage(url: string): Promise<CompressedImage> {
  const MAX_DIMENSION = 768
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  let buffer: ArrayBuffer
  let contentType: string | null = null
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`)
    }
    buffer = await response.arrayBuffer()
    contentType = response.headers.get("content-type") || mime.getType(url) || null
  } finally {
    clearTimeout(timeout)
  }

  return compressImageBuffer(Buffer.from(buffer), contentType)
}

/** Downscales an image already in memory the same way, for photos sent straight from the browser. */
export async function compressImageBuffer(input: Buffer, contentType: string | null): Promise<CompressedImage> {
  const MAX_DIMENSION = 768
  const originalBytes = input.byteLength
  const isPng = contentType ? contentType.includes("png") : false

  const compressed = Buffer.from(
    await transformImage(new Uint8Array(input.buffer, input.byteOffset, input.byteLength), {
      width: MAX_DIMENSION,
      height: MAX_DIMENSION,
      fit: "scale-down",
      format: isPng ? "image/png" : "image/jpeg",
      quality: isPng ? undefined : 82,
    }),
  )

  return {
    data: compressed,
    mimeType: isPng ? "image/png" : "image/jpeg",
    originalBytes,
    compressedBytes: compressed.byteLength,
  }
}

const castPrompt = (count: number) => `You are preparing ${count} photos for a family portrait. They are numbered 1 to ${count} in the order given.
For each photo give:
- "photo": the photo's number, exactly as labelled.
- "faces": the number of distinct human faces, including small faces in the background. Ignore statues, reflections, posters, and photos or screens inside the photo.
- "people": every person whose face is in the photo, left to right, except background strangers. For each:
  - "who": a short label that tells them apart from everyone else in these photos: "a person", "a child" or "a baby" (never man, woman, boy or girl, since you can't know how someone identifies), plus only details anyone can plainly see: hair colour, length and texture (straight, wavy or curly), a side or middle parting or a fringe, glasses, beard or moustache, and a hat. These are relatives and siblings often look alike: when two people would get similar labels, add the hair and glasses details that differ, so no two labels are alike. Never an age or a number, and nothing about ethnicity, weight or looks. At most 16 words.
  - "cut_off": true if part of their face is cut off by the edge of the photo, false if their whole face is inside it.
  - "sunglasses": true only if sunglasses hide their eyes.
  - "unclear": true if their face is very small, blurry or partly hidden by something.
  - "head": the box around their whole head, hair, chin and ears included, as [ymin, xmin, ymax, xmax], each from 0 to 1000 of the photo's height or width.
  - "looks_like": the numbers of other photos showing a different person who looks so much like this one that a painter could mix up their faces: a similar face, age, hair and glasses. Relatives often do, siblings or not. At most 2, only strong resemblances; [] if nobody does.
  - "infant": true only for a baby too young to sit up or hold up their own head, the kind carried lying in someone's arms (about six months or younger). false for anyone who can sit, stand or be carried upright.
  - "facing": "left" or "right" if their face is clearly turned or their head clearly tilted toward that side of the photo, as you look at it; "straight" if they face the camera or only slightly turn.
  - "age": only for a child or a baby, roughly how old they look in whole years. Leave it out for adults.
- "old_print": true if the photo is an old print or a scan or photo of one: faded or yellowed colours, black and white, film grain or printed dots. false for a modern digital photo.
- "pets": each pet as species, breed if obvious and colour, at most 8 words, starting with "a" or "an".
Answer with JSON only:
{"photos":[{"photo":1,"faces":2,"people":[{"who":"a person with a dark beard and a black cap","cut_off":false,"sunglasses":false,"unclear":false,"head":[112,240,388,470],"looks_like":[],"infant":false,"facing":"right"},{"who":"a person with long dark hair","cut_off":true,"sunglasses":false,"unclear":false,"head":[90,880,420,1000],"looks_like":[3],"infant":false,"facing":"straight"}],"pets":[],"old_print":false}]}`

/**
 * Turns the check's raw answer into one entry per photo. People cut off at the photo edge are dropped here in code,
 * never left to the model. The check never decides who is who: the customer's cards do. It only reports how many
 * people each photo shows (more than one means "crop it"), what they look like, and sunglasses or a blurry face.
 */
export function castFromAnswer(ordered: unknown[], count: number): CastPhoto[] | null {
  const shaped = ordered.map((raw: any, photoIndex) => ({
    faces: raw?.faces,
    pets: raw?.pets,
    oldPrint: raw?.old_print,
    people: (Array.isArray(raw?.people) ? raw.people : [])
      .filter((p: any) => p?.cut_off !== true)
      .map((p: any, personIndex: number) => {
        const also = Number(p?.also_in)
        const maybeSameAs = Number.isInteger(also) && also >= 1 && also <= count && also !== photoIndex + 1 ? also : undefined
        return { id: `P${photoIndex + 1}${personIndex + 1}`, who: p?.who, sunglasses: p?.sunglasses, unclear: p?.unclear, maybeSameAs, head: p?.head, looksLike: p?.looks_like, infant: p?.infant, facing: p?.facing, age: p?.age }
      }),
  }))
  return parseCast(shaped, count)
}

/**
 * Per attempt. With thinking set low, six photos take about 4 seconds locally; production adds cold starts and up to
 * 8 photos, so allow 40. A timeout is not retried (that would double the wait); a quick failure is retried once.
 */
const CAST_TIMEOUT_MS = 40_000
const CAST_ATTEMPTS = 2

/**
 * Puts Gemini's answers in photo order using the "photo" number on each one, never the order they came back in.
 * Null unless the numbers are exactly 1 to `count`, each once, so a description can never land on the wrong photo.
 */
export function orderByPhotoNumber(answers: unknown, count: number): unknown[] | null {
  if (!Array.isArray(answers) || answers.length !== count) return null
  const ordered: unknown[] = new Array(count)
  for (const answer of answers) {
    const n = Number((answer as { photo?: unknown } | null)?.photo)
    if (!Number.isInteger(n) || n < 1 || n > count || ordered[n - 1] !== undefined) return null
    ordered[n - 1] = answer
  }
  return ordered
}

export interface PortraitPhotoCheck {
  photos: CastPhoto[] | null
  /** Why there is no answer, for the check log: "no_key", "timeout", "bad_numbers", "bad_json" or the API error. */
  failure?: string
}

async function describeOnce(client: GoogleGenAI, images: CompressedImage[]): Promise<PortraitPhotoCheck> {
  const parts: Part[] = [{ text: castPrompt(images.length) }]
  images.forEach((image, index) => {
    parts.push({ text: `Photo ${index + 1}:` })
    parts.push({ inlineData: { data: image.data.toString("base64"), mimeType: image.mimeType } })
  })
  try {
    const request = client.models.generateContent({
      model: "gemini-flash-latest",
      contents: parts,
      // Low thinking: the default thinks for ~15 s on six photos and timed out in production.
      config: { responseMimeType: "application/json", thinkingConfig: { thinkingLevel: "low" } } as any,
    })
    const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), CAST_TIMEOUT_MS))
    const result = await Promise.race([request, timeout])
    if (!result) return { photos: null, failure: "timeout" }
    let parsed: any
    try {
      parsed = JSON.parse((result.text ?? "").replace(/```json|```/g, "").trim())
    } catch {
      return { photos: null, failure: "bad_json" }
    }
    const ordered = orderByPhotoNumber(parsed?.photos, images.length)
    if (!ordered) return { photos: null, failure: "bad_numbers" }
    const photos = castFromAnswer(ordered, images.length)
    return photos ? { photos } : { photos: null, failure: "bad_shape" }
  } catch (error) {
    return { photos: null, failure: `api: ${error instanceof Error ? error.message : String(error)}`.slice(0, 300) }
  }
}

/**
 * Looks at all of a family portrait's reference photos together, in one Gemini call, and says who is in each
 * one, so the portrait prompt can name every person by photo number ("Image 2: a person with a dark beard").
 * Labels only say what is plainly visible: an age guess in the prompt can make GPT redraw someone older or younger.
 * Tries twice. Only call it for customers with credits.
 */
export async function describePortraitPhotos(images: CompressedImage[]): Promise<PortraitPhotoCheck> {
  const client = getGenAI()
  if (!client) return { photos: null, failure: "no_key" }
  if (images.length === 0) return { photos: null, failure: "no_photos" }
  let last: PortraitPhotoCheck = { photos: null, failure: "not_run" }
  for (let attempt = 1; attempt <= CAST_ATTEMPTS; attempt++) {
    last = await describeOnce(client, images)
    if (last.photos) return last
    console.warn(`[people-check] portrait photo check attempt ${attempt} failed: ${last.failure}`)
    if (last.failure === "timeout") break
  }
  return last
}

const COUNT_PROMPT = `Count the distinct human faces in this image, including small faces in the background of a group.
Ignore pets, statues, mannequins, reflections, and photos or screens shown inside the image.
Answer with strict JSON only, no markdown: {"count": <integer>}`

/**
 * Number of faces in a photo, or null if it couldn't be determined. Callers should treat null as
 * "unknown" and carry on: this guards against wasted credits and should never block a sale itself.
 */
export async function countPeopleInPhoto(imageUrl: string): Promise<number | null> {
  const client = getGenAI()
  if (!client) return null

  try {
    const compressed = await fetchAndCompressImage(imageUrl)
    const imagePart: Part = {
      inlineData: { data: compressed.data.toString("base64"), mimeType: compressed.mimeType },
    }
    const result = await client.models.generateContent({
      contents: [{ text: COUNT_PROMPT }, imagePart],
      model: "gemini-flash-lite-latest",
    })
    const text = result.text ?? ""
    const count = Math.round(Number(JSON.parse(text.replace(/```json|```/g, "").trim()).count))
    return Number.isFinite(count) && count >= 0 ? count : null
  } catch (error) {
    console.warn("[people-check] could not count people:", error)
    return null
  }
}
