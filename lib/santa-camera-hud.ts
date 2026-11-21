/**
 * The camera text on a Santa Camera video: "CAM 01  LIVING ROOM" top-left, a clock ticking from 02:14:31 top-right,
 * the date bottom-right. Drawn by code so it is crisp, identical on every frame and the clock really ticks (video
 * models scramble the digits). Used to burn the text into the MP4 and, as a fallback, to draw it over the player.
 */

const CLOCK_START = 2 * 3600 + 14 * 60 + 31 // 02:14:31

const pad = (n: number) => String(n).padStart(2, "0")

/** The camera clock at a point in the video, in seconds from its start. */
export function santaClock(secondsIntoVideo: number) {
  const total = CLOCK_START + Math.max(0, Math.floor(secondsIntoVideo))
  return `${pad(Math.floor(total / 3600) % 24)}:${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}`
}

const FONT_STACK = `"SFMono-Regular", Menlo, Consolas, "Liberation Mono", "DejaVu Sans Mono", monospace`

/** Draws the camera text onto a frame of the given size. */
export function drawSantaCameraText(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  width: number,
  height: number,
  secondsIntoVideo: number,
  roomHud: string,
  dateLabel: string,
) {
  const size = Math.max(12, Math.round(height * 0.048))
  const padX = Math.round(width * 0.025)
  const padY = Math.round(height * 0.035)
  ctx.save()
  ctx.font = `600 ${size}px ${FONT_STACK}`
  ctx.textBaseline = "top"
  ctx.lineJoin = "round"
  ctx.lineWidth = Math.max(2, Math.round(size * 0.16))
  ctx.strokeStyle = "rgba(0, 0, 0, 0.75)"
  ctx.fillStyle = "rgba(255, 255, 255, 0.92)"

  const write = (text: string, x: number, y: number, align: CanvasTextAlign) => {
    ctx.textAlign = align
    ctx.strokeText(text, x, y)
    ctx.fillText(text, x, y)
  }
  write(`CAM 01  ${roomHud}`, padX, padY, "left")
  write(santaClock(secondsIntoVideo), width - padX, padY, "right")
  ctx.textBaseline = "bottom"
  write(dateLabel, width - padX, height - padY, "right")
  ctx.restore()
}

/**
 * Burns the camera text into the video in the browser (WebCodecs, through mediabunny): every frame is drawn with the
 * text on top and encoded again as MP4; the sound is kept as it is. Returns the new MP4. Throws where the browser
 * can't re-encode video; the caller then shows the text over the player instead.
 */
export async function burnSantaCameraText(
  video: Blob,
  roomHud: string,
  dateLabel: string,
  onProgress?: (fraction: number) => void,
): Promise<Blob> {
  const { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output } = await import("mediabunny")
  const input = new Input({ source: new BlobSource(video), formats: ALL_FORMATS })
  const track = await input.getPrimaryVideoTrack()
  if (!track) throw new Error("The clip has no video track")
  const width = track.displayWidth
  const height = track.displayHeight

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas is not available")
  const target = new BufferTarget()
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target })

  const conversion = await Conversion.init({
    input,
    output,
    video: {
      forceTranscode: true,
      process: (sample) => {
        sample.draw(ctx, 0, 0, width, height)
        drawSantaCameraText(ctx, width, height, sample.timestamp, roomHud, dateLabel)
        return canvas
      },
    },
  })
  if (!conversion.isValid) throw new Error("This browser can't re-encode the clip")
  if (onProgress) conversion.onProgress = (progress) => onProgress(progress)
  await conversion.execute()
  if (!target.buffer) throw new Error("The clip came out empty")
  return new Blob([target.buffer], { type: "video/mp4" })
}
