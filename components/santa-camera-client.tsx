"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Download, RotateCcw } from "lucide-react"
import { ActionBar, BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, Choice, DropZone, ResultActions, Step, StepNote, ToolHeader, Workspace } from "@/components/workspace/kit"
import { GenerationStage } from "@/components/workspace/stage"
import { useToast } from "@/hooks/use-toast"
import { useCheckoutDraft } from "@/hooks/use-checkout-draft"
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing"
import { SANTA_PHOTO_MAX_EDGE, SANTA_ROOMS, santaRoom, type SantaClip, type SantaRoomId } from "@/lib/santa-camera"

const COST = FEATURE_CREDIT_COSTS.santaCamera.credits
const ACCEPT = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
const MAX_BYTES = 25 * 1024 * 1024
const POLL_MS = 6000

/**
 * Draws the photo through a canvas: the browser applies the phone's rotation, and the long edge is capped so the
 * upload is small and the clip stays within the model's size limits.
 */
async function prepareRoomPhoto(file: File): Promise<{ file: File; src: string }> {
  const objectUrl = URL.createObjectURL(file)
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error("That photo couldn't be opened. Try a JPG or PNG."))
      img.src = objectUrl
    })
    const scale = Math.min(1, SANTA_PHOTO_MAX_EDGE / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("Your browser couldn't prepare the photo.")
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Your browser couldn't prepare the photo."))), "image/jpeg", 0.9)
    )
    const prepared = new File([blob], "room.jpg", { type: "image/jpeg", lastModified: Date.now() })
    return { file: prepared, src: canvas.toDataURL("image/jpeg", 0.85) }
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

async function uploadRoomPhoto(file: File) {
  const presigned = await fetch("/api/r2/presigned-upload-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename: file.name, contentType: file.type, folder: "santa-camera" }),
  })
  if (!presigned.ok) {
    const payload = await presigned.json().catch(() => ({}))
    throw new Error(payload?.error || "Couldn't prepare the upload")
  }
  const { uploadUrl, key } = await presigned.json()
  const put = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file })
  if (!put.ok) throw new Error("Couldn't upload the photo")
  return key as string
}

export default function SantaCameraClient({
  user,
  initialCredits,
  seasonOpen,
}: {
  user: { email: string; id: string }
  initialCredits: number
  seasonOpen: boolean
}) {
  const [credits, setCredits] = useState(initialCredits)
  const [photo, setPhoto] = useState<{ file: File; src: string } | null>(null)
  const [room, setRoom] = useState<SantaRoomId>("living-room")
  const [clip, setClip] = useState<SantaClip | null>(null)
  const [lastClip, setLastClip] = useState<SantaClip | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()
  const pollRef = useRef<number | null>(null)

  useEffect(() => setCredits(initialCredits), [initialCredits])

  // Coming back to the page: pick up a clip that is still being made, and offer the last finished one.
  useEffect(() => {
    let cancelled = false
    fetch("/api/santa-camera", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { clips?: SantaClip[]; credits?: number } | null) => {
        if (cancelled || !data?.clips) return
        const running = data.clips.find((c) => c.status === "processing")
        if (running) setClip(running)
        setLastClip(data.clips.find((c) => c.status === "completed") ?? null)
        if (typeof data.credits === "number") setCredits(data.credits)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  // While a clip is being made, ask about it every few seconds.
  useEffect(() => {
    if (clip?.status !== "processing") return
    const id = clip.id
    const tick = async () => {
      try {
        const r = await fetch(`/api/santa-camera?id=${id}`, { cache: "no-store" })
        if (!r.ok) return
        const data: { clip: SantaClip | null; credits: number | null } = await r.json()
        if (!data.clip || data.clip.status === "processing") return
        setClip(data.clip)
        if (typeof data.credits === "number") setCredits(data.credits)
        if (data.clip.status === "completed") {
          setLastClip(data.clip)
          toast.success("Santa was caught on camera!")
        } else {
          setError(data.clip.error)
          toast.error(data.clip.error || "Santa couldn't be added this time.")
        }
      } catch {}
    }
    pollRef.current = window.setInterval(tick, POLL_MS)
    return () => {
      if (pollRef.current) window.clearInterval(pollRef.current)
    }
  }, [clip?.id, clip?.status, toast])

  const takeFile = useCallback(
    async (file: File) => {
      setError(null)
      if (!ACCEPT.includes(file.type)) {
        setError("Use a JPG, PNG or WebP photo.")
        return
      }
      if (file.size > MAX_BYTES) {
        setError("That photo is over 25 MB. Try a smaller one.")
        return
      }
      try {
        setPhoto(await prepareRoomPhoto(file))
        setClip(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : "That photo couldn't be opened.")
      }
    },
    []
  )

  const start = async () => {
    if (!photo) return
    setError(null)
    try {
      setBusy("Uploading your photo…")
      const key = await uploadRoomPhoto(photo.file)
      setBusy("Sending Santa…")
      const r = await fetch("/api/santa-camera", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photo: key, room }),
      })
      const data = await r.json().catch(() => ({}))
      if (typeof data.creditsRemaining === "number") setCredits(data.creditsRemaining)
      if (!r.ok || !data.clip) throw new Error(data.error || "Couldn't start the clip")
      setClip(data.clip)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong"
      setError(message)
      toast.error(message)
    } finally {
      setBusy(null)
    }
  }

  const redo = async (of: SantaClip) => {
    setError(null)
    try {
      setBusy("Sending Santa again…")
      const r = await fetch("/api/santa-camera", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ redoOf: of.id }),
      })
      const data = await r.json().catch(() => ({}))
      if (!r.ok || !data.clip) throw new Error(data.error || "Couldn't start the redo")
      setClip(data.clip)
      if (lastClip?.id === of.id) setLastClip({ ...of, canRedo: false })
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong"
      setError(message)
      toast.error(message)
    } finally {
      setBusy(null)
    }
  }

  const download = async (url: string) => {
    try {
      const r = await fetch(url, { cache: "no-store" })
      const blob = await r.blob()
      const href = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = href
      a.download = `santa-camera-${new Date().toISOString().slice(0, 10)}.gif`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(href)
    } catch {
      toast.error("Couldn't download the clip")
    }
  }

  const startOver = () => {
    setClip(null)
    setPhoto(null)
    setError(null)
  }

  useCheckoutDraft({
    tool: "santa-camera",
    userId: user.id,
    capture: async () => (photo && !clip && !busy ? { files: [photo.file], settings: { room } } : null),
    restore: async ({ files, settings }) => {
      if (files[0]) await takeFile(files[0])
      if (typeof settings.room === "string") setRoom(santaRoom(settings.room).id)
    },
  })

  const running = clip?.status === "processing" || Boolean(busy)
  const done = clip?.status === "completed" && clip.gifUrl ? clip : null

  let canvas: React.ReactNode
  if (done) {
    canvas = (
      <div className="flex flex-1 items-center justify-center bg-[#0d0d0d] p-3 sm:p-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={done.gifUrl!} alt="Night-vision camera clip of your room with Santa leaving a gift" className="max-h-[70vh] w-full max-w-full rounded-[10px] object-contain" />
      </div>
    )
  } else if (running) {
    canvas = (
      <GenerationStage
        scene="add"
        images={[photo?.src]}
        startedAt={clip?.createdAt}
        title={busy || "Santa is on his way"}
        typical="usually a few minutes. You can leave this page; the clip will be in My Media."
      />
    )
  } else if (photo) {
    canvas = (
      <div className="flex flex-1 items-center justify-center bg-surface-2/60 p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo.src} alt="Your room" className="max-h-[70vh] max-w-full rounded-[12px] object-contain shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]" />
      </div>
    )
  } else {
    canvas = (
      <DropZone
        onFiles={(files) => files[0] && void takeFile(files[0])}
        disabled={!seasonOpen}
        title="Drop a photo of the room with your tree"
        hint="Taken from high up in a corner works best · JPG, PNG or WebP"
      />
    )
  }

  if (!seasonOpen) {
    return (
      <Workspace
        canvas={canvas}
        panel={
          <>
            <ToolHeader status title="Santa Camera is closed" description="Santa has gone home for the year. Your clips are still in My Media." />
            <ResultActions>
              <Link href="/dashboard/my-media" className={BTN_PRIMARY}>
                Open My Media
              </Link>
            </ResultActions>
          </>
        }
      />
    )
  }

  const panel = done ? (
    <>
      <ToolHeader status title="Santa was here" description="Play it for them on Christmas morning. Download it so it's on your phone." />
      <StepNote>
        Not quite right?{" "}
        {done.canRedo ? "Each clip comes with one free redo, made from the same photo." : done.isRedo ? "This was your free redo." : "The free redo for this clip has been used."}
      </StepNote>
      {error ? (
        <div className="mt-3 rounded-[14px] bg-red-50 px-4 py-3 text-[13.5px] text-red-700 dark:bg-red-950/40 dark:text-red-300" role="alert">
          {error}
        </div>
      ) : null}
      <ResultActions>
        <button type="button" onClick={() => void download(done.gifUrl!)} className={BTN_PRIMARY}>
          <Download className="size-4" />
          Download the clip
        </button>
        {done.canRedo ? (
          <button type="button" onClick={() => void redo(done)} disabled={Boolean(busy)} className={BTN_SECONDARY}>
            <RotateCcw className="size-4" />
            Redo it free
          </button>
        ) : null}
        <button type="button" onClick={startOver} className={`${BTN_QUIET} w-full`}>
          Make a clip of another room
        </button>
      </ResultActions>
    </>
  ) : (
    <>
      <ToolHeader title="Santa Camera" description="A night-vision camera clip of your own room, with Santa leaving a gift by the tree." />
      <Step n={1} title="Add a photo of the room" state={photo ? "done" : "active"}>
        {photo ? (
          <button
            type="button"
            onClick={() => setPhoto(null)}
            disabled={running}
            className="text-[13.5px] font-medium text-ink underline decoration-edge/30 underline-offset-[3px] hover:decoration-edge/60"
          >
            Change photo
          </button>
        ) : (
          <StepNote>
            Stand in a corner and hold your phone up high, the way a camera on the wall would see the room. Get the tree in the shot. Day or evening is fine; we turn it into night vision.
          </StepNote>
        )}
      </Step>
      <Step n={2} title="Which room is it?" state={photo ? "active" : "todo"}>
        <Choice label="Room" value={room} onChange={setRoom} options={SANTA_ROOMS.map((r) => ({ value: r.id, label: r.label }))} />
        <StepNote>Shown on the camera text, like “CAM 01 {santaRoom(room).hud}”.</StepNote>
      </Step>
      {error ? (
        <div className="mx-1 mb-1 rounded-[14px] bg-red-50 px-4 py-3 text-[13.5px] text-red-700 dark:bg-red-950/40 dark:text-red-300" role="alert">
          {error}
        </div>
      ) : null}
      <ActionBar
        label={photo ? "Catch Santa on camera" : "Add a photo first"}
        cost={COST}
        credits={credits}
        onAction={() => void start()}
        disabled={!photo}
        busy={running}
        busyLabel={busy || "Making your clip…"}
        secondary={
          lastClip && !running ? (
            <button type="button" onClick={() => setClip(lastClip)} className={BTN_QUIET}>
              See your last clip
            </button>
          ) : (
            <span className="text-[12.5px] text-ink-6">Includes one free redo</span>
          )
        }
      />
    </>
  )

  return <Workspace canvas={canvas} panel={panel} />
}
