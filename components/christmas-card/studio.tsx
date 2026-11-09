"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { ArrowLeft, Check, ChevronDown, Download, FileText, RefreshCw, Send, Shuffle, Upload, X } from "lucide-react"
import { DropZone, FOCUS, MenuSelect } from "@/components/workspace/kit"
import { trackEvent } from "@/lib/analytics"
import { loadCardFonts } from "@/lib/christmas-card/fonts"
import { isHeic, PHOTO_ACCEPT, readablePhoto } from "@/lib/christmas-card/heic"
import { loadImage, makeGrainTile, renderPhoto, type PrintInk } from "@/lib/christmas-card/photo"
import { cardToJpeg, cardToShareImage, facesToPdf, rasterizeFace, saveBlob } from "@/lib/christmas-card/export"
import { clearCardDraft, loadCardDraft, saveCardDraft } from "@/lib/christmas-card/draft"
import { OCCASIONS, occasionById } from "@/lib/christmas-card/words"
import type { CardDesign, CardPhoto, Collection, Fields, Treatment } from "@/lib/christmas-card/types"
import { cardPreviewSrc } from "@/lib/christmas-card/catalog"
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

const LABEL = "mb-1.5 block text-[13px] font-medium text-ink-5"
const INPUT = `w-full rounded-[12px] bg-surface px-3 text-[15px] text-ink placeholder:text-ink-7 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)] ${FOCUS}`

export default function CardStudio() {
  const [ready, setReady] = useState(false)
  const [fontsVersion, setFontsVersion] = useState(0)
  const [grainUrl, setGrainUrl] = useState("")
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

  const fileInput = useRef<HTMLInputElement>(null)
  const uploadSlot = useRef(0)
  const wordIndex = useRef(0)
  const photoFor = useCachedPhotos()

  /* Fonts, paper and the sample family, then anything saved from last time. */
  useEffect(() => {
    let cancelled = false
    void (async () => {
      setGrainUrl(makeGrainTile())
      const [, loaded, draft] = await Promise.all([
        loadCardFonts(),
        Promise.all(SAMPLE_SOURCES.map((source) => loadImage(source))),
        loadCardDraft<Draft>(),
      ])
      if (cancelled) return
      setSamples(loaded)
      if (draft) {
        setDesignId(draft.designId && CARD_DESIGNS.some((d) => d.id === draft.designId) ? draft.designId : null)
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
        if (!cancelled && restored.some(Boolean)) {
          setSlots([...restored, ...EMPTY_SLOTS()].slice(0, MAX_SLOTS))
        }
      }
      if (!cancelled) {
        setFontsVersion(1)
        setReady(true)
        trackEvent("card_maker_opened")
      }
    })().catch(() => setError("The card maker couldn't load. Please refresh the page."))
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
          loaded.push({
            index: startSlot + index,
            photo: { id: `${file.name}-${file.size}-${file.lastModified}`, image: await loadImage(URL.createObjectURL(blob)), blob, zoom: 1, x: 0, y: 0 },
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

  const scrollToStudio = () =>
    requestAnimationFrame(() => document.getElementById("card-studio")?.scrollIntoView({ block: "start" }))

  const chooseDesign = (id: string) => {
    setDesignId(id)
    setSide("front")
    setSection("photos")
    setActiveSlot(0)
    setMade(false)
    setMessage("")
    setSlots((current) => current.map((slot) => (slot ? { ...slot, zoom: 1, x: 0, y: 0 } : slot)))
    trackEvent("card_maker_design_chosen", { design: id })
    scrollToStudio()
  }

  const startOver = () => {
    setSlots(EMPTY_SLOTS())
    setFieldsBy({})
    setPaletteBy({})
    setTreatmentBy({})
    setBack(DEFAULT_BACK)
    setDesignId(null)
    setOccasion("classic")
    setMade(false)
    void clearCardDraft()
  }

  /* Files */

  const rasterize = async (face: "front" | "back", bleed: boolean) => {
    if (!design || !palette) throw new Error("Choose a card first")
    const ink = inkFor(design, paletteIndex)
    const edge = design.photos.length > 1 ? 1400 : 2600
    const photos = design.photos.map((_, i) => {
      const slot = slots[i]
      if (!slot) return null
      return { url: photoFor(slot.id, slot.image, treatment, edge, ink), width: slot.image.naturalWidth, height: slot.image.naturalHeight, zoom: slot.zoom, x: slot.x, y: slot.y }
    })
    const host = document.createElement("div")
    const root = createRoot(host)
    flushSync(() =>
      root.render(
        <CardFace design={design} palette={palette} fields={fields} photos={photos} side={face} back={back} grainUrl={grainUrl} fontsVersion={fontsVersion} bleed={bleed} />,
      ),
    )
    const markup = host.innerHTML
    root.unmount()
    return rasterizeFace(markup, bleed)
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
      if (kind === "pdf") {
        const faces = [await rasterize("front", true), await rasterize("back", true)]
        saveBlob(await facesToPdf(faces), `${fileBase}-print.pdf`)
        setMessage("Your print file is downloaded: front and back, with a trim margin.")
      } else if (kind === "jpeg") {
        saveBlob(await cardToJpeg(await rasterize("front", false)), `${fileBase}-front.jpg`)
        saveBlob(await cardToJpeg(await rasterize("back", false)), `${fileBase}-back.jpg`)
        setMessage("The front and back are downloaded as 5×7 pictures.")
      } else {
        const blob = await cardToShareImage(await rasterize("front", false), palette.bg, palette.soft)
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
                <button type="button" onClick={() => chooseDesign(d.id)} className={`group block w-full rounded-[10px] text-left ${FOCUS}`}>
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
  const order: Section[] = ["photos", "words", "colour", "back", "finish"]
  const next = order[order.indexOf(section) + 1]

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
                    <button type="button" onClick={() => removeSlot(i)} aria-label={`Remove ${slotDef.label}`} className={`absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/55 text-white ${FOCUS}`}>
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
            <label className="block">
              <span className={LABEL}>Zoom</span>
              <input type="range" min={1} max={3} step={0.01} value={active.zoom} onChange={(e) => updateActive({ zoom: Number(e.target.value) })} className="w-full accent-[var(--primary)]" />
            </label>
            <div className="mt-1 text-[13px] text-ink-6">Drag the photo on the card to position it.</div>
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
        <div className="mb-3 flex flex-wrap items-end gap-2">
          <div className="min-w-[200px] flex-1">
            <span className={LABEL}>This Christmas is</span>
            <MenuSelect
              label="This Christmas is"
              value={occasion}
              onChange={(value) => {
                setOccasion(value)
                tryWords(value)
              }}
              options={OCCASIONS.map((o) => ({ value: o.id, label: o.label }))}
            />
          </div>
          <button type="button" onClick={() => tryWords()} className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-surface px-3.5 text-[14px] font-medium text-ink shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)] ${FOCUS}`}>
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
          <div className="mt-3 rounded-[14px] bg-surface px-3.5 py-3 text-[13.5px] leading-[1.45] text-ink-4 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]">
            Someone missing from the photo?{" "}
            <Link href="/ai-family-portrait" className="font-medium text-primary underline-offset-2 hover:underline">
              Put everyone in one picture
            </Link>
          </div>
        ) : null}
      </>
    ),
  }

  return (
    <div id="card-studio" className="mx-auto w-full max-w-[1120px] scroll-mt-20 px-2 pb-10 sm:px-6">
      {hiddenInput}
      <div className="grid gap-1.5 rounded-[22px] bg-surface-2 p-1 sm:gap-2 sm:rounded-[30px] sm:p-2 lg:grid-cols-[minmax(0,1fr)_400px]">
        <section aria-label="Your card" className="sticky top-[66px] z-20 flex min-w-0 flex-col rounded-[18px] bg-surface shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)] sm:top-[74px] sm:rounded-[24px] lg:top-[84px] lg:self-start">
          <div className="flex items-center justify-between gap-2 px-2.5 pt-2 sm:px-4 sm:pt-3">
            <button type="button" onClick={() => { setDesignId(null); scrollToStudio() }} className={`inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[14px] font-medium text-ink-5 hover:text-ink ${FOCUS}`}>
              <ArrowLeft className="size-4" />
              All cards
            </button>
            <div role="tablist" aria-label="Side of the card" className="inline-flex rounded-full bg-surface-2 p-0.5">
              {(["front", "back"] as const).map((name) => (
                <button key={name} type="button" role="tab" aria-selected={side === name} onClick={() => setSide(name)} className={`h-8 rounded-full px-3.5 text-[13.5px] font-medium capitalize transition-colors ${FOCUS} ${side === name ? "bg-surface text-ink shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)]" : "text-ink-5"}`}>
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center px-3 pb-3 pt-2 sm:p-5">
            <div className="h-[38svh] sm:h-[52svh] lg:h-[min(720px,calc(100svh-180px))]" style={{ aspectRatio: "5 / 7", perspective: "2200px" }} ref={cardBox}>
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
                      grainUrl={grainUrl}
                      fontsVersion={fontsVersion}
                      interactive={face === "front" && hasOwnPhoto}
                      onPhotoDown={onPhotoDown}
                      onEmptyClick={pickFor}
                      className="block size-full"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <aside aria-label="Make it yours" className="min-w-0 px-1.5 pb-2 pt-1.5 sm:px-3 sm:pt-3">
          <div className="px-1.5 pb-2">
            <div className="text-[19px] font-medium tracking-[-0.02em] text-ink">{design.name}</div>
            <div className="mt-0.5 text-[13.5px] leading-[1.4] text-ink-6">{design.blurb}</div>
          </div>

          {converting ? <div role="status" className="mx-1.5 mb-2 rounded-[12px] bg-surface-2 px-3 py-2 text-[13.5px] text-ink-5">Opening your photo…</div> : null}
          {error ? <div role="alert" className="mx-1.5 mb-2 rounded-[12px] bg-red-50px-3 py-2 text-[13.5px] text-red-700 dark:bg-red-950/40 dark:text-red-300">{error}</div> : null}

          <div className="grid gap-1.5">
            {order.map((id) => {
              const open = section === id
              return (
                <div key={id} className={`rounded-[16px] transition-colors ${open ? "bg-surface-3/50" : ""}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setSection(open ? id : id)
                      if (id === "back") setSide("back")
                      else if (side === "back") setSide("front")
                    }}
                    aria-expanded={open}
                    className={`flex w-full items-center gap-3 rounded-[16px] px-3 py-2.5 text-left ${FOCUS}`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-medium text-ink">{titles[id]}</span>
                      {open ? null : <span className="block truncate text-[13px] text-ink-6">{summaries[id]}</span>}
                    </span>
                    <ChevronDown className={`size-4 shrink-0 text-ink-6 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open ? (
                    <div className="px-3 pb-3 pt-0.5">
                      {body[id]}
                      {next ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSection(next)
                            if (next === "back") setSide("back")
                            else setSide("front")
                          }}
                          className={`mt-3 h-10 w-full rounded-full bg-ink text-[14.5px] font-medium text-surface ${FOCUS}`}
                        >
                          Next: {titles[next].toLowerCase()}
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 px-1.5 text-[13px] text-ink-6">
            <span>Your photos stay on this device.</span>
            <button type="button" onClick={startOver} className={`rounded-full px-1.5 py-1 font-medium text-ink-5 underline decoration-edge/30 underline-offset-[3px] hover:text-ink ${FOCUS}`}>
              Start over
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
