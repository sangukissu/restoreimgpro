import { GoogleGenAI, type Part } from "@google/genai"
import mime from "mime"
import sharp from "sharp"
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

  const pipeline = sharp(input).rotate().resize({
    width: MAX_DIMENSION,
    height: MAX_DIMENSION,
    fit: "inside",
    withoutEnlargement: true,
  })

  const compressed = isPng
    ? await pipeline.png({ compressionLevel: 9 }).toBuffer()
    : await pipeline.jpeg({ quality: 82, mozjpeg: true }).toBuffer()

  return {
    data: compressed,
    mimeType: isPng ? "image/png" : "image/jpeg",
    originalBytes,
    compressedBytes: compressed.byteLength,
  }
}

const castPrompt = (count: number) => `You are preparing ${count} photos for a family portrait. They are numbered 1 to ${count} in the order given.
For each photo give:
- "faces": the number of distinct human faces, including small faces in the background. Ignore statues, reflections, posters, and photos or screens inside the photo.
- "photo": the photo's number, exactly as labelled.
- "people": the main people the photo is clearly of, left to right, never background strangers. "who" is a short label that tells them apart from everyone else in these photos: "a person", "a child" or "a baby" (never man, woman, boy or girl, since you can't know how someone identifies), plus only details anyone can plainly see: hair colour and length, glasses, beard or moustache, a hat, and the colour of their top. Never an age or a number, and nothing about ethnicity, weight or looks. At most 12 words. "sunglasses" is true only if sunglasses hide their eyes. "unclear" is true if their face is very small, blurry or partly hidden. "id" is a capital letter for that person; if the same person clearly appears in more than one photo, reuse their letter.
- "pets": each pet as species, breed if obvious and colour, at most 8 words, starting with "a" or "an".
Answer with JSON only:
{"photos":[{"photo":1,"faces":1,"people":[{"id":"A","who":"a person with a dark beard, a black cap and a teal top","sunglasses":false,"unclear":false}],"pets":[]}]}`

const CAST_TIMEOUT_MS = 20_000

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

/**
 * Looks at all of a family portrait's reference photos together, in one Gemini call, and says who is in each
 * one, so the portrait prompt can name every person by photo number ("Image 2: a man with a dark beard").
 * Labels only say what is plainly visible: an age guess in the prompt can make GPT redraw someone older or younger.
 * Returns null if it couldn't tell. Only call it for customers with credits.
 */
export async function describePortraitPhotos(images: CompressedImage[]): Promise<CastPhoto[] | null> {
  const client = getGenAI()
  if (!client || images.length === 0) return null

  try {
    const parts: Part[] = [{ text: castPrompt(images.length) }]
    images.forEach((image, index) => {
      parts.push({ text: `Photo ${index + 1}:` })
      parts.push({ inlineData: { data: image.data.toString("base64"), mimeType: image.mimeType } })
    })

    const request = client.models.generateContent({
      model: "gemini-flash-latest",
      contents: parts,
      config: { responseMimeType: "application/json" },
    })
    const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), CAST_TIMEOUT_MS))
    const result = await Promise.race([request, timeout])
    if (!result) {
      console.warn("[people-check] describing portrait photos timed out")
      return null
    }

    const parsed = JSON.parse((result.text ?? "").replace(/```json|```/g, "").trim())
    const ordered = orderByPhotoNumber(parsed?.photos, images.length)
    if (!ordered) {
      console.warn("[people-check] photo numbers in the answer didn't match the photos sent")
      return null
    }
    return parseCast(ordered, images.length)
  } catch (error) {
    console.warn("[people-check] could not describe portrait photos:", error)
    return null
  }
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
