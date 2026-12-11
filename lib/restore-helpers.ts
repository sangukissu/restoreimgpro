import { fal } from "@fal-ai/client"
import mime from "mime"
import { copyR2Object, deleteR2Object, getR2SignedUrl } from "@/lib/r2"

export const RESTORATION_MODEL = "openai/gpt-image-2.6/sunburst/edit" as const

/*
 * Identity first (29 Nov 2026). The old prompt, written for the previous model, asked for "8K, razor-sharp,
 * hyper-realistic", "natural skin pores" and "reconstructing blurry details". GPT Image can only obey that on a
 * small, blurry or glare-covered face by drawing a new one: three restores were rated "face changed" (three people
 * on a harbour, faces about 60 px tall; an over-sharpened sepia scan; a face under full glare). Large clear faces
 * were always kept. So a face is brought out only as far as the photo shows it, and a missing part is rebuilt
 * from the same face. Every photo here has a person or a pet in it. Each colour mode is a whole sentence of its own.
 */
const RESTORATION_PROMPT_START =
  "Restore this photograph so it looks like the same photo after careful professional conservation, not a new picture. Every person and animal in it stays exactly who they are. For people, keep the shape of the head, jaw, cheeks and chin, the width and fullness of the face, the eyes and the space between them, the nose, the mouth and smile, the teeth as they show, eyebrows, ears, skin tone, age, weight, wrinkles, moles, glasses and their frames, the hairline and hairstyle. For animals, keep the breed look, face shape, fur or feather pattern, markings and eye colour. Keep every pose, head angle, gaze, expression and hand as it is.\n\n" +
  "Bring out each face only as far as the photo itself shows it. Where a face is small, blurry or faded, clean away the damage and noise and even out the tone, but leave the face as soft as the photo has it: a soft face that is still the same individual is right, a sharp face that is someone new is wrong. Where a tear, missing piece or glare takes away part of a face, rebuild only that part from the same face: mirror the visible eye, eyebrow, cheek or half of the mouth, with the same age, skin and light, so it joins the rest seamlessly and the face is still theirs. Fill torn or missing areas elsewhere in the photo to match what surrounds them.\n\n" +
  "Remove scratches, dust, spots, stains, creases, tears, fold lines, emulsion cracks, scanner glare and sharpening halos. Keep the composition, crop, background, clothing and objects, and add nothing that is not in the photo. Sharpen hair, fur, clothing and background only as far as the photo shows them.\n\n"

const NEW_COLOUR_SENTENCE =
  "Colourize black-and-white or sepia photos with natural, period-true colour, and fix fading and colour casts in colour photos. Hair, eye, skin and fur colour follow the light and dark tones the original shows."

const ORIGINAL_COLOUR_SENTENCE =
  "Keep the photo's own colour treatment: black-and-white stays black-and-white, sepia stays sepia, and a colour photo keeps its palette. Only fix fading, colour casts and contrast."

export const RESTORATION_PROMPT = RESTORATION_PROMPT_START + NEW_COLOUR_SENTENCE

const PRESERVE_ORIGINAL_COLORS_RESTORATION_PROMPT = RESTORATION_PROMPT_START + ORIGINAL_COLOUR_SENTENCE

export function getWebhookBaseUrl(request: Request) {
  // A trailing slash would make "//api/fal/webhook", which the site 308-redirects; fal doesn't follow it.
  const configuredBaseUrl = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "")
  return configuredBaseUrl || new URL(request.url).origin
}

/*
 * What the customer reads when fal turns a restore down (dashboard toast, from error_message). GPT Image's
 * content checker refuses some photos, most often babies and young children (11 Dec 2026: a 3-month-old's
 * portrait spun for 30+ minutes because the refusal never reached the job).
 */
export const RESTORE_REFUSED_MESSAGE =
  "Our AI's safety check turned this photo down. It sometimes does this with photos of babies and young children."
export const RESTORE_FAILED_MESSAGE = "We couldn't restore this photo."

function errorText(value: unknown): string {
  if (value === undefined || value === null) return ""
  if (typeof value === "string") return value
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

export function isContentPolicyRefusal(...parts: unknown[]): boolean {
  return /content_policy|content checker|flagged|moderation|safety/i.test(parts.map(errorText).join(" "))
}

export function restoreFailureMessage(...parts: unknown[]): string {
  return isContentPolicyRefusal(...parts) ? RESTORE_REFUSED_MESSAGE : RESTORE_FAILED_MESSAGE
}

/** fal's client throws an ApiError carrying the HTTP status and the response body. */
export function falErrorDetails(error: unknown): { status?: number; body?: unknown; message: string } {
  const record = typeof error === "object" && error !== null ? (error as Record<string, unknown>) : {}
  return {
    status: typeof record.status === "number" ? record.status : undefined,
    body: record.body,
    message: error instanceof Error ? error.message : errorText(error),
  }
}

export function validateOwnedTempRestoreKey(key: string, userId: string): boolean {
  if (typeof key !== "string" || key.length === 0 || key.length > 1024) {
    return false
  }

  if (key.includes("..") || key.startsWith("http://") || key.startsWith("https://")) {
    return false
  }

  const parts = key.split("/")
  return parts.length >= 4 && parts[0] === "temp" && parts[1] === "restorations" && parts[2] === userId
}
export function validateOwnedTempAddPersonKey(key: string, userId: string): boolean {
  if (typeof key !== "string" || key.length === 0 || key.length > 1024) {
    return false
  }

  if (key.includes("..") || key.startsWith("http://") || key.startsWith("https://")) {
    return false
  }

  const parts = key.split("/")
  return parts.length >= 4 && parts[0] === "temp" && parts[1] === "add-person" && parts[2] === userId
}


export function validateOwnedTempRemovePersonKey(key: string, userId: string): boolean {
  if (typeof key !== "string" || key.length === 0 || key.length > 1024) {
    return false
  }

  if (key.includes("..") || key.startsWith("http://") || key.startsWith("https://")) {
    return false
  }

  const parts = key.split("/")
  return parts.length >= 4 && parts[0] === "temp" && parts[1] === "remove-person" && parts[2] === userId
}

export function validateOwnedTempSantaKey(key: string, userId: string): boolean {
  if (typeof key !== "string" || key.length === 0 || key.length > 1024) {
    return false
  }

  if (key.includes("..") || key.startsWith("http://") || key.startsWith("https://")) {
    return false
  }

  const parts = key.split("/")
  return parts.length >= 4 && parts[0] === "temp" && parts[1] === "santa-camera" && parts[2] === userId
}
function cleanFilename(filename: string) {
  return filename.replace(/[^a-zA-Z0-9.-]/g, "_").slice(0, 120) || "original-image"
}

export function originalProxyUrl(key: string) {
  return `/api/image-proxy?key=${encodeURIComponent(key)}`
}

export async function preserveOriginalForComparison(
  sourceKey: string,
  userId: string,
  batchId: string,
  index: number,
  filename: string,
) {
  const extension = mime.getExtension(mime.getType(sourceKey) || "") || filename.split(".").pop() || "png"
  // Kept with the customer's other uploads for 30 days (lib/media-retention), so it's there if they report a problem.
  const destinationKey = `inputs/${userId}/${Date.now()}-restore-${batchId.slice(0, 8)}-${index}-${cleanFilename(filename)}.${extension}`
  return copyR2Object(sourceKey, destinationKey)
}

export async function uploadR2ObjectToFal(key: string, deleteSource = true): Promise<string> {
  const signedUrl = await getR2SignedUrl(key)
  const resp = await fetch(signedUrl)
  if (!resp.ok) {
    throw new Error(`Failed to fetch uploaded image: ${resp.status}`)
  }

  const arrayBuf = await resp.arrayBuffer()
  const contentType = resp.headers.get("content-type") || mime.getType(key) || "image/png"
  const blob = new Blob([arrayBuf], { type: contentType })
  const falUrl = await fal.storage.upload(blob)

  if (deleteSource) {
    try {
      await deleteR2Object(key)
    } catch (cleanupErr) {
      console.warn(`[restore] Failed to delete temp R2 object ${key}:`, cleanupErr)
    }
  }

  return falUrl
}

type RestorationOutputFormat = "jpeg" | "png" | "webp"

function normalizeOutputFormat(format?: string): RestorationOutputFormat {
  if (format === "jpg" || format === "jpeg") return "jpeg"
  if (format === "webp") return "webp"
  return "png"
}

export function buildRestorationInput(uploadedFile: string, options?: {
  outputFormat?: string
  preserveOriginalColors?: boolean
}) {
  return {
    prompt: options?.preserveOriginalColors ? PRESERVE_ORIGINAL_COLORS_RESTORATION_PROMPT : RESTORATION_PROMPT,
    quality: "medium" as const,
    reasoning_effort: "medium" as const,
    num_images: 1,
    output_format: normalizeOutputFormat(options?.outputFormat),
    enable_safety_checker: true,
    image_urls: [uploadedFile],
  }
}
