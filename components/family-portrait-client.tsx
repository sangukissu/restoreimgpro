"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Check, Download, Minus, Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useImageCrop } from "@/hooks/use-image-crop"
import { useCheckoutDraft } from "@/hooks/use-checkout-draft"
import { FAMILY_PORTRAIT_THEMES, MAX_PORTRAIT_SUBJECTS, getOrderedThemes, getThemeById } from "@/lib/family-portrait/themes"
import { SCENE_PREVIEWS } from "@/lib/family-portrait/scene-previews"
import type { ClothingMode } from "@/lib/family-portrait/themes"
import type { AspectRatio } from "@/components/family-portrait/generation-step"
import { ActionBar, BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, Choice, DropZone, FOCUS, MenuSelect, PhotoTile, ResultActions, Step, StepNote, ToolHeader, Workspace } from "@/components/workspace/kit"
import { trackEvent, identifyUser } from "@/lib/analytics"
import { GenerationStage } from "@/components/workspace/stage"
import { ResultFeedback } from "@/components/workspace/result-feedback"

const ACCEPTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
])
const MAX_IMAGE_SIZE_BYTES = 20 * 1024 * 1024
const MAX_REFERENCE_PHOTOS = 8
/** A family portrait joins people from separate photos, so it needs at least two. */
const MIN_REFERENCE_PHOTOS = 2
const MAX_PETS = 5
const ASPECT_RATIOS: AspectRatio[] = ["1:1", "3:4", "4:3", "16:9"]

function fileIdentity(file: File) {
  return `${file.name}:${file.size}:${file.lastModified}`
}

export default function FamilyPortraitClient({
  userCredits,
  user,
  initialThemeId = "studio-matte-black",
}: {
  userCredits: number
  user: { email: string; id: string }
  initialThemeId?: string
}) {
  // Step 1: Scene & Theme
  const [themeId, setThemeId] = useState<string>(initialThemeId)

  // Step 2: Upload Files
  const [files, setFiles] = useState<File[]>([])

  // Step 3: Quantity & Clothing
  const [personCount, setPersonCount] = useState<number>(2)
  const [petCount, setPetCount] = useState<number>(0)
  const [clothingMode, setClothingMode] = useState<ClothingMode>(
    () => getThemeById(initialThemeId).defaultClothingMode
  )

  // Step 4: Generation settings & execution
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("4:3")
  const [isLoading, setIsLoading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<string | null>(null)
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const [familyPortraitId, setFamilyPortraitId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const totalSubjectCount = personCount + petCount

  // Never more than the portrait limit in total: when photos raise the people count, pets give way first.
  useEffect(() => {
    if (personCount + petCount > MAX_PORTRAIT_SUBJECTS) setPetCount(Math.max(0, MAX_PORTRAIT_SUBJECTS - personCount))
  }, [personCount, petCount])

  useEffect(() => {
    if (totalSubjectCount > 6 && aspectRatio !== "16:9") {
      setAspectRatio("16:9")
    }
  }, [aspectRatio, totalSubjectCount])

  useEffect(() => {
    if (user?.id) {
      identifyUser(user.id)
    }
  }, [user?.id])

  const { toast } = useToast()

  // When theme changes, auto-set the clothing mode to the theme's default
  const handleThemeChange = useCallback((newThemeId: string) => {
    setThemeId(newThemeId)
    const theme = getThemeById(newThemeId)
    setClothingMode(theme.defaultClothingMode)
  }, [])

  const appendProcessedFile = useCallback((file: File) => {
    setFiles((prev) => {
      if (prev.length >= MAX_REFERENCE_PHOTOS) return prev

      const existingFiles = new Set(prev.map(fileIdentity))
      if (existingFiles.has(fileIdentity(file))) return prev

      const next = [...prev, file]
      setPersonCount((prevCount) => Math.min(MAX_PORTRAIT_SUBJECTS, Math.max(prevCount, next.length)))
      return next
    })
  }, [])

  const { startCropping, CropDialog } = useImageCrop({
    onCropped: appendProcessedFile,
    onSkipped: appendProcessedFile,
  })

  const handleAddFiles = useCallback((incoming: File[]) => {
    const availableSlots = Math.max(0, MAX_REFERENCE_PHOTOS - files.length)
    if (availableSlots === 0) {
      toast.error(`You can upload up to ${MAX_REFERENCE_PHOTOS} reference photos.`)
      return
    }

    const knownFiles = new Set(files.map(fileIdentity))
    const validFiles: File[] = []
    const validationErrors: string[] = []

    for (const file of incoming) {
      const identity = fileIdentity(file)
      if (knownFiles.has(identity)) continue

      if (!ACCEPTED_IMAGE_TYPES.has(file.type.toLowerCase())) {
        validationErrors.push(`${file.name}: only JPG, PNG, and WebP images are supported.`)
        continue
      }

      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        validationErrors.push(`${file.name}: image must be less than 20MB.`)
        continue
      }

      knownFiles.add(identity)
      validFiles.push(file)
    }

    const filesToCrop = validFiles.slice(0, availableSlots)
    if (validFiles.length > availableSlots) {
      validationErrors.push(
        `Only the first ${availableSlots} image${availableSlots === 1 ? "" : "s"} fit within the ${MAX_REFERENCE_PHOTOS}-photo limit.`
      )
    }

    if (validationErrors.length > 0) {
      const message = validationErrors.join(" ")
      setError(message)
      toast.error(message)
    } else {
      setError(null)
    }

    if (filesToCrop.length > 0) {
      startCropping(filesToCrop)
    }
  }, [files, startCropping, toast])

  const handleRemoveFile = useCallback((index: number) => {
    setFiles((prev) => {
      const next = prev.filter((_, i) => i !== index)
      setPersonCount(Math.max(1, next.length))
      return next
    })
  }, [])

  const handleGenerate = async () => {
    try {
      setIsLoading(true)
      setError(null)
      setResultUrl(null)
      setUploadStatus("Validating reference photos...")

      if (files.length < MIN_REFERENCE_PHOTOS) {
        setError(`Please add at least ${MIN_REFERENCE_PHOTOS} photos.`)
        setIsLoading(false)
        return
      }

      if (userCredits < 2) {
        const message = "You need 2 credits to generate a family portrait."
        toast.error(message)
        setError(message)
        setIsLoading(false)
        return
      }

      // 1. Upload files to Cloudflare R2 directly using presigned PUT URLs
      const uploadedKeys: string[] = []
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        setUploadStatus(`Preparing secure storage for photo ${i + 1} of ${files.length}...`)

        const presignedRes = await fetch("/api/r2/presigned-upload-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: file.name,
            contentType: file.type,
          }),
        })

        if (!presignedRes.ok) {
          const errData = await presignedRes.json().catch(() => ({}))
          throw new Error(errData?.error || `Failed to prepare storage for ${file.name}`)
        }

        const { uploadUrl, key } = await presignedRes.json()

        setUploadStatus(`Uploading photo ${i + 1} of ${files.length}...`)

        const uploadRes = await fetch(uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        })

        if (!uploadRes.ok) {
          throw new Error(`Failed to upload ${file.name} to R2 storage`)
        }

        uploadedKeys.push(key)
      }

      setUploadStatus("Composing your family portrait (this may take 1-2 minutes)...")

      trackEvent("portrait_generation_started", {
        theme_id: themeId,
        person_count: personCount,
        pet_count: petCount,
        aspect_ratio: aspectRatio,
      })

      // 2. Trigger AI synthesis with the structured parameters & prompt builder
      const res = await fetch("/api/family-portrait", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          themeId,
          personCount,
          petCount,
          clothingMode,
          aspectRatio,
          images: uploadedKeys,
        }),
      })

      const contentType = res.headers.get("content-type") || ""
      let payload: any = null
      if (contentType.includes("application/json")) {
        try {
          payload = await res.json()
        } catch {
          payload = { error: "Invalid JSON response" }
        }
      } else {
        const text = await res.text()
        payload = { error: text }
      }

      if (!res.ok) {
        if (res.status === 402) {
          const message = payload?.error || "You don't have enough credits."
          toast.error(message)
          throw new Error(message)
        }
        const message = payload?.error || "Failed to generate family portrait"
        toast.error(message)
        throw new Error(message)
      }

      setResultUrl(payload.imageUrl)
      setFamilyPortraitId(payload.familyPortraitId || null)
      trackEvent("portrait_generation_completed", {
        theme_id: themeId,
        portrait_id: payload.familyPortraitId || "",
      })
      toast.success("Family portrait generated!")
    } catch (err: any) {
      const msg = err?.message || "Unexpected error during generation"
      setError(msg)
      toast.error(msg)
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
      const contentType = response.headers.get("content-type") || "image/png"
      const ext = contentType.split("/")[1]?.split(";")[0] || "png"
      a.href = url
      a.download = `family-portrait-${Date.now()}.${ext}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
      trackEvent("portrait_downloaded", { tool: "family_portrait" })
    } catch (error) {
      console.error("Error downloading image:", error)
      alert("Failed to download image")
    }
  }

  const handleReset = () => {
    setResultUrl(null)
    setFamilyPortraitId(null)
    setFiles([])
    setError(null)
  }

  /* Two stages on one workspace, so nothing scrolls into a long form: first the people (photos and counts),
     then the setting, chosen from real example portraits in the canvas, with clothes, shape and Create in
     the panel. Each finished step stays visible with a Change link back. */
  const [stage, setStage] = useState<"people" | "setting">("people")
  const [category, setCategory] = useState<string>("All")
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files])
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews])

  useCheckoutDraft({
    tool: "family-portrait",
    userId: user.id,
    capture: () =>
      files.length > 0 && !isLoading
        ? {
            files,
            settings: {
              themeId,
              personCount,
              petCount,
              clothingMode,
              aspectRatio,
              stage: resultUrl ? "setting" : stage,
            },
          }
        : null,
    restore: ({ files: savedFiles, settings }) => {
      const photos = savedFiles.slice(0, MAX_REFERENCE_PHOTOS)
      const savedPeople = Number(settings.personCount)
      const people = Number.isInteger(savedPeople)
        ? Math.min(MAX_PORTRAIT_SUBJECTS, Math.max(1, savedPeople))
        : Math.max(1, photos.length)
      const savedPets = Number(settings.petCount)
      setFiles(photos)
      setPersonCount(people)
      setPetCount(Number.isInteger(savedPets) ? Math.min(MAX_PETS, MAX_PORTRAIT_SUBJECTS - people, Math.max(0, savedPets)) : 0)
      if (FAMILY_PORTRAIT_THEMES.some((t) => t.id === settings.themeId)) setThemeId(settings.themeId as string)
      if (settings.clothingMode === "preserve" || settings.clothingMode === "restyle") setClothingMode(settings.clothingMode)
      if (ASPECT_RATIOS.includes(settings.aspectRatio as AspectRatio)) setAspectRatio(settings.aspectRatio as AspectRatio)
      setStage(settings.stage === "setting" && photos.length >= MIN_REFERENCE_PHOTOS ? "setting" : "people")
    },
  })

  const theme = getThemeById(themeId)
  const wideRequired = totalSubjectCount > 6
  const narrowDisabled = personCount >= 3
  const hasFiles = files.length > 0
  const enough = files.length >= MIN_REFERENCE_PHOTOS
  const room = MAX_PORTRAIT_SUBJECTS - totalSubjectCount
  const orderedThemes = getOrderedThemes()
  const categories = ["All", ...Array.from(new Set(orderedThemes.map((t) => t.category)))]
  const scenes = orderedThemes.filter((t) => category === "All" || t.category === category)
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
  const who = `${plural(personCount, "person", "people")}${petCount ? `, ${plural(petCount, "pet", "pets")}` : ""}`

  const changeLink = (label: string, onClick: () => void) => (
    <button type="button" onClick={onClick} disabled={isLoading} className="text-[13px] font-medium text-ink underline decoration-edge/30 underline-offset-[3px] hover:decoration-edge/60 disabled:opacity-50">
      {label}
    </button>
  )

  const stepper = (label: string, value: number, min: number, max: number, onChange: (n: number) => void) => (
    <div className="flex items-center justify-between rounded-[14px] bg-surface px-3.5 py-2 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]">
      <span className="text-[14px] text-ink">{label}</span>
      <span className="flex items-center gap-1">
        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className={`grid size-8 place-items-center rounded-full text-ink-5 transition-colors hover:bg-surface-3 hover:text-ink disabled:opacity-30 ${FOCUS}`}>
          <Minus className="size-4" />
        </button>
        <span className="w-6 text-center text-[15px] font-medium tabular-nums text-ink">{value}</span>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)} className={`grid size-8 place-items-center rounded-full text-ink-5 transition-colors hover:bg-surface-3 hover:text-ink disabled:opacity-30 ${FOCUS}`}>
          <Plus className="size-4" />
        </button>
      </span>
    </div>
  )

  const sceneGallery = (
    <div className="flex max-h-[72vh] min-h-0 flex-1 flex-col lg:absolute lg:inset-0 lg:max-h-none">
      <div className="flex items-center gap-2.5 border-b border-edge/[0.07] px-3 py-2 sm:px-4 sm:py-2.5">
        <span aria-hidden="true" className="grid size-[22px] shrink-0 place-items-center rounded-full bg-ink text-surface">
          <Check className="size-3" strokeWidth={2.5} />
        </span>
        <span className="flex shrink-0 -space-x-2" aria-hidden="true">
          {previews.slice(0, 4).map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="" className="size-7 rounded-full object-cover ring-2 ring-surface" />
          ))}
        </span>
        <span className="min-w-0 flex-1 truncate text-[13.5px] text-ink-4">
          {plural(files.length, "photo", "photos")} · {who}
        </span>
        {changeLink("Change", () => setStage("people"))}
      </div>
      <div className="border-b border-edge/[0.07] px-3 pb-2.5 pt-3 sm:px-4 sm:pb-3 sm:pt-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="text-[15px] font-medium text-ink">Choose a setting</div>
          {/* Phones: one menu instead of three rows of chips. */}
          <div className="sm:hidden">
            <MenuSelect
              label="Kind of setting"
              value={category}
              onChange={setCategory}
              options={categories.map((c) => ({
                value: c,
                label: c === "All" ? "All settings" : c,
                note: String(c === "All" ? FAMILY_PORTRAIT_THEMES.length : FAMILY_PORTRAIT_THEMES.filter((t) => t.category === c).length),
              }))}
            />
          </div>
        </div>
        <div className="mt-0.5 hidden text-[13px] text-ink-6 sm:block">Real portraits made with BringBack. Yours will have your family in it.</div>
        <div className="mt-3 hidden flex-wrap gap-1.5 sm:flex" role="tablist" aria-label="Kind of setting">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={c === category}
              onClick={() => setCategory(c)}
              className={`h-8 rounded-full px-2.5 text-[13px] font-medium transition-colors ${FOCUS} ${
                c === category ? "bg-ink text-surface" : "bg-surface-2 text-ink-5 hover:text-ink"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <ul role="radiogroup" aria-label="Setting" className="m-0 grid flex-1 list-none auto-rows-max grid-cols-2 gap-1.5 overflow-y-auto p-2 sm:grid-cols-3 sm:gap-2.5 sm:p-4">
        {scenes.map((t) => {
          const on = t.id === themeId
          const src = SCENE_PREVIEWS[t.id]
          return (
            <li key={t.id}>
              <button
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => handleThemeChange(t.id)}
                className={`group block w-full rounded-[18px] p-1.5 text-left transition-colors ${FOCUS} ${
                  on ? "bg-surface-2 shadow-[0_0_0_2px_rgb(var(--edge-rgb)/0.7)]" : "hover:bg-surface-2"
                }`}
              >
                <span className="relative block aspect-[4/3] overflow-hidden rounded-[13px] bg-surface-2">
                  {src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                  ) : (
                    <span className="absolute inset-0 flex items-center p-3 text-[12.5px] leading-[1.45] text-ink-5">{t.description}</span>
                  )}
                  {on ? (
                    <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-ink text-surface">
                      <Check className="size-3.5" strokeWidth={2.5} />
                    </span>
                  ) : null}
                </span>
                <span className="mt-1.5 block px-1 text-[13.5px] font-medium leading-tight text-ink">{t.name}</span>
                <span className="block px-1 pb-0.5 text-[12px] text-ink-6">{t.category}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )

  let canvas: React.ReactNode
  if (resultUrl) {
    canvas = (
      <div className="flex flex-1 items-center justify-center p-2 sm:p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={resultUrl} alt="Your family portrait" className="block max-h-[580px] w-auto max-w-full rounded-[16px] object-contain" />
      </div>
    )
  } else if (isLoading) {
    canvas = (
      <GenerationStage
        scene="portrait"
        images={previews}
        title={uploadStatus || "Composing your family portrait"}
        typical="usually 1 to 2 minutes"
      />
    )
  } else if (stage === "setting") {
    canvas = sceneGallery
  } else if (!hasFiles) {
    canvas = (
      <DropZone
        multiple
        onFiles={handleAddFiles}
        title="Drop a photo of each person"
        hint={`${MIN_REFERENCE_PHOTOS} to ${MAX_REFERENCE_PHOTOS} photos · one person or pet in each`}
      />
    )
  } else {
    canvas = (
      <div className="flex-1 p-2 sm:p-4">
        <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-3 xl:grid-cols-4">
          {files.map((f, i) => (
            <li key={`${f.name}-${f.size}-${f.lastModified}`}>
              <PhotoTile src={previews[i]} alt={f.name} onRemove={() => handleRemoveFile(i)} caption={`Photo ${i + 1}`} />
            </li>
          ))}
          {files.length < MAX_REFERENCE_PHOTOS ? (
            <li>
              <DropZone compact multiple onFiles={handleAddFiles} title="Add someone" hint={`${MAX_REFERENCE_PHOTOS - files.length} more allowed`} className="aspect-square [&>button]:h-full" />
            </li>
          ) : null}
        </ul>
      </div>
    )
  }

  let panel: React.ReactNode
  if (resultUrl) {
    panel = (
      <>
        <ToolHeader status title="Your portrait is ready" description={`${theme.name}, made from ${plural(files.length, "photo", "photos")}.`} />
        <Step n={1} title="Photos" state="done" />
        <Step n={2} title="Who's in it" state="done" />
        <Step n={3} title="Setting" state="done" />
        <Step n={4} title="Clothes and shape" state="done">
          <StepNote>Saved to My Media, where it stays until you delete it.</StepNote>
        </Step>
        <ResultActions>
          <ResultFeedback key={familyPortraitId} tool="family_portrait" generationId={familyPortraitId} />
          <button type="button" onClick={handleDownload} className={BTN_PRIMARY}>
            <Download className="size-4" />
            Download portrait
          </button>
          <button
            type="button"
            onClick={() => {
              setResultUrl(null)
              setFamilyPortraitId(null)
              setStage("setting")
            }}
            className={BTN_SECONDARY}
          >
            Try another setting · 2 credits
          </button>
          <button
            type="button"
            onClick={() => {
              handleReset()
              setStage("people")
            }}
            className={`${BTN_QUIET} w-full`}
          >
            Start a new portrait
          </button>
        </ResultActions>
      </>
    )
  } else if (stage === "people") {
    panel = (
      <>
        <ToolHeader title="Family portrait" description="Everyone together in one portrait, even people who never shared a photo." />
        <Step n={1} title="Add a photo of each person" state={enough ? "done" : "active"}>
          <StepNote>
            {enough
              ? `${plural(files.length, "photo", "photos")} added.`
              : hasFiles
                ? "1 photo added. Add at least one more, one for each person or pet."
                : `At least ${MIN_REFERENCE_PHOTOS} photos, one for each person or pet. An old print of someone you've lost works too.`}
          </StepNote>
        </Step>
        <Step n={2} title="Who's in it" state={hasFiles ? "active" : "todo"}>
          <div className="grid gap-1.5">
            {stepper("People", personCount, 1, Math.min(MAX_PORTRAIT_SUBJECTS, personCount + room), setPersonCount)}
            {stepper("Pets", petCount, 0, Math.min(MAX_PETS, petCount + room), setPetCount)}
          </div>
          <div className="mt-2 text-[12.5px] leading-[1.45] text-ink-6">
            Count everyone across all the photos. Up to {MAX_PORTRAIT_SUBJECTS} in total
            {room === 0 ? " — you've reached it." : ` (${totalSubjectCount} of ${MAX_PORTRAIT_SUBJECTS}).`}
            {" "}In bigger groups AI distorts faces, so we stop before using any credits.
          </div>
        </Step>
        <Step n={3} title="Choose a setting" state="todo" />
        <Step n={4} title="Clothes and shape" state="todo" />
        <div className="mt-auto px-1 pt-4">
          <button type="button" onClick={() => setStage("setting")} disabled={!enough} className={BTN_PRIMARY}>
            {enough ? "Next: choose a setting" : `Add at least ${MIN_REFERENCE_PHOTOS} photos`}
          </button>
        </div>
      </>
    )
  } else {
    const src = SCENE_PREVIEWS[themeId]
    panel = (
      <>
        <ToolHeader title="Family portrait" description="Everyone together in one portrait, even people who never shared a photo." />
        <Step n={3} title="Setting" state="done">
          <div className="flex items-center gap-3">
            <span className="relative size-11 shrink-0 overflow-hidden rounded-[10px] bg-surface-3">
              {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt="" className="size-full object-cover" />
              ) : null}
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-medium text-ink">{theme.name}</span>
              <span className="block text-[12.5px] text-ink-6">
                Pick another <span className="lg:hidden">above</span>
                <span className="hidden lg:inline">on the left</span>
              </span>
            </span>
          </div>
        </Step>
        <Step n={4} title="Clothes and shape" state="active">
          <Choice
            label="Clothes"
            value={clothingMode}
            onChange={setClothingMode}
            options={[
              { value: "preserve", label: "Keep their own clothes", hint: "Best for keeping faces true to the photos." },
              { value: "restyle", label: "Match the setting", hint: "Everyone in coordinated outfits for the scene." },
            ]}
          />
          <div className="mt-3 grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Shape">
            {ASPECT_RATIOS.map((ratio) => {
              const disabled = wideRequired ? ratio !== "16:9" : (ratio === "1:1" || ratio === "3:4") && narrowDisabled
              const on = aspectRatio === ratio
              const label = ratio === "1:1" ? "Square" : ratio === "3:4" ? "Tall" : ratio === "4:3" ? "Wide" : "Extra wide"
              return (
                <button
                  key={ratio}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={disabled}
                  onClick={() => setAspectRatio(ratio)}
                  className={`rounded-[12px] px-1 py-2 text-center text-[12px] font-medium leading-tight transition-colors disabled:opacity-35 ${FOCUS} ${
                    on ? "bg-surface text-ink shadow-[0_0_0_1.5px_rgb(var(--edge-rgb)/0.55)]" : "text-ink-5 hover:bg-surface-3"
                  }`}
                >
                  {label}
                  <span className="block text-[11px] font-normal tabular-nums text-ink-6">{ratio}</span>
                </button>
              )
            })}
          </div>
          {wideRequired || narrowDisabled ? (
            <div className="mt-2 text-[12.5px] leading-[1.45] text-ink-6">
              {wideRequired ? "Groups of more than 6 need the extra wide shape." : "Groups of 3 or more need a wide shape."}
            </div>
          ) : null}
        </Step>
        {error ? (
          <div className="mx-1 mb-1 rounded-[14px] bg-red-50 px-4 py-3 text-[13.5px] text-red-700 dark:bg-red-950/40 dark:text-red-300" role="alert">
            {error}
          </div>
        ) : null}
        <ActionBar label="Create portrait" cost={2} proof="family-portrait" credits={userCredits} onAction={handleGenerate} disabled={!enough} busy={isLoading} busyLabel="Composing…" />
      </>
    )
  }

  return (
    <>
      <CropDialog />
      <Workspace canvas={canvas} panel={panel} />
    </>
  )
}
