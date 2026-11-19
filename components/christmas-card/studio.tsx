"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { ArrowLeft, Check, Download, FileText, RefreshCw, Send, Shuffle, Upload, X } from "lucide-react"
import { DropZone, FOCUS } from "@/components/workspace/kit"
import { trackEvent } from "@/lib/analytics"
import { loadCardFonts } from "@/lib/christmas-card/fonts"
import { isHeic, PHOTO_ACCEPT, readablePhoto } from "@/lib/christmas-card/heic"
import { loadImage, renderPhoto, renderPhotoRegion, type PrintInk } from "@/lib/christmas-card/photo"
import { bestExportScale, cardToJpeg, cardToShareImage, facesToPdf, rasterizeFace, saveBlob } from "@/lib/christmas-card/export"
import { subscribeCardQueue, takeCardQueue } from "@/lib/christmas-card/queue"
import { hasHandedOffPhoto, takeHandedOffPhoto } from "@/lib/christmas-card/handoff"
import { clearCardDraft, loadCardDraft, saveCardDraft } from "@/lib/christmas-card/draft"
import { OCCASIONS, occasionById } from "@/lib/christmas-card/words"
import type { CardDesign, CardPhoto, Collection, Fields, PhotoRegion, Treatment } from "@/lib/christmas-card/types"
import { cardPreviewSrc } from "@/lib/christmas-card/catalog"
import { plansOnSale, pricePerPortrait } from "@/lib/pricing"
import { CARD_DESIGNS, CardFace, designById, type BackContent } from "./card-face"
import { StaticGallery } from "./static-gallery"

const MAX_SLOTS = 8
const SAMPLE_SOURCES = [
  "/separate-family-portrait-combined.jpg",
  "/separate-family-portrait-father.jpg",
  "/separate-family-portrait-mother.jpg",
  "/separate-family-portrait-daughter.jpg",
  "/separate-family-portrait-son.jpg",
]

/** Lowest portrait price on any pack on sale today (the Christmas Pack until 24 Dec, then the Family Pack). */
function cheapestPortrait() {
  const plans = plansOnSale()
  const cheapest = plans.reduce((best, plan) => (plan.priceUsd / plan.credits < best.priceUsd / best.credits ? plan : best), plans[0])
  return pricePerPortrait(cheapest.priceUsd, cheapest.credits)
}

const TREATMENTS: { value: Treatment; label: string }[] = [
  { value: "natural", label: "Natural" },
  { value: "warm", label: "Warm film" },
  { value: "mono", label: "Black & white" },
  { value: "sepia", label: "Sepia" },
  { value: "faded", label: "Faded" },
]

const COLLECTIONS: ("All" | Collection)[] = ["All", "Memories", "Printmaking", "Close to home", "Modern"]

type SlotPhoto = { id: string; image: HTMLImageElement; blob: Blob; zoom: number; x: number; y: number }
type Section = "photos" | "words" | "colour" | "back" | "finish"
type DraftSlot = { id: string; blob: Blob; zoom: number; x: number; y: number } | null
type Draft = {
  designId: string | null
  paletteBy: Record<string, number>
  treatmentBy: Record<string, Treatment>
  fieldsBy: Record<string, Fields>
  back: BackContent
  occasion: string
  slots: DraftSlot[]
}

const EMPTY_SLOTS = (): (SlotPhoto | null)[] => Array.from({ length: MAX_SLOTS }, () => null)
const DEFAULT_BACK: BackContent = {
  note: "We've been thinking of you this Christmas, and hoping the year has been kind to you.",
  signed: "With love from all of us",
  credit: true,
}

const inkFor = (design: CardDesign, paletteIndex: number): PrintInk | undefined => design.printInk?.(design.palettes[paletteIndex])

function sampleIndexes(design: CardDesign) {
  if (design.photos.length === 1) return design.photos[0].optional ? [] : [0]
  if (design.photos.length === 3) return [0, 3, 4]
  return [1, 2, 3, 4]
}

function useCachedPhotos() {
  const cache = useRef(new Map<string, string>())
  return useCallback((id: string, image: HTMLImageElement, treatment: Treatment, edge: number, ink?: PrintInk) => {
    const key = `${id}|${treatment}|${edge}|${ink ? `${ink.style}${ink.dark}${ink.light}` : ""}`
    const existing = cache.current.get(key)
    if (existing) return existing
    const made = renderPhoto(image, treatment, edge, ink)
    cache.current.set(key, made)
    return made
  }, [])
}

const PHONE_QUERY = "(max-width: 1023.98px)"

/** A tall photo opens on its upper part, where the faces usually are, instead of its middle. */
const startingFrame = (image: HTMLImageElement) => ({ zoom: 1, x: 0, y: image.naturalHeight > image.naturalWidth * 1.05 ? 0.72 : 0.2 })

function RangeRow({ label, start, end, value, min, max, onChange }: { label: string; start?: string; end?: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-medium text-ink-5">{label}</span>
        {start ? (
          <span className="text-[12.5px] text-ink-6">
            {start} · {end}
          </span>
        ) : null}
      </span>
      <input type="range" min={min} max={max} step={0.01} value={value} onChange={(event) => onChange(Number(event.target.value))} className="h-9 w-full touch-pan-y accent-[var(--primary)]" />
    </label>
  )
}

const LABEL = "mb-1.5 block text-[13px] font-medium text-ink-5"
const INPUT = `w-full rounded-[12px] bg-surface px-3 text-[16px] text-ink placeholder:text-ink-7 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)] ${FOCUS}`

export default function CardStudio() {
  const [ready, setReady] = useState(false)
  const [fontsVersion, setFontsVersion] = useState(0)
  const [samples, setSamples] = useState<HTMLImageElement[]>([])

  const [designId, setDesignId] = useState<string | null>(null)
  const [collection, setCollection] = useState<"All" | Collection>("All")
  const [paletteBy, setPaletteBy] = useState<Record<string, number>>({})
  const [treatmentBy, setTreatmentBy] = useState<Record<string, Treatment>>({})
  const [fieldsBy, setFieldsBy] = useState<Record<string, Fields>>({})
  const [back, setBack] = useState<BackContent>(DEFAULT_BACK)
  const [occasion, setOccasion] = useState("classic")
  const [slots, setSlots] = useState<(SlotPhoto | null)[]>(EMPTY_SLOTS)

  const [side, setSide] = useState<"front" | "back">("front")
  const [section, setSection] = useState<Section>("photos")
  const [activeSlot, setActiveSlot] = useState(0)
  const [busy, setBusy] = useState<string | null>(null)
  const [converting, setConverting] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [made, setMade] = useState(false)
  const [keyboardOpen, setKeyboardOpen] = useState(false)

  const shellRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const asideRef = useRef<HTMLElement>(null)
  const returnTo = useRef<{ id: string; top: number } | null>(null)
  const pushedHistory = useRef(false)
  const measured = useRef<Record<number, { x: number; y: number }>>({})
  const [movable, setMovable] = useState({ x: false, y: false })
  const fileInput = useRef<HTMLInputElement>(null)
  const uploadSlot = useRef(0)
  const wordIndex = useRef(0)
  const photoFor = useCachedPhotos()

  /* Fonts, paper and the sample family, then anything saved from last time. */
  useEffect(() => {
    let cancelled = false
    // None of this holds the page up: the gallery is already on screen, and text re-measures once fonts land.
    void loadCardFonts().then(() => {
      if (!cancelled) setFontsVersion(1)
    })
    void Promise.all(SAMPLE_SOURCES.map((source) => loadImage(source)))
      .then((loaded) => {
        if (!cancelled) setSamples(loaded)
      })
      .catch(() => undefined)

    void (async () => {
      const draft = await loadCardDraft<Draft>().catch(() => null)
      if (cancelled) return
      // A photo sent from a finished result starts a fresh card: the gallery, showing every design with it.
      const handedOff = hasHandedOffPhoto()
      if (draft) {
        setDesignId(!handedOff && draft.designId && CARD_DESIGNS.some((d) => d.id === draft.designId) ? draft.designId : null)
        setPaletteBy(draft.paletteBy ?? {})
        setTreatmentBy(draft.treatmentBy ?? {})
        setFieldsBy(draft.fieldsBy ?? {})
        setBack(draft.back ?? DEFAULT_BACK)
        setOccasion(draft.occasion ?? "classic")
        const restored = await Promise.all(
          (draft.slots ?? []).map(async (slot) => {
            if (!slot) return null
            try {
              return { ...slot, image: await loadImage(URL.createObjectURL(slot.blob)) } as SlotPhoto
            } catch {
              return null
            }
          }),
        )
        if (!cancelled && !handedOff && restored.some(Boolean)) {
          setSlots([...restored, ...EMPTY_SLOTS()].slice(0, MAX_SLOTS))
        }
      }
      if (!cancelled) {
        setReady(true)
        trackEvent("card_maker_opened")
      }
    })().catch(() => setReady(true))
    return () => {
      cancelled = true
    }
  }, [])

  /* Autosave, on this device only. */
  useEffect(() => {
    if (!ready) return
    const timer = setTimeout(() => {
      const draft: Draft = {
        designId,
        paletteBy,
        treatmentBy,
        fieldsBy,
        back,
        occasion,
        slots: slots.map((s) => (s ? { id: s.id, blob: s.blob, zoom: s.zoom, x: s.x, y: s.y } : null)),
      }
      void saveCardDraft(draft)
    }, 500)
    return () => clearTimeout(timer)
  }, [ready, designId, paletteBy, treatmentBy, fieldsBy, back, occasion, slots])

  /* On phones the editor fills the screen. It follows the visible area, so the keyboard never pushes it around. */
  const editing = ready && Boolean(designId)
  useEffect(() => {
    if (!editing) return
    const phone = window.matchMedia(PHONE_QUERY)
    const viewport = window.visualViewport
    const root = document.documentElement
    const shellAtStart = shellRef.current
    let tallest = 0
    let wasOpen = false

    const apply = () => {
      const shell = shellRef.current
      if (!shell) return
      if (!phone.matches) {
        shell.style.height = ""
        shell.style.transform = ""
        root.style.overflow = ""
        wasOpen = false
        setKeyboardOpen(false)
        return
      }
      root.style.overflow = "hidden"
      const height = viewport?.height ?? window.innerHeight
      tallest = Math.max(tallest, height)
      shell.style.height = `${height}px`
      shell.style.transform = viewport?.offsetTop ? `translateY(${viewport.offsetTop}px)` : ""
      const open = height < tallest * 0.78
      if (open && !wasOpen) {
        requestAnimationFrame(() => (document.activeElement as HTMLElement | null)?.scrollIntoView?.({ block: "center" }))
      }
      wasOpen = open
      setKeyboardOpen(open)
    }
    const remeasure = () => {
      tallest = 0
      apply()
    }

    apply()
    viewport?.addEventListener("resize", apply)
    viewport?.addEventListener("scroll", apply)
    phone.addEventListener("change", remeasure)
    window.addEventListener("orientationchange", remeasure)
    return () => {
      viewport?.removeEventListener("resize", apply)
      viewport?.removeEventListener("scroll", apply)
      phone.removeEventListener("change", remeasure)
      window.removeEventListener("orientationchange", remeasure)
      root.style.overflow = ""
      // The screen-sized height and offset belong to the editor only; leave nothing behind for the card list.
      for (const shell of [shellAtStart, shellRef.current]) {
        if (!shell) continue
        shell.style.height = ""
        shell.style.transform = ""
      }
      setKeyboardOpen(false)
    }
  }, [editing])

  /* The phone's own back button leaves the editor, not the page. */
  useEffect(() => {
    const onPop = () => {
      if (!pushedHistory.current) return
      pushedHistory.current = false
      leaveEditor()
    }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])

  const design = designId ? designById(designId) : null
  const paletteIndex = design ? Math.min(paletteBy[design.id] ?? 0, design.palettes.length - 1) : 0
  const palette = design?.palettes[paletteIndex]
  const treatment = design ? treatmentBy[design.id] ?? design.treatment : "natural"
  const fields = design ? { ...design.defaults, ...fieldsBy[design.id] } : {}
  const hasOwnPhoto = slots.some(Boolean)

  const photosFor = useCallback(
    (d: CardDesign, chosen: Treatment, ink: PrintInk | undefined, edge: number, forGallery: boolean): (CardPhoto | null)[] => {
      if (hasOwnPhoto) {
        const firstOwn = slots.find(Boolean)
        return d.photos.map((_, i) => {
          let slot = slots[i]
          if (!slot && forGallery && d.photos.length === 3) slot = firstOwn ?? null
          if (!slot) return null
          return { url: photoFor(slot.id, slot.image, chosen, edge, ink), width: slot.image.naturalWidth, height: slot.image.naturalHeight, zoom: slot.zoom, x: slot.x, y: slot.y }
        })
      }
      const indexes = sampleIndexes(d)
      return d.photos.map((_, i) => {
        const image = samples[indexes[i]]
        if (!image) return null
        return { url: photoFor(`sample${indexes[i]}`, image, chosen, edge, ink), width: image.naturalWidth, height: image.naturalHeight, zoom: 1, x: 0, y: 0 }
      })
    },
    [hasOwnPhoto, slots, samples, photoFor],
  )

  const previewPhotos = useMemo(
    () => (design ? photosFor(design, treatment, inkFor(design, paletteIndex), 1100, false) : []),
    [design, treatment, paletteIndex, photosFor],
  )

  /* Photos */

  const addFiles = useCallback(
    async (files: File[], startSlot: number) => {
      setError("")
      const accepted = files.filter((file) => /^image\/(jpe?g|png|webp)$/i.test(file.type) || isHeic(file))
      if (files.length && !accepted.length) {
        setError("Please use a JPG, PNG, WebP or HEIC photo.")
        return
      }
      const limit = design ? design.photos.length : MAX_SLOTS
      const chosen = accepted.slice(0, Math.max(1, limit - startSlot))
      setConverting(chosen.some(isHeic))
      /* One at a time: converting several iPhone photos at once can run a phone out of memory. */
      const loaded: { index: number; photo: SlotPhoto }[] = []
      try {
        for (const [index, file] of chosen.entries()) {
          const blob = await readablePhoto(file)
          const image = await loadImage(URL.createObjectURL(blob))
          loaded.push({
            index: startSlot + index,
            photo: { id: `${file.name}-${file.size}-${file.lastModified}`, image, blob, ...startingFrame(image) },
          })
        }
      } catch {
        setError("That photo couldn't be opened. Please try another.")
        return
      } finally {
        setConverting(false)
      }
      setSlots((current) => {
        const next = [...current]
        loaded.forEach(({ index, photo }) => (next[index] = photo))
        return next
      })
      trackEvent("card_maker_photo_added", { count: loaded.length })
    },
    [design],
  )

  const pickFor = (slot: number) => {
    uploadSlot.current = slot
    setActiveSlot(slot)
    fileInput.current?.click()
  }

  const removeSlot = (index: number) =>
    setSlots((current) => {
      const next = [...current]
      next[index] = null
      return next
    })

  const updateActive = (patch: Partial<Pick<SlotPhoto, "zoom" | "x" | "y">>) =>
    setSlots((current) => current.map((slot, i) => (i === activeSlot && slot ? { ...slot, ...patch } : slot)))

  const cardBox = useRef<HTMLDivElement>(null)
  const onMeasure = useCallback((slot: number, x: number, y: number) => {
    measured.current[slot] = { x, y }
  }, [])

  const onPhotoDown = useCallback(
    (slotIndex: number, event: ReactPointerEvent<SVGElement>, overflowX: number, overflowY: number) => {
      setActiveSlot(slotIndex)
      const start = { x: event.clientX, y: event.clientY }
      const origin = slots[slotIndex]
      if (!origin) return
      event.preventDefault()
      const scale = 1500 / (cardBox.current?.getBoundingClientRect().width || 400)
      const move = (e: PointerEvent) => {
        const dx = (e.clientX - start.x) * scale
        const dy = (e.clientY - start.y) * scale
        setSlots((current) =>
          current.map((slot, i) =>
            i === slotIndex && slot
              ? {
                  ...slot,
                  x: overflowX > 0 ? Math.max(-1, Math.min(1, origin.x + (2 * dx) / overflowX)) : 0,
                  y: overflowY > 0 ? Math.max(-1, Math.min(1, origin.y + (2 * dy) / overflowY)) : 0,
                }
              : slot,
          ),
        )
      }
      const up = () => {
        window.removeEventListener("pointermove", move)
        window.removeEventListener("pointerup", up)
      }
      window.addEventListener("pointermove", move)
      window.addEventListener("pointerup", up)
    },
    [slots],
  )

  /* Words */

  const setField = (key: string, value: string) => {
    if (!design) return
    setFieldsBy((current) => ({ ...current, [design.id]: { ...current[design.id], [key]: value } }))
  }

  const tryWords = (occasionId = occasion) => {
    if (!design) return
    const words = occasionById(occasionId)
    wordIndex.current += 1
    const i = wordIndex.current
    const patch: Fields = {}
    const has = (key: string) => design.fields.some((field) => field.key === key)
    if (has("greeting") && design.id !== "family-gazette") patch.greeting = words.greetings[i % words.greetings.length]
    if (has("line")) patch.line = words.lines[i % words.lines.length]
    setFieldsBy((current) => ({ ...current, [design.id]: { ...current[design.id], ...patch } }))
    setBack((current) => ({ ...current, note: words.notes[i % words.notes.length] }))
  }

  /* Choosing and starting over */

  function scrollToStudio() {
    requestAnimationFrame(() => document.getElementById("card-studio")?.scrollIntoView({ block: "start" }))
  }

  /* Back to the gallery, at the card they tapped. */
  function leaveEditor() {
    setDesignId(null)
    const target = returnTo.current
    returnTo.current = null
    if (!target) return scrollToStudio()
    // Cards above the screen settle their height as they come back, so line up on the card itself.
    const settle = () => {
      const card = document.querySelector(`[data-card="${target.id}"]`)
      if (!card) return
      const drift = card.getBoundingClientRect().top - target.top
      if (Math.abs(drift) > 1) window.scrollBy({ top: drift, behavior: "instant" })
    }
    requestAnimationFrame(() => requestAnimationFrame(settle))
    window.setTimeout(settle, 180)
  }

  function closeEditor() {
    if (pushedHistory.current) window.history.back()
    else leaveEditor()
  }

  const chooseDesign = (id: string) => {
    setDesignId(id)
    setSide("front")
    setSection("photos")
    setActiveSlot(0)
    setMade(false)
    setMessage("")
    setSlots((current) => current.map((slot) => (slot ? { ...slot, ...startingFrame(slot.image) } : slot)))
    trackEvent("card_maker_design_chosen", { design: id })
    if (window.matchMedia(PHONE_QUERY).matches) {
      returnTo.current = { id, top: document.querySelector(`[data-card="${id}"]`)?.getBoundingClientRect().top ?? 0 }
      window.history.pushState({ cardEditor: true }, "")
      pushedHistory.current = true
    } else {
      scrollToStudio()
    }
  }

  const startOver = () => {
    setSlots(EMPTY_SLOTS())
    setFieldsBy({})
    setPaletteBy({})
    setTreatmentBy({})
    setBack(DEFAULT_BACK)
    setOccasion("classic")
    setMade(false)
    void clearCardDraft()
    closeEditor()
  }

  /* Files */

  const rasterize = async (face: "front" | "back", bleed: boolean, scale: number) => {
    if (!design || !palette) throw new Error("Choose a card first")
    const ink = inkFor(design, paletteIndex)
    const photos = design.photos.map((_, i) => {
      const slot = slots[i]
      if (!slot) return null
      return {
        url: "",
        width: slot.image.naturalWidth,
        height: slot.image.naturalHeight,
        zoom: slot.zoom,
        x: slot.x,
        y: slot.y,
        render: (region: PhotoRegion, width: number, height: number) => renderPhotoRegion(slot.image, treatment, region, width, height, ink),
      }
    })
    const host = document.createElement("div")
    const root = createRoot(host)
    flushSync(() =>
      root.render(
        <CardFace design={design} palette={palette} fields={fields} photos={photos} side={face} back={back} grainUrl="" fontsVersion={fontsVersion} bleed outputScale={scale} />,
      ),
    )
    const markup = host.innerHTML
    root.unmount()
    return rasterizeFace(markup, bleed, scale)
  }

  const needsPhoto = design ? !design.photos.every((p) => p.optional) && !design.photos.some((_, i) => slots[i]) : false
  const fileBase = design ? `christmas-card-${design.id}` : "christmas-card"

  const produce = async (kind: "pdf" | "jpeg" | "share") => {
    if (!design || !palette || needsPhoto || busy) return
    setBusy(kind)
    setError("")
    setMessage("")
    try {
      await new Promise((resolve) => setTimeout(resolve, 30))
      await loadCardFonts()
      const make = async (scale: number) => {
        if (kind === "pdf") return { pdf: await facesToPdf([await rasterize("front", true, scale), await rasterize("back", true, scale)], scale) }
        if (kind === "jpeg") {
          return { front: await cardToJpeg(await rasterize("front", false, scale), scale), back: await cardToJpeg(await rasterize("back", false, scale), scale) }
        }
        return { share: await cardToShareImage(await rasterize("front", false, scale), palette.bg, palette.soft) }
      }
      const best = bestExportScale()
      // A phone short on memory can fail at full size. It still gets a proper 300 dpi file.
      const made = await make(best).catch((problem) => {
        if (best === 1) throw problem
        return make(1)
      })
      if (made.pdf) {
        saveBlob(made.pdf, `${fileBase}-print.pdf`)
        setMessage("Your print file is downloaded: front and back, with a trim margin.")
      } else if (made.front && made.back) {
        saveBlob(made.front, `${fileBase}-front.jpg`)
        saveBlob(made.back, `${fileBase}-back.jpg`)
        setMessage("The front and back are downloaded as 5×7 pictures.")
      } else if (made.share) {
        const blob = made.share
        const file = new File([blob], `${fileBase}.jpg`, { type: "image/jpeg" })
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: "Merry Christmas" }).catch(() => undefined)
          setMessage("Ready to send.")
        } else {
          saveBlob(blob, `${fileBase}.jpg`)
          setMessage("Downloaded, ready to send on WhatsApp or by email.")
        }
      }
      setMade(true)
      trackEvent("card_maker_downloaded", { design: design.id, kind })
    } catch {
      setError("That didn't work. Please try again.")
    } finally {
      setBusy(null)
    }
  }

  /* Anything chosen before the studio arrived. */
  useEffect(() => {
    if (!ready) return
    const drain = () => {
      const queued = takeCardQueue()
      if (queued.photos.length) void addFiles(queued.photos, 0)
      if (queued.design) chooseDesign(queued.design)
    }
    drain()
    if (hasHandedOffPhoto()) {
      void takeHandedOffPhoto().then((file) => {
        if (file) {
          void addFiles([file], 0)
          scrollToStudio()
          trackEvent("card_maker_photo_handed_off")
        } else {
          setError("We couldn't bring your photo across. Download it from My Media, then add it here.")
        }
      })
    }
    return subscribeCardQueue(drain)
    // Runs once, when the studio is ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  /* Which directions the active photo can actually move in. */
  useEffect(() => {
    const hidden = measured.current[activeSlot]
    const next = { x: (hidden?.x ?? 0) > 2, y: (hidden?.y ?? 0) > 2 }
    setMovable((current) => (current.x === next.x && current.y === next.y ? current : next))
  })

  if (!ready) {
    return error ? <div role="alert" className="mx-auto max-w-[1180px] px-4 py-10 text-[14px] text-red-700 dark:text-red-300">{error}</div> : <StaticGallery />
  }

  const hiddenInput = (
    <input
      ref={fileInput}
      type="file"
      accept={PHOTO_ACCEPT}
      multiple
      className="hidden"
      onChange={(event) => {
        void addFiles(Array.from(event.target.files ?? []), uploadSlot.current)
        event.target.value = ""
      }}
    />
  )

  /* ── Choose a card ─────────────────────────────────────────────────── */

  if (!design || !palette) {
    const shown = CARD_DESIGNS.filter((d) => collection === "All" || d.collection === collection)
    return (
      <div id="card-studio" className="mx-auto w-full max-w-[1180px] scroll-mt-20 px-3 pb-10 sm:px-6">
        {hiddenInput}
        <div>
          {hasOwnPhoto ? (
            <div className="flex items-center gap-3 rounded-[16px] bg-surface-2 px-3.5 py-2.5 text-[14px] text-ink-4">
              <Check className="size-4 shrink-0 text-primary" strokeWidth={2.4} />
              <span className="min-w-0 flex-1">Every card below now shows your photo.</span>
              <button type="button" onClick={() => pickFor(0)} className={`shrink-0 rounded-full px-2 py-1 font-medium text-ink underline decoration-edge/30 underline-offset-[3px] ${FOCUS}`}>
                Change photo
              </button>
            </div>
          ) : (
            <DropZone compact accept={PHOTO_ACCEPT} busy={converting} onFiles={(files) => void addFiles(files, 0)} title="Add your family photo" hint="See it on every card below. It stays on this device." />
          )}
        </div>
        {converting && hasOwnPhoto ? <div role="status" className="mt-3 text-[14px] text-ink-5">Opening your photo…</div> : null}
        {error ?<div role="alert" className="mt-3 text-[14px] text-red-700 dark:text-red-300">{error}</div> : null}

        <div role="tablist" aria-label="Kinds of card" className="mt-5 flex flex-wrap gap-1.5 sm:mt-7">
          {COLLECTIONS.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={collection === name}
              onClick={() => setCollection(name)}
              className={`h-9 rounded-full px-3.5 text-[14px] font-medium transition-colors ${FOCUS} ${collection === name ? "bg-ink text-surface" : "bg-surface-2 text-ink-5 hover:text-ink"}`}
            >
              {name}
            </button>
          ))}
        </div>

        <ul className="m-0 mt-4 grid list-none grid-cols-2 gap-x-3 gap-y-6 p-0 sm:mt-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-9 lg:grid-cols-4">
          {shown.map((d) => {
            const index = Math.min(paletteBy[d.id] ?? 0, d.palettes.length - 1)
            return (
              <li key={d.id} style={{ contentVisibility: "auto", containIntrinsicSize: "auto 420px" }}>
                <button type="button" data-card={d.id} onClick={() => chooseDesign(d.id)} className={`group block w-full rounded-[10px] text-left ${FOCUS}`}>
                  <span className="block overflow-hidden rounded-[6px] shadow-[0_1px_2px_rgba(30,20,10,0.14),0_14px_30px_-14px_rgba(30,20,10,0.42)] transition-[translate,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_2px_3px_rgba(30,20,10,0.16),0_24px_40px_-14px_rgba(30,20,10,0.5)] motion-reduce:transition-none">
                    {!hasOwnPhoto && !fieldsBy[d.id] && !paletteBy[d.id] && !treatmentBy[d.id] ? (
                      <Image src={cardPreviewSrc(d.id)} alt="" width={720} height={1008} sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 270px" className="block h-auto w-full" />
                    ) : (
                      <CardFace
                        design={d}
                        palette={d.palettes[index]}
                        fields={{ ...d.defaults, ...fieldsBy[d.id] }}
                        photos={photosFor(d, treatmentBy[d.id] ?? d.treatment, inkFor(d, index), 420, true)}
                        side="front"
                        back={back}
                        grainUrl=""
                        fontsVersion={fontsVersion}
                        detail={false}
                        className="block h-auto w-full"
                      />
                    )}
                  </span>
                  <span className="mt-2.5 block text-[15px] font-medium text-ink">{d.name}</span>
                  <span className="mt-0.5 block text-[13.5px] leading-[1.4] text-ink-6">{d.blurb}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  /* ── Make it yours ─────────────────────────────────────────────────── */

  const ownCount = design.photos.filter((_, i) => slots[i]).length
  const active = slots[activeSlot]
  const lowResolution = active ? active.image.naturalWidth / (design.photos[activeSlot].windowWidth * active.zoom) < 0.5 : false
  const summaries: Record<Section, string> = {
    photos: ownCount ? `${ownCount} of ${design.photos.length} added` : "Showing a sample family",
    words: fields.greeting ?? "",
    colour: palette.name,
    back: back.note ? "Personal note added" : "Blank",
    finish: needsPhoto ? "Add your photo first" : "PDF, picture or message",
  }
  const titles: Record<Section, string> = {
    photos: design.photos.length > 1 ? "Your photos" : "Your photo",
    words: "The words",
    colour: "Colours",
    back: "The back",
    finish: "Get your card",
  }
  const stepNames: Record<Section, string> = {
    photos: design.photos.length > 1 ? "Photos" : "Photo",
    words: "Words",
    colour: "Colour",
    back: "Note",
    finish: "Get card",
  }
  const order: Section[] = ["photos", "words", "colour", "back", "finish"]
  const stepNumber = order.indexOf(section) + 1
  const next: Section | undefined = order[stepNumber]
  const previous: Section | undefined = order[stepNumber - 2]

  /* Every step starts at its top, and nothing else on the screen moves. */
  const goTo = (step: Section) => {
    setSection(step)
    setSide(step === "back" ? "back" : "front")
    panelRef.current?.scrollTo({ top: 0 })
    const aside = asideRef.current
    if (aside && !window.matchMedia(PHONE_QUERY).matches && aside.getBoundingClientRect().top < 84) aside.scrollIntoView({ block: "start" })
  }

  const body: Record<Section, React.ReactNode> = {
    photos: (
      <>
        <ul className={`m-0 grid list-none gap-2 p-0 ${design.photos.length > 4 ? "grid-cols-4" : "grid-cols-3"}`}>
          {design.photos.map((slotDef, i) => {
            const slot = slots[i]
            return (
              <li key={i}>
                <div className={`relative aspect-square overflow-hidden rounded-[12px] bg-surface ${i === activeSlot && slot ? "shadow-[0_0_0_2px_var(--primary)]" : "shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)]"}`}>
                  <button
                    type="button"
                    onClick={() => (slot ? setActiveSlot(i) : pickFor(i))}
                    aria-label={slot ? `Adjust ${slotDef.label}` : `Add ${slotDef.label}`}
                    className={`grid size-full place-items-center text-ink-6 ${FOCUS}`}
                  >
                    {slot ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={slot.image.src} alt="" className="size-full object-cover" />
                    ) : (
                      <Upload className="size-5" strokeWidth={1.8} />
                    )}
                  </button>
                  {slot ? (
                    <button type="button" onClick={() => removeSlot(i)} aria-label={`Remove ${slotDef.label}`} className={`absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-black/55 text-white ${FOCUS}`}>
                      <X className="size-3.5" />
                    </button>
                  ) : null}
                </div>
                {design.photos.length > 1 ? <div className="mt-1 truncate text-center text-[12px] text-ink-6">{slotDef.label}</div> : null}
              </li>
            )
          })}
        </ul>

        {design.photos.length === 1 && !slots[0] ? (
          <div className="mt-2 text-[13px] leading-[1.45] text-ink-6">{design.photos[0].optional ? "Add their photo, or leave the card with just the candle." : "Add yours to replace the sample family."}</div>
        ) : null}

        {active ? (
          <div className="mt-3.5">
            <div className="grid gap-1">
              {movable.y ? <RangeRow label="Up and down" start="Top" end="Bottom" min={-1} max={1} value={-active.y} onChange={(value) => updateActive({ y: -value })} /> : null}
              {movable.x ? <RangeRow label="Left and right" start="Left" end="Right" min={-1} max={1} value={-active.x} onChange={(value) => updateActive({ x: -value })} /> : null}
              <RangeRow label="Zoom" min={1} max={3} value={active.zoom} onChange={(value) => updateActive({ zoom: value })} />
            </div>
            <div className="mt-0.5 flex items-center justify-between gap-3 text-[13px] text-ink-6">
              <span>You can also drag the photo on the card.</span>
              <button type="button" onClick={() => updateActive(startingFrame(active.image))} className={`shrink-0 rounded-full px-1.5 py-1 font-medium text-ink-5 underline decoration-edge/30 underline-offset-[3px] ${FOCUS}`}>
                Reset
              </button>
            </div>
            {lowResolution ? <div className="mt-2 rounded-[12px] bg-primary/[0.08] px-3 py-2 text-[13px] leading-[1.45] text-ink-4">This photo is small, so it may look soft in print. It will still look good on a phone.</div> : null}
          </div>
        ) : null}

        {hasOwnPhoto || samples[0] ? (
          <div className="mt-3.5">
            <span className={LABEL}>Photo look</span>
            <div className="grid grid-cols-3 gap-1.5">
              {[...TREATMENTS, ...(design.printInk ? [{ value: "print" as Treatment, label: "Printed" }] : [])].map((option) => {
                const firstOwn = slots.find(Boolean)
                const image = firstOwn?.image ?? samples[sampleIndexes(design)[0] ?? 0]
                const id = firstOwn?.id ?? `sample${sampleIndexes(design)[0] ?? 0}`
                const on = treatment === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTreatmentBy((current) => ({ ...current, [design.id]: option.value }))}
                    aria-pressed={on}
                    className={`overflow-hidden rounded-[10px] bg-surface text-left ${FOCUS} ${on ? "shadow-[0_0_0_2px_var(--primary)]" : "shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)]"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoFor(id, image, option.value, 160, inkFor(design, paletteIndex))} alt="" className="aspect-[4/3] w-full object-cover" />
                    <span className="block truncate px-1.5 py-1 text-[12px] font-medium text-ink-5">{option.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}
      </>
    ),
    words: (
      <>
        <div className="mb-3.5">
          <span className={LABEL}>This Christmas is</span>
          <div className="flex flex-wrap gap-1.5">
            {OCCASIONS.map((option) => {
              const on = occasion === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setOccasion(option.id)
                    tryWords(option.id)
                  }}
                  className={`h-10 rounded-full px-3.5 text-[14px] font-medium transition-colors ${FOCUS} ${on ? "bg-ink text-surface" : "bg-surface-2 text-ink-5 lg:bg-surface"}`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
          <button type="button" onClick={() => tryWords()} className={`mt-2.5 inline-flex h-10 items-center gap-1.5 rounded-full px-1 text-[14.5px] font-medium text-ink ${FOCUS}`}>
            <Shuffle className="size-4" strokeWidth={1.8} />
            Try other words
          </button>
        </div>
        <div className="grid gap-2.5">
          {design.fields
            .filter((field) => {
              const person = field.key.match(/^name(d)$/)
              return !person || !hasOwnPhoto || Boolean(slots[Number(person[1]) - 1])
            })
            .map((field) => (
            <label key={field.key} className="block">
              <span className={LABEL}>{field.label}</span>
              {field.multiline ? (
                <textarea
                  value={fields[field.key] ?? ""}
                  onChange={(e) => setField(field.key, e.target.value)}
                  maxLength={field.maxLength ?? 150}
                  rows={2}
                  placeholder={field.placeholder}
                  className={`${INPUT} resize-none py-2.5`}
                />
              ) : (
                <input
                  value={fields[field.key] ?? ""}
                  onChange={(e) => setField(field.key, e.target.value)}
                  maxLength={field.maxLength ?? 50}
                  placeholder={field.placeholder}
                  className={`${INPUT} h-11`}
                />
              )}
            </label>
          ))}
        </div>
      </>
    ),
    colour: (
      <div className="grid grid-cols-3 gap-2.5">
        {design.palettes.map((option, i) => {
          const on = i === paletteIndex
          return (
            <button key={option.name} type="button" onClick={() => setPaletteBy((current) => ({ ...current, [design.id]: i }))} aria-pressed={on} className={`rounded-[8px] text-left ${FOCUS}`}>
              <span className={`block overflow-hidden rounded-[6px] ${on ? "shadow-[0_0_0_2px_var(--primary)]" : "shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)]"}`}>
                <CardFace
                  design={design}
                  palette={option}
                  fields={fields}
                  photos={photosFor(design, treatment, inkFor(design, i), 300, false)}
                  side="front"
                  back={back}
                  grainUrl=""
                  fontsVersion={fontsVersion}
                  detail={false}
                  className="block h-auto w-full"
                />
              </span>
              <span className={`mt-1 block truncate text-center text-[12.5px] ${on ? "font-medium text-ink" : "text-ink-6"}`}>{option.name}</span>
            </button>
          )
        })}
      </div>
    ),
    back: (
      <div className="grid gap-2.5">
        <label className="block">
          <span className={LABEL}>Your note</span>
          <textarea value={back.note} onChange={(e) => setBack((b) => ({ ...b, note: e.target.value }))} maxLength={420} rows={4} className={`${INPUT} resize-none py-2.5`} />
        </label>
        <label className="block">
          <span className={LABEL}>Signed</span>
          <input value={back.signed} onChange={(e) => setBack((b) => ({ ...b, signed: e.target.value }))} maxLength={60} className={`${INPUT} h-11`} />
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-ink-5">
          <input type="checkbox" checked={back.credit} onChange={(e) => setBack((b) => ({ ...b, credit: e.target.checked }))} className="size-4 accent-[var(--primary)]" />
          Show a small &ldquo;Made at bringback.pro&rdquo;
        </label>
      </div>
    ),
    finish: (
      <>
        {needsPhoto ? (
          <button type="button" onClick={() => pickFor(0)} className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-[15px] font-medium text-white ${FOCUS}`}>
            <Upload className="size-4" />
            Add your photo first
          </button>
        ) : (
          <div className="grid gap-1.5">
            {[
              { kind: "pdf" as const, icon: FileText, title: "To print or order", hint: "PDF, 5×7, front and back with trim margin" },
              { kind: "jpeg" as const, icon: Download, title: "For a photo counter", hint: "5×7 JPG pictures, front and back" },
              { kind: "share" as const, icon: Send, title: "Send on WhatsApp", hint: "A picture of your card, ready to send" },
            ].map(({ kind, icon: Icon, title, hint }, i) => (
              <button
                key={kind}
                type="button"
                onClick={() => void produce(kind)}
                disabled={Boolean(busy)}
                className={`flex items-center gap-3 rounded-[14px] px-3.5 py-3 text-left transition-opacity disabled:opacity-60 ${FOCUS} ${i === 0 ? "bg-primary text-white" : "bg-surface text-ink shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)]"}`}
              >
                {busy === kind ? <RefreshCw className="size-[18px] shrink-0 animate-spin" /> : <Icon className="size-[18px] shrink-0" strokeWidth={1.8} />}
                <span className="min-w-0">
                  <span className="block text-[15px] font-medium">{busy === kind ? "Making your card…" : title}</span>
                  <span className={`block text-[13px] ${i === 0 ? "text-white/80" : "text-ink-6"}`}>{hint}</span>
                </span>
              </button>
            ))}
          </div>
        )}
        {message ? <div role="status" className="mt-2.5 flex items-start gap-2 text-[13.5px] leading-[1.45] text-ink-4"><Check className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={2.4} />{message}</div> : null}
        {made ? (
          <div className="mt-3 overflow-hidden rounded-[14px] bg-surface shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]">
            <div className="grid grid-cols-[minmax(0,1fr)_96px] items-stretch gap-0 sm:grid-cols-[minmax(0,1fr)_120px]">
              <div className="px-3.5 py-3.5">
                <p className="text-[15px] font-medium leading-snug text-ink">Someone missing from the photo?</p>
                <p className="mt-1 text-[13.5px] leading-[1.45] text-ink-4">
                  Send a photo of each person, even if they live far apart, and get one studio family portrait for your card.
                  From {cheapestPortrait()} a portrait.
                </p>
                <Link
                  href="/ai-christmas-family-photo"
                  onClick={() => trackEvent("card_maker_portrait_upsell_clicked", { placement: "after_card" })}
                  className={`mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-[13.5px] font-medium text-white ${FOCUS}`}
                >
                  Put everyone in one picture
                </Link>
              </div>
              <Image
                src={SAMPLE_SOURCES[0]}
                alt="Four separate photos combined into one family portrait"
                width={240}
                height={300}
                sizes="120px"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        ) : null}
      </>
    ),
  }

  return (
    <div id="card-studio" className="mx-auto w-full max-w-[1120px] scroll-mt-20 sm:px-6 lg:pb-10">
      {hiddenInput}
      {/* On phones the editor is the whole screen: the card on top, one step below it, Next at the bottom. Only the step scrolls. */}
      {/* Its own key: without it React reuses this element for the card list's wrapper, sizes and all. */}
      <div
        key="editor-shell"
        ref={shellRef}
        className="max-lg:fixed max-lg:inset-x-0 max-lg:top-0 max-lg:z-[60] max-lg:flex max-lg:h-[100dvh] max-lg:flex-col max-lg:bg-surface lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-2 lg:rounded-[30px] lg:bg-surface-2 lg:p-2"
      >
        <section aria-label="Your card" className="flex min-w-0 flex-col max-lg:shrink-0 lg:sticky lg:top-[84px] lg:self-start lg:rounded-[24px] lg:bg-surface lg:shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
          <div className="flex items-center justify-between gap-2 px-2 pt-[max(6px,env(safe-area-inset-top))] lg:px-4 lg:pt-3">
            <button type="button" onClick={closeEditor} className={`inline-flex h-10 items-center gap-1.5 rounded-full px-2.5 text-[14.5px] font-medium text-ink-5 hover:text-ink ${FOCUS}`}>
              <ArrowLeft className="size-4" />
              All cards
            </button>
            <div role="tablist" aria-label="Side of the card" className="inline-flex rounded-full bg-surface-2 p-0.5">
              {(["front", "back"] as const).map((name) => (
                <button key={name} type="button" role="tab" aria-selected={side === name} onClick={() => setSide(name)} className={`h-9 rounded-full px-4 text-[14px] font-medium capitalize transition-colors ${FOCUS} ${side === name ? "bg-surface text-ink shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)]" : "text-ink-5"}`}>
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center px-3 pb-2.5 pt-1.5 lg:p-5">
            <div className={`max-lg:touch-none lg:h-[min(720px,calc(100svh-180px))] ${keyboardOpen ? "h-[19svh]" : "h-[clamp(180px,35svh,340px)]"}`} style={{ aspectRatio: "5 / 7", perspective: "2200px" }} ref={cardBox}>
              <div className="relative size-full transition-transform duration-700 will-change-transform motion-reduce:transition-none" style={{ transformStyle: "preserve-3d", transform: side === "back" ? "rotateY(180deg)" : "none", transitionTimingFunction: "cubic-bezier(0.32,0.72,0,1)" }}>
                {(["front", "back"] as const).map((face) => (
                  <div
                    key={face}
                    className="absolute inset-0 overflow-hidden rounded-[4px] shadow-[0_2px_4px_rgba(30,20,10,0.16),0_26px_50px_-18px_rgba(30,20,10,0.5)]"
                    style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: face === "back" ? "rotateY(180deg)" : undefined }}
                    inert={face !== side}
                  >
                    <CardFace
                      design={design}
                      palette={palette}
                      fields={fields}
                      photos={previewPhotos}
                      side={face}
                      back={back}
                      grainUrl=""
                      fontsVersion={fontsVersion}
                      interactive={face === "front" && hasOwnPhoto}
                      onPhotoDown={onPhotoDown}
                      onEmptyClick={pickFor}
                      onMeasure={onMeasure}
                      className="block size-full"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <aside ref={asideRef} aria-label="Make it yours" className="flex min-w-0 scroll-mt-24 flex-col max-lg:min-h-0 max-lg:flex-1 lg:px-3 lg:pb-2 lg:pt-3">
          <div className="hidden px-1.5 pb-3 lg:block">
            <div className="text-[19px] font-medium tracking-[-0.02em] text-ink">{design.name}</div>
            <div className="mt-0.5 text-[13.5px] leading-[1.4] text-ink-6">{design.blurb}</div>
          </div>

          {keyboardOpen ? null : (
            <nav aria-label="Steps" className="shrink-0 px-2 lg:px-0">
              <ol className="m-0 grid list-none grid-cols-5 gap-0.5 rounded-full bg-surface-2 p-0.5 lg:bg-surface">
                {order.map((id) => {
                  const on = section === id
                  return (
                    <li key={id} className="min-w-0">
                      <button
                        type="button"
                        onClick={() => goTo(id)}
                        aria-current={on ? "step" : undefined}
                        className={`h-10 w-full truncate rounded-full px-1 text-[13.5px] font-medium transition-colors ${FOCUS} ${on ? "bg-ink text-surface" : "text-ink-5 hover:text-ink"}`}
                      >
                        {stepNames[id]}
                      </button>
                    </li>
                  )
                })}
              </ol>
            </nav>
          )}

          <div ref={panelRef} className="px-3 pb-4 pt-3 max-lg:min-h-0 max-lg:flex-1 max-lg:overflow-y-auto max-lg:overscroll-contain lg:px-1.5">
            {converting ? <div role="status" className="mb-2 rounded-[12px] bg-surface-2 px-3 py-2 text-[13.5px] text-ink-5">Opening your photo…</div> : null}
            {error ? <div role="alert" className="mb-2 rounded-[12px] bg-red-50 px-3 py-2 text-[13.5px] text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</div> : null}

            <div className="mb-2.5 flex items-baseline justify-between gap-3">
              <h2 className="!text-[18px] !font-medium !leading-[1.3] !tracking-[-0.02em] text-ink">{titles[section]}</h2>
              <span className="shrink-0 text-[13px] tabular-nums text-ink-6">
                Step {stepNumber} of {order.length}
              </span>
            </div>

            {body[section]}

            {section === "finish" ? (
              <div className="mt-4 flex items-center justify-between gap-3 text-[13px] text-ink-6">
                <span>Your photos stay on this device.</span>
                <button type="button" onClick={startOver} className={`rounded-full px-1.5 py-1 font-medium text-ink-5 underline decoration-edge/30 underline-offset-[3px] hover:text-ink ${FOCUS}`}>
                  Start over
                </button>
              </div>
            ) : null}
          </div>

          {keyboardOpen ? null : (
            <div className="flex shrink-0 gap-2 px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-1px_0_rgb(var(--edge-rgb)/0.07)] lg:px-1.5 lg:pb-1 lg:shadow-none">
              {previous ? (
                <button type="button" onClick={() => goTo(previous)} className={`h-12 rounded-full bg-surface-2 px-5 text-[15px] font-medium text-ink lg:bg-surface ${next ? "" : "flex-1"} ${FOCUS}`}>
                  Back
                </button>
              ) : null}
              {next ? (
                <button type="button" onClick={() => goTo(next)} className={`h-12 min-w-0 flex-1 truncate rounded-full bg-ink px-4 text-[15px] font-medium text-surface ${FOCUS}`}>
                  Next: {titles[next].toLowerCase()}
                </button>
              ) : null}
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
