"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Check, Download, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useImageCrop } from "@/hooks/use-image-crop"
import { useCheckoutDraft } from "@/hooks/use-checkout-draft"
import { FAMILY_PORTRAIT_THEMES, MAX_PORTRAIT_SUBJECTS, getOrderedThemes, getThemeById } from "@/lib/family-portrait/themes"
import { PERSON_ROLES, castTotals, emptyCast, parseCast, repeatsPhoto, type CastPerson, type CastPhoto, type PersonRole } from "@/lib/family-portrait/cast"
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
const ASPECT_RATIOS: AspectRatio[] = ["1:1", "3:4", "4:3", "16:9"]
const PORTRAIT_CREDITS = 2
/** Longest edge of the small copies sent to the photo check. The full photos upload only at Create. */
const CHECK_IMAGE_EDGE = 768

function fileIdentity(file: File) {
  return `${file.name}:${file.size}:${file.lastModified}`
}

/** A small JPEG copy of a photo for the "Who's in it" check, as a data URL. */
async function shrinkForCheck(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const scale = Math.min(1, CHECK_IMAGE_EDGE / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL("image/jpeg", 0.82)
  } finally {
    URL.revokeObjectURL(url)
  }
}

type CheckState =
  | { status: "idle" }
  | { status: "checking"; key: string }
  // source "check": written by the photo check. "customer": the check failed, so the customer fills it in.
  | { status: "done"; key: string; photos: CastPhoto[]; source: "check" | "customer"; why?: "failed" | "limit" }

type PhotoNote = { kind: "none" | "repeat" | "maybe" | "sunglasses" | "unclear"; text: string }

const isRole = (value: string): value is PersonRole => (PERSON_ROLES as readonly string[]).includes(value)
const isPlainPet = (pet: string) => /^an? pet$/i.test(pet)

/** What the customer should know about one photo. "none" blocks Create until they answer it. */
function photoNotes(photos: CastPhoto[], index: number, source: "check" | "customer"): PhotoNote[] {
  const photo = photos[index]
  if (photo.people.length === 0 && photo.pets.length === 0) {
    return [{ kind: "none", text: source === "check" ? "We couldn't find anyone in this photo. Add who's in it, or remove the photo." : "Add who's in this photo." }]
  }
  const notes: PhotoNote[] = []
  const earlier = repeatsPhoto(photos, index)
  if (earlier) notes.push({ kind: "repeat", text: `Looks like the same person as photo ${earlier}, so they're counted once.` })
  // Only a hint: the customer decides. Shown when both photos point at each other (a one-way hint usually means a
  // cut-off person who was already left out), once per pair, on the later photo.
  const maybe = photo.people.find((p) => {
    const other = p.maybeSameAs
    if (!other || other >= index + 1 || !photos[other - 1]) return false
    return photos[other - 1].people.some((q) => q.maybeSameAs === index + 1)
  })?.maybeSameAs
  if (maybe) {
    notes.push({ kind: "maybe", text: `This might be the same person as in photo ${maybe}. If it is, leave one of them out with ×, or they'll appear twice.` })
  }
  const found = photo.people.filter((p) => !p.added)
  if (found.some((p) => p.sunglasses)) {
    notes.push({ kind: "sunglasses", text: "Sunglasses hide the eyes, so they'll stay on in the portrait. A photo without them works better." })
  }
  if (found.some((p) => p.unclear)) {
    notes.push({ kind: "unclear", text: "This face is small or blurry, so it may not come out like them. A clearer photo works better." })
  }
  return notes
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

  // Step 2: Who's in it. One check per set of photos, only for customers who can afford a portrait.
  const [check, setCheck] = useState<CheckState>({ status: "idle" })
  const photoSetKey = useMemo(() => files.map(fileIdentity).join("|"), [files])
  const current = check.status === "done" && check.key === photoSetKey ? check : null
  const checked = current?.photos ?? null
  const castSource = current?.source ?? null
  const checking = check.status === "checking" && check.key === photoSetKey
  const canCheck = userCredits >= PORTRAIT_CREDITS
  const totals = checked ? castTotals(checked) : null
  // Before the list exists (no credits yet) assume one person per photo, only for the shape rules below.
  const personCount = totals ? Math.max(1, totals.people) : Math.max(1, files.length)
  const petCount = totals?.pets ?? 0
  const notesByPhoto = checked && castSource ? checked.map((_, i) => photoNotes(checked, i, castSource)) : []
  const overLimit = totals ? totals.people + totals.pets > MAX_PORTRAIT_SUBJECTS : false
  const unanswered = notesByPhoto.some((notes) => notes.some((n) => n.kind === "none"))
  const needsAttention = overLimit || notesByPhoto.some((notes) => notes.length > 0)

  // Step 3: Clothing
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

      return [...prev, file]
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

  const handleRemoveFile = useCallback(
    (index: number) => {
      const next = files.filter((_, i) => i !== index)
      setFiles(next)
      // Keep the answers for the photos that stay, so removing one doesn't cost a new check.
      setCheck((prev) =>
        prev.status === "done" && prev.key === photoSetKey
          ? { ...prev, key: next.map(fileIdentity).join("|"), photos: prev.photos.filter((_, i) => i !== index) }
          : prev
      )
    },
    [files, photoSetKey]
  )

  /**
   * The "Who's in it" check: one request with small copies of every photo, one Gemini call on the server.
   * If it fails, the list starts empty and the customer fills it in, so the portrait never guesses who is in it.
   * Null only when the account can't afford a portrait.
   */
  const runCheck = useCallback(async (): Promise<{ photos: CastPhoto[]; source: "check" | "customer" } | null> => {
    const key = photoSetKey
    const photoFiles = files
    setCheck({ status: "checking", key })
    let status = 0
    try {
      const images = await Promise.all(photoFiles.map(shrinkForCheck))
      const res = await fetch("/api/family-portrait/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images }),
      })
      status = res.status
      const payload = await res.json().catch(() => null)
      const photos = res.ok ? parseCast(payload?.photos, photoFiles.length) : null
      if (photos) {
        setCheck({ status: "done", key, photos, source: "check" })
        return { photos, source: "check" }
      }
      if (res.status === 402) {
        setCheck({ status: "idle" })
        return null
      }
    } catch {
      // Network trouble: same as a failed check.
    }
    const blank = emptyCast(photoFiles.length)
    setCheck({ status: "done", key, photos: blank, source: "customer", why: status === 429 ? "limit" : "failed" })
    return { photos: blank, source: "customer" }
  }, [files, photoSetKey])

  const updatePhoto = useCallback((index: number, change: (photo: CastPhoto) => CastPhoto) => {
    setCheck((prev) =>
      prev.status === "done" ? { ...prev, photos: prev.photos.map((photo, i) => (i === index ? change(photo) : photo)) } : prev
    )
  }, [])

  /** "+ Add someone": a role, "someone" (no role) or "pet". */
  const addToPhoto = useCallback((index: number, value: string) => {
    setCheck((prev) => {
      if (prev.status !== "done") return prev
      const taken = new Set(prev.photos.flatMap((photo) => photo.people.map((p) => p.id)))
      let id = ""
      do id = `M${Math.random().toString(36).slice(2, 5).toUpperCase()}`
      while (taken.has(id))
      return {
        ...prev,
        photos: prev.photos.map((photo, i) => {
          if (i !== index) return photo
          if (value === "pet") return { ...photo, pets: [...photo.pets, "a pet"] }
          const person: CastPerson = { id, who: "", sunglasses: false, unclear: false, added: true }
          if (isRole(value)) person.role = value
          return { ...photo, people: [...photo.people, person] }
        }),
      }
    })
  }, [])

  const setRole = (index: number, personIndex: number, role: string) =>
    updatePhoto(index, (photo) => ({
      ...photo,
      people: photo.people.map((person, j) => {
        if (j !== personIndex) return person
        const { role: _old, ...rest } = person
        return isRole(role) ? { ...rest, role } : rest
      }),
    }))
  const removePerson = (index: number, personIndex: number) =>
    updatePhoto(index, (photo) => ({ ...photo, people: photo.people.filter((_, j) => j !== personIndex) }))
  const removePet = (index: number, petIndex: number) =>
    updatePhoto(index, (photo) => ({ ...photo, pets: photo.pets.filter((_, j) => j !== petIndex) }))

  const photosNeedAttention = (photos: CastPhoto[], source: "check" | "customer") => {
    const t = castTotals(photos)
    return t.people + t.pets > MAX_PORTRAIT_SUBJECTS || photos.some((_, i) => photoNotes(photos, i, source).length > 0)
  }

  /**
   * Next from the photos. With credits, the first press runs the check and shows the list here so people can be
   * labelled; the next press moves on. Without credits there is no check yet: it runs at Create, after paying.
   */
  const handleNext = async () => {
    if (!canCheck || checked) {
      setStage("setting")
      return
    }
    await runCheck()
  }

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

      if (userCredits < PORTRAIT_CREDITS) {
        const message = "You need 2 credits to generate a family portrait."
        toast.error(message)
        setError(message)
        setIsLoading(false)
        return
      }

      // Customers who just bought credits haven't had the photo check yet: run it once, before uploading. If it
      // failed or found something to look at, go back to "Who's in it" instead of guessing.
      let cast = checked
      if (!cast) {
        setUploadStatus("Checking who's in your photos...")
        const result = await runCheck()
        if (!result) throw new Error("You need 2 credits to generate a family portrait.")
        if (result.source === "customer" || photosNeedAttention(result.photos, result.source)) {
          setStage("people")
          setIsLoading(false)
          setUploadStatus(null)
          return
        }
        cast = result.photos
      }
      const castTotalsNow = castTotals(cast)
      const sendPeople = Math.max(1, castTotalsNow.people)
      const sendPets = castTotalsNow.pets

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
        person_count: sendPeople,
        pet_count: sendPets,
        aspect_ratio: aspectRatio,
      })

      // 2. Generate. The checked list goes with it, so the server doesn't need to look at the photos again.
      const res = await fetch("/api/family-portrait", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          themeId,
          personCount: sendPeople,
          petCount: sendPets,
          clothingMode,
          aspectRatio,
          images: uploadedKeys,
          cast,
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
    setCheck({ status: "idle" })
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
              clothingMode,
              aspectRatio,
              stage: resultUrl ? "setting" : stage,
              // Saved so a return from checkout doesn't pay for the same check twice.
              cast: checked,
              castSource,
            },
          }
        : null,
    restore: ({ files: savedFiles, settings }) => {
      const photos = savedFiles.slice(0, MAX_REFERENCE_PHOTOS)
      setFiles(photos)
      const savedCast = parseCast(settings.cast, photos.length)
      setCheck(
        savedCast
          ? { status: "done", key: photos.map(fileIdentity).join("|"), photos: savedCast, source: settings.castSource === "customer" ? "customer" : "check" }
          : { status: "idle" }
      )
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
  const orderedThemes = getOrderedThemes()
  const categories = ["All", ...Array.from(new Set(orderedThemes.map((t) => t.category)))]
  const scenes = orderedThemes.filter((t) => category === "All" || t.category === category)
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
  // Only known once the photos are checked.
  const who = totals ? `${plural(totals.people, "person", "people")}${totals.pets ? `, ${plural(totals.pets, "pet", "pets")}` : ""}` : ""
  const blocked = overLimit || unanswered

  const changeLink = (label: string, onClick: () => void) => (
    <button type="button" onClick={onClick} disabled={isLoading} className="text-[13px] font-medium text-ink underline decoration-edge/30 underline-offset-[3px] hover:decoration-edge/60 disabled:opacity-50">
      {label}
    </button>
  )

  const smallLink = (label: string, onClick: () => void) => (
    <button type="button" onClick={onClick} className="text-[12.5px] font-medium text-ink underline decoration-edge/30 underline-offset-[3px] hover:decoration-edge/60">
      {label}
    </button>
  )

  const pickerClass = `h-8 max-w-full rounded-[10px] bg-surface-2 px-2 text-[13px] text-ink ${FOCUS}`
  const removeButton = (label: string, onClick: () => void) => (
    <button type="button" aria-label={label} onClick={onClick} className={`grid size-7 shrink-0 place-items-center rounded-full text-ink-5 transition-colors hover:bg-surface-3 hover:text-ink ${FOCUS}`}>
      <X className="size-3.5" />
    </button>
  )

  /** Step 2 body: who is in each photo, with a role for each person, or why there is no list yet. */
  const whoIsInIt = (() => {
    if (!hasFiles) return null
    if (checked && totals && castSource) {
      return (
        <div className="grid gap-2">
          <StepNote>
            {castSource === "customer"
              ? current?.why === "limit"
                ? "You've checked a lot of photos today, so tell us who's in each one."
                : "We couldn't check your photos automatically. Tell us who's in each one, so nobody is left out or added."
              : "Say who each person is so the portrait poses your family the right way. Remove anyone who shouldn't be in it."}
          </StepNote>
          <ul className="m-0 grid list-none gap-1.5 p-0">
            {checked.map((photo, i) => (
              <li key={i} className="rounded-[12px] bg-surface px-3 py-2.5 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]">
                <div className="flex items-center gap-2.5">
                  {previews[i] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={previews[i]} alt="" className="size-9 shrink-0 rounded-[8px] object-cover" />
                  ) : null}
                  <span className="text-[13px] font-medium text-ink">Photo {i + 1}</span>
                </div>
                <div className="mt-2 grid gap-1.5">
                  {photo.people.map((person, j) => (
                    <div key={`${person.id}-${j}`} className="flex items-center gap-2">
                      <select
                        aria-label={`Who is this person in photo ${i + 1}?`}
                        value={person.role ?? ""}
                        onChange={(e) => setRole(i, j, e.target.value)}
                        className={pickerClass}
                      >
                        <option value="">{person.added ? "Someone else" : "Who is this?"}</option>
                        {PERSON_ROLES.map((role) => (
                          <option key={role} value={role}>{role}</option>
                        ))}
                      </select>
                      <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-6">{person.who}</span>
                      {removeButton(`Leave this person out of the portrait`, () => removePerson(i, j))}
                    </div>
                  ))}
                  {photo.pets.map((pet, j) => (
                    <div key={`pet-${j}`} className="flex items-center gap-2">
                      <span className="rounded-[10px] bg-surface-2 px-2 py-1.5 text-[13px] text-ink">Pet</span>
                      <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-6">{isPlainPet(pet) ? "" : pet}</span>
                      {removeButton("Leave this pet out of the portrait", () => removePet(i, j))}
                    </div>
                  ))}
                  <select
                    aria-label={`Add someone from photo ${i + 1}`}
                    value=""
                    onChange={(e) => e.target.value && addToPhoto(i, e.target.value)}
                    className={`${pickerClass} justify-self-start`}
                  >
                    <option value="">+ Add someone</option>
                    {PERSON_ROLES.map((role) => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                    <option value="someone">Someone else</option>
                    <option value="pet">A pet</option>
                  </select>
                </div>
                {notesByPhoto[i].map((note) => (
                  <div key={note.kind} className="mt-1.5 text-[12.5px] leading-[1.45] text-amber-700 dark:text-amber-300">
                    {note.text}{" "}
                    {note.kind === "repeat" ? smallLink("Not the same person", () => updatePhoto(i, (p) => ({ ...p, distinct: true }))) : null}
                  </div>
                ))}
              </li>
            ))}
          </ul>
          <div className={`text-[12.5px] leading-[1.45] ${overLimit ? "text-red-700 dark:text-red-300" : "text-ink-6"}`}>
            {overLimit
              ? `That's ${totals.people + totals.pets} in total, and up to ${MAX_PORTRAIT_SUBJECTS} fit. In bigger groups AI distorts faces. Remove a photo or leave someone out.`
              : `In the portrait: ${who} (${totals.people + totals.pets} of ${MAX_PORTRAIT_SUBJECTS}).`}
          </div>
        </div>
      )
    }
    const note = checking
      ? "Checking who's in your photos…"
      : !canCheck
        ? "We'll check who's in your photos once you have credits."
        : `Press Next and we'll check who's in each photo. Up to ${MAX_PORTRAIT_SUBJECTS} people and pets in total.`
    return <StepNote>{note}</StepNote>
  })()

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
          {plural(files.length, "photo", "photos")}
          {who ? ` · ${who}` : ""}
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
          {whoIsInIt}
        </Step>
        <Step n={3} title="Choose a setting" state="todo" />
        <Step n={4} title="Clothes and shape" state="todo" />
        <div className="mt-auto px-1 pt-4">
          <button type="button" onClick={handleNext} disabled={!enough || checking || blocked} className={BTN_PRIMARY}>
            {!enough
              ? `Add at least ${MIN_REFERENCE_PHOTOS} photos`
              : checking
                ? "Checking your photos…"
                : blocked
                  ? "Fix the photos above"
                  : canCheck && !checked
                    ? "Next: check who's in them"
                    : "Next: choose a setting"}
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
        <ActionBar label="Create portrait" cost={2} proof="family-portrait" credits={userCredits} onAction={handleGenerate} disabled={!enough || blocked || checking} busy={isLoading} busyLabel="Composing…" />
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
