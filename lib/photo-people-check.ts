import { GoogleGenAI, type Part } from "@google/genai"
import mime from "mime"
import sharp from "sharp"
import { MAX_PORTRAIT_SUBJECTS } from "@/lib/family-portrait/themes"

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

  const originalBytes = buffer.byteLength
  const input = Buffer.from(buffer)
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
