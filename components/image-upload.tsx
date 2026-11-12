"use client"

import type React from "react"
import { useState, useRef, useCallback, useEffect } from "react"
import { AlertTriangle } from "lucide-react"
import { ActionBar, BTN_QUIET, Choice, DropZone, PhotoTile, Step, StepNote, ToolHeader, Workspace } from "@/components/workspace/kit"
import { DASHBOARD_TOOLS } from "@/components/dashboard/tools"
import { useImageCrop } from "@/hooks/use-image-crop"
import { trackEvent } from "@/lib/analytics"

export interface SelectedRestoreFile {
  clientId: string
  file: File
  localPreviewUrl: string
  preserveOriginalColors?: boolean
  error?: string
}

interface ImageUploadProps {
  onImagesSelect: (files: File[]) => void
  onRemoveImage: (clientId: string) => void
  onClearImages: () => void
  onRestore: () => void
  onPreserveOriginalColorsChange: (clientId: string, preserve: boolean) => void
  selectedItems: SelectedRestoreFile[]
  userCredits: number
}

const MAX_FILE_SIZE = 10 * 1024 * 1024
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
const MAX_DIMENSIONS = 7680
const MIN_DIMENSIONS = 100
const MAX_BATCH_SIZE = 5

export default function ImageUpload({
  onImagesSelect,
  onRemoveImage,
  onClearImages,
  onRestore,
  onPreserveOriginalColorsChange,
  selectedItems,
  userCredits,
}: ImageUploadProps) {
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isRestoring, setIsRestoring] = useState(false)
  const [keepColors, setKeepColors] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const uploadAttempts = useRef(0)
  const lastUploadTime = useRef(0)
  const { startCropping, CropDialog } = useImageCrop({
    onCropped: (file) => onImagesSelect([file]),
    onSkipped: (file) => onImagesSelect([file]),
  })

  const checkSpamProtection = () => {
    const now = Date.now()
    const timeSinceLastUpload = now - lastUploadTime.current

    if (uploadAttempts.current >= 5 && timeSinceLastUpload < 60000) {
      throw new Error("Too many upload attempts. Please wait a moment before trying again.")
    }

    if (timeSinceLastUpload < 2000) {
      throw new Error("Please wait a moment before uploading another image.")
    }
  }

  const validateFile = async (file: File): Promise<void> => {
    if (file.size > MAX_FILE_SIZE) {
      throw new Error(`${file.name}: file size must be less than ${(MAX_FILE_SIZE / 1024 / 1024).toFixed(0)}MB`)
    }

    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      throw new Error(`${file.name}: only JPG, PNG, and WebP images are supported`)
    }

    const extension = file.name.split(".").pop()?.toLowerCase()
    if (!["jpg", "jpeg", "png", "webp"].includes(extension || "")) {
      throw new Error(`${file.name}: invalid file extension`)
    }

    await new Promise<void>((resolve, reject) => {
      const img = new Image()
      const url = URL.createObjectURL(file)

      img.onload = () => {
        URL.revokeObjectURL(url)

        if (img.width > MAX_DIMENSIONS || img.height > MAX_DIMENSIONS) {
          reject(new Error(`${file.name}: dimensions must be less than ${MAX_DIMENSIONS}x${MAX_DIMENSIONS}px`))
          return
        }

        if (img.width < MIN_DIMENSIONS || img.height < MIN_DIMENSIONS) {
          reject(new Error(`${file.name}: dimensions must be at least ${MIN_DIMENSIONS}x${MIN_DIMENSIONS}px`))
          return
        }

        resolve()
      }

      img.onerror = () => {
        URL.revokeObjectURL(url)
        reject(new Error(`${file.name}: invalid image file`))
      }

      img.src = url
    })
  }

  const handleFiles = useCallback(
    async (files: FileList | File[] | null) => {
      if (!files || files.length === 0) return

      try {
        setIsProcessing(true)
        setUploadError(null)
        checkSpamProtection()

        const incomingFiles = Array.from(files)
        if (selectedItems.length + incomingFiles.length > MAX_BATCH_SIZE) {
          throw new Error(`You can restore up to ${MAX_BATCH_SIZE} photos at once.`)
        }

        const validFiles: File[] = []
        const errors: string[] = []

        for (const file of incomingFiles) {
          try {
            await validateFile(file)
            validFiles.push(file)
          } catch (error) {
            errors.push(error instanceof Error ? error.message : `${file.name}: upload failed`)
          }
        }

        if (validFiles.length > 0) {
          uploadAttempts.current++
          lastUploadTime.current = Date.now()
          trackEvent("image_selected", {
            count: validFiles.length,
            batch_total: selectedItems.length + validFiles.length,
          })
          startCropping(validFiles)
        }

        if (errors.length > 0) {
          setUploadError(errors.join("\n"))
        }
      } catch (error) {
        setUploadError(error instanceof Error ? error.message : "Upload failed. Please try again.")
      } finally {
        setIsProcessing(false)
        if (fileInputRef.current) fileInputRef.current.value = ""
      }
    },
    [selectedItems.length, startCropping],
  )

  // The colour choice applies to every photo in the batch, including ones added after it was made.
  useEffect(() => {
    for (const item of selectedItems) {
      if ((item.preserveOriginalColors === true) !== keepColors) onPreserveOriginalColorsChange(item.clientId, keepColors)
    }
  }, [keepColors, selectedItems, onPreserveOriginalColorsChange])

  const handleRestoreClick = () => {
    if (isRestoring || selectedItems.length === 0) return
    setIsRestoring(true)
    onRestore()
    setTimeout(() => setIsRestoring(false), 5000)
  }

  const restore = DASHBOARD_TOOLS[0]
  const header = <ToolHeader title={restore.label} description="Repair tears, stains, fading and blur in up to five photos at once." />
  const errorBox = uploadError ? (
    <div className="mx-3 mt-3 flex items-start gap-2.5 rounded-[14px] bg-red-50 px-4 py-3 text-[13.5px] text-red-700 sm:mx-4 dark:bg-red-950/40 dark:text-red-300" role="alert">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" />
      <div className="whitespace-pre-line">{uploadError}</div>
    </div>
  ) : null

  const colourStep = (state: "todo" | "active" | "done") => (
    <Step n={2} title="Choose colour" state={state}>
      <Choice
        label="Colour"
        value={keepColors ? "keep" : "add"}
        onChange={(v) => setKeepColors(v === "keep")}
        options={[
          { value: "add", label: "Add natural colour", hint: "Black-and-white and faded photos come back in colour." },
          { value: "keep", label: "Keep the original colours", hint: "Black-and-white or sepia stays as it is, only repaired." },
        ]}
      />
    </Step>
  )

  if (selectedItems.length > 0) {
    const n = selectedItems.length
    const single = n === 1
    return (
      <>
        <CropDialog />
        <Workspace
          canvas={
            <>
              {errorBox}
              <div className={`flex flex-1 p-2 sm:p-4 ${single ? "items-center justify-center" : "items-start"}`}>
                <ul className={`m-0 grid w-full list-none gap-2.5 p-0 ${single ? "max-w-[420px]" : "grid-cols-2 sm:grid-cols-3"}`}>
                  {selectedItems.map((item) => (
                    <li key={item.clientId}>
                      <PhotoTile
                        src={item.localPreviewUrl || "/placeholder.svg"}
                        alt={item.file.name}
                        onRemove={() => onRemoveImage(item.clientId)}
                        caption={item.file.name}
                      />
                    </li>
                  ))}
                  {n < MAX_BATCH_SIZE ? (
                    <li>
                      <DropZone
                        compact
                        multiple
                        busy={isProcessing}
                        onFiles={(files) => void handleFiles(files)}
                        title={single ? "Add another photo" : "Add more"}
                        hint={`${MAX_BATCH_SIZE - n} more allowed`}
                        className={single ? "" : "h-full"}
                      />
                    </li>
                  ) : null}
                </ul>
              </div>
            </>
          }
          panel={
            <>
              {header}
              <Step n={1} title="Add photos" state="done">
                <StepNote>
                  {n} photo{single ? "" : "s"} added{n < MAX_BATCH_SIZE ? `. You can add ${MAX_BATCH_SIZE - n} more.` : "."}
                </StepNote>
              </Step>
              {colourStep("active")}
              <ActionBar
                label={`Restore ${n} photo${single ? "" : "s"}`}
                cost={n}
                proof="restore"
                credits={userCredits}
                onAction={handleRestoreClick}
                busy={isRestoring}
                busyLabel="Starting…"
                secondary={
                  <button type="button" onClick={onClearImages} className={BTN_QUIET}>
                    Start over
                  </button>
                }
              />
            </>
          }
        />
      </>
    )
  }

  return (
    <>
      <CropDialog />
      <Workspace
        canvas={
          <>
            {errorBox}
            <DropZone
              multiple
              busy={isProcessing}
              onFiles={(files) => void handleFiles(files)}
              title="Drop old photos here"
              hint={`JPG, PNG or WebP up to 10 MB · up to ${MAX_BATCH_SIZE} at once`}
            />
          </>
        }
        panel={
          <>
            {header}
            <Step n={1} title="Add photos" state="active">
              <StepNote>A scan works best. A phone photo of the print, taken flat in daylight, works too.</StepNote>
            </Step>
            {colourStep("todo")}
            <ActionBar label="Restore photos" cost={1} proof="restore" credits={userCredits} onAction={() => {}} disabled />
          </>
        }
      />
    </>
  )
}