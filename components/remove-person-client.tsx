"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Brush, Download, Eraser, Redo2, Trash2, Undo2 } from "lucide-react"
import { MakeCardButton } from "@/components/christmas-card/make-card-button"
import { ActionBar, BTN_PRIMARY, BTN_QUIET, CanvasCompare, DropZone, FOCUS, ResultActions, Step, StepNote, ToolHeader, Workspace } from "@/components/workspace/kit"
import { useToast } from "@/hooks/use-toast"
import { useCheckoutDraft } from "@/hooks/use-checkout-draft"
import { GenerationStage } from "@/components/workspace/stage"
import { ResultFeedback } from "@/components/workspace/result-feedback"

type Tool = "brush" | "eraser"

const acceptTypes = "image/jpeg,image/jpg,image/png,image/webp"
const maxSizeBytes = 20 * 1024 * 1024
const overlayColor = "#ffffff"
const overlayOpacity = 0.56
const maskAlphaThreshold = 32
const maxUndoSteps = 12

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result)
      else reject(new Error("Unable to read image"))
    }
    reader.onerror = () => reject(new Error("Unable to read image"))
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Unable to load image"))
    image.src = src
  })
}

function drawGuidanceOverlay(
  ctx: CanvasRenderingContext2D,
  maskCanvas: HTMLCanvasElement,
  width: number,
  height: number,
) {
  const overlayCanvas = document.createElement("canvas")
  overlayCanvas.width = Math.max(1, Math.round(width))
  overlayCanvas.height = Math.max(1, Math.round(height))
  const overlayCtx = overlayCanvas.getContext("2d")
  if (!overlayCtx) return

  overlayCtx.fillStyle = overlayColor
  overlayCtx.fillRect(0, 0, overlayCanvas.width, overlayCanvas.height)
  overlayCtx.globalCompositeOperation = "destination-in"
  overlayCtx.drawImage(maskCanvas, 0, 0, overlayCanvas.width, overlayCanvas.height)

  ctx.save()
  ctx.globalAlpha = overlayOpacity
  ctx.shadowColor = "rgba(0, 0, 0, 0.35)"
  ctx.shadowBlur = 2
  ctx.drawImage(overlayCanvas, 0, 0, width, height)
  ctx.restore()
}

function canvasHasPaintedPixels(maskCanvas: HTMLCanvasElement) {
  const ctx = maskCanvas.getContext("2d")
  if (!ctx || maskCanvas.width === 0 || maskCanvas.height === 0) return false
  const { data } = ctx.getImageData(0, 0, maskCanvas.width, maskCanvas.height)
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > maskAlphaThreshold) return true
  }
  return false
}

function canvasToBlob(canvas: HTMLCanvasElement, type = "image/png", quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error("Unable to export image"))
    }, type, quality)
  })
}

export default function RemovePersonClient({
  userCredits,
  user,
}: {
  userCredits: number
  user: { email: string; id: string }
}) {
  const [credits, setCredits] = useState(userCredits)
  const [file, setFile] = useState<File | null>(null)
  const [imageSrc, setImageSrc] = useState("")
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null)
  const [brushSize, setBrushSize] = useState(40)
  const [tool, setTool] = useState<Tool>("brush")
  const [instruction, setInstruction] = useState("")
  const [isDrawing, setIsDrawing] = useState(false)
  const [hasMask, setHasMask] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<string | null>(null)
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const [generationId, setGenerationId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [maskPreview, setMaskPreview] = useState<string | null>(null)
  const [undoStack, setUndoStack] = useState<string[]>([])
  const [redoStack, setRedoStack] = useState<string[]>([])
  const [displaySize, setDisplaySize] = useState({ width: 0, height: 0 })
  const fileInputRef = useRef<HTMLInputElement>(null)
  const displayCanvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const sourceImageRef = useRef<HTMLImageElement | null>(null)
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const lastPointRef = useRef<{ x: number; y: number } | null>(null)
  const { toast } = useToast()

  const validateFile = useCallback((nextFile: File) => {
    if (!acceptTypes.split(",").includes(nextFile.type)) {
      throw new Error("Only JPG, PNG and WebP images are supported")
    }
    if (nextFile.size > maxSizeBytes) {
      throw new Error("Image must be less than 20MB")
    }
  }, [])

  const renderCanvas = useCallback(() => {
    const canvas = displayCanvasRef.current
    const image = sourceImageRef.current
    const maskCanvas = maskCanvasRef.current
    if (!canvas || !image || !naturalSize || displaySize.width <= 0 || displaySize.height <= 0) return

    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.round(displaySize.width * dpr)
    canvas.height = Math.round(displaySize.height * dpr)
    canvas.style.width = `${displaySize.width}px`
    canvas.style.height = `${displaySize.height}px`

    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, displaySize.width, displaySize.height)
    ctx.drawImage(image, 0, 0, displaySize.width, displaySize.height)

    if (maskCanvas) {
      drawGuidanceOverlay(ctx, maskCanvas, displaySize.width, displaySize.height)
    }
  }, [displaySize.height, displaySize.width, naturalSize])

  useEffect(() => {
    renderCanvas()
  }, [renderCanvas, hasMask])

  useEffect(() => {
    if (!imageSrc || !naturalSize || !containerRef.current) return

    const updateSize = () => {
      const container = containerRef.current
      if (!container || !naturalSize) return
      const maxWidth = Math.max(260, container.clientWidth - 24)
      const maxHeight = Math.min(620, Math.max(360, window.innerHeight * 0.58))
      const imageAspect = naturalSize.width / naturalSize.height
      let width = maxWidth
      let height = width / imageAspect
      if (height > maxHeight) {
        height = maxHeight
        width = height * imageAspect
      }
      setDisplaySize({ width: Math.round(width), height: Math.round(height) })
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(containerRef.current)
    window.addEventListener("resize", updateSize)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", updateSize)
    }
  }, [imageSrc, naturalSize])

  const resetEditor = useCallback(() => {
    setFile(null)
    setImageSrc("")
    setNaturalSize(null)
    setHasMask(false)
    setUndoStack([])
    setRedoStack([])
    setInstruction("")
    sourceImageRef.current = null
    maskCanvasRef.current = null
  }, [])

  const loadFile = async (nextFile: File) => {

    try {
      validateFile(nextFile)
      setError(null)
      setResultUrl(null)
      setGenerationId(null)
      const src = await readFileAsDataUrl(nextFile)
      const image = await loadImage(src)
      const width = image.naturalWidth || image.width
      const height = image.naturalHeight || image.height
      const maskCanvas = document.createElement("canvas")
      maskCanvas.width = width
      maskCanvas.height = height

      setFile(nextFile)
      setImageSrc(src)
      setNaturalSize({ width, height })
      setHasMask(false)
      setUndoStack([])
      setRedoStack([])
      sourceImageRef.current = image
      maskCanvasRef.current = maskCanvas
    } catch (err) {
      const message = err instanceof Error ? err.message : "Invalid file"
      setError(message)
      toast.error(message)
    }
  }

  const saveUndoSnapshot = useCallback(() => {
    const maskCanvas = maskCanvasRef.current
    if (!maskCanvas) return
    const snapshot = maskCanvas.toDataURL("image/png")
    setUndoStack((prev) => [...prev.slice(-(maxUndoSteps - 1)), snapshot])
    setRedoStack([])
  }, [])

  const getNaturalPoint = useCallback((event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = displayCanvasRef.current
    if (!canvas || !naturalSize || displaySize.width <= 0 || displaySize.height <= 0) return null
    const rect = canvas.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * naturalSize.width
    const y = ((event.clientY - rect.top) / rect.height) * naturalSize.height
    return { x, y }
  }, [displaySize.height, displaySize.width, naturalSize])

  const drawSegment = useCallback((from: { x: number; y: number }, to: { x: number; y: number }) => {
    const maskCanvas = maskCanvasRef.current
    if (!maskCanvas || !naturalSize) return
    const ctx = maskCanvas.getContext("2d")
    if (!ctx) return

    const renderedWidth = displayCanvasRef.current?.getBoundingClientRect().width || displaySize.width
    const scaledBrush = brushSize * (naturalSize.width / Math.max(1, renderedWidth))
    ctx.save()
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.lineWidth = Math.max(4, scaledBrush)

    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out"
      ctx.strokeStyle = "rgba(0,0,0,1)"
    } else {
      ctx.globalCompositeOperation = "source-over"
      ctx.strokeStyle = "rgba(0,0,0,1)"
    }

    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x, to.y)
    ctx.stroke()
    ctx.restore()
    if (tool === "brush") {
      setHasMask(true)
    }
    renderCanvas()
  }, [brushSize, displaySize.width, naturalSize, renderCanvas, tool])

  const updateCursorOverlay = useCallback((event: React.PointerEvent<HTMLCanvasElement>) => {
    const cursor = cursorRef.current
    if (!cursor) return
    if (event.pointerType === "touch" || isLoading) {
      cursor.style.opacity = "0"
      return
    }
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const radius = brushSize / 2
    cursor.style.transform = `translate3d(${x - radius}px, ${y - radius}px, 0)`
    cursor.style.opacity = "1"
  }, [brushSize, isLoading])

  const hideCursorOverlay = useCallback(() => {
    const cursor = cursorRef.current
    if (cursor) cursor.style.opacity = "0"
  }, [])

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!file || isLoading) return
    const point = getNaturalPoint(event)
    if (!point) return
    event.currentTarget.setPointerCapture(event.pointerId)
    saveUndoSnapshot()
    setIsDrawing(true)
    lastPointRef.current = point
    drawSegment(point, point)
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    const point = getNaturalPoint(event)
    const lastPoint = lastPointRef.current
    if (!point || !lastPoint) return
    drawSegment(lastPoint, point)
    lastPointRef.current = point
  }

  const finishDrawing = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {}
    setIsDrawing(false)
    lastPointRef.current = null
    if (tool === "eraser" && maskCanvasRef.current) {
      setHasMask(canvasHasPaintedPixels(maskCanvasRef.current))
    }
  }

  const restoreMaskSnapshot = useCallback(async (snapshot: string) => {
    const maskCanvas = maskCanvasRef.current
    if (!maskCanvas) return
    const ctx = maskCanvas.getContext("2d")
    if (!ctx) return
    const image = await loadImage(snapshot)
    ctx.clearRect(0, 0, maskCanvas.width, maskCanvas.height)
    ctx.drawImage(image, 0, 0)
    setHasMask(canvasHasPaintedPixels(maskCanvas))
    renderCanvas()
  }, [renderCanvas])

  const handleUndo = async () => {
    const maskCanvas = maskCanvasRef.current
    if (!maskCanvas || undoStack.length === 0) return
    const current = maskCanvas.toDataURL("image/png")
    const previous = undoStack[undoStack.length - 1]
    setUndoStack((prev) => prev.slice(0, -1))
    setRedoStack((prev) => [...prev, current])
    await restoreMaskSnapshot(previous)
  }

  const handleRedo = async () => {
    const maskCanvas = maskCanvasRef.current
    if (!maskCanvas || redoStack.length === 0) return
    const current = maskCanvas.toDataURL("image/png")
    const next = redoStack[redoStack.length - 1]
    setRedoStack((prev) => prev.slice(0, -1))
    setUndoStack((prev) => [...prev, current])
    await restoreMaskSnapshot(next)
  }

  const clearMask = () => {
    const maskCanvas = maskCanvasRef.current
    if (!maskCanvas) return
    saveUndoSnapshot()
    const ctx = maskCanvas.getContext("2d")
    ctx?.clearRect(0, 0, maskCanvas.width, maskCanvas.height)
    setHasMask(false)
    renderCanvas()
  }

  const exportCleanPhotoFile = async () => {
    if (!file || !naturalSize || !sourceImageRef.current) {
      throw new Error("Upload an image first")
    }

    // Export through a canvas at naturalSize so EXIF-rotated phone photos match the mask's exact dimensions.
    const outputCanvas = document.createElement("canvas")
    outputCanvas.width = naturalSize.width
    outputCanvas.height = naturalSize.height
    const ctx = outputCanvas.getContext("2d")
    if (!ctx) throw new Error("Canvas is not available in this browser")

    ctx.drawImage(sourceImageRef.current, 0, 0, naturalSize.width, naturalSize.height)
    const isJpeg = file.type === "image/jpeg" || file.type === "image/jpg"
    const mimeType = isJpeg ? "image/jpeg" : "image/png"
    const quality = isJpeg ? 0.95 : undefined
    const ext = isJpeg ? "jpg" : "png"
    const blob = await canvasToBlob(outputCanvas, mimeType, quality)
    const baseName = file.name.replace(/\.[^.]+$/, "") || "photo"
    return new File([blob], `${baseName}-clean.${ext}`, { type: mimeType, lastModified: Date.now() })
  }

  const exportBinaryMaskFile = async () => {
    if (!file || !naturalSize || !maskCanvasRef.current) {
      throw new Error("Upload and paint over the area to remove first")
    }

    const srcCtx = maskCanvasRef.current.getContext("2d")
    if (!srcCtx) throw new Error("Canvas is not available in this browser")

    // Exact fal mask format: binary PNG at the photo's natural dimensions (white = edit, black = keep).
    const outputCanvas = document.createElement("canvas")
    outputCanvas.width = naturalSize.width
    outputCanvas.height = naturalSize.height
    const outCtx = outputCanvas.getContext("2d")
    if (!outCtx) throw new Error("Canvas is not available in this browser")

    const srcData = srcCtx.getImageData(0, 0, naturalSize.width, naturalSize.height)
    const outData = outCtx.createImageData(naturalSize.width, naturalSize.height)
    const src = srcData.data
    const dst = outData.data

    for (let i = 0; i < src.length; i += 4) {
      const v = src[i + 3] > maskAlphaThreshold ? 255 : 0
      dst[i] = v
      dst[i + 1] = v
      dst[i + 2] = v
      dst[i + 3] = 255
    }

    outCtx.putImageData(outData, 0, 0)
    const blob = await canvasToBlob(outputCanvas, "image/png")
    const baseName = file.name.replace(/\.[^.]+$/, "") || "photo"
    return new File([blob], `${baseName}-mask.png`, { type: "image/png", lastModified: Date.now() })
  }

  const uploadToR2 = async (uploadFile: File) => {
    const presignedRes = await fetch("/api/r2/presigned-upload-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename: uploadFile.name, contentType: uploadFile.type, folder: "remove-person" }),
    })

    if (!presignedRes.ok) {
      const payload = await presignedRes.json().catch(() => ({}))
      throw new Error(payload?.error || "Failed to prepare upload")
    }

    const { uploadUrl, key } = await presignedRes.json()
    const uploadRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": uploadFile.type },
      body: uploadFile,
    })

    if (!uploadRes.ok) throw new Error("Failed to upload image")
    return key as string
  }

  const handleGenerate = async () => {
    if (!file) return
    if (!hasMask || !maskCanvasRef.current || !canvasHasPaintedPixels(maskCanvasRef.current)) {
      setHasMask(false)
      const message = "Brush over the person or object you want removed."
      setError(message)
      toast.error(message)
      return
    }
    if (credits < 2) {
      const message = "You need 2 credits to remove an object from a photo."
      setError(message)
      toast.error(message)
      return
    }

    try {
      // A small copy of the painted area, so the working screen can shimmer exactly what is being removed.
      const mask = maskCanvasRef.current
      if (mask) {
        const scale = Math.min(1, 480 / Math.max(mask.width, mask.height))
        const small = document.createElement("canvas")
        small.width = Math.max(1, Math.round(mask.width * scale))
        small.height = Math.max(1, Math.round(mask.height * scale))
        small.getContext("2d")?.drawImage(mask, 0, 0, small.width, small.height)
        setMaskPreview(small.toDataURL("image/png"))
      }
      setIsLoading(true)
      setError(null)
      setResultUrl(null)
      setGenerationId(null)
      setUploadStatus("Preparing photo and mask...")
      const [cleanPhotoFile, maskFile] = await Promise.all([
        exportCleanPhotoFile(),
        exportBinaryMaskFile(),
      ])
      setUploadStatus("Uploading photo and mask...")
      const [photoKey, maskKey] = await Promise.all([
        uploadToR2(cleanPhotoFile),
        uploadToR2(maskFile),
      ])

      setUploadStatus("Removing the masked area...")
      const response = await fetch("/api/remove-person", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          photo: photoKey,
          mask: maskKey,
          instruction,
        }),
      })

      const payload = await response.json().catch(() => ({}))
      if (!response.ok) {
        const message = payload?.error || "Failed to remove marked area"
        toast.error(message)
        throw new Error(message)
      }

      setResultUrl(payload.imageUrl)
      setGenerationId(payload.generationId || null)
      if (typeof payload.creditsRemaining === "number") setCredits(payload.creditsRemaining)
      toast.success("Marked area removed!")
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unexpected error"
      setError(message)
      toast.error(message)
    } finally {
      setIsLoading(false)
      setUploadStatus(null)
    }
  }

  const handleDownload = async () => {
    if (!resultUrl) return
    try {
      const response = await fetch(resultUrl, { cache: "no-store" })
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      const ext = response.headers.get("content-type")?.split("/")[1]?.split(";")[0] || "png"
      a.href = url
      a.download = `remove-person-${Date.now()}.${ext}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch {
      toast.error("Failed to download image")
    }
  }

  const startOver = () => {
    resetEditor()
    setResultUrl(null)
    setGenerationId(null)
    setError(null)
  }

  useEffect(() => setCredits(userCredits), [userCredits])

  useCheckoutDraft({
    tool: "remove-person",
    userId: user.id,
    capture: async () => {
      if (!file || isLoading || resultUrl) return null
      const files = [file]
      const mask = maskCanvasRef.current
      if (mask && hasMask) {
        files.push(new File([await canvasToBlob(mask, "image/png")], "mask.png", { type: "image/png" }))
      }
      return { files, settings: { instruction, brushSize } }
    },
    restore: async ({ files, settings }) => {
      const [photo, savedMask] = files
      if (!photo) return
      await loadFile(photo)
      if (typeof settings.instruction === "string") setInstruction(settings.instruction.slice(0, 240))
      if (typeof settings.brushSize === "number" && settings.brushSize >= 8 && settings.brushSize <= 140) {
        setBrushSize(settings.brushSize)
      }
      const maskCanvas = maskCanvasRef.current
      if (savedMask && maskCanvas) {
        const bitmap = await createImageBitmap(savedMask)
        maskCanvas.getContext("2d")?.drawImage(bitmap, 0, 0)
        bitmap.close()
        setHasMask(canvasHasPaintedPixels(maskCanvas))
        renderCanvas()
      }
    },
  })

  const SEG = (on: boolean) =>
    `inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors ${FOCUS} ${
      on ? "bg-surface text-ink shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)]" : "text-ink-5 hover:text-ink"
    }`
  const TOOL_BTN = `inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-ink-5 transition-colors hover:bg-surface-3 hover:text-ink disabled:pointer-events-none disabled:opacity-40 ${FOCUS}`

  let canvas: React.ReactNode
  if (resultUrl) {
    canvas = <CanvasCompare before={imageSrc} after={resultUrl} beforeLabel="Original" afterLabel="Removed" />
  } else if (isLoading) {
    canvas = (
      <GenerationStage
        scene="remove"
        images={[imageSrc]}
        mask={maskPreview ?? undefined}
        title={uploadStatus || "Removing the marked area"}
        typical="usually under a minute"
      />
    )
  } else if (!file) {
    canvas = <DropZone onFiles={(files) => files[0] && void loadFile(files[0])} title="Drop the photo here" hint="JPG, PNG or WebP up to 20 MB" />
  } else {
    canvas = (
      <div className="flex flex-1 flex-col">
        {/* The editor's toolbar, docked to the photo it edits. */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-edge/[0.07] px-2.5 py-2 sm:px-3">
          <div className="inline-flex rounded-full bg-surface-2 p-0.5">
            <button type="button" onClick={() => setTool("brush")} aria-pressed={tool === "brush"} className={SEG(tool === "brush")}>
              <Brush className="size-3.5" />
              Paint
            </button>
            <button type="button" onClick={() => setTool("eraser")} aria-pressed={tool === "eraser"} className={SEG(tool === "eraser")}>
              <Eraser className="size-3.5" />
              Erase
            </button>
          </div>
          <label className="ml-1 flex items-center gap-2 text-[12.5px] text-ink-6">
            Size
            <input
              type="range"
              min={8}
              max={140}
              step={1}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-20 accent-[var(--primary)] sm:w-28"
              aria-label="Brush size"
            />
            <span className="w-9 tabular-nums text-ink-5">{brushSize}px</span>
          </label>
          <div className="ml-auto flex items-center gap-0.5">
            <button type="button" onClick={handleUndo} disabled={undoStack.length === 0} className={TOOL_BTN} aria-label="Undo">
              <Undo2 className="size-4" />
              <span className="hidden sm:inline">Undo</span>
            </button>
            <button type="button" onClick={handleRedo} disabled={redoStack.length === 0} className={TOOL_BTN} aria-label="Redo">
              <Redo2 className="size-4" />
              <span className="hidden sm:inline">Redo</span>
            </button>
            <button type="button" onClick={clearMask} disabled={!hasMask} className={TOOL_BTN} aria-label="Clear painting">
              <Trash2 className="size-4" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          </div>
        </div>
        <div ref={containerRef} className="flex flex-1 items-center justify-center bg-surface-2/60 p-3">
          <div className="relative inline-flex max-w-full overflow-hidden rounded-[12px] shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]">
            <canvas
              ref={displayCanvasRef}
              className="block max-w-full touch-none"
              onPointerEnter={updateCursorOverlay}
              onPointerDown={(event) => {
                updateCursorOverlay(event)
                handlePointerDown(event)
              }}
              onPointerMove={(event) => {
                updateCursorOverlay(event)
                handlePointerMove(event)
              }}
              onPointerUp={finishDrawing}
              onPointerCancel={(event) => {
                hideCursorOverlay()
                finishDrawing(event)
              }}
              onPointerLeave={(event) => {
                hideCursorOverlay()
                finishDrawing(event)
              }}
              style={{ cursor: isLoading ? "wait" : "none" }}
            />
            <div
              ref={cursorRef}
              aria-hidden="true"
              className={`pointer-events-none absolute left-0 top-0 rounded-full opacity-0 transition-opacity duration-75 ${
                tool === "eraser"
                  ? "border-[1.5px] border-dashed border-white bg-black/15 shadow-[0_0_0_1px_rgba(0,0,0,0.65)]"
                  : "border-[1.5px] border-white bg-white/25 shadow-[0_0_0_1px_rgba(0,0,0,0.55)]"
              }`}
              style={{ width: brushSize, height: brushSize }}
            />
          </div>
        </div>
      </div>
    )
  }

  const panel = resultUrl ? (
    <>
      <ToolHeader status title="Done" description="Drag the line to compare with the original before you download." />
      <Step n={1} title="Add a photo" state="done" />
      <Step n={2} title="Paint over what to remove" state="done" />
      <Step n={3} title="Remove it" state="done">
        <StepNote>Saved to My Media, where it stays while you use your account.</StepNote>
      </Step>
      <ResultActions>
        <ResultFeedback key={generationId} tool="remove_person" generationId={generationId} />
        <button type="button" onClick={handleDownload} className={BTN_PRIMARY}>
          <Download className="size-4" />
          Download photo
        </button>
        <MakeCardButton url={resultUrl} tool="remove_person" />
        <button type="button" onClick={startOver} className={`${BTN_QUIET} w-full`}>
          Remove from another photo
        </button>
      </ResultActions>
    </>
  ) : (
    <>
      <ToolHeader title="Remove a person" description="Lift a stranger out of the frame and rebuild what was behind them." />
      <Step n={1} title="Add a photo" state={file ? "done" : "active"}>
        {file ? (
          <button type="button" onClick={resetEditor} disabled={isLoading} className="text-[13.5px] font-medium text-ink underline decoration-edge/30 underline-offset-[3px] hover:decoration-edge/60">
            Change photo
          </button>
        ) : null}
      </Step>
      <Step n={2} title="Paint over what to remove" state={!file ? "todo" : hasMask ? "done" : "active"}>
        <StepNote>Paint over the whole person or object, a little past the edges. The white highlight shows the masked area to remove; use Erase to fix mistakes.</StepNote>
      </Step>
      <Step n={3} title="Anything else? (optional)" state={file && hasMask ? "active" : "todo"}>
        <textarea
          value={instruction}
          onChange={(e) => setInstruction(e.target.value.slice(0, 240))}
          maxLength={240}
          rows={2}
          placeholder="e.g. remove the man on the left, keep the bench"
          className={`w-full resize-none rounded-[14px] bg-surface px-3.5 py-2.5 text-[14px] text-ink placeholder:text-ink-7 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)] ${FOCUS}`}
        />
      </Step>
      {error ? (
        <div className="mx-1 mb-1 rounded-[14px] bg-red-50 px-4 py-3 text-[13.5px] text-red-700 dark:bg-red-950/40 dark:text-red-300" role="alert">
          {error}
        </div>
      ) : null}
      <ActionBar
        label={file && !hasMask ? "Paint over something first" : "Remove marked area"}
        cost={2}
        proof="remove-person"
        credits={credits}
        onAction={handleGenerate}
        disabled={!file || !hasMask}
        busy={isLoading}
        busyLabel={uploadStatus || "Removing…"}
      />
    </>
  )

  return <Workspace canvas={canvas} panel={panel} />
}
