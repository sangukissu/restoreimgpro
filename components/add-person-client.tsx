"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Download, UserPlus } from "lucide-react"
import { MakeCardButton } from "@/components/christmas-card/make-card-button"
import { ActionBar, BTN_PRIMARY, BTN_QUIET, CanvasCompare, DropZone, FOCUS, PhotoTile, ResultActions, Step, StepNote, ToolHeader, Workspace } from "@/components/workspace/kit"
import { useToast } from "@/hooks/use-toast"
import { useImageCrop } from "@/hooks/use-image-crop"
import { useCheckoutDraft } from "@/hooks/use-checkout-draft"
import { GenerationStage } from "@/components/workspace/stage"
import { ResultFeedback } from "@/components/workspace/result-feedback"

type Placement = "left" | "center-left" | "center" | "center-right" | "right"
type Slot = "base" | "person"

const acceptTypes = "image/jpeg,image/jpg,image/png,image/webp"
const maxSizeBytes = 20 * 1024 * 1024

const placements: { value: Placement; label: string }[] = [
  { value: "left", label: "Left" },
  { value: "center-left", label: "Left of centre" },
  { value: "center", label: "Centre" },
  { value: "center-right", label: "Right of centre" },
  { value: "right", label: "Right" },
]

export default function AddPersonClient({
  userCredits,
  user,
}: {
  userCredits: number
  user: { email: string; id: string }
}) {
  const [credits, setCredits] = useState(userCredits)
  const [baseFile, setBaseFile] = useState<File | null>(null)
  const [personFile, setPersonFile] = useState<File | null>(null)
  const [activeSlot, setActiveSlot] = useState<Slot | null>(null)
  const [placement, setPlacement] = useState<Placement>("center")
  const [context, setContext] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<string | null>(null)
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const [generationId, setGenerationId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const baseInputRef = useRef<HTMLInputElement>(null)
  const personInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const validateFile = useCallback((file: File) => {
    if (!acceptTypes.split(",").includes(file.type)) {
      throw new Error("Only JPG, PNG and WebP images are supported")
    }
    if (file.size > maxSizeBytes) {
      throw new Error("Image must be less than 20MB")
    }
  }, [])

  const setSlotFile = useCallback((file: File) => {
    if (activeSlot === "base") setBaseFile(file)
    if (activeSlot === "person") setPersonFile(file)
  }, [activeSlot])

  const { startCropping, CropDialog } = useImageCrop({
    onCropped: setSlotFile,
    onCancel: () => setActiveSlot(null),
    onAllProcessed: () => setActiveSlot(null),
  })

  const uploadToR2 = async (file: File, label: string) => {
    setUploadStatus(`Preparing ${label} upload...`)
    const presignedRes = await fetch("/api/r2/presigned-upload-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename: file.name, contentType: file.type, folder: "add-person" }),
    })

    if (!presignedRes.ok) {
      const payload = await presignedRes.json().catch(() => ({}))
      throw new Error(payload?.error || `Failed to prepare ${label}`)
    }

    const { uploadUrl, key } = await presignedRes.json()
    setUploadStatus(`Uploading ${label}...`)

    const uploadRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    })

    if (!uploadRes.ok) {
      throw new Error(`Failed to upload ${label}`)
    }

    return key as string
  }

  const handleGenerate = async () => {
    if (!baseFile || !personFile) return

    if (credits < 2) {
      const message = "You need 2 credits to add a person to a photo."
      setError(message)
      toast.error(message)
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      setResultUrl(null)
      setGenerationId(null)

      const baseKey = await uploadToR2(baseFile, "base photo")
      const personKey = await uploadToR2(personFile, "person photo")

      setUploadStatus("Adding the person to your photo...")
      const response = await fetch("/api/add-person", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base_photo: baseKey,
          person_photo: personKey,
          placement,
          context,
          aspect_ratio: "auto",
        }),
      })

      const payload = await response.json().catch(() => ({}))
      if (!response.ok) {
        // Surface specific, friendlier messages for each known pre-check code.
        const code = payload?.code
        const details = payload?.details
        let message = payload?.error || "Failed to add person to photo"
        if (code === "MULTIPLE_PEOPLE_IN_SECOND_IMAGE" && details?.count) {
          message = `We detected ${details.count} people in the "person to add" photo. ${message}`
        } else if (code === "NO_PERSON_IN_SECOND_IMAGE") {
          message = `We couldn't find a person in the "person to add" photo. ${message}`
        } else if (code === "PUBLIC_FIGURE_OR_RESTRICTED_CONTENT") {
          message = `For privacy and safety, we can't edit photos that include recognizable public figures. ${message}`
        } else if (code === "PRECHECK_UNAVAILABLE") {
          message = `Our safety check is temporarily unavailable. Please try again in a moment. ${message}`
        }
        toast.error(message)
        throw new Error(message)
      }

      setResultUrl(payload.imageUrl)
      setGenerationId(payload.generationId || null)
      if (typeof payload.creditsRemaining === "number") setCredits(payload.creditsRemaining)
      toast.success("Person added to photo!")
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
      a.download = `add-person-${Date.now()}.${ext}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch {
      toast.error("Failed to download image")
    }
  }

  const reset = () => {
    setBaseFile(null)
    setPersonFile(null)
    setContext("")
    setPlacement("center")
    setResultUrl(null)
    setGenerationId(null)
    setError(null)
  }

  const pick = (files: File[], slot: Slot) => {
    const file = files[0]
    if (!file) return
    try {
      validateFile(file)
      setError(null)
      setActiveSlot(slot)
      startCropping([file])
    } catch (err) {
      const message = err instanceof Error ? err.message : "Invalid file"
      setError(message)
      toast.error(message)
    }
  }

  const basePreview = useMemo(() => (baseFile ? URL.createObjectURL(baseFile) : null), [baseFile])
  const personPreview = useMemo(() => (personFile ? URL.createObjectURL(personFile) : null), [personFile])
  useEffect(() => () => { if (basePreview) URL.revokeObjectURL(basePreview) }, [basePreview])
  useEffect(() => () => { if (personPreview) URL.revokeObjectURL(personPreview) }, [personPreview])
  useEffect(() => setCredits(userCredits), [userCredits])

  useCheckoutDraft({
    tool: "add-person",
    userId: user.id,
    capture: () => {
      if (isLoading || resultUrl || (!baseFile && !personFile)) return null
      return {
        files: [baseFile, personFile].filter((file): file is File => Boolean(file)),
        settings: { hasBase: Boolean(baseFile), hasPerson: Boolean(personFile), placement, context },
      }
    },
    restore: ({ files, settings }) => {
      const [first, second] = files
      const base = settings.hasBase ? first : undefined
      const person = settings.hasPerson ? (settings.hasBase ? second : first) : undefined
      if (base) setBaseFile(base)
      if (person) setPersonFile(person)
      if (placements.some((option) => option.value === settings.placement)) setPlacement(settings.placement as Placement)
      if (typeof settings.context === "string") setContext(settings.context.slice(0, 200))
    },
  })

  const both = Boolean(baseFile && personFile)
  const placementIndex = placements.findIndex((p) => p.value === placement)

  /** Tap where they should stand: a small copy of the family photo with five spots across it. */
  const placementPicker = (
    <div>
      <div
        role="radiogroup"
        aria-label="Where should they stand?"
        className="relative grid aspect-[16/10] grid-cols-5 overflow-hidden rounded-[14px] bg-surface-3 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)]"
      >
        {basePreview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={basePreview} alt="" className="absolute inset-0 size-full object-cover opacity-80" />
        ) : null}
        {placements.map((p, i) => {
          const on = p.value === placement
          return (
            <button
              key={p.value}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={p.label}
              onClick={() => setPlacement(p.value)}
              className={`relative flex items-end justify-center pb-2 transition-colors ${FOCUS} ${on ? "bg-white/35" : "hover:bg-white/20"} ${i ? "border-l border-white/40" : ""}`}
            >
              <span
                aria-hidden="true"
                className={`grid size-7 place-items-center rounded-full text-white shadow-[0_1px_4px_rgb(0_0_0/0.35)] transition-transform ${on ? "scale-100 bg-primary" : "scale-75 bg-black/45"}`}
              >
                <UserPlus className="size-3.5" strokeWidth={2.2} />
              </span>
            </button>
          )
        })}
      </div>
      <div className="mt-1.5 text-center text-[12.5px] text-ink-6">
        {placementIndex >= 0 ? placements[placementIndex].label : "Centre"}
      </div>
    </div>
  )

  let canvas: React.ReactNode
  if (resultUrl && basePreview) {
    canvas = <CanvasCompare before={basePreview} after={resultUrl} beforeLabel="Original" afterLabel="Person added" />
  } else if (isLoading) {
    canvas = (
      <GenerationStage
        scene="add"
        images={[basePreview, personPreview]}
        title={uploadStatus || "Adding the person to your photo"}
        typical="usually under a minute"
      />
    )
  } else {
    const slot = (which: Slot, preview: string | null, label: string, title: string, hint: string) => (
      <div className="flex min-w-0 flex-col">
        <div className="mb-2 px-1 text-[13px] font-medium text-ink-5">{label}</div>
        {preview ? (
          <PhotoTile src={preview} alt={label} onRemove={() => (which === "base" ? setBaseFile(null) : setPersonFile(null))} />
        ) : (
          <DropZone compact onFiles={(files) => pick(files, which)} title={title} hint={hint} className="aspect-square [&>button]:h-full" />
        )}
      </div>
    )
    canvas = (
      <div className="flex flex-1 items-center justify-center p-2 sm:p-6">
        <div className="grid w-full max-w-[680px] grid-cols-2 items-start gap-2.5 sm:grid-cols-[3fr_2fr] sm:gap-4">
          {slot("base", basePreview, "The family photo", "Add the family photo", "the group or scene")}
          {slot("person", personPreview, "The person to add", "Add their photo", "one person on their own")}
        </div>
      </div>
    )
  }

  const panel = resultUrl ? (
    <>
      <ToolHeader status title="They're in the photo" description="Drag the line to compare with the original before you download." />
      <Step n={1} title="Add the family photo" state="done" />
      <Step n={2} title="Add the person" state="done" />
      <Step n={3} title="Choose where they stand" state="done">
        <StepNote>Saved to My Media, where it stays while you use your account.</StepNote>
      </Step>
      <ResultActions>
        <ResultFeedback key={generationId} tool="add_person" generationId={generationId} />
        <button type="button" onClick={handleDownload} className={BTN_PRIMARY}>
          <Download className="size-4" />
          Download photo
        </button>
        <MakeCardButton url={resultUrl} tool="add_person" />
        <button type="button" onClick={reset} className={`${BTN_QUIET} w-full`}>
          Add someone to another photo
        </button>
      </ResultActions>
    </>
  ) : (
    <>
      <ToolHeader title="Add a person" description="Bring someone who was missing into a family photo." />
      <Step n={1} title="Add the family photo" state={baseFile ? "done" : "active"}>
        {baseFile ? null : <StepNote>The group or scene you want them in. Up to 8 people in total works best. In bigger groups AI distorts faces, so we stop before using any credits.</StepNote>}
      </Step>
      <Step n={2} title="Add the person" state={personFile ? "done" : baseFile ? "active" : "todo"}>
        {personFile ? null : <StepNote>One person on their own, with the face clearly visible.</StepNote>}
      </Step>
      <Step n={3} title="Choose where they stand" state={both ? "active" : "todo"}>
        {placementPicker}
        <label className="mt-4 block">
          <span className="mb-1.5 block text-[13px] text-ink-6">Anything else? (optional)</span>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value.slice(0, 200))}
            maxLength={200}
            rows={2}
            placeholder="e.g. beside Grandma, behind the couple"
            className={`w-full resize-none rounded-[14px] bg-surface px-3.5 py-2.5 text-[14px] text-ink placeholder:text-ink-7 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)] ${FOCUS}`}
          />
        </label>
      </Step>
      {error ? (
        <div className="mx-1 mb-1 rounded-[14px] bg-red-50 px-4 py-3 text-[13.5px] text-red-700 dark:bg-red-950/40 dark:text-red-300" role="alert">
          {error}
        </div>
      ) : null}
      <ActionBar
        label="Add person"
        cost={2}
        proof="add-person"
        credits={credits}
        onAction={handleGenerate}
        disabled={!both}
        busy={isLoading}
        busyLabel={uploadStatus || "Adding…"}
        secondary={
          (baseFile || personFile) && !isLoading ? (
            <button type="button" onClick={reset} className={BTN_QUIET}>
              Start over
            </button>
          ) : null
        }
      />
    </>
  )

  return (
    <>
      <CropDialog />
      <Workspace canvas={canvas} panel={panel} />
    </>
  )
}
