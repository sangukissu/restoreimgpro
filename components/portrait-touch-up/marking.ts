"use client"

import type { HeadBox } from "@/lib/family-portrait/close-up"
import { MARK_RGB } from "@/lib/portrait-touch-up/shared"

/*
 * The marks GPT reads, drawn in the browser on a full-size copy: a red ellipse around each head, an arrow pointing at
 * it from outside, and an "Image N" label naming the photo of that person (the 3 Dec 2026 test used exactly these).
 * GPT is told to remove them, and paste-back keeps only the heads, so a mark outside a head can never survive.
 */

const RED = `rgb(${MARK_RGB.join(",")})`

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = "async"
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("Could not load the picture"))
    img.src = url
  })
}

type Px = { cx: number; cy: number; rx: number; ry: number }

function ellipseFor(head: HeadBox, width: number, height: number): Px {
  const [t, l, b, r] = head
  return {
    cx: (((l + r) / 2) / 1000) * width,
    cy: (((t + b) / 2) / 1000) * height,
    rx: (((r - l) / 2) / 1000) * width * 1.12,
    ry: (((b - t) / 2) / 1000) * height * 1.1,
  }
}

function canvasFor(img: HTMLImageElement) {
  const canvas = document.createElement("canvas")
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Your browser couldn't draw the marks")
  ctx.drawImage(img, 0, 0)
  return { canvas, ctx }
}

function drawEllipse(ctx: CanvasRenderingContext2D, e: Px, line: number) {
  ctx.strokeStyle = RED
  ctx.lineWidth = line
  ctx.beginPath()
  ctx.ellipse(e.cx, e.cy, e.rx, e.ry, 0, 0, Math.PI * 2)
  ctx.stroke()
}

/** An arrow from outside the ellipse to its edge, away from the picture's middle, with the label at its tail. */
function drawArrowAndLabel(ctx: CanvasRenderingContext2D, e: Px, label: string, width: number, height: number, line: number) {
  const towardsRight = e.cx > width / 2
  // Point the arrow in from above and outside, where there is usually background or another person's shoulder.
  const angle = towardsRight ? -Math.PI / 4 : (-3 * Math.PI) / 4
  const edge = { x: e.cx + Math.cos(angle) * e.rx, y: e.cy + Math.sin(angle) * e.ry }
  const length = Math.max(60, width * 0.08)
  const tail = {
    x: Math.min(width - line, Math.max(line, edge.x + Math.cos(angle) * length)),
    y: Math.min(height - line, Math.max(line, edge.y + Math.sin(angle) * length)),
  }
  ctx.strokeStyle = RED
  ctx.fillStyle = RED
  ctx.lineWidth = line
  ctx.lineCap = "round"
  ctx.beginPath()
  ctx.moveTo(tail.x, tail.y)
  ctx.lineTo(edge.x, edge.y)
  ctx.stroke()
  const head = line * 4
  const back = Math.atan2(tail.y - edge.y, tail.x - edge.x)
  ctx.beginPath()
  ctx.moveTo(edge.x, edge.y)
  ctx.lineTo(edge.x + Math.cos(back - 0.45) * head, edge.y + Math.sin(back - 0.45) * head)
  ctx.lineTo(edge.x + Math.cos(back + 0.45) * head, edge.y + Math.sin(back + 0.45) * head)
  ctx.closePath()
  ctx.fill()

  const size = Math.max(22, Math.round(width * 0.022))
  ctx.font = `700 ${size}px Arial, Helvetica, sans-serif`
  const textWidth = ctx.measureText(label).width
  const x = Math.min(width - textWidth - line, Math.max(line, towardsRight ? tail.x - textWidth / 2 : tail.x - textWidth / 2))
  const y = Math.max(size + line, tail.y - line * 2)
  ctx.lineJoin = "round"
  ctx.lineWidth = Math.max(3, size / 6)
  ctx.strokeStyle = "white"
  ctx.strokeText(label, x, y)
  ctx.fillStyle = RED
  ctx.fillText(label, x, y)
}

function toPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not save the marks"))), "image/png"))
}

/** The portrait with each person to touch up circled and labelled with their photo's number (Image 2, 3, ...). */
export async function markPortrait(url: string, people: { head: HeadBox; image: number }[]): Promise<Blob> {
  const img = await loadImage(url)
  const { canvas, ctx } = canvasFor(img)
  const line = Math.max(4, Math.round(canvas.width * 0.0045))
  for (const person of people) {
    const e = ellipseFor(person.head, canvas.width, canvas.height)
    drawEllipse(ctx, e, line)
    drawArrowAndLabel(ctx, e, `Image ${person.image}`, canvas.width, canvas.height, line)
  }
  return toPng(canvas)
}

/** One of their photos with the right person circled, when it shows several people. */
export async function markPhoto(url: string, head: HeadBox): Promise<Blob> {
  const img = await loadImage(url)
  const { canvas, ctx } = canvasFor(img)
  drawEllipse(ctx, ellipseFor(head, canvas.width, canvas.height), Math.max(4, Math.round(canvas.width * 0.006)))
  return toPng(canvas)
}

/** Uploads a file to the staging area through a signed link and returns its key. */
export async function uploadForTouchUp(file: Blob, name: string): Promise<string> {
  const type = file.type || "image/png"
  const presigned = await fetch("/api/r2/presigned-upload-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename: name, contentType: type, folder: "family-portraits" }),
  })
  if (!presigned.ok) throw new Error("Could not prepare the upload")
  const { uploadUrl, key } = (await presigned.json()) as { uploadUrl?: string; key?: string }
  if (!uploadUrl || !key) throw new Error("Could not prepare the upload")
  const put = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": type }, body: file })
  if (!put.ok) throw new Error("The upload didn't go through")
  return key
}
