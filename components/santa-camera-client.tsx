"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Download, RotateCcw, Share2 } from "lucide-react"
import { ActionBar, BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY, Choice, DropZone, ResultActions, Step, StepNote, ToolHeader, Workspace } from "@/components/workspace/kit"
import { useToast } from "@/hooks/use-toast"
import { useCheckoutDraft } from "@/hooks/use-checkout-draft"
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing"
import { SANTA_PHOTO_MAX_EDGE, SANTA_ROOMS, santaDateLabel, santaPhotoName, santaRoom, type SantaClip, type SantaRoomId } from "@/lib/santa-camera"
import { burnSantaCameraText, santaClock } from "@/lib/santa-camera-hud"

const COST = FEATURE_CREDIT_COSTS.santaCamera.credits
const ACCEPT = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
const MAX_BYTES = 25 * 1024 * 1024
const POLL_MS = 5000
/** Coming back to the page shows a clip that finished this recently, instead of an empty tool. */
const SHOW_RECENT_MS = 30 * 60_000

/** What the camera "is doing" while the clip is made, by seconds waited. Real clips take about a minute. */
const WAIT_LINES: [number, string][] = [
  [0, "Switching the camera to night vision"],
  [10, "Turning the lights off"],
  [22, "Waiting for Santa"],
  [35, "Movement near the tree"],
  [50, "Saving the footage"],
  [80, "Santa is taking his time. Nearly there"],
]

const pad = (n: number) => String(n).padStart(2, "0")

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

const WAIT_CSS = `
  .santa-wait-room { filter: grayscale(1) brightness(0.52) contrast(1.3) blur(0.4px); }
  .santa-wait-grain { animation: santa-grain 0.6s steps(4) infinite; }
  .santa-wait-sweep { animation: santa-sweep 4.5s linear infinite; }
  .santa-wait-rec { animation: santa-rec 1.2s steps(1) infinite; }
  .santa-wait-line { animation: santa-line 0.45s ease-out both; }
  .santa-wait-dots::after { content: ""; animation: santa-dots 1.5s steps(4) infinite; }
  @keyframes santa-grain { 0% { transform: translate(0, 0) } 25% { transform: translate(-6%, 4%) } 50% { transform: translate(5%, -5%) } 75% { transform: translate(-3%, -6%) } 100% { transform: translate(0, 0) } }
  @keyframes santa-sweep { from { top: -35% } to { top: 100% } }
  @keyframes santa-rec { 0%, 55% { opacity: 1 } 56%, 100% { opacity: 0.15 } }
  @keyframes santa-line { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
  @keyframes santa-dots { 0% { content: "" } 25% { content: "." } 50% { content: ".." } 75% { content: "..." } }
  @media (prefers-reduced-motion: reduce) {
    .santa-wait-grain, .santa-wait-rec, .santa-wait-line, .santa-wait-dots::after { animation: none; }
    .santa-wait-sweep { display: none; }
  }
`

/**
 * The wait, as the camera itself: the family's own room in night vision, with the camera text, a blinking REC
 * and a clock that runs. Plain CSS, so it is light on phones and survives a reload (the photo comes from the server).
 */
export function SantaWaitingStage({
  photo,
  roomHud,
  startedAt,
  note,
}: {
  photo: string | null | undefined
  roomHud: string
  startedAt?: string
  /** Shown instead of the camera lines, e.g. while the photo uploads. */
  note?: string | null
}) {
  const mountedAt = useRef(Date.now())
  const [aspect, setAspect] = useState(4 / 3)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])
  const start = startedAt ? Date.parse(startedAt) : mountedAt.current
  const waited = Math.max(0, Math.floor((now - start) / 1000))
  const clockSeconds = 2 * 3600 + 14 * 60 + waited
  const clock = `${pad(Math.floor(clockSeconds / 3600) % 24)}:${pad(Math.floor(clockSeconds / 60) % 60)}:${pad(clockSeconds % 60)}`
  const line = note || [...WAIT_LINES].reverse().find(([at]) => waited >= at)?.[1] || WAIT_LINES[0][1]
  const hud =
    "pointer-events-none absolute font-mono text-[11px] font-semibold tracking-[0.06em] text-white/90 [text-shadow:0_0_2px_rgba(0,0,0,0.9)] sm:text-[13px]"

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[360px] flex-1 flex-col items-center justify-center gap-5 bg-[#0b0b0b] px-3 py-6 sm:min-h-[460px] sm:px-6 lg:min-h-[600px]"
    >
      <div
        className="relative w-full max-w-[760px] overflow-hidden rounded-[10px] bg-black shadow-[0_0_0_1px_rgba(255,255,255,0.06)]"
        style={{ aspectRatio: aspect, maxHeight: "62vh", maxWidth: `min(760px, calc(62vh * ${aspect}))` }}
      >
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo}
            alt=""
            aria-hidden="true"
            onLoad={(e) => {
              const { naturalWidth: w, naturalHeight: h } = e.currentTarget
              if (w && h) setAspect(w / h)
            }}
            className="santa-wait-room absolute inset-0 size-full object-cover"
          />
        ) : null}
        {/* Cool tint, scanlines, grain, a slow sweep and a vignette: a cheap camera at night. */}
        <div aria-hidden="true" className="absolute inset-0 bg-[rgba(150,185,220,0.07)] mix-blend-screen" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0px,transparent_2px,rgba(0,0,0,0.22)_2px,rgba(0,0,0,0.22)_3px)]"
        />
        <div aria-hidden="true" className="santa-wait-grain absolute -inset-[50%] opacity-[0.16]" style={{ backgroundImage: GRAIN }} />
        <div aria-hidden="true" className="santa-wait-sweep absolute inset-x-0 h-1/3 bg-gradient-to-b from-transparent via-white/[0.06] to-transparent" />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.7)_100%)]" />

        <span className={`${hud} left-[3%] top-[3.5%]`}>CAM 01&nbsp;&nbsp;{roomHud}</span>
        <span className={`${hud} right-[3%] top-[3.5%] tabular-nums`}>{clock}</span>
        <span className={`${hud} bottom-[3.5%] left-[3%] flex items-center gap-1.5`}>
          <span className="santa-wait-rec size-2 rounded-full bg-red-500" />
          REC
        </span>
        <span className={`${hud} bottom-[3.5%] right-[3%]`}>{santaDateLabel()}</span>
      </div>

      <div className="max-w-[520px] text-center">
        <div key={line} className="santa-wait-line text-[16px] font-medium tracking-[-0.01em] text-white sm:text-[18px]">
          {line}
          <span className="santa-wait-dots" aria-hidden="true" />
        </div>
        <div className="mt-1.5 text-[13px] leading-[1.5] text-white/55 sm:text-[14px]">
          <span className="tabular-nums">
            {Math.floor(waited / 60)}:{pad(waited % 60)}
          </span>{" "}
          · usually about a minute. You can leave this page; the clip will be in My Media.
        </div>
      </div>

      <style>{WAIT_CSS}</style>
    </div>
  )
}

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
    const prepared = new File([blob], santaPhotoName(canvas.width, canvas.height), { type: "image/jpeg", lastModified: Date.now() })
    return { file: prepared, src: canvas.toDataURL("image/jpeg", 0.85) }
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

/**
 * The finished clip. Once the camera text is burned in it is a plain video; before that (or where the browser can't
 * re-encode video) the same text is drawn over the player, so it always looks like camera footage.
 */
function SantaVideo({ clip }: { clip: SantaClip }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [time, setTime] = useState(0)
  useEffect(() => {
    const video = videoRef.current
    if (clip.hasCameraText || !video) return
    const onTime = () => setTime(video.currentTime)
    video.addEventListener("timeupdate", onTime)
    return () => video.removeEventListener("timeupdate", onTime)
  }, [clip.hasCameraText])
  const text =
    "pointer-events-none absolute font-mono text-[clamp(10px,2.4vw,16px)] font-semibold tracking-[0.04em] text-white/90 [text-shadow:0_0_3px_rgba(0,0,0,0.95)]"
  return (
    <div className="flex flex-1 items-center justify-center bg-[#0d0d0d] p-3 sm:p-6">
      <div className="relative w-full max-w-[880px]">
        <video
          ref={videoRef}
          src={clip.videoUrl!}
          controls
          playsInline
          autoPlay
          muted
          loop
          aria-label="Night-vision camera video of your room with Santa leaving a gift"
          className="block max-h-[70vh] w-full rounded-[10px] bg-black object-contain"
        />
        {!clip.hasCameraText ? (
          <>
            <span className={`${text} left-[2.5%] top-[3.5%]`}>CAM 01&nbsp;&nbsp;{clip.roomLabel}</span>
            <span className={`${text} right-[2.5%] top-[3.5%] tabular-nums`}>{santaClock(time)}</span>
            <span className={`${text} bottom-[14%] right-[2.5%]`}>{clip.dateLabel}</span>
          </>
        ) : null}
      </div>
    </div>
  )
}

async function uploadToSanta(file: File) {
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
  if (!put.ok) throw new Error("Couldn't upload the file")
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
  /** Burning the camera text into the finished video: 0–1 while it runs, null otherwise. */
  const [finishing, setFinishing] = useState<number | null>(null)
  const [canShare, setCanShare] = useState(false)
  const { toast } = useToast()
  const pollRef = useRef<number | null>(null)
  const burnedFor = useRef<string | null>(null)

  useEffect(() => setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function"), [])

  useEffect(() => setCredits(initialCredits), [initialCredits])

  // Coming back to the page: pick up a clip that is still being made, and offer the last finished one.
  useEffect(() => {
    let cancelled = false
    fetch("/api/santa-camera", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { clips?: SantaClip[]; credits?: number } | null) => {
        if (cancelled || !data?.clips) return
        const running = data.clips.find((c) => c.status === "processing")
        const latestDone = data.clips.find((c) => c.status === "completed" && c.videoUrl) ?? null
        if (running) setClip(running)
        else if (latestDone && Date.now() - Date.parse(latestDone.createdAt) < SHOW_RECENT_MS) setClip(latestDone)
        setLastClip(latestDone)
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

  // A finished clip without the camera text: burn it in here, save that copy, and show it. If the browser can't
  // re-encode video, the text stays drawn over the player instead (see SantaVideo).
  useEffect(() => {
    if (!clip || clip.status !== "completed" || clip.hasCameraText || !clip.videoUrl) return
    if (burnedFor.current === clip.id) return
    burnedFor.current = clip.id
    const target = clip
    ;(async () => {
      setFinishing(0)
      try {
        const raw = await (await fetch(target.videoUrl!, { cache: "no-store" })).blob()
        const burned = await burnSantaCameraText(raw, target.roomLabel, target.dateLabel, (p) => setFinishing(p))
        const key = await uploadToSanta(new File([burned], "santa-camera.mp4", { type: "video/mp4" }))
        const r = await fetch("/api/santa-camera/camera-text", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: target.id, key }),
        })
        const data = await r.json().catch(() => ({}))
        if (r.ok && data.clip) {
          setClip((current) => (current?.id === target.id ? data.clip : current))
          setLastClip((current) => (current?.id === target.id ? data.clip : current))
        }
      } catch (err) {
        console.warn("[santa-camera] camera text not burned in; drawing it over the player", err)
      } finally {
        setFinishing(null)
      }
    })()
  }, [clip])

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
      const key = await uploadToSanta(photo.file)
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

  const fileName = () => `santa-camera-${new Date().toISOString().slice(0, 10)}.mp4`

  const download = async (url: string) => {
    try {
      const r = await fetch(url, { cache: "no-store" })
      const blob = await r.blob()
      const href = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = href
      a.download = fileName()
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(href)
    } catch {
      toast.error("Couldn't download the clip")
    }
  }

  /** On phones: the share sheet, to save the video to Photos or send it in WhatsApp or Messages. */
  const share = async (url: string) => {
    try {
      const blob = await (await fetch(url, { cache: "no-store" })).blob()
      const file = new File([blob], fileName(), { type: "video/mp4" })
      if (navigator.canShare && !navigator.canShare({ files: [file] })) return void download(url)
      await navigator.share({ files: [file], title: "Santa was here" })
    } catch (err) {
      if ((err as { name?: string })?.name !== "AbortError") toast.error("Couldn't open sharing. Try Download instead.")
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

  const running = clip?.status === "processing" || Boolean(busy) || finishing !== null
  const done = clip?.status === "completed" && clip.videoUrl ? clip : null
  const finishingNote = finishing !== null ? `Adding the camera clock ${Math.round(finishing * 100)}%` : null

  let canvas: React.ReactNode
  if (running) {
    canvas = (
      <SantaWaitingStage
        photo={photo?.src ?? clip?.photoUrl}
        roomHud={clip?.roomLabel ?? santaRoom(room).hud}
        startedAt={clip?.status === "processing" ? clip.createdAt : undefined}
        note={busy || finishingNote}
      />
    )
  } else if (done) {
    canvas = <SantaVideo clip={done} />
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

  const panel = running ? (
    <>
      {finishing !== null ? (
        <ToolHeader status title="Almost ready" description="Adding the camera text and ticking clock to your video. Keep this page open for a few seconds." />
      ) : (
        <ToolHeader status title="Santa is on his way" description="Usually about a minute. You can leave this page; your clip will be in My Media." />
      )}
      <Step n={1} title="Add a photo of the room" state="done" />
      <Step n={2} title={`Room: ${(clip?.roomLabel ?? santaRoom(room).hud).toLowerCase()}`} state="done" />
      <ActionBar label="Catch Santa on camera" cost={COST} credits={credits} onAction={() => {}} busy busyLabel={busy || "Making your clip…"} />
    </>
  ) : done ? (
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
        <button type="button" onClick={() => void download(done.videoUrl!)} className={BTN_PRIMARY}>
          <Download className="size-4" />
          Download the video
        </button>
        {canShare ? (
          <button type="button" onClick={() => void share(done.videoUrl!)} className={BTN_SECONDARY}>
            <Share2 className="size-4" />
            Save or send
          </button>
        ) : null}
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
      <ToolHeader title="Santa Camera" description="An 8-second night-vision camera video of your own room, with Santa leaving a gift by the tree." />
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
