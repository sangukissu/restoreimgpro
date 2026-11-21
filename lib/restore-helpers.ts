import { fal } from "@fal-ai/client"
import mime from "mime"
import { copyR2Object, deleteR2Object, getR2SignedUrl } from "@/lib/r2"

export const RESTORATION_MODEL = "openai/gpt-image-2.6/sunburst/edit" as const

export const RESTORATION_PROMPT =
  "Restore this damaged or aged photograph to its original quality while maintaining complete faithfulness to the original context and historical authenticity. Remove all physical damage including scratches, tears, creases, dust spots, stains, and missing sections. target and eradicate all persistent, shiny fold artifacts, scanner glare, and deep emulsion cracks, fully reconstructing the underlying visual details. Repair fading and discoloration by restoring original colors and tones without over-saturation. Fully colorize the image, converting black-and-white or sepia originals into vibrant, lifelike, and historically accurate full color. Enhance clarity and sharpness by reconstructing blurry details into accurate physical details based on surrounding context. Apply natural lighting correction with proper shadows and highlights. Add authentic surface textures including natural skin pores, fabric properties, and material accuracy where damaged areas need reconstruction. Preserve all original composition, poses, expressions, and historical characteristics. Use proper depth of field and realistic color grading that matches the original time period. Output should appear as a clean, well-preserved version of the original photograph with all damage repaired and quality improved while remaining completely true to the source image at maximum resolution. The identity of person to be kept intact wihtout modifications. 8K resolution, ultra-high definition, UHD, HDR, razor-sharp focus, tack-sharp details, extreme micro-detailing, highly intricate surface textures, hyper-realistic, pristine image quality, flawless photographic execution. Stop at the point where you think it might change her identity because exact identity preservation is important."

const PRESERVE_ORIGINAL_COLORS_RESTORATION_PROMPT =
  RESTORATION_PROMPT.replace(
    "Repair fading and discoloration by restoring original colors and tones without over-saturation. Fully colorize the image, converting black-and-white or sepia originals into vibrant, lifelike, and historically accurate full color.",
    "Repair fading and discoloration while preserving the source photograph's existing color treatment and tonal palette without over-saturation. Do not colorize black-and-white, sepia, monochrome, or faded originals; keep their nostalgic color character while restoring damage, contrast, clarity, and natural detail.",
  )

export function getWebhookBaseUrl(request: Request) {
  const configuredBaseUrl = process.env.NEXT_PUBLIC_APP_URL?.trim()
  return configuredBaseUrl || new URL(request.url).origin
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
