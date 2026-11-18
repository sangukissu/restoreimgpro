"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Crop, Maximize2, RotateCcw } from "lucide-react"

export interface ImageCropDialogProps {
  files: File[]
  open: boolean
  aspectRatio?: number
  onConfirm: (file: File) => void
  onSkip?: (file: File) => void
  onCancel: () => void
  onAllProcessed?: () => void
  /** Heading. Default "Crop your photo". */
  title?: string
  /** One line under the heading. Default "Keep every face inside the frame." */
  hint?: string
  /** Main button. Default "Crop photo". */
  confirmLabel?: string
  confirmDisabled?: boolean
  /**
   * Stays on the same photo after each confirm, for taking several people out of one group photo. The "Whole
   * photo" and "Don't crop" buttons are hidden, and Cancel becomes `doneLabel`.
   */
  keepOpen?: boolean
  doneLabel?: string
  /** Extra controls between the photo and the buttons. */
  children?: React.ReactNode
}

type Size = { width: number; height: number }
type DisplayRect = Size & { left: number; top: number }
type CropRect = { x: number; y: number; width: number; height: number }
type DragMode = "move" | "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"

type DragState = {
  mode: DragMode
  startX: number
  startY: number
  startRect: CropRect
}

const aspectOptions = [
  { label: "Free", value: undefined },
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
]

const MIN_CROP_SIZE = 56

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function extensionForMime(type: string) {
  if (type === "image/jpeg" || type === "image/jpg") return "jpg"
  if (type === "image/webp") return "webp"
  return "png"
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Unable to load image for cropping"))
    image.src = src
  })
}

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

function getDisplayRect(container: Size, natural: Size): DisplayRect {
  const imageAspect = natural.width / natural.height
  const containerAspect = container.width / container.height

  if (imageAspect > containerAspect) {
    const width = container.width
    const height = width / imageAspect
    return { width, height, left: 0, top: (container.height - height) / 2 }
  }

  const height = container.height
  const width = height * imageAspect
  return { width, height, left: (container.width - width) / 2, top: 0 }
}

function centeredCrop(display: DisplayRect, aspect?: number): CropRect {
  let width = display.width * 0.78
  let height = display.height * 0.78

  if (aspect) {
    if (width / height > aspect) {
      width = height * aspect
    } else {
      height = width / aspect
    }
  }

  width = Math.max(MIN_CROP_SIZE, Math.min(width, display.width))
  height = Math.max(MIN_CROP_SIZE, Math.min(height, display.height))

  return {
    x: (display.width - width) / 2,
    y: (display.height - height) / 2,
    width,
    height,
  }
}

function fullImageCrop(display: DisplayRect, aspect?: number): CropRect {
  if (!aspect) {
    return { x: 0, y: 0, width: display.width, height: display.height }
  }

  let width = display.width
  let height = width / aspect
  if (height > display.height) {
    height = display.height
    width = height * aspect
  }

  return {
    x: (display.width - width) / 2,
    y: (display.height - height) / 2,
    width,
    height,
  }
}

function moveCrop(start: CropRect, dx: number, dy: number, display: DisplayRect): CropRect {
  return {
    ...start,
    x: clamp(start.x + dx, 0, display.width - start.width),
    y: clamp(start.y + dy, 0, display.height - start.height),
  }
}

function resizeFreeCrop(mode: DragMode, start: CropRect, dx: number, dy: number, display: DisplayRect): CropRect {
  let left = start.x
  let right = start.x + start.width
  let top = start.y
  let bottom = start.y + start.height

  if (mode.includes("e")) right = clamp(right + dx, left + MIN_CROP_SIZE, display.width)
  if (mode.includes("w")) left = clamp(left + dx, 0, right - MIN_CROP_SIZE)
  if (mode.includes("s")) bottom = clamp(bottom + dy, top + MIN_CROP_SIZE, display.height)
  if (mode.includes("n")) top = clamp(top + dy, 0, bottom - MIN_CROP_SIZE)

  return { x: left, y: top, width: right - left, height: bottom - top }
}

function resizeAspectCrop(mode: DragMode, start: CropRect, dx: number, dy: number, display: DisplayRect, aspect: number): CropRect {
  const signX = mode.includes("w") ? -1 : 1
  const signY = mode.includes("n") ? -1 : 1
  let width = start.width
  let height = start.height

  if ((mode.includes("e") || mode.includes("w")) && (mode.includes("n") || mode.includes("s"))) {
    if (Math.abs(dx) >= Math.abs(dy)) {
      width = start.width + signX * dx
      height = width / aspect
    } else {
      height = start.height + signY * dy
      width = height * aspect
    }
  } else if (mode.includes("e") || mode.includes("w")) {
    width = start.width + signX * dx
    height = width / aspect
  } else {
    height = start.height + signY * dy
    width = height * aspect
  }

  width = Math.max(MIN_CROP_SIZE, width)
  height = Math.max(MIN_CROP_SIZE, height)

  const anchorRight = mode.includes("w")
  const anchorBottom = mode.includes("n")
  const centerX = start.x + start.width / 2
  const centerY = start.y + start.height / 2

  let maxWidth = display.width
  let maxHeight = display.height
  if (mode.includes("e")) maxWidth = display.width - start.x
  if (mode.includes("w")) maxWidth = start.x + start.width
  if (mode.includes("s")) maxHeight = display.height - start.y
  if (mode.includes("n")) maxHeight = start.y + start.height

  if (width > maxWidth) {
    width = maxWidth
    height = width / aspect
  }
  if (height > maxHeight) {
    height = maxHeight
    width = height * aspect
  }

  let x = mode.includes("e") ? start.x : anchorRight ? start.x + start.width - width : centerX - width / 2
  let y = mode.includes("s") ? start.y : anchorBottom ? start.y + start.height - height : centerY - height / 2

  x = clamp(x, 0, display.width - width)
  y = clamp(y, 0, display.height - height)

  return { x, y, width, height }
}

function updateCropFromDrag(drag: DragState, clientX: number, clientY: number, display: DisplayRect, aspect?: number) {
  const dx = clientX - drag.startX
  const dy = clientY - drag.startY

  if (drag.mode === "move") {
    return moveCrop(drag.startRect, dx, dy, display)
  }

  return aspect
    ? resizeAspectCrop(drag.mode, drag.startRect, dx, dy, display, aspect)
    : resizeFreeCrop(drag.mode, drag.startRect, dx, dy, display)
}

async function cropFile(file: File, imageSrc: string, cropRect: CropRect, display: DisplayRect, natural: Size) {
  const image = await loadImage(imageSrc)
  const scaleX = natural.width / display.width
  const scaleY = natural.height / display.height
  const sourceX = Math.round(cropRect.x * scaleX)
  const sourceY = Math.round(cropRect.y * scaleY)
  const sourceWidth = Math.max(1, Math.round(cropRect.width * scaleX))
  const sourceHeight = Math.max(1, Math.round(cropRect.height * scaleY))

  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas is not available in this browser")

  canvas.width = sourceWidth
  canvas.height = sourceHeight
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, sourceWidth, sourceHeight)

  const outputType = file.type === "image/jpeg" || file.type === "image/jpg" || file.type === "image/webp"
    ? file.type
    : "image/png"

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result)
        else reject(new Error("Unable to export cropped image"))
      },
      outputType,
      outputType === "image/png" ? undefined : 1,
    )
  })

  const baseName = file.name.replace(/\.[^.]+$/, "") || "image"
  return new File([blob], `${baseName}-cropped.${extensionForMime(outputType)}`, {
    type: outputType,
    lastModified: Date.now(),
  })
}

const handles: { mode: DragMode; className: string; mark: "corner" | "horizontal" | "vertical" }[] = [
  { mode: "nw", className: "-left-3 -top-3 cursor-nwse-resize", mark: "corner" },
  { mode: "n", className: "left-1/2 -top-3 -translate-x-1/2 cursor-ns-resize", mark: "vertical" },
  { mode: "ne", className: "-right-3 -top-3 cursor-nesw-resize", mark: "corner" },
  { mode: "e", className: "-right-3 top-1/2 -translate-y-1/2 cursor-ew-resize", mark: "horizontal" },
  { mode: "se", className: "-bottom-3 -right-3 cursor-nwse-resize", mark: "corner" },
  { mode: "s", className: "-bottom-3 left-1/2 -translate-x-1/2 cursor-ns-resize", mark: "vertical" },
  { mode: "sw", className: "-bottom-3 -left-3 cursor-nesw-resize", mark: "corner" },
  { mode: "w", className: "-left-3 top-1/2 -translate-y-1/2 cursor-ew-resize", mark: "horizontal" },
]



export function ImageCropDialog({
  files,
  open,
  aspectRatio,
  onConfirm,
  onSkip,
  onCancel,
  onAllProcessed,
  title = "Crop your photo",
  hint = "Keep every face inside the frame.",
  confirmLabel = "Crop photo",
  confirmDisabled = false,
  keepOpen = false,
  doneLabel = "Done",
  children,
}: ImageCropDialogProps) {
  const [isMounted, setIsMounted] = useState(false)
  const [index, setIndex] = useState(0)
  const [imageSrc, setImageSrc] = useState("")
  const [naturalSize, setNaturalSize] = useState<Size | null>(null)
  const [containerSize, setContainerSize] = useState<Size>({ width: 0, height: 0 })
  const [cropRect, setCropRect] = useState<CropRect | null>(null)
  const [selectedAspect, setSelectedAspect] = useState<number | undefined>(undefined)
  const [isApplying, setIsApplying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [drag, setDrag] = useState<DragState | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  const currentFile = files[index]
  const isMultiple = files.length > 1
  const activeAspect = aspectRatio ?? selectedAspect

  const display = useMemo(() => {
    if (!naturalSize || containerSize.width <= 0 || containerSize.height <= 0) return null
    return getDisplayRect(containerSize, naturalSize)
  }, [containerSize, naturalSize])

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!open) return
    setIndex(0)
    setSelectedAspect(undefined)
    setError(null)
  }, [open, files])

  useEffect(() => {
    if (!open || !currentFile) {
      setImageSrc("")
      setNaturalSize(null)
      setCropRect(null)
      return
    }

    let cancelled = false
    setImageSrc("")
    setNaturalSize(null)
    setCropRect(null)
    setError(null)

    readFileAsDataUrl(currentFile)
      .then(async (src) => {
        const image = await loadImage(src)
        if (cancelled) return
        setImageSrc(src)
        setNaturalSize({ width: image.naturalWidth || image.width, height: image.naturalHeight || image.height })
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Unable to load image")
      })

    return () => {
      cancelled = true
    }
  }, [currentFile, open])

  useEffect(() => {
    if (!isMounted) return
    document.body.style.overflow = open ? "hidden" : "unset"
    return () => {
      document.body.style.overflow = "unset"
    }
  }, [isMounted, open])

  useEffect(() => {
    if (!open || !stageRef.current) return

    const updateSize = () => {
      const rect = stageRef.current?.getBoundingClientRect()
      if (!rect) return
      setContainerSize({ width: rect.width, height: rect.height })
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(stageRef.current)
    return () => observer.disconnect()
  }, [open, imageSrc])

  useEffect(() => {
    if (!display) return
    setCropRect(centeredCrop(display, activeAspect))
  }, [display, activeAspect, currentFile])

  useEffect(() => {
    if (!drag || !display) return

    const handlePointerMove = (event: PointerEvent) => {
      event.preventDefault()
      setCropRect(updateCropFromDrag(drag, event.clientX, event.clientY, display, activeAspect))
    }

    const handlePointerUp = () => setDrag(null)

    window.addEventListener("pointermove", handlePointerMove)
    window.addEventListener("pointerup", handlePointerUp)
    window.addEventListener("pointercancel", handlePointerUp)
    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", handlePointerUp)
      window.removeEventListener("pointercancel", handlePointerUp)
    }
  }, [activeAspect, display, drag])

  const beginDrag = useCallback((mode: DragMode, event: React.PointerEvent) => {
    if (!cropRect) return
    event.preventDefault()
    event.stopPropagation()
    setDrag({ mode, startX: event.clientX, startY: event.clientY, startRect: cropRect })
  }, [cropRect])

  const advance = useCallback(() => {
    const nextIndex = index + 1
    if (nextIndex >= files.length) {
      onAllProcessed?.()
      return
    }

    setIndex(nextIndex)
    setCropRect(null)
    setError(null)
  }, [files.length, index, onAllProcessed])

  const handleApply = useCallback(async () => {
    if (!currentFile || !imageSrc || !cropRect || !display || !naturalSize) return

    try {
      setIsApplying(true)
      setError(null)
      const cropped = await cropFile(currentFile, imageSrc, cropRect, display, naturalSize)
      onConfirm(cropped)
      if (!keepOpen) advance()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to crop image")
    } finally {
      setIsApplying(false)
    }
  }, [advance, cropRect, currentFile, display, imageSrc, keepOpen, naturalSize, onConfirm])

  const handleSkip = useCallback(() => {
    if (!currentFile) return
    if (onSkip) {
      onSkip(currentFile)
    } else {
      onConfirm(currentFile)
    }
    advance()
  }, [advance, currentFile, onConfirm, onSkip])

  const resetCrop = useCallback(() => {
    if (display) setCropRect(centeredCrop(display, activeAspect))
  }, [activeAspect, display])

  const useFullImage = useCallback(() => {
    if (display) setCropRect(fullImageCrop(display, activeAspect))
  }, [activeAspect, display])

  if (!isMounted || !open || !currentFile) return null

  const cropBoxStyle = cropRect && display
    ? {
        left: display.left + cropRect.x,
        top: display.top + cropRect.y,
        width: cropRect.width,
        height: cropRect.height,
      }
    : undefined

  const FOCUS = "outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35"
  const QUIET = `inline-flex h-10 shrink-0 whitespace-nowrap items-center justify-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-ink-5 transition-colors sm:px-4 hover:bg-surface-3 hover:text-ink disabled:opacity-50 ${FOCUS}`
  const SECONDARY = `inline-flex h-10 shrink-0 whitespace-nowrap items-center justify-center rounded-full bg-surface px-3.5 text-[14px] font-medium text-ink sm:px-4 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)] transition-colors hover:bg-surface-3 disabled:opacity-50 ${FOCUS}`
  const PRIMARY = `inline-flex h-10 shrink-0 whitespace-nowrap items-center justify-center gap-2 rounded-full bg-primary px-4 text-[14px] sm:px-5 font-medium text-white transition-[background-color,scale] hover:bg-[color-mix(in_srgb,var(--primary)_88%,black)] active:scale-[0.98] disabled:opacity-50 ${FOCUS}`

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="crop-title">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" />
      <div className={`relative flex max-h-[94vh] w-full max-w-[880px] flex-col overflow-hidden rounded-[28px] bg-surface-2 p-2 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.5)] ${keepOpen ? "h-[94dvh]" : "h-[94dvh] sm:h-auto"}`}>
        {/* Header on the plate */}
        <div className="flex flex-wrap items-start justify-between gap-3 px-3 pb-3 pt-3 sm:px-4">
          <div className="min-w-0">
            <h2 id="crop-title" className="!text-[18px] !font-medium !leading-6 !tracking-[-0.02em] text-ink">
              {title}
            </h2>
            <p className="mt-0.5 !text-[13px] !leading-5 !text-ink-6">
              {isMultiple ? `Photo ${index + 1} of ${files.length} · ` : ""}
              {hint}
            </p>
          </div>
          {!aspectRatio && !keepOpen ? (
            <div className="inline-flex gap-1 rounded-full bg-surface p-1 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.07)]" role="radiogroup" aria-label="Shape">
              {aspectOptions.map((option) => {
                const selected = option.value === selectedAspect
                return (
                  <button
                    key={option.label}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setSelectedAspect(option.value)}
                    className={`h-8 rounded-full px-3.5 text-[13px] font-medium transition-colors ${FOCUS} ${
                      selected ? "bg-ink text-surface" : "text-ink-5 hover:text-ink"
                    }`}
                  >
                    {option.label === "1:1" ? "Square" : option.label}
                  </button>
                )
              })}
            </div>
          ) : null}
        </div>

        {/* The stage. On phones it takes the room the controls leave, so the buttons are never cut off. */}
        <div ref={stageRef} className={`relative overflow-hidden rounded-[22px] bg-[#1c1a18] ${keepOpen ? "min-h-[150px] flex-1" : "min-h-[200px] flex-1 sm:h-[58vh] sm:min-h-[300px] sm:flex-none"}`}>
          {imageSrc && display ? (
            <>
              <img
                src={imageSrc}
                alt="Crop preview"
                draggable={false}
                className="absolute select-none"
                style={{
                  left: display.left,
                  top: display.top,
                  width: display.width,
                  height: display.height,
                }}
              />
              {cropRect && cropBoxStyle ? (
                <div
                  role="presentation"
                  onPointerDown={(event) => beginDrag("move", event)}
                  className="absolute touch-none cursor-move rounded-[4px] shadow-[0_0_0_9999px_rgba(20,18,16,0.6),inset_0_0_0_2px_white] active:cursor-grabbing"
                  style={cropBoxStyle}
                >
                  <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                    {Array.from({ length: 9 }).map((_, cellIndex) => (
                      <div key={cellIndex} className="border border-white/25" />
                    ))}
                  </div>
                  {handles.map((handle) => (
                    <span
                      key={handle.mode}
                      aria-hidden="true"
                      onPointerDown={(event) => beginDrag(handle.mode, event)}
                      className={`absolute z-20 grid size-6 place-items-center ${handle.className}`}
                    >
                      <span
                        className={`block bg-white shadow-[0_1px_4px_rgb(0_0_0/0.45)] ${
                          handle.mark === "corner" ? "size-3.5 rounded-full" : handle.mark === "horizontal" ? "h-5 w-1.5 rounded-full" : "h-1.5 w-5 rounded-full"
                        }`}
                      />
                    </span>
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-[14px] text-white/70">Loading photo…</div>
          )}
        </div>

        {children ? <div className="min-h-0 overflow-y-auto px-2 pt-3 sm:px-3">{children}</div> : null}

        {/* Actions on the plate */}
        {error ? <p className="mx-3 mt-3 !text-[13.5px] !text-red-700">{error}</p> : null}
        <div className="flex flex-wrap items-center gap-2 px-2 pb-1 pt-3 sm:px-3">
          <div className={`flex items-center gap-0.5 ${keepOpen ? "hidden" : ""}`}>
            <button type="button" onClick={resetCrop} disabled={!display || isApplying} className={QUIET}>
              <RotateCcw className="size-4" />
              Reset
            </button>
            {keepOpen ? null : (
              <button type="button" onClick={useFullImage} disabled={!display || isApplying} className={QUIET}>
                <Maximize2 className="size-4" />
                <span className="hidden sm:inline">Whole photo</span>
                <span className="sm:hidden">Whole</span>
              </button>
            )}
          </div>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            {keepOpen ? (
              <button type="button" onClick={onCancel} disabled={isApplying} className={SECONDARY}>
                {doneLabel}
              </button>
            ) : isMultiple ? (
              <button type="button" onClick={handleSkip} disabled={isApplying} className={SECONDARY}>
                Skip this one
              </button>
            ) : (
              <>
                <button type="button" onClick={onCancel} disabled={isApplying} className={QUIET}>
                  Cancel
                </button>
                <button type="button" onClick={handleSkip} disabled={isApplying} className={SECONDARY}>
                  Don&apos;t crop
                </button>
              </>
            )}
            <button type="button" onClick={handleApply} disabled={isApplying || confirmDisabled || !cropRect || !display || !imageSrc} className={PRIMARY}>
              {keepOpen ? null : <Crop className="size-4" />}
              {isApplying ? "Cropping…" : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
