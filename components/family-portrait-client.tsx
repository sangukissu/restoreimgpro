"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Check, Download, Plus, Users, X } from "lucide-react"
import { MakeCardButton } from "@/components/christmas-card/make-card-button"
import { AnimatePhotoButton } from "@/components/animate/animate-photo-button"
import { useToast } from "@/hooks/use-toast"
import { useImageCrop } from "@/hooks/use-image-crop"
import { ImageCropDialog } from "@/components/ui/image-crop-dialog"
import { useCheckoutDraft } from "@/hooks/use-checkout-draft"
import { BEST_LIKENESS_MAX, FAMILY_PORTRAIT_THEMES, MAX_PORTRAIT_SUBJECTS, getOrderedThemes, getThemeById } from "@/lib/family-portrait/themes"
import { PERSON_ROLES, parseCast, type CastPerson, type CastPhoto, type PersonRole } from "@/lib/family-portrait/cast"
import { closerView, type HeadBox } from "@/lib/family-portrait/close-up"
import { averageSkinTone, skinTone, type SkinTone } from "@/lib/family-portrait/colour-balance"
import type { PortraitStatus } from "@/lib/family-portrait-jobs"
import { SCENE_PREVIEWS } from "@/lib/family-portrait/scene-previews"
import { LARGE_GROUP_FROM } from "@/lib/family-portrait/render"
import type { ClothingMode } from "@/lib/family-portrait/themes"
import type { AspectRatio } from "@/components/family-portrait/generation-step"
import { ActionBar, BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, Choice, FOCUS, MenuSelect, ResultActions, Step, StepNote, ToolHeader, Workspace } from "@/components/workspace/kit"
import { trackEvent, identifyUser } from "@/lib/analytics"
import { GenerationStage } from "@/components/workspace/stage"
import { ResultFeedback } from "@/components/workspace/result-feedback"

const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"])
const MAX_IMAGE_SIZE_BYTES = 20 * 1024 * 1024
/** A family portrait joins people from separate photos, so it needs at least two. */
const MIN_PEOPLE = 2
const ASPECT_RATIOS: AspectRatio[] = ["1:1", "3:4", "4:3", "16:9"]
const PORTRAIT_CREDITS = 2
/** Longest edge of the small copies sent to the photo check. The full photos upload only at Create. */
const CHECK_IMAGE_EDGE = 768

/*
 * People first. The customer taps who should be in the portrait (Mom, Dad, Daughter, Pet…), and each tap makes one
 * card that takes one photo. The cards ARE the cast: one card is one person, so two photos of the same person can't
 * become two people, nobody is added or dropped, and the prompt says "Image 2: Dad". The photo check (Gemini, only
 * with credits) is just a quality check on each card's photo: more than one person in it means "crop it".
 */
type CardRole = PersonRole | "Pet" | "Someone"
type PersonCard = { id: string; role: CardRole; file: File | null }

const MAIN_ROLES: CardRole[] = ["Mom", "Dad", "Daughter", "Son", "Baby", "Grandma", "Grandpa", "Pet"]
const MORE_ROLES: CardRole[] = ["Partner", "Sister", "Brother", "Aunt", "Uncle", "Friend", "Someone"]
const roleName = (role: CardRole) => (role === "Someone" ? "Someone else" : role)
const isPersonRole = (role: CardRole): role is PersonRole => (PERSON_ROLES as readonly string[]).includes(role)

/** "Daughter", "Daughter 2"…: tells two cards with the same role apart. */
function cardLabels(cards: PersonCard[]) {
  const seen = new Map<CardRole, number>()
  return cards.map((card) => {
    const n = (seen.get(card.role) ?? 0) + 1
    seen.set(card.role, n)
    return n === 1 ? roleName(card.role) : `${roleName(card.role)} ${n}`
  })
}

function fileIdentity(file: File) {
  return `${file.name}:${file.size}:${file.lastModified}`
}

/** A small JPEG copy of a photo for the photo check, as a data URL. */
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

/** Longest edge of the photos uploaded for the portrait: more than the image model uses, a fraction of the size. */
const UPLOAD_IMAGE_EDGE = 2048
const UPLOAD_ATTEMPTS = 3

/**
 * A phone photo can be 5 to 10 MB, slow on mobile data and easily cut off when the customer switches apps. Shrink it
 * to UPLOAD_IMAGE_EDGE first; small files go as they are.
 */
async function prepareForUpload(file: File): Promise<File> {
  if (file.size < 1_500_000) return file
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const scale = Math.min(1, UPLOAD_IMAGE_EDGE / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9))
    if (!blob || blob.size >= file.size) return file
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg", lastModified: file.lastModified })
  } catch {
    return file
  } finally {
    URL.revokeObjectURL(url)
  }
}

/**
 * A closer view, head to waist, cut from the full-size photo where the photo check saw the head, or null when the
 * person already fills much of the photo or the crop fails. Cut before the upload is shrunk, so a big phone photo
 * keeps its detail. Drawn through a canvas like the check's copy, so both see the photo the same way up.
 */
/**
 * The skin colour of one photo, measured small in the browser, so the server can bring the portrait's skin back to it
 * (lib/family-portrait/colour-balance). Null when it can't be read or shows too little skin.
 */
async function photoSkinTone(file: File): Promise<SkinTone | null> {
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height))
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext("2d")
    if (!context) return null
    context.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()
    return skinTone(context.getImageData(0, 0, width, height).data, 4)
  } catch {
    return null
  }
}

async function cropCloseUp(file: File, head: HeadBox): Promise<File | null> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const view = closerView(head, img.naturalWidth, img.naturalHeight)
    if (!view) return null
    const canvas = document.createElement("canvas")
    canvas.width = view.outputWidth
    canvas.height = view.outputHeight
    const ctx = canvas.getContext("2d")!
    ctx.imageSmoothingQuality = "high"
    ctx.drawImage(img, view.x, view.y, view.width, view.height, 0, 0, view.outputWidth, view.outputHeight)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92))
    return blob ? new File([blob], "closer-view.jpg", { type: "image/jpeg", lastModified: file.lastModified }) : null
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Resolves once the tab is in front again; uploads paused by switching apps retry then. */
function whenVisible() {
  if (typeof document === "undefined" || document.visibilityState === "visible") return Promise.resolve()
  return new Promise<void>((resolve) => {
    const onChange = () => {
      if (document.visibilityState !== "visible") return
      document.removeEventListener("visibilitychange", onChange)
      resolve()
    }
    document.addEventListener("visibilitychange", onChange)
  })
}

/** A browser "Failed to fetch": the connection dropped, not an answer from our server. */
const isNetworkError = (err: unknown) => err instanceof TypeError

/** Shown while the server makes the portrait. True once the render is queued: it's saved even if the page closes. */
const COMPOSING_STATUS = "Composing your family portrait (1-2 minutes). You can leave this page: it will be saved in My Media."

/** A portrait the server is still making (lib/family-portrait-jobs), remembered so a reload can pick it back up. */
type PendingPortrait = { id: string; startedAt: number }
const PENDING_PORTRAIT_KEY = "bb-family-portrait-pending"
/** The server gives up on a render after 30 minutes and gives the credits back; the page waits a little longer. */
const PORTRAIT_WAIT_MS = 32 * 60_000

function rememberPendingPortrait(pending: PendingPortrait | null) {
  try {
    if (pending) localStorage.setItem(PENDING_PORTRAIT_KEY, JSON.stringify(pending))
    else localStorage.removeItem(PENDING_PORTRAIT_KEY)
  } catch {
    // Storage blocked (private browsing): the portrait is still saved in My Media.
  }
}

function pendingPortrait(): PendingPortrait | null {
  try {
    const raw = localStorage.getItem(PENDING_PORTRAIT_KEY)
    const pending = raw ? (JSON.parse(raw) as PendingPortrait) : null
    if (pending?.id && Date.now() - pending.startedAt < PORTRAIT_WAIT_MS) return pending
  } catch {
    // Unreadable: forget it below.
  }
  rememberPendingPortrait(null)
  return null
}

/**
 * Asks every few seconds until a background portrait is done or failed. A dropped connection only means asking again:
 * the portrait keeps rendering on the server either way. "gone" when it isn't this account's (or was deleted); null
 * when it's still running as the page stops waiting.
 */
async function waitForPortrait(pending: PendingPortrait, stopped: () => boolean): Promise<PortraitStatus | "gone" | null> {
  while (Date.now() - pending.startedAt < PORTRAIT_WAIT_MS) {
    await new Promise((resolve) => setTimeout(resolve, 4000))
    await whenVisible()
    if (stopped()) return null
    try {
      const res = await fetch(`/api/family-portrait/status?id=${pending.id}`, { cache: "no-store" })
      if (res.status === 404 || res.status === 401) return "gone"
      if (!res.ok) continue
      const { portrait } = (await res.json()) as { portrait?: PortraitStatus }
      if (portrait && portrait.status !== "processing") return portrait
    } catch {
      // Offline for a moment: ask again.
    }
  }
  return null
}

/** Gets a signed upload link and sends one photo to storage, retrying a dropped connection. Returns the storage key. */
async function uploadPhoto(file: File): Promise<string> {
  let lastError: unknown
  for (let attempt = 1; attempt <= UPLOAD_ATTEMPTS; attempt++) {
    await whenVisible()
    try {
      const presignedRes = await fetch("/api/r2/presigned-upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, contentType: file.type }),
      })
      if (!presignedRes.ok) {
        const errData = await presignedRes.json().catch(() => ({}))
        throw new Error(errData?.error || "Couldn't prepare the upload.")
      }
      const { uploadUrl, key } = await presignedRes.json()
      const uploadRes = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file })
      if (!uploadRes.ok) throw new TypeError(`Upload answered ${uploadRes.status}`)
      return key as string
    } catch (err) {
      lastError = err
      if (!isNetworkError(err)) throw err
      await new Promise((r) => setTimeout(r, 800 * attempt))
    }
  }
  throw lastError
}

type CheckState =
  | { status: "idle" }
  | { status: "checking"; key: string }
  | { status: "done"; key: string; photos: CastPhoto[] }
  | { status: "failed"; key: string }

type CardStatus = { tone: "ok" | "warn" | "block"; text: string }

/** One plain line under a card, from the photo check. "block" (several people) stops Next until it's cropped. */
function cardStatus(card: PersonCard, label: string, photo: CastPhoto | undefined): CardStatus | null {
  if (!photo) return null
  if (card.role === "Pet") {
    return photo.pets.length > 0 ? { tone: "ok", text: "Looks good" } : { tone: "warn", text: "We couldn't find a pet in this photo. Is it the right one?" }
  }
  const n = photo.people.length
  if (n >= 2) return { tone: "block", text: `This photo shows ${n} people. Crop it to just ${label}.` }
  if (n === 0) return { tone: "warn", text: "We couldn't find a face. A clearer photo of their face works better." }
  if (photo.people[0].sunglasses) return { tone: "warn", text: "Sunglasses hide the eyes, so they'll stay on. A photo without them works better." }
  if (photo.people[0].unclear) return { tone: "warn", text: "This face is small or blurry. A closer photo works better." }
  return { tone: "ok", text: "Looks good" }
}

/**
 * The cast for the prompt, built from the cards: one entry per card, in card order, which is also the upload
 * order. The check only adds what each person looks like ("a person with a dark beard"); the role comes from the
 * card. Each card gets its own id, so nobody can be counted twice or merged.
 */
function castFromCards(cards: PersonCard[], checked: CastPhoto[] | null): CastPhoto[] {
  return cards.map((card, i) => {
    const photo = checked?.[i]
    if (card.role === "Pet") return { faces: 0, people: [], pets: [photo?.pets[0] || "a pet"] }
    const found = photo && photo.people.length === 1 ? photo.people[0] : null
    const person: CastPerson = { id: `C${i + 1}`, who: found?.who ?? "", sunglasses: !!found?.sunglasses, unclear: !!found?.unclear }
    if (found?.head) person.head = found.head
    if (found?.looksLike?.length) person.looksLike = found.looksLike
    if (found?.infant) person.infant = true
    if (found?.facing) person.facing = found.facing
    if (found?.age) person.age = found.age
    if (isPersonRole(card.role)) person.role = card.role
    if (!person.role && !person.who) person.added = true
    return { faces: Math.max(1, photo?.faces ?? 1), people: [person], pets: [], ...(photo?.oldPrint ? { oldPrint: true } : {}) }
  })
}

type GroupPick = { id: string; role: CardRole; file: File; url: string }

/**
 * "From a group photo": one photo, several people. Pick who, move the frame onto them, tap Add; repeat; Done. Each
 * person added becomes a normal card, so everything after works exactly as for single photos. No AI involved.
 */
function GroupPhotoDialog({ file, existing, slotsLeft, onDone }: { file: File; existing: CardRole[]; slotsLeft: number; onDone: (people: { role: CardRole; file: File }[]) => void }) {
  const [role, setRole] = useState<CardRole | null>(null)
  const [more, setMore] = useState(false)
  const [added, setAdded] = useState<GroupPick[]>([])
  const files = useMemo(() => [file], [file])
  const urls = useRef<string[]>([])
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])
  const full = added.length >= slotsLeft
  // On phones both rows are one swipeable line, so the photo keeps its room; the newest person scrolls into view.
  const addedRow = useRef<HTMLUListElement>(null)
  useEffect(() => {
    addedRow.current?.scrollTo({ left: addedRow.current.scrollWidth, behavior: "smooth" })
  }, [added.length])
  const ROW = "-mx-2 flex gap-1.5 overflow-x-auto px-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
  const addedLabels = cardLabels([...existing.map((r, i) => ({ id: `e${i}`, role: r, file: null })), ...added.map((a) => ({ id: a.id, role: a.role, file: null }))]).slice(existing.length)

  const chip = (r: CardRole) => (
    <button
      key={r}
      type="button"
      onClick={() => setRole(r)}
      aria-pressed={role === r}
      disabled={full}
      className={`inline-flex h-8 shrink-0 items-center rounded-full px-3 text-[13.5px] font-medium transition-colors disabled:opacity-40 ${FOCUS} ${
        role === r ? "bg-ink text-surface" : "bg-surface text-ink shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)] hover:bg-surface-3"
      }`}
    >
      {roleName(r)}
    </button>
  )

  return (
    <ImageCropDialog
      files={files}
      open
      keepOpen
      title="Crop From a group photo"
      hint="Pick who, frame them, tap Add."
      confirmLabel={role ? `Add ${roleName(role)}` : "Pick who first"}
      confirmDisabled={!role || full}
      doneLabel={added.length ? `Done (${added.length})` : "Cancel"}
      onConfirm={(cropped) => {
        if (!role) return
        const url = URL.createObjectURL(cropped)
        urls.current.push(url)
        setAdded((prev) => [...prev, { id: Math.random().toString(36).slice(2, 10), role, file: cropped, url }])
        setRole(null)
      }}
      onCancel={() => onDone(added.map(({ role: r, file: f }) => ({ role: r, file: f })))}
    >
      <div className="space-y-2.5">
        <div className="text-[13px] font-medium text-ink">Who are you framing?</div>
        <div className={ROW}>
          {MAIN_ROLES.map(chip)}
          {more ? MORE_ROLES.map(chip) : (
            <button type="button" onClick={() => setMore(true)} className={`inline-flex h-8 shrink-0 items-center rounded-full px-2.5 text-[13.5px] font-medium text-ink-5 underline decoration-edge/30 underline-offset-[3px] hover:text-ink ${FOCUS}`}>
              More…
            </button>
          )}
        </div>
        {added.length > 0 ? (
          <ul ref={addedRow} className={`m-0 list-none items-center py-0 ${ROW}`} aria-label="Added">
            <li className="shrink-0 self-center text-[12.5px] text-ink-6">Added</li>
            {added.map((a, i) => (
              <li key={a.id} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-surface pl-1 text-[13px] font-medium text-ink shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.url} alt="" className="size-6 rounded-full object-cover object-top" />
                <Check className="size-3.5 text-emerald-600" strokeWidth={2.5} />
                {addedLabels[i]}
                <button
                  type="button"
                  onClick={() => setAdded((prev) => prev.filter((p) => p.id !== a.id))}
                  aria-label={`Remove ${addedLabels[i]}`}
                  className={`grid size-8 place-items-center rounded-full text-ink-5 hover:text-ink ${FOCUS}`}
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {full ? <div className="text-[12.5px] text-ink-6">That&apos;s everyone who fits ({MAX_PORTRAIT_SUBJECTS} in total). Tap Done.</div> : null}
      </div>
    </ImageCropDialog>
  )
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
  const [themeId, setThemeId] = useState<string>(initialThemeId)

  // Step 1: who is in the portrait, one card per person or pet, each with one photo.
  const [cards, setCards] = useState<PersonCard[]>([])
  const [showMoreRoles, setShowMoreRoles] = useState(false)
  const labels = useMemo(() => cardLabels(cards), [cards])
  const files = useMemo(() => cards.map((c) => c.file).filter((f): f is File => !!f), [cards])
  const allHavePhotos = cards.length > 0 && cards.every((c) => c.file)
  const enough = cards.length >= MIN_PEOPLE && allHavePhotos
  const firstMissing = cards.findIndex((c) => !c.file)
  const personCount = Math.max(1, cards.filter((c) => c.role !== "Pet").length)
  const petCount = cards.filter((c) => c.role === "Pet").length

  // The photo check, once per set of photos, only for customers who can afford a portrait.
  const [check, setCheck] = useState<CheckState>({ status: "idle" })
  // Every photo passed: the ticks show for a moment, then the settings open on their own.
  const [passed, setPassed] = useState(false)
  const photoSetKey = useMemo(() => cards.map((c) => `${c.role}=${c.file ? fileIdentity(c.file) : "-"}`).join("|"), [cards])
  const checked = check.status === "done" && check.key === photoSetKey ? check.photos : null
  const checkFailed = check.status === "failed" && check.key === photoSetKey
  const checking = check.status === "checking" && check.key === photoSetKey
  const canCheck = userCredits >= PORTRAIT_CREDITS
  const statuses = cards.map((card, i) => cardStatus(card, labels[i], checked?.[i]))
  const blocked = statuses.some((s) => s?.tone === "block")
  const needsLook = statuses.some((s) => s && s.tone !== "ok")

  const [clothingMode, setClothingMode] = useState<ClothingMode>(() => getThemeById(initialThemeId).defaultClothingMode)
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("4:3")
  const [isLoading, setIsLoading] = useState(false)
  // Past BEST_LIKENESS_MAX the customer ticks that they were told faces come out less like the photos.
  const [bigGroupOk, setBigGroupOk] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<string | null>(null)
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const [familyPortraitId, setFamilyPortraitId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const totalSubjectCount = personCount + petCount

  useEffect(() => {
    if (totalSubjectCount >= LARGE_GROUP_FROM && aspectRatio !== "16:9") setAspectRatio("16:9")
  }, [aspectRatio, totalSubjectCount])

  useEffect(() => {
    if (user?.id) identifyUser(user.id)
  }, [user?.id])

  const { toast } = useToast()

  // Set when the customer leaves the page, so a wait in progress stops asking.
  const leftPage = useRef(false)
  useEffect(() => {
    leftPage.current = false
    return () => {
      leftPage.current = true
    }
  }, [])

  /** Shows how a background portrait ended: the portrait, why it failed (credits are back by then), or where it'll be. */
  const showFinishedPortrait = (portrait: PortraitStatus | "gone" | null) => {
    rememberPendingPortrait(null)
    if (portrait === "gone") return
    if (portrait?.status === "completed" && portrait.imageUrl) {
      setResultUrl(portrait.imageUrl)
      setFamilyPortraitId(portrait.id)
      trackEvent("portrait_generation_completed", { theme_id: themeId, portrait_id: portrait.id })
      toast.success("Family portrait generated!")
      return
    }
    const message =
      portrait?.status === "failed"
        ? portrait.error || "Your portrait couldn't be made this time. Your credits are back."
        : "Your portrait is taking longer than usual. It will be in My Media when it's ready."
    setError(message)
    toast.error(message)
  }

  // A portrait started before a reload (or with the tab closed) is still being made on the server: wait for it again.
  useEffect(() => {
    const pending = pendingPortrait()
    if (!pending) return
    let stopped = false
    setIsLoading(true)
    setUploadStatus(COMPOSING_STATUS)
    waitForPortrait(pending, () => stopped).then((portrait) => {
      if (stopped) return
      showFinishedPortrait(portrait)
      setIsLoading(false)
      setUploadStatus(null)
    })
    return () => {
      stopped = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleThemeChange = useCallback((newThemeId: string) => {
    setThemeId(newThemeId)
    setClothingMode(getThemeById(newThemeId).defaultClothingMode)
  }, [])

  // While the photos are being checked (and the moment after), the cards can't change under the check.
  const locked = checking || passed

  const addCard = (role: CardRole) => {
    if (cards.length >= MAX_PORTRAIT_SUBJECTS) {
      toast.error(`Up to ${MAX_PORTRAIT_SUBJECTS} people and pets fit in one portrait.`)
      return
    }
    setCards((prev) => [...prev, { id: Math.random().toString(36).slice(2, 10), role, file: null }])
  }
  const removeCard = (id: string) => setCards((prev) => prev.filter((c) => c.id !== id))

  // One hidden file input serves every card; the card being filled is remembered while the crop dialog is open.
  const fileInput = useRef<HTMLInputElement>(null)
  const targetCard = useRef<string | null>(null)
  const groupPick = useRef(false)
  const [groupFile, setGroupFile] = useState<File | null>(null)
  const wordingFor = (id: string) => {
    const i = cards.findIndex((c) => c.id === id)
    const role = cards[i]?.role
    const who = role === "Pet" ? "the pet" : role === "Someone" || !labels[i] ? "this person" : labels[i]
    return {
      title: `Frame just ${who}`,
      hint: role === "Pet" ? "Keep the whole pet in the frame. If it's only them, tap Don't crop." : "Head to waist works best. If it's only them, tap Don't crop.",
      confirmLabel: "Use",
    }
  }
  const setCardFile = useCallback((file: File) => {
    const id = targetCard.current
    targetCard.current = null
    if (id) setCards((prev) => prev.map((c) => (c.id === id ? { ...c, file } : c)))
  }, [])
  const { startCropping, CropDialog } = useImageCrop({
    onCropped: setCardFile,
    onSkipped: setCardFile,
    onCancel: () => {
      targetCard.current = null
    },
  })
  const pickPhoto = (id: string) => {
    groupPick.current = false
    targetCard.current = id
    if (fileInput.current) {
      fileInput.current.value = ""
      fileInput.current.click()
    }
  }
  const onFileChosen = (file: File | undefined) => {
    if (!file) return
    if (!ACCEPTED_IMAGE_TYPES.has(file.type.toLowerCase())) {
      toast.error("Use a JPG, PNG or WebP photo.")
      return
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast.error("That photo is over 20 MB. Try a smaller one.")
      return
    }
    setError(null)
    if (groupPick.current) {
      groupPick.current = false
      setGroupFile(file)
      return
    }
    startCropping([file], targetCard.current ? wordingFor(targetCard.current) : {})
  }
  const startGroup = () => {
    if (cards.length >= MAX_PORTRAIT_SUBJECTS) {
      toast.error(`Up to ${MAX_PORTRAIT_SUBJECTS} people and pets fit in one portrait.`)
      return
    }
    groupPick.current = true
    targetCard.current = null
    if (fileInput.current) {
      fileInput.current.value = ""
      fileInput.current.click()
    }
  }
  const finishGroup = (people: { role: CardRole; file: File }[]) => {
    setGroupFile(null)
    if (people.length === 0) return
    setCards((prev) => [...prev, ...people.slice(0, MAX_PORTRAIT_SUBJECTS - prev.length).map((p) => ({ id: Math.random().toString(36).slice(2, 10), role: p.role, file: p.file }))])
  }
  const recrop = (card: PersonCard) => {
    if (!card.file) return
    groupPick.current = false
    targetCard.current = card.id
    startCropping([card.file], wordingFor(card.id))
  }

  /**
   * The photo check: one request with a small copy of each card's photo, one Gemini call on the server. Null when
   * there is no answer (no credits, the daily cap, or the check failed); the cards still say who is who, so the
   * portrait works without it.
   */
  const runCheck = useCallback(async (): Promise<CastPhoto[] | null> => {
    const key = photoSetKey
    const photoFiles = cards.map((c) => c.file).filter((f): f is File => !!f)
    if (photoFiles.length !== cards.length) return null
    setCheck({ status: "checking", key })
    try {
      const images = await Promise.all(photoFiles.map(shrinkForCheck))
      const res = await fetch("/api/family-portrait/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images }),
      })
      const payload = await res.json().catch(() => null)
      const photos = res.ok ? parseCast(payload?.photos, photoFiles.length) : null
      if (photos) {
        setCheck({ status: "done", key, photos })
        return photos
      }
      setCheck(res.status === 402 ? { status: "idle" } : { status: "failed", key })
    } catch {
      setCheck({ status: "failed", key })
    }
    return null
  }, [cards, photoSetKey])

  const attentionIn = (photos: CastPhoto[]) => cards.some((card, i) => cardStatus(card, labels[i], photos[i])?.tone !== "ok")

  /** Next: with credits, check the photos first and stay here if any card needs a look; otherwise go on. */
  const handleNext = async () => {
    if (!enough || blocked) return
    if (canCheck && !checked && !checkFailed) {
      const photos = await runCheck()
      if (photos && attentionIn(photos)) return
      if (photos) {
        setPassed(true)
        setTimeout(() => {
          setPassed(false)
          setStage("setting")
        }, 1300)
        return
      }
    }
    setStage("setting")
  }

  const handleGenerate = async () => {
    // Set once the photos are uploaded and the portrait request is out: a dropped connection after that usually
    // means the portrait is still being made on our side.
    let generating = false
    try {
      setIsLoading(true)
      setError(null)
      setResultUrl(null)
      setUploadStatus("Validating reference photos...")

      if (!enough) {
        setError(`Add at least ${MIN_PEOPLE} people, each with a photo.`)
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

      // Customers who just bought credits haven't had the photo check yet: run it once, before uploading, and go
      // back to the cards if a photo needs a look.
      let looked = checked
      if (!looked && !checkFailed) {
        setUploadStatus("Checking your photos...")
        looked = await runCheck()
        if (looked && attentionIn(looked)) {
          setStage("people")
          setIsLoading(false)
          setUploadStatus(null)
          return
        }
      }
      const cast = castFromCards(cards, looked)
      const photoFiles = cards.map((c) => c.file as File)

      // Shrink, then upload three at a time; keys stay in card order so Image 1 is still the first card. Someone
      // small in their photo is sent as a closer view instead, cut from the full-size photo: one image per person,
      // never both (29 Nov 2026: every image sent costs, and the full photo showed nothing the crop doesn't).
      setUploadStatus("Preparing your photos...")
      const closeUpFiles = await Promise.all(
        cast.map((photo, i) => (photo.people[0]?.head ? cropCloseUp(photoFiles[i], photo.people[0].head) : null))
      )
      const files = await Promise.all(photoFiles.map((file, i) => closeUpFiles[i] ?? prepareForUpload(file)))
      // People's photos only: a pet's fur can fall in the skin range.
      const photosSkin = averageSkinTone(await Promise.all(files.map((file, i) => (cast[i].people.length ? photoSkinTone(file) : null))))
      // The head box was measured on the full photo, so it doesn't fit the crop; a head-to-waist view needs none.
      closeUpFiles.forEach((f, i) => {
        if (f && cast[i].people[0]) delete cast[i].people[0].head
      })
      const keys: string[] = new Array(files.length)
      let done = 0
      setUploadStatus(`Uploading your photos (0 of ${files.length})...`)
      for (let start = 0; start < files.length; start += 3) {
        await Promise.all(
          files.slice(start, start + 3).map(async (file, j) => {
            keys[start + j] = await uploadPhoto(file)
            done += 1
            setUploadStatus(`Uploading your photos (${done} of ${files.length})...`)
          })
        )
      }
      const uploadedKeys = keys

      setUploadStatus("Starting your portrait...")
      generating = true
      trackEvent("portrait_generation_started", { theme_id: themeId, person_count: personCount, pet_count: petCount, aspect_ratio: aspectRatio })

      // Photos upload in card order, so Image 1 in the prompt is the first card.
      const res = await fetch("/api/family-portrait", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ themeId, personCount, petCount, clothingMode, aspectRatio, images: uploadedKeys, cast, skinTone: photosSkin, largeGroupAgreed: bigGroupOk }),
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
        payload = { error: await res.text() }
      }

      if (!res.ok) {
        const message = payload?.error || (res.status === 402 ? "You don't have enough credits." : "Failed to generate family portrait")
        toast.error(message)
        throw new Error(message)
      }

      // The server makes the portrait in the background: wait for it here, and remember it so a reload picks it back up.
      const started = payload?.portrait as PortraitStatus | undefined
      if (!started?.id) throw new Error("Could not start your portrait. Please try again.")
      const pending = { id: started.id, startedAt: Date.now() }
      rememberPendingPortrait(pending)
      setUploadStatus(COMPOSING_STATUS)
      const finished = await waitForPortrait(pending, () => leftPage.current)
      if (!leftPage.current) showFinishedPortrait(finished)
    } catch (err: any) {
      console.error("[family-portrait] create failed", err)
      const msg = isNetworkError(err)
        ? generating
          ? "The connection dropped while your portrait was starting. If it started, it will be in My Media in a couple of minutes; if it isn't there, no credits were used."
          : "The upload didn't finish because the connection dropped. Keep this tab open and try again."
        : err?.message || "Unexpected error during generation"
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
    setCards([])
    setCheck({ status: "idle" })
    setError(null)
  }

  /* Two stages on one workspace: first the people (one card and one photo each), then the setting, chosen from
     real example portraits in the canvas, with clothes, shape and Create in the panel. */
  const [stage, setStage] = useState<"people" | "setting">("people")
  const [category, setCategory] = useState<string>("All")
  const cardPreviews = useMemo(() => cards.map((c) => (c.file ? URL.createObjectURL(c.file) : null)), [cards])
  useEffect(() => () => cardPreviews.forEach((u) => u && URL.revokeObjectURL(u)), [cardPreviews])
  const previews = cardPreviews.filter((u): u is string => !!u)

  useCheckoutDraft({
    tool: "family-portrait",
    userId: user.id,
    capture: () =>
      files.length > 0 && !isLoading
        ? {
            files: cards.filter((c) => c.file).map((c) => c.file as File),
            settings: {
              themeId,
              clothingMode,
              aspectRatio,
              stage: resultUrl ? "setting" : stage,
              roles: cards.filter((c) => c.file).map((c) => c.role),
            },
          }
        : null,
    restore: ({ files: savedFiles, settings }) => {
      const roles = Array.isArray(settings.roles) ? (settings.roles as string[]) : []
      const known = [...MAIN_ROLES, ...MORE_ROLES] as string[]
      const restored: PersonCard[] = savedFiles.slice(0, MAX_PORTRAIT_SUBJECTS).map((file, i) => ({
        id: Math.random().toString(36).slice(2, 10),
        role: (known.includes(roles[i]) ? roles[i] : "Someone") as CardRole,
        file,
      }))
      setCards(restored)
      setCheck({ status: "idle" })
      if (FAMILY_PORTRAIT_THEMES.some((t) => t.id === settings.themeId)) setThemeId(settings.themeId as string)
      if (settings.clothingMode === "preserve" || settings.clothingMode === "restyle") setClothingMode(settings.clothingMode)
      if (ASPECT_RATIOS.includes(settings.aspectRatio as AspectRatio)) setAspectRatio(settings.aspectRatio as AspectRatio)
      setStage(settings.stage === "setting" && restored.length >= MIN_PEOPLE ? "setting" : "people")
    },
  })

  const theme = getThemeById(themeId)
  // 5 or more always get the biggest landscape canvas, 2048x1152 (lib/family-portrait/render).
  const wideRequired = totalSubjectCount >= LARGE_GROUP_FROM
  const bigGroup = totalSubjectCount > BEST_LIKENESS_MAX
  const bigGroupNote = `With ${BEST_LIKENESS_MAX + 1} or more, some faces come out less like the photos. For the best likeness, keep it to ${BEST_LIKENESS_MAX} or make two portraits.`
  const narrowDisabled = personCount >= 3
  const orderedThemes = getOrderedThemes()
  const categories = ["All", ...Array.from(new Set(orderedThemes.map((t) => t.category)))]
  const scenes = orderedThemes.filter((t) => category === "All" || t.category === category)
  const who = labels.join(", ")

  const changeLink = (label: string, onClick: () => void) => (
    <button type="button" onClick={onClick} disabled={isLoading} className="text-[13px] font-medium text-ink underline decoration-edge/30 underline-offset-[3px] hover:decoration-edge/60 disabled:opacity-50">
      {label}
    </button>
  )

  const roleChip = (role: CardRole) => (
    <button
      key={role}
      type="button"
      onClick={() => addCard(role)}
      disabled={locked || cards.length >= MAX_PORTRAIT_SUBJECTS}
      className={`inline-flex h-10 items-center gap-1 rounded-full bg-surface-2 pl-3 pr-3.5 text-[14px] font-medium text-ink transition-[background-color,scale] hover:bg-surface-3 active:scale-[0.97] disabled:opacity-40 ${FOCUS}`}
    >
      <Plus className="size-3.5 text-ink-5" strokeWidth={2.4} />
      {roleName(role)}
    </button>
  )

  const statusLine = (status: CardStatus | null, card: PersonCard) => {
    if (checking) return <span aria-hidden="true" className="block h-[17px]" />
    if (!status) return null
    const color = status.tone === "ok" ? "text-emerald-700 dark:text-emerald-400" : status.tone === "warn" ? "text-amber-700 dark:text-amber-300" : "text-red-700 dark:text-red-300"
    return (
      <span className={color}>
        {status.tone === "ok" ? "✓ " : ""}
        {status.text}
        {status.tone === "block" ? (
          <>
            {" "}
            <button type="button" onClick={() => recrop(card)} className="font-medium underline underline-offset-[3px]">
              Crop
            </button>
          </>
        ) : null}
      </span>
    )
  }

  /** One card per person or pet: the photo (or a big "Add photo" button), the role, and the check's line. */
  const peopleCanvas = (
    <div className="min-w-0 flex-1 space-y-4 p-3 sm:p-4">
      <div>
        <div className="text-[16px] font-medium text-ink">Who should be in the portrait?</div>
        <div className="mt-0.5 text-[13.5px] leading-[1.45] text-ink-6">
          Tap each person or pet, then add one clear photo of them. Up to {MAX_PORTRAIT_SUBJECTS}. Several of them in one photo? Tap From a group photo.
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {MAIN_ROLES.map(roleChip)}
        {showMoreRoles ? (
          MORE_ROLES.map(roleChip)
        ) : (
          <button type="button" onClick={() => setShowMoreRoles(true)} className={`inline-flex h-10 items-center rounded-full px-3.5 text-[14px] font-medium text-ink-5 underline decoration-edge/30 underline-offset-[3px] hover:text-ink ${FOCUS}`}>
            More…
          </button>
        )}
        <button
          type="button"
          onClick={startGroup}
          disabled={locked || cards.length >= MAX_PORTRAIT_SUBJECTS}
          className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-medium text-ink shadow-[inset_0_0_0_1.5px_rgb(var(--edge-rgb)/0.25)] transition-[background-color,scale] hover:bg-surface-2 active:scale-[0.97] disabled:opacity-40 ${FOCUS}`}
        >
          <Users className="size-4 text-ink-5" />
          From a group photo
        </button>
      </div>
      {cards.length > 0 ? (
        <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-3 xl:grid-cols-4">
          {cards.map((card, i) => {
            const src = cardPreviews[i]
            return (
              <li key={card.id} className="min-w-0">
                <div className="relative overflow-hidden rounded-[16px] bg-surface-2 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                  {src ? (
                    <button type="button" onClick={() => pickPhoto(card.id)} disabled={locked} aria-label={`Change ${labels[i]}'s photo`} className={`block w-full ${FOCUS}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" draggable={false} className="block aspect-square w-full object-cover object-top" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => pickPhoto(card.id)}
                      className={`flex aspect-square w-full flex-col items-center justify-center gap-1.5 rounded-[16px] border-2 border-dashed border-edge/20 px-2 text-center text-[13.5px] font-medium text-ink-4 transition-colors hover:border-edge/40 hover:text-ink ${FOCUS}`}
                    >
                      <Plus className="size-5" />
                      Add {labels[i]}&apos;s photo
                    </button>
                  )}
                  {checking && src ? (
                    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[16px] ring-2 ring-inset ring-[#cd6928]/70">
                      <span className="absolute inset-0 bg-[#23211f]/25" />
                      <span
                        className="portrait-check-scan absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-transparent via-white/60 to-transparent"
                        style={{ animationDelay: `${i * 160}ms` }}
                      />
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => removeCard(card.id)}
                    disabled={locked}
                    aria-label={`Remove ${labels[i]}`}
                    className="absolute right-2 top-2 disabled:pointer-events-none disabled:opacity-0 grid size-8 place-items-center rounded-full bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/75 outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <div className="mt-1.5 px-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="min-w-0 truncate text-[14px] font-medium leading-5 text-ink">{labels[i]}</div>
                    {/* A red "Crop it" line has its own Crop button, so this one steps aside. */}
                    {src && !checking && statuses[i]?.tone !== "block" ? (
                      <button type="button" onClick={() => recrop(card)} className="shrink-0 text-[12.5px] text-ink-6 underline decoration-edge/30 underline-offset-[3px] hover:text-ink">
                        Crop
                      </button>
                    ) : null}
                  </div>
                  {src && (checking || statuses[i]) ? <div className="mt-0.5 text-[12.5px] leading-[1.4]">{statusLine(statuses[i], card)}</div> : null}
                </div>
              </li>
            )
          })}
        </ul>
      ) : null}
      <input ref={fileInput} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" className="hidden" onChange={(e) => onFileChosen(e.target.files?.[0])} />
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
            <img key={src} src={src} alt="" className="size-7 rounded-full object-cover object-top ring-2 ring-surface" />
          ))}
        </span>
        <span className="min-w-0 flex-1 truncate text-[13.5px] text-ink-4">{who}</span>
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
  } else {
    canvas = peopleCanvas
  }

  let panel: React.ReactNode
  if (resultUrl) {
    panel = (
      <>
        <ToolHeader status title="Your portrait is ready" description={`${theme.name}, with ${who}.`} />
        <Step n={1} title="Who's in it" state="done" />
        <Step n={2} title="Setting" state="done" />
        <Step n={3} title="Clothes and shape" state="done">
          <StepNote>Saved to My Media, where it stays while you use your account.</StepNote>
        </Step>
        <ResultActions>
          <ResultFeedback key={familyPortraitId} tool="family_portrait" generationId={familyPortraitId} />
          <button type="button" onClick={handleDownload} className={BTN_PRIMARY}>
            <Download className="size-4" />
            Download portrait
          </button>
          <AnimatePhotoButton url={resultUrl} tool="family_portrait" label="Animate this portrait" people={personCount >= 3 ? "group" : personCount === 2 ? "two" : undefined} />
          <MakeCardButton url={resultUrl} tool="family_portrait" />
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
    const nextLabel =
      cards.length < MIN_PEOPLE
        ? `Add at least ${MIN_PEOPLE} people`
        : firstMissing >= 0
          ? `Add ${labels[firstMissing]}'s photo`
          : checking
            ? "Checking your photos…"
            : passed
              ? "All good"
            : blocked
              ? "Crop the photos marked in red"
              : canCheck && !checked && !checkFailed
                ? "Next: check the photos"
                : "Next: choose a setting"
    panel = (
      <>
        <ToolHeader title="Family portrait" description="Everyone together in one portrait, even people who never shared a photo." />
        <Step n={1} title="Who's in it" state={enough ? "done" : "active"}>
          <StepNote>
            {cards.length === 0
              ? "Tap who should be in the portrait, then add one photo of each. An old print of someone you've lost works too."
              : `${who}. ${allHavePhotos ? "Every photo added." : `${cards.filter((c) => c.file).length} of ${cards.length} photos added.`}`}
          </StepNote>
          {bigGroup ? (
            <div role="status" className="mt-2 rounded-[12px] bg-amber-50 px-3 py-2 text-[12.5px] leading-[1.45] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              {bigGroupNote}
            </div>
          ) : null}
          {passed ? (
            <div role="status" className="mt-2 text-[13.5px] font-medium leading-[1.45] text-emerald-700 dark:text-emerald-400">✓ All photos look good</div>
          ) : null}
          {checking ? <span role="status" className="sr-only">Checking your photos</span> : null}
          {needsLook && !checking ? (
            <div className="mt-2 text-[12.5px] leading-[1.45] text-ink-6">
              {blocked
                ? "A photo marked in red shows more than one person. Crop it so it shows only them."
                : "Some photos could be better (see the notes under them). You can carry on or change them."}
            </div>
          ) : null}
          <div className="mt-2 text-[12.5px] leading-[1.45] text-ink-6">Best results: one person per photo, from the waist up, face to the camera, no sunglasses or filters.</div>
        </Step>
        <Step n={2} title="Choose a setting" state="todo" />
        <Step n={3} title="Clothes and shape" state="todo" />
        <div className="mt-auto px-1 pt-4">
          <button type="button" onClick={handleNext} disabled={!enough || checking || blocked || passed} className={BTN_PRIMARY}>
            {nextLabel}
          </button>
        </div>
      </>
    )
  } else {
    const src = SCENE_PREVIEWS[themeId]
    panel = (
      <>
        <ToolHeader title="Family portrait" description="Everyone together in one portrait, even people who never shared a photo." />
        <Step n={2} title="Setting" state="done">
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
        <Step n={3} title="Clothes and shape" state="active">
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
              {wideRequired ? `Groups of ${LARGE_GROUP_FROM} or more need the extra wide shape.` : "Groups of 3 or more need a wide shape."}
            </div>
          ) : null}
        </Step>
        {error ? (
          <div className="mx-1 mb-1 rounded-[14px] bg-red-50 px-4 py-3 text-[13.5px] text-red-700 dark:bg-red-950/40 dark:text-red-300" role="alert">
            {error}
          </div>
        ) : null}
        {bigGroup ? (
          <label className="mx-1 mb-1 flex cursor-pointer items-start gap-2.5 rounded-[14px] bg-amber-50 px-4 py-3 text-[13px] leading-[1.45] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <input type="checkbox" checked={bigGroupOk} onChange={(e) => setBigGroupOk(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-amber-700" />
            <span>
              I understand: with {totalSubjectCount} in one portrait, some faces may come out less like the photos.
            </span>
          </label>
        ) : null}
        <ActionBar label="Create portrait" cost={2} proof="family-portrait" credits={userCredits} onAction={handleGenerate} disabled={!enough || blocked || checking || (bigGroup && !bigGroupOk)} busy={isLoading} busyLabel="Composing…" />
      </>
    )
  }

  return (
    <>
      <CropDialog />
      {groupFile ? (
        <GroupPhotoDialog file={groupFile} existing={cards.map((c) => c.role)} slotsLeft={MAX_PORTRAIT_SUBJECTS - cards.length} onDone={finishGroup} />
      ) : null}
      <Workspace canvas={canvas} panel={panel} />
    </>
  )
}
