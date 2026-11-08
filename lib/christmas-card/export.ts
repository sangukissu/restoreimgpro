import { CARD_BLEED, CARD_H, CARD_W } from "./types"
import { embeddedFontCss } from "./fonts"

const FINISHED_W = CARD_W - CARD_BLEED * 2
const FINISHED_H = CARD_H - CARD_BLEED * 2

async function drawSvg(markup: string, canvas: HTMLCanvasElement, draw: (image: HTMLImageElement, context: CanvasRenderingContext2D) => void) {
  const fontCss = await embeddedFontCss(markup)
  const withFonts = markup.replace(/(<svg[^>]*>)/, `$1<style>${fontCss}</style>`)
  const bytes = new TextEncoder().encode(withFonts)
  let binary = ""
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192))

  const image = new Image()
  image.src = `data:image/svg+xml;base64,${btoa(binary)}`
  await image.decode()
  const context = canvas.getContext("2d")
  if (!context) throw new Error("This browser can't make the file.")
  // Safari paints images nested in an SVG only after the first draw has started decoding them.
  draw(image, context)
  await new Promise((resolve) => setTimeout(resolve, 160))
  context.clearRect(0, 0, canvas.width, canvas.height)
  draw(image, context)
}

/** The face at full print size. `bleed` includes the extra margin a printer trims away. */
export async function rasterizeFace(markup: string, bleed: boolean) {
  const canvas = document.createElement("canvas")
  canvas.width = bleed ? CARD_W : FINISHED_W
  canvas.height = bleed ? CARD_H : FINISHED_H
  await drawSvg(markup, canvas, (image, context) => {
    context.fillStyle = "#ffffff"
    context.fillRect(0, 0, canvas.width, canvas.height)
    const offset = bleed ? 0 : -CARD_BLEED
    context.drawImage(image, offset, offset, CARD_W, CARD_H)
  })
  return canvas
}

const toBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The file couldn't be made."))), type, quality),
  )

export const cardToJpeg = (canvas: HTMLCanvasElement) => toBlob(canvas, "image/jpeg", 0.95)

/** A portrait 4:5 image for WhatsApp and Instagram: the card resting on a surface in its own colours. */
export async function cardToShareImage(card: HTMLCanvasElement, surface: string, glow: string) {
  const canvas = document.createElement("canvas")
  canvas.width = 1350
  canvas.height = 1688
  const context = canvas.getContext("2d")
  if (!context) throw new Error("This browser can't make the file.")

  const backdrop = context.createRadialGradient(675, 700, 120, 675, 844, 1250)
  backdrop.addColorStop(0, glow)
  backdrop.addColorStop(1, surface)
  context.fillStyle = backdrop
  context.fillRect(0, 0, canvas.width, canvas.height)

  const height = 1460
  const width = (height * card.width) / card.height
  const x = (canvas.width - width) / 2
  const y = (canvas.height - height) / 2

  context.save()
  context.shadowColor = "rgba(20,14,8,0.42)"
  context.shadowBlur = 80
  context.shadowOffsetY = 36
  context.fillStyle = "#ffffff"
  context.fillRect(x, y, width, height)
  context.restore()
  context.imageSmoothingQuality = "high"
  context.drawImage(card, x, y, width, height)
  return toBlob(canvas, "image/jpeg", 0.93)
}

/** A plain two-page PDF holding the card's JPEGs at exact print size, with the bleed included. */
export async function facesToPdf(faces: HTMLCanvasElement[]) {
  const pageWidth = (CARD_W / 300) * 72
  const pageHeight = (CARD_H / 300) * 72
  const encoder = new TextEncoder()
  const chunks: Uint8Array[] = []
  const offsets: number[] = []
  let length = 0

  const push = (chunk: Uint8Array | string) => {
    const bytes = typeof chunk === "string" ? encoder.encode(chunk) : chunk
    chunks.push(bytes)
    length += bytes.length
  }
  const openObject = (id: number) => {
    offsets[id] = length
    push(`${id} 0 obj\n`)
  }

  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n")

  const count = faces.length
  const pageId = (i: number) => 3 + i * 3

  openObject(1)
  push("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n")
  openObject(2)
  push(`<< /Type /Pages /Count ${count} /Kids [${faces.map((_, i) => `${pageId(i)} 0 R`).join(" ")}] >>\nendobj\n`)

  for (let i = 0; i < count; i++) {
    const jpeg = new Uint8Array(await (await cardToJpeg(faces[i])).arrayBuffer())
    const page = pageId(i)
    const image = page + 1
    const content = page + 2
    const drawing = `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Im0 Do Q`

    openObject(page)
    push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 ${image} 0 R >> >> /Contents ${content} 0 R >>\nendobj\n`)
    openObject(image)
    push(`<< /Type /XObject /Subtype /Image /Width ${faces[i].width} /Height ${faces[i].height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`)
    push(jpeg)
    push("\nendstream\nendobj\n")
    openObject(content)
    push(`<< /Length ${drawing.length} >>\nstream\n${drawing}\nendstream\nendobj\n`)
  }

  const objectCount = 2 + count * 3
  const xref = length
  push(`xref\n0 ${objectCount + 1}\n0000000000 65535 f \n`)
  for (let id = 1; id <= objectCount; id++) push(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`)
  push(`trailer\n<< /Size ${objectCount + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`)

  return new Blob(chunks as BlobPart[], { type: "application/pdf" })
}

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
