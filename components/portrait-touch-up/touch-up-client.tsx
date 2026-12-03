"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowUp, Download, ImagePlus, Loader2, Sparkles } from "lucide-react"
import type { HeadBox } from "@/lib/family-portrait/close-up"
import {
  LOOK_DETAILS,
  MAX_TOUCH_UP_PEOPLE,
  MAX_TOUCH_UP_TEXT,
  type FoundHead,
  type LookDetailId,
  type SourcePhoto,
  type TouchUpChoice,
  type TouchUpState,
  type TouchUpTopic,
} from "@/lib/portrait-touch-up/shared"
import { cn } from "@/lib/utils"
import { BTN_PRIMARY, BTN_SECONDARY, CanvasCompare, DropZone, FOCUS, ToolHeader, Workspace } from "@/components/workspace/kit"
import { Fitted, Rings, Working } from "./pictures"
import { markPhoto, markPortrait, uploadForTouchUp } from "./marking"

/*
 * Touch up a portrait: a guided chat. Every line the assistant says is written here, so it can never promise
 * something we don't do; the customer answers with buttons, taps on the picture, and a short note when they want.
 * The only AI on this page sorts what they type into the same choices the buttons offer (/api/portrait-touch-up/say).
 *
 * Copy says "touch up", never "fix" (owner, 3 Dec 2026).
 */

type Target = {
  head: HeadBox
  who: string | null
  photoKey?: string
  /** Shown in the chat and canvas (a screen-sized copy). */
  photoUrl?: string
  /** Full size, for drawing a mark on it. */
  photoFullUrl?: string
  /** Where they are in their photo, when it shows several people. */
  photoHead?: HeadBox | null
  details: LookDetailId[]
  note: string | null
}

type Phase =
  | { name: "loading" }
  | { name: "pick" }
  | { name: "problem" }
  | { name: "faces" }
  | { name: "photo"; index: number }
  | { name: "photoPerson"; index: number; heads: FoundHead[] | null; src: string }
  | { name: "details"; index: number }
  | { name: "rest" }
  | { name: "confirm"; kind: "face" | "remake" }
  | { name: "working"; resultId: string }
  | { name: "result"; attemptId: string; resultId: string; url: string }
  | { name: "afterGood"; resultId: string; url: string }
  | { name: "afterBad" }
  | { name: "team" }
  | { name: "sent" }
  | { name: "noneLeft" }
  | { name: "unavailable"; message: string }

type Message = { id: number; by: "bot" | "customer"; text: string }

const PROBLEMS: { topic: TouchUpTopic; label: string }[] = [
  { topic: "face", label: "Someone doesn't look like themselves" },
  { topic: "people", label: "Someone is missing or doubled" },
  { topic: "other", label: "Something else" },
]

const POLL_MS = 4000
const POLL_GIVE_UP_MS = 32 * 60_000

/** Never throws: a dropped connection comes back as { ok: false, status: 0, data: {} }. */
async function post<T>(url: string, body: unknown): Promise<{ ok: boolean; status: number; data: Partial<T> }> {
  try {
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    const data = (await response.json().catch(() => ({}))) as Partial<T>
    return { ok: response.ok, status: response.status, data }
  } catch {
    return { ok: false, status: 0, data: {} }
  }
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`
const placeName = (head: HeadBox) => {
  const centre = (head[1] + head[3]) / 2
  return centre < 380 ? "the person on the left" : centre > 620 ? "the person on the right" : "the person in the middle"
}
const fullUrl = (key: string) => `/api/image-proxy?key=${encodeURIComponent(key)}`

export default function TouchUpClient({ initialPortraitId }: { initialPortraitId: string | null }) {
  const router = useRouter()
  const [portraitId, setPortraitId] = useState(initialPortraitId)
  const [choices, setChoices] = useState<TouchUpChoice[] | null>(null)
  const [state, setState] = useState<TouchUpState | null>(null)
  const [left, setLeft] = useState<number | null>(null)
  const [phase, setPhase] = useState<Phase>({ name: "loading" })
  const [messages, setMessages] = useState<Message[]>([])
  const [targets, setTargets] = useState<Target[]>([])
  const [faces, setFaces] = useState<FoundHead[] | null | "loading">("loading")
  const [manual, setManual] = useState(false)
  const [busy, setBusy] = useState(false)
  const [text, setText] = useState("")
  const [teamText, setTeamText] = useState("")
  const [preview, setPreview] = useState<{ url: string; blob: Blob } | null>(null)
  const [ratio, setRatio] = useState<number | null>(null)
  const nextId = useRef(1)
  const chatEnd = useRef<HTMLDivElement>(null)

  const say = useCallback((by: Message["by"], line: string) => {
    setMessages((list) => [...list, { id: nextId.current++, by, text: line }])
  }, [])
  const bot = useCallback((line: string) => say("bot", line), [say])
  const me = useCallback((line: string) => say("customer", line), [say])

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
  }, [messages, phase.name])

  /** Records a button press, so the conversation reads in order for the customer later and for our team. */
  const note = useCallback(
    (name: string, value: string) => {
      if (portraitId) void post("/api/portrait-touch-up/say", { portraitId, kind: "choice", name, value })
    },
    [portraitId]
  )

  // ── loading and resuming ──────────────────────────────────────────────

  const resume = useCallback(
    (s: TouchUpState) => {
      setLeft(s.touchUpsLeft)
      setRatio(s.base.width && s.base.height ? s.base.width / s.base.height : null)
      setFaces(s.base.faces ?? "loading")
      const attempts = s.attempts
      const running = [...attempts].reverse().find((a) => (a.status === "processing" || a.status === "starting") && a.resultId)
      const last = attempts[attempts.length - 1]
      if (running?.resultId) {
        bot("Your touch-up is still being made. It usually takes about a minute.")
        setPhase({ name: "working", resultId: running.resultId })
        return
      }
      if (last && last.status === "completed" && !last.verdict && last.resultUrl && last.resultId && last.portraitId === s.base.id) {
        bot("Your touch-up is ready. Drag the slider to compare. Does everyone look like themselves now?")
        setPhase({ name: "result", attemptId: last.id, resultId: last.resultId, url: last.resultUrl })
        return
      }
      if (s.sentToTeam) {
        bot("Our team has this portrait and will reply in your notifications.")
        setPhase({ name: "sent" })
        return
      }
      if (s.touchUpsLeft < 1) {
        bot("You've used the touch-ups that came with your packs. Our team can still take a look at this portrait for you.")
        setPhase({ name: "noneLeft" })
        return
      }
      bot(`Hi! I can touch up anyone in this portrait who doesn't look like themselves. You have ${plural(s.touchUpsLeft, "touch-up")}. What's wrong with it?`)
      setPhase({ name: "problem" })
    },
    [bot]
  )

  const loadPortrait = useCallback(
    async (id: string, then?: (s: TouchUpState) => void) => {
      setPhase({ name: "loading" })
      const response = await fetch(`/api/portrait-touch-up?portrait=${id}`).catch(() => null)
      const data = ((await response?.json().catch(() => null)) ?? {}) as { state?: TouchUpState; error?: string }
      if (!response?.ok || !data.state) {
        setPhase({ name: "unavailable", message: data.error ?? "Could not load this portrait. Check your connection and refresh the page." })
        return
      }
      setState(data.state)
      if (then) {
        setLeft(data.state.touchUpsLeft)
        setRatio(data.state.base.width && data.state.base.height ? data.state.base.width / data.state.base.height : null)
        setFaces(data.state.base.faces ?? "loading")
        then(data.state)
      } else resume(data.state)
    },
    [resume]
  )

  // Once per page: React's development mode runs mount effects twice, which greeted the customer twice.
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    if (portraitId) {
      void loadPortrait(portraitId)
      return
    }
    void (async () => {
      const response = await fetch("/api/portrait-touch-up").catch(() => null)
      const data = ((await response?.json().catch(() => null)) ?? {}) as { choices?: TouchUpChoice[]; touchUpsLeft?: number }
      if (!response?.ok) {
        setPhase({ name: "unavailable", message: "Could not load your portraits. Check your connection and refresh the page." })
        return
      }
      setChoices(data.choices ?? [])
      setLeft(data.touchUpsLeft ?? 0)
      bot(data.choices?.length ? "Which portrait would you like to touch up?" : "You don't have a family portrait from the last few weeks to touch up yet.")
      setPhase({ name: "pick" })
    })()
    // Runs once for the portrait in the address; later changes go through choose().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const choose = (choice: TouchUpChoice) => {
    me("This one")
    setPortraitId(choice.id)
    router.replace(`/dashboard/touch-up?portrait=${choice.id}`, { scroll: false })
    void loadPortrait(choice.id)
  }

  // ── what's wrong ──────────────────────────────────────────────────────

  const toFaces = useCallback(
    async (s: TouchUpState) => {
      setTargets([])
      setManual(false)
      setPhase({ name: "faces" })
      const tapLine = `Tap everyone who doesn't look like themselves (up to ${MAX_TOUCH_UP_PEOPLE}), then press Continue.`
      if (s.base.faces?.length) {
        setFaces(s.base.faces)
        bot(tapLine)
        return
      }
      // Say what to do only once we know whether there are circles to tap.
      setFaces("loading")
      setBusy(true)
      const { data } = await post<{ heads?: FoundHead[] | null }>("/api/portrait-touch-up/faces", { portraitId: s.base.id })
      setBusy(false)
      const heads = data.heads?.length ? data.heads : null
      setFaces(heads)
      if (heads) bot(tapLine)
      else {
        setManual(true)
        bot("Tap the middle of each face that doesn't look right, then press Continue.")
      }
    },
    [bot]
  )

  const toRemakeOrTeam = (reason: string) => {
    if (!state) return
    if (state.remakeAvailable) {
      bot(`${reason} I can remake the whole portrait from the same photos. It uses 1 of your ${plural(left ?? 0, "touch-up")}.`)
      setPhase({ name: "confirm", kind: "remake" })
    } else {
      bot(`${reason} I can't remake this portrait here, but our team can take a look.`)
      setPhase({ name: "team" })
    }
  }

  const pickProblem = (topic: TouchUpTopic, label: string) => {
    if (!state) return
    me(label)
    note("problem", topic)
    if (topic === "face") void toFaces(state)
    else if (topic === "people") toRemakeOrTeam("Someone missing or doubled means the whole portrait needs making again.")
    else {
      bot("I can touch up faces, or remake the whole portrait. For anything else, our team is happy to help.")
      setPhase({ name: "team" })
    }
  }

  const sendProblemText = async () => {
    const typed = text.trim()
    if (!typed || !state || busy) return
    setText("")
    me(typed)
    setBusy(true)
    const { data } = await post<{ topic?: TouchUpTopic | null; limited?: boolean }>("/api/portrait-touch-up/say", { portraitId: state.base.id, kind: "problem", text: typed })
    setBusy(false)
    if (data.limited) {
      bot("You've sent a lot of messages today. Please use the buttons for now.")
      return
    }
    const topic = data.topic
    if (topic === "face") void toFaces(state)
    else if (topic === "people") toRemakeOrTeam("Sounds like someone is missing or doubled, which means the whole portrait needs making again.")
    else if (topic === "other") {
      bot("That's not something I can change here: I touch up faces, or remake the whole portrait. Our team is happy to help with the rest.")
      setPhase({ name: "team" })
    } else bot("Sorry, I didn't catch that. Could you pick one of the options?")
  }

  // ── marking people ────────────────────────────────────────────────────

  const toggleFace = (head: FoundHead) => {
    setTargets((list) => {
      const at = list.findIndex((t) => t.head.join() === head.head.join())
      if (at >= 0) return list.filter((_, i) => i !== at)
      if (list.length >= MAX_TOUCH_UP_PEOPLE) return list
      return [...list, { head: head.head, who: head.who, details: [], note: null }]
    })
  }

  const placeFace = (x: number, y: number) => {
    // A head about an eighth of the picture wide, as tall as it is wide in pixels (plus a little for the hair).
    const r = ratio ?? 4 / 3
    const w = 125
    const h = Math.min(400, w * r * 1.2)
    const head: HeadBox = [
      Math.round(Math.max(0, y - h / 2)),
      Math.round(Math.max(0, x - w / 2)),
      Math.round(Math.min(1000, y + h / 2)),
      Math.round(Math.min(1000, x + w / 2)),
    ]
    setTargets((list) => (list.length >= MAX_TOUCH_UP_PEOPLE ? list : [...list, { head, who: null, details: [], note: null }]))
  }

  const confirmFaces = () => {
    if (!targets.length || !state) return
    me(targets.length === 1 ? `This one: ${placeName(targets[0].head)}` : `These ${targets.length} people`)
    note("faces", String(targets.length))
    askPhoto(0)
  }

  const askPhoto = (index: number) => {
    if (!state) return
    const who = targets.length > 1 ? `person ${index + 1} (${placeName(targets[index].head)})` : placeName(targets[index].head)
    bot(
      state.photosKept
        ? `Which photo shows ${who}? If their photo was blurry, you can upload a clearer one.`
        : `The photos for this portrait were deleted after 30 days. Upload a clear photo of ${who}.`
    )
    setPhase({ name: "photo", index })
  }

  const pickPhoto = async (index: number, photo: { key: string; url: string; fullUrl: string; people: number | null; label: string }) => {
    if (!state) return
    me(photo.label)
    note("photo", photo.label)
    setTargets((list) => list.map((t, i) => (i === index ? { ...t, photoKey: photo.key, photoUrl: photo.url, photoFullUrl: photo.fullUrl, photoHead: null } : t)))
    if (photo.people === 1) return askDetails(index)
    setBusy(true)
    const { data } = await post<{ heads?: FoundHead[] | null }>("/api/portrait-touch-up/faces", { portraitId: state.base.id, photoKey: photo.key })
    setBusy(false)
    const heads = data.heads ?? null
    if (heads && heads.length > 1) {
      bot("There's more than one person in that photo. Tap the right one.")
      setPhase({ name: "photoPerson", index, heads, src: photo.url })
    } else if (!heads && (photo.people ?? 0) > 1) {
      bot("There's more than one person in that photo. Tap the middle of the right one's face.")
      setPhase({ name: "photoPerson", index, heads: null, src: photo.url })
    } else askDetails(index)
  }

  const uploadPhoto = async (index: number, file: File) => {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 10 * 1024 * 1024) {
      bot("That file won't work. Use a JPG, PNG or WebP photo up to 10 MB.")
      return
    }
    setBusy(true)
    try {
      const key = await uploadForTouchUp(file, file.name || "photo.jpg")
      const local = URL.createObjectURL(file)
      setBusy(false)
      await pickPhoto(index, { key, url: local, fullUrl: local, people: null, label: "A new photo" })
    } catch {
      setBusy(false)
      bot("The upload didn't go through. Please try again.")
    }
  }

  const pickPhotoPerson = (index: number, head: HeadBox) => {
    me("This one")
    setTargets((list) => list.map((t, i) => (i === index ? { ...t, photoHead: head } : t)))
    askDetails(index)
  }

  const askDetails = (index: number) => {
    bot("Anything we should know about how they look? Pick any that apply, or skip.")
    setText("")
    setPhase({ name: "details", index })
  }

  const finishDetails = async (index: number) => {
    const target = targets[index]
    const typed = text.trim()
    const picked = target.details.map((id) => LOOK_DETAILS.find((d) => d.id === id)?.label).filter(Boolean)
    me([...picked, typed].filter(Boolean).join(", ") || "Skip")
    note("details", target.details.join(","))
    setText("")
    if (typed && state) {
      setBusy(true)
      const { data } = await post<{ look?: string | null; understood?: boolean; limited?: boolean }>("/api/portrait-touch-up/say", {
        portraitId: state.base.id,
        kind: "note",
        text: typed,
      })
      setBusy(false)
      if (data.look) {
        setTargets((list) => list.map((t, i) => (i === index ? { ...t, note: data.look ?? null } : t)))
        bot(`Got it: ${target.who ?? placeName(target.head)} ${data.look}.`)
      } else if (data.limited) bot("I'll leave the note out: you've sent a lot of messages today.")
      else if (data.understood) bot("I can only use notes about how they look, so I'll leave that one out.")
      else bot("I couldn't read that note, so I'll leave it out.")
    }
    if (index + 1 < targets.length) askPhoto(index + 1)
    else {
      bot("Is everything else in the portrait right?")
      setPhase({ name: "rest" })
    }
  }

  const answerRest = async (fine: boolean) => {
    if (!state) return
    me(fine ? "Yes, just touch up who I marked" : "No, other things are wrong too")
    note("rest", fine ? "fine" : "not fine")
    if (!fine) return toRemakeOrTeam("Then it's best to start again.")
    setBusy(true)
    try {
      const blob = await markPortrait(state.base.url, targets.map((t, i) => ({ head: t.head, image: i + 2 })))
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old.url)
        return { url: URL.createObjectURL(blob), blob }
      })
      bot(`Here's what I'll send. The red marks only show who to touch up; they won't be in your portrait. This uses 1 of your ${plural(left ?? 0, "touch-up")}.`)
      setPhase({ name: "confirm", kind: "face" })
    } catch {
      bot("Your browser couldn't prepare the marks. Please try again, or use another browser.")
    } finally {
      setBusy(false)
    }
  }

  // ── making it ─────────────────────────────────────────────────────────

  const start = async (kind: "face" | "remake") => {
    if (!state || busy) return
    me(kind === "face" ? "Touch it up" : "Remake it")
    setBusy(true)
    try {
      let body: Record<string, unknown> = { portraitId: state.base.id, kind }
      if (kind === "face") {
        const blob = preview?.blob ?? (await markPortrait(state.base.url, targets.map((t, i) => ({ head: t.head, image: i + 2 }))))
        const markedKey = await uploadForTouchUp(blob, "marked-portrait.png")
        const sent = await Promise.all(
          targets.map(async (t) => ({
            head: t.head,
            photoKey: t.photoKey,
            markedPhotoKey: t.photoHead && t.photoFullUrl ? await uploadForTouchUp(await markPhoto(t.photoFullUrl, t.photoHead), "marked-photo.png") : null,
            details: t.details,
            note: t.note,
          }))
        )
        body = { ...body, markedKey, targets: sent }
      }
      const { ok, status, data } = await post<{ portrait?: { id: string }; touchUpsLeft?: number; error?: string; code?: string }>("/api/portrait-touch-up/start", body)
      if (ok && data.portrait) {
        setLeft(data.touchUpsLeft ?? left)
        bot("Working on it now. It takes about a minute; you can leave this page and it will be in My Media.")
        setPhase({ name: "working", resultId: data.portrait.id })
      } else if (status === 402) {
        setLeft(0)
        bot("You've used all your touch-ups. Our team can still take a look at this portrait for you.")
        setPhase({ name: "noneLeft" })
      } else if (data.code === "busy") {
        bot("Another touch-up is already running. Let's wait for it.")
        void loadPortrait(state.base.id)
      } else bot(data.error ?? "That didn't start. Your touch-up wasn't used. Please try again.")
    } catch {
      bot("That didn't start. Your touch-up wasn't used. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  // Waits for the touch-up, the same way the portrait page waits for a portrait.
  const workingId = phase.name === "working" ? phase.resultId : null
  useEffect(() => {
    if (!workingId || !state) return
    let stop = false
    const began = Date.now()
    const check = async () => {
      if (stop) return
      const response = await fetch(`/api/family-portrait/status?id=${workingId}`).catch(() => null)
      const data = response ? ((await response.json().catch(() => ({}))) as { portrait?: { status: string; imageUrl: string | null } }) : {}
      if (stop) return
      const status = data.portrait?.status
      if (status === "completed" && data.portrait?.imageUrl) {
        const fresh = await fetch(`/api/portrait-touch-up?portrait=${state.base.id}`).then((r) => r.json()).catch(() => null) as { state?: TouchUpState } | null
        const attempt = fresh?.state?.attempts.find((a) => a.resultId === workingId)
        if (fresh?.state) setState(fresh.state)
        bot("Here it is. Drag the slider to compare. Does everyone look like themselves now?")
        setPhase({ name: "result", attemptId: attempt?.id ?? "", resultId: workingId, url: data.portrait.imageUrl })
        return
      }
      if (status === "failed" || response?.status === 404) {
        const fresh = await fetch(`/api/portrait-touch-up?portrait=${state.base.id}`).then((r) => r.json()).catch(() => null) as { state?: TouchUpState } | null
        if (fresh?.state) {
          setState(fresh.state)
          setLeft(fresh.state.touchUpsLeft)
        }
        bot("That touch-up didn't work out on our side, so it didn't count. You can try again, or send it to our team.")
        setPhase({ name: "afterBad" })
        return
      }
      if (Date.now() - began > POLL_GIVE_UP_MS) {
        bot("This is taking much longer than it should. It will appear in My Media when it's done; if it fails, your touch-up comes back.")
        return
      }
      setTimeout(check, POLL_MS)
    }
    const timer = setTimeout(check, POLL_MS)
    return () => {
      stop = true
      clearTimeout(timer)
    }
  }, [workingId, state, bot])

  const answerResult = async (good: boolean) => {
    if (phase.name !== "result" || busy) return
    me(good ? "Yes, looks right" : "Still not right")
    setBusy(true)
    if (phase.attemptId) await post("/api/portrait-touch-up/verdict", { attemptId: phase.attemptId, verdict: good ? "good" : "bad" })
    setBusy(false)
    if (good) {
      bot("Lovely! It's saved in My Media, next to the original.")
      setPhase({ name: "afterGood", resultId: phase.resultId, url: phase.url })
      return
    }
    if ((left ?? 0) > 0) {
      bot(`Sorry it's still not right. You can try again (uses 1 of your ${plural(left ?? 0, "touch-up")}), or our team can take a look.`)
      setPhase({ name: "afterBad" })
    } else {
      bot("Sorry it's still not right. Our team can take a look and get back to you.")
      setPhase({ name: "team" })
    }
  }

  const tryAgain = () => {
    me("Try again")
    note("retry", "same marks")
    if (targets.length && targets.every((t) => t.photoKey) && preview) {
      bot(`Same people, same photos. This uses 1 of your ${plural(left ?? 0, "touch-up")}.`)
      setPhase({ name: "confirm", kind: "face" })
    } else if (state) void toFaces(state)
  }

  const touchUpAnother = (resultId: string) => {
    me("Touch up someone else")
    note("another", resultId)
    setPortraitId(resultId)
    router.replace(`/dashboard/touch-up?portrait=${resultId}`, { scroll: false })
    void loadPortrait(resultId, (s) => {
      setPreview(null)
      void toFaces(s)
    })
  }

  const sendToTeam = async () => {
    if (!state || busy) return
    me(teamText.trim() || "Send to the team")
    setBusy(true)
    const { ok, data } = await post<{ error?: string }>("/api/portrait-touch-up/team", { portraitId: state.base.id, message: teamText })
    setBusy(false)
    setTeamText("")
    if (ok) {
      bot("Sent. Our team will look at this portrait and reply in your notifications, usually within a day.")
      setPhase({ name: "sent" })
    } else bot(data.error ?? "That didn't send. Please try again.")
  }

  // ── canvas ────────────────────────────────────────────────────────────

  const canvas = useMemo(() => {
    if (phase.name === "loading") {
      return (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="size-6 animate-spin text-ink-6" />
        </div>
      )
    }
    if (phase.name === "unavailable") {
      return <div className="flex flex-1 items-center justify-center px-6 text-center text-[15px] text-ink-5">{phase.message}</div>
    }
    if (phase.name === "pick") {
      return (
        <div className="grid flex-1 auto-rows-min grid-cols-2 gap-2 p-2 sm:grid-cols-3 sm:gap-3 sm:p-4">
          {(choices ?? []).map((c) => (
            <button key={c.id} type="button" onClick={() => choose(c)} className={cn("group relative overflow-hidden rounded-[14px] bg-surface-2 text-left", FOCUS)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.url} alt="A family portrait" className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
              <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/55 px-2 py-0.5 text-[12px] text-white backdrop-blur">
                {new Date(c.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                {c.touchedUp ? " · touched up" : ""}
              </span>
            </button>
          ))}
        </div>
      )
    }
    if (!state) return null
    const base = state.base.url
    const marked = targets.map((t, i) => ({ head: t.head, label: String(i + 2), selected: true }))
    switch (phase.name) {
      case "faces":
        if (faces === "loading") {
          return (
            <Working src={base} ratio={ratio} rings={[]} />
          )
        }
        return (
          <Fitted src={base} alt="Your portrait" ratio={ratio} onPlace={manual ? placeFace : undefined}>
            {faces && !manual ? (
              <Rings
                rings={faces.map((f) => ({ head: f.head, selected: targets.some((t) => t.head.join() === f.head.join()) }))}
                onToggle={(i) => toggleFace(faces[i])}
              />
            ) : (
              <Rings
                rings={targets.map((t) => ({ head: t.head, selected: true }))}
                onToggle={(i) => setTargets((list) => list.filter((_, j) => j !== i))}
              />
            )}
          </Fitted>
        )
      case "photo":
        return (
          <div className="grid flex-1 auto-rows-min grid-cols-2 gap-2 p-2 sm:grid-cols-3 sm:gap-3 sm:p-4">
            {state.photos.map((p: SourcePhoto) => (
              <button
                key={p.key}
                type="button"
                disabled={busy}
                onClick={() => void pickPhoto(phase.index, { key: p.key, url: p.url, fullUrl: fullUrl(p.key), people: p.people, label: `Photo ${p.number}` })}
                className={cn("group relative overflow-hidden rounded-[14px] bg-surface-2", FOCUS)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={`Photo ${p.number}`} className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                <span className="absolute left-1.5 top-1.5 rounded-full bg-black/55 px-2 py-0.5 text-[12px] font-medium text-white backdrop-blur">Photo {p.number}</span>
              </button>
            ))}
            <DropZone
              compact
              busy={busy}
              title="Upload a clearer photo"
              hint="JPG, PNG or WebP"
              onFiles={(files) => files[0] && void uploadPhoto(phase.index, files[0])}
              className="col-span-2 sm:col-span-1"
            />
          </div>
        )
      case "photoPerson":
        return (
          <Fitted
            src={phase.src}
            alt="Their photo"
            ratio={null}
            onPlace={
              phase.heads
                ? undefined
                : (x, y) => pickPhotoPerson(phase.index, [Math.max(0, Math.round(y - 120)), Math.max(0, Math.round(x - 90)), Math.min(1000, Math.round(y + 120)), Math.min(1000, Math.round(x + 90))])
            }
          >
            {phase.heads ? <Rings rings={phase.heads.map((h) => ({ head: h.head }))} onToggle={(i) => pickPhotoPerson(phase.index, phase.heads![i].head)} /> : null}
          </Fitted>
        )
      case "details":
        return (
          <Fitted src={base} alt="Your portrait" ratio={ratio}>
            <Rings rings={[{ head: targets[phase.index].head, label: String(phase.index + 2), selected: true }]} />
          </Fitted>
        )
      case "confirm":
        return phase.kind === "face" && preview ? (
          <Fitted src={preview.url} alt="Your portrait with the people to touch up marked" ratio={ratio} />
        ) : (
          <Fitted src={base} alt="Your portrait" ratio={ratio} />
        )
      case "working":
        return <Working src={base} ratio={ratio} rings={marked} />
      case "result":
        return <CanvasCompare before={base} after={phase.url} beforeLabel="Before" afterLabel="After" />
      case "afterGood":
        return <Fitted src={phase.url} alt="Your touched-up portrait" ratio={ratio} />
      default:
        return <Fitted src={base} alt="Your portrait" ratio={ratio} />
    }
    // choose/pickPhoto/uploadPhoto/pickPhotoPerson/placeFace/toggleFace only read state that is listed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, state, choices, faces, manual, targets, ratio, preview, busy])

  // ── panel ─────────────────────────────────────────────────────────────

  const chip = (label: string, onClick: () => void, primary = false) => (
    <button
      key={label}
      type="button"
      disabled={busy}
      onClick={onClick}
      className={cn(
        "min-h-10 rounded-full px-4 py-2 text-left text-[14px] font-medium leading-tight transition-colors disabled:opacity-50",
        FOCUS,
        primary ? "bg-primary text-white hover:bg-[color-mix(in_srgb,var(--primary)_88%,black)]" : "bg-surface text-ink shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)] hover:bg-surface-3"
      )}
    >
      {label}
    </button>
  )

  const typing =
    phase.name === "problem" ? { placeholder: "Or tell me in your own words…", send: sendProblemText } : null

  let actions: React.ReactNode = null
  switch (phase.name) {
    case "problem":
      actions = <div className="flex flex-wrap gap-1.5">{PROBLEMS.map((p) => chip(p.label, () => pickProblem(p.topic, p.label)))}</div>
      break
    case "faces":
      actions = (
        <div className="grid gap-2">
          <button type="button" disabled={!targets.length} onClick={confirmFaces} className={BTN_PRIMARY}>
            {targets.length ? `Continue with ${plural(targets.length, "person")}` : "Tap a face to start"}
          </button>
          {/* Switching back to circles only makes sense when some were found. */}
          {Array.isArray(faces) && faces.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                setManual((m) => !m)
                if (!manual) setTargets([])
              }}
              className="text-[13.5px] font-medium text-ink-5 underline-offset-2 hover:text-ink hover:underline"
            >
              {manual ? "Use the circles I found" : "Someone isn't circled? Mark them by hand"}
            </button>
          ) : null}
        </div>
      )
      break
    case "photoPerson":
      actions = <div className="flex flex-wrap gap-1.5">{chip("They're the only one", () => askDetails(phase.index))}</div>
      break
    case "details": {
      const target = targets[phase.index]
      actions = (
        <div className="grid gap-2.5">
          <div className="flex flex-wrap gap-1.5">
            {LOOK_DETAILS.map((d) => {
              const on = target.details.includes(d.id)
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    setTargets((list) =>
                      list.map((t, i) => (i === phase.index ? { ...t, details: on ? t.details.filter((x) => x !== d.id) : [...t.details, d.id] } : t))
                    )
                  }
                  className={cn(
                    "h-9 rounded-full px-3 text-[13px] font-medium transition-colors",
                    FOCUS,
                    on ? "bg-surface text-ink shadow-[0_0_0_1.5px_var(--primary)]" : "bg-surface text-ink-5 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)] hover:text-ink"
                  )}
                >
                  {d.label}
                </button>
              )
            })}
          </div>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={MAX_TOUCH_UP_TEXT}
            placeholder="Anything else about how they look? (optional)"
            aria-label="How they look"
            className={cn("h-11 w-full rounded-[14px] bg-surface px-3.5 text-[14px] text-ink placeholder:text-ink-7 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)]", FOCUS)}
          />
          <button type="button" disabled={busy} onClick={() => void finishDetails(phase.index)} className={BTN_PRIMARY}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : null}
            {target.details.length || text.trim() ? "Continue" : "Skip"}
          </button>
        </div>
      )
      break
    }
    case "rest":
      actions = (
        <div className="flex flex-wrap gap-1.5">
          {chip("Yes, just touch up who I marked", () => void answerRest(true), true)}
          {chip("No, other things are wrong too", () => void answerRest(false))}
        </div>
      )
      break
    case "confirm":
      actions = (
        <div className="grid gap-2">
          <div className="flex items-center justify-between px-1 text-[13px] tabular-nums text-ink-6">
            <span>Uses 1 touch-up</span>
            <span>You have {left ?? 0}</span>
          </div>
          <button type="button" disabled={busy} onClick={() => void start(phase.kind)} className={BTN_PRIMARY}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {busy ? "Starting…" : phase.kind === "face" ? "Touch it up" : "Remake the portrait"}
          </button>
          {phase.kind === "face" && state ? (
            <button type="button" disabled={busy} onClick={() => void toFaces(state)} className={BTN_SECONDARY}>
              Change who I marked
            </button>
          ) : null}
        </div>
      )
      break
    case "result":
      actions = (
        <div className="flex flex-wrap gap-1.5">
          {chip("Yes, looks right", () => void answerResult(true), true)}
          {chip("Still not right", () => void answerResult(false))}
        </div>
      )
      break
    case "afterGood":
      actions = (
        <div className="grid gap-2">
          <a href={phase.url} download="touched-up-portrait.png" className={BTN_PRIMARY}>
            <Download className="size-4" />
            Download
          </a>
          {(left ?? 0) > 0 ? (
            <button type="button" onClick={() => touchUpAnother(phase.resultId)} className={BTN_SECONDARY}>
              Touch up someone else
            </button>
          ) : null}
          <button type="button" onClick={() => router.push("/dashboard/my-media")} className={BTN_SECONDARY}>
            Go to My Media
          </button>
        </div>
      )
      break
    case "afterBad":
      actions = (
        <div className="flex flex-wrap gap-1.5">
          {(left ?? 0) > 0 ? chip(`Try again (${plural(left ?? 0, "touch-up")} left)`, tryAgain, true) : null}
          {(left ?? 0) > 0 && state ? chip("Change who I marked", () => void toFaces(state)) : null}
          {chip("Send to our team", () => {
            me("Send it to the team")
            bot("Anything our team should know? You can add a short note, or just send it.")
            setPhase({ name: "team" })
          })}
        </div>
      )
      break
    case "noneLeft":
      actions = <div className="flex flex-wrap gap-1.5">{chip("Send to our team", () => setPhase({ name: "team" }), true)}</div>
      break
    case "team":
      actions = (
        <div className="grid gap-2">
          <textarea
            value={teamText}
            onChange={(e) => setTeamText(e.target.value)}
            maxLength={300}
            rows={3}
            placeholder="Anything our team should know? (optional)"
            aria-label="A note for our team"
            className={cn("w-full resize-none rounded-[14px] bg-surface px-3.5 py-2.5 text-[14px] text-ink placeholder:text-ink-7 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)]", FOCUS)}
          />
          <button type="button" disabled={busy} onClick={() => void sendToTeam()} className={BTN_PRIMARY}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : null}
            Send to our team
          </button>
        </div>
      )
      break
    case "sent":
      actions = (
        <button type="button" onClick={() => router.push("/dashboard/my-media")} className={BTN_SECONDARY}>
          Go to My Media
        </button>
      )
      break
  }

  const panel = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-start justify-between gap-3">
        <ToolHeader title="Touch up a portrait" description="Make sure everyone looks like themselves." />
        {left !== null ? (
          <span className="mt-0.5 shrink-0 rounded-full bg-surface px-2.5 py-1 text-[12.5px] font-medium tabular-nums text-ink-5 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]">
            {plural(left, "touch-up")} left
          </span>
        ) : null}
      </div>

      <div className="-mx-1 flex max-h-[46vh] min-h-[120px] flex-1 flex-col gap-2 overflow-y-auto px-1 pb-2 lg:max-h-[420px]" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className={cn("flex", m.by === "customer" ? "justify-end" : "justify-start")}>
            <p
              className={cn(
                "max-w-[88%] rounded-[18px] px-3.5 py-2 !text-[14px] !leading-[1.45]",
                m.by === "customer" ? "rounded-br-[6px] bg-ink !text-surface" : "rounded-bl-[6px] bg-surface !text-ink shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)]"
              )}
            >
              {m.text}
            </p>
          </div>
        ))}
        {busy ? (
          <div className="flex justify-start">
            <span className="inline-flex items-center gap-1 rounded-[18px] rounded-bl-[6px] bg-surface px-3.5 py-3 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
              <span className="size-1.5 animate-bounce rounded-full bg-ink-6 [animation-delay:-0.2s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-ink-6 [animation-delay:-0.1s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-ink-6" />
            </span>
          </div>
        ) : null}
        <div ref={chatEnd} />
      </div>

      <div className="mt-auto grid gap-2.5 pt-2">
        {actions}
        {typing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void typing.send()
            }}
            className="relative"
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={MAX_TOUCH_UP_TEXT}
              placeholder={typing.placeholder}
              aria-label="Your message"
              className={cn("h-11 w-full rounded-full bg-surface pl-4 pr-12 text-[14px] text-ink placeholder:text-ink-7 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)]", FOCUS)}
            />
            <button
              type="submit"
              disabled={!text.trim() || busy}
              aria-label="Send"
              className={cn("absolute right-1.5 top-1.5 grid size-8 place-items-center rounded-full bg-ink text-surface transition-opacity disabled:opacity-30", FOCUS)}
            >
              <ArrowUp className="size-4" />
            </button>
          </form>
        ) : null}
        {phase.name === "photo" && !state?.photosKept ? (
          <p className="flex items-center gap-1.5 px-1 text-[12.5px] text-ink-6">
            <ImagePlus className="size-3.5" /> Upload their photo in the picture area.
          </p>
        ) : null}
      </div>
    </div>
  )

  return <Workspace canvas={canvas} panel={panel} />
}
