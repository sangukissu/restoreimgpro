import { isPng, transformImage } from "@/lib/cf-images"

/**
 * Restored images are stored as PNG. fal already returns PNG by default, so
 * that case is passed through untouched; anything else is re-encoded through
 * Cloudflare Images.
 */
export async function normalizeToPng(input: Buffer): Promise<Buffer> {
  const bytes = new Uint8Array(input.buffer, input.byteOffset, input.byteLength)
  if (isPng(bytes)) return input
  return Buffer.from(await transformImage(bytes, { format: "image/png" }))
}
