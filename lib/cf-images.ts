import { getCloudflareContext } from "@opennextjs/cloudflare"

/**
 * Image resizing / re-encoding through the Cloudflare Images binding (IMAGES in
 * wrangler.jsonc). Replaces sharp, which can't run inside a Worker.
 * Cloudflare Images applies EXIF orientation automatically, like sharp's .rotate().
 */

type OutputFormat = "image/webp" | "image/png" | "image/jpeg"

export interface TransformOptions {
  width?: number
  height?: number
  /** "scale-down" never enlarges, same as sharp's withoutEnlargement. */
  fit?: "scale-down" | "contain"
  format: OutputFormat
  quality?: number
}

// Minimal shape of the Images binding (the full types live in workers runtime types,
// which clash with the DOM types Next.js uses).
interface ImageTransform { width?: number; height?: number; fit?: "scale-down" | "contain" }
interface ImagesBinding {
  input(stream: ReadableStream<Uint8Array>): {
    transform(t: ImageTransform): {
      output(o: { format: OutputFormat; quality?: number }): Promise<{ response(): Response }>
    }
  }
}

function toStream(input: ArrayBuffer | Uint8Array): ReadableStream<Uint8Array> {
  const bytes = input instanceof Uint8Array ? new Uint8Array(input) : new Uint8Array(input)
  return new Response(bytes).body as ReadableStream<Uint8Array>
}

export async function transformImage(input: ArrayBuffer | Uint8Array, options: TransformOptions): Promise<Uint8Array<ArrayBuffer>> {
  const { env } = await getCloudflareContext({ async: true })
  const images = (env as unknown as { IMAGES?: ImagesBinding }).IMAGES
  if (!images) throw new Error("Cloudflare IMAGES binding is not configured")

  const transform: ImageTransform = {}
  if (options.width) transform.width = options.width
  if (options.height) transform.height = options.height
  if (options.width || options.height) transform.fit = options.fit ?? "scale-down"

  const result = await images
    .input(toStream(input))
    .transform(transform)
    .output({ format: options.format, ...(options.quality ? { quality: options.quality } : {}) })

  return new Uint8Array(await result.response().arrayBuffer())
}

export function isPng(bytes: Uint8Array): boolean {
  return (
    bytes.length > 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  )
}
