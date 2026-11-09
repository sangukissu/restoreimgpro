import type { PhotoRegion, Treatment } from "./types"

export type PrintInk = { style: "halftone" | "duotone"; dark: string; light: string }

const hexToRgb = (hex: string) => {
  const value = parseInt(hex.slice(1), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255] as const
}

const clamp = (value: number) => (value < 0 ? 0 : value > 255 ? 255 : value)

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("That photo couldn't be opened."))
    image.src = src
  })
}

function scaledCanvas(image: HTMLImageElement, maxEdge: number) {
  const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) throw new Error("This browser can't edit photos.")
  context.imageSmoothingQuality = "high"
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return { canvas, context }
}

function applyTone(data: Uint8ClampedArray, treatment: Treatment, ink?: PrintInk) {
  const dark = ink ? hexToRgb(ink.dark) : [0, 0, 0]
  const light = ink ? hexToRgb(ink.light) : [255, 255, 255]

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const luma = 0.299 * r + 0.587 * g + 0.114 * b

    if (treatment === "mono") {
      const contrast = clamp((luma - 128) * 1.08 + 128)
      data[i] = data[i + 1] = data[i + 2] = contrast
    } else if (treatment === "sepia") {
      data[i] = clamp(luma * 1.07 + 22)
      data[i + 1] = clamp(luma * 0.93 + 8)
      data[i + 2] = clamp(luma * 0.72 - 4)
    } else if (treatment === "warm") {
      data[i] = clamp((r - 128) * 1.1 + 128 + 14)
      data[i + 1] = clamp((g - 128) * 1.07 + 128 + 4)
      data[i + 2] = clamp((b - 128) * 1.05 + 128 - 14)
    } else if (treatment === "faded") {
      data[i] = clamp(r * 0.82 + 42)
      data[i + 1] = clamp(g * 0.82 + 36)
      data[i + 2] = clamp(b * 0.8 + 34)
    } else if (treatment === "print" && ink?.style === "duotone") {
      const t = Math.pow(luma / 255, 0.68)
      data[i] = dark[0] + (light[0] - dark[0]) * t
      data[i + 1] = dark[1] + (light[1] - dark[1]) * t
      data[i + 2] = dark[2] + (light[2] - dark[2]) * t
    }
  }
}

/** Newspaper dots: a fine angled screen, drawn from the photo's own brightness. */
function applyHalftone(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, ink: PrintInk) {
  const { width, height } = canvas
  const source = context.getImageData(0, 0, width, height).data
  const cell = Math.max(3.2, Math.max(width, height) / 340)
  const angle = Math.PI / 4
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const reach = Math.ceil(Math.hypot(width, height) / cell)

  context.fillStyle = ink.light
  context.fillRect(0, 0, width, height)
  context.fillStyle = ink.dark
  context.beginPath()
  for (let row = -reach; row <= reach; row++) {
    for (let column = -reach; column <= reach; column++) {
      const u = column * cell
      const v = row * cell
      const x = width / 2 + u * cos - v * sin
      const y = height / 2 + u * sin + v * cos
      if (x < -cell || y < -cell || x > width + cell || y > height + cell) continue
      const px = Math.min(width - 1, Math.max(0, Math.round(x)))
      const py = Math.min(height - 1, Math.max(0, Math.round(y)))
      const offset = (py * width + px) * 4
      const luma = (0.299 * source[offset] + 0.587 * source[offset + 1] + 0.114 * source[offset + 2]) / 255
      const radius = cell * 0.72 * Math.sqrt(Math.max(0, 1 - Math.pow(luma, 0.55)))
      if (radius < 0.25) continue
      context.moveTo(x + radius, y)
      context.arc(x, y, radius, 0, Math.PI * 2)
    }
  }
  context.fill()
}

/** A finished copy of the photo in the chosen look. Faces keep their shape: only tone changes. */
export function renderPhoto(image: HTMLImageElement, treatment: Treatment, maxEdge: number, ink?: PrintInk) {
  const { canvas, context } = scaledCanvas(image, maxEdge)
  applyLook(canvas, context, treatment, ink, false)
  return canvas.toDataURL("image/jpeg", 0.82)
}

/**
 * The print version: straight from the original photo to the exact pixels it will fill on the card,
 * so the browser never has to resize it again and nothing is lost to a second, rougher scale.
 */
export function renderPhotoRegion(image: HTMLImageElement, treatment: Treatment, region: PhotoRegion, width: number, height: number, ink?: PrintInk) {
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, width)
  canvas.height = Math.max(1, height)
  const context = canvas.getContext("2d", { willReadFrequently: treatment !== "natural" })
  if (!context) throw new Error("This browser can't edit photos.")
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = "high"
  context.drawImage(image, region.sx, region.sy, region.sw, region.sh, 0, 0, canvas.width, canvas.height)
  applyLook(canvas, context, treatment, ink, true)
  return canvas.toDataURL("image/jpeg", 0.98)
}

function applyLook(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, treatment: Treatment, ink: PrintInk | undefined, forPrint: boolean) {
  if (treatment === "print" && ink?.style === "halftone" && forPrint) {
    applyHalftone(canvas, context, ink)
  } else if (treatment === "print" && ink?.style === "halftone") {
    // On a screen, fine dots shimmer as the card scales. The dots are saved for the final file.
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height)
    applyTone(pixels.data, treatment, { ...ink, style: "duotone" })
    context.putImageData(pixels, 0, 0)
  } else if (treatment !== "natural") {
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height)
    applyTone(pixels.data, treatment, ink)
    context.putImageData(pixels, 0, 0)
  }
}
