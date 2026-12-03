"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { BTN_SMALL, H2, Plate } from "@/components/admin/AdminUi"
import { giveTouchUpBackAction } from "@/app/admin/actions"
import type { AdminTouchUp } from "@/lib/admin/types"

/** What each stored chat step means, in plain words. The bot's own lines are fixed text in the page. */
const STEP_LABELS: Record<string, string> = {
  problem: "Picked what's wrong",
  typed_problem: "Typed what's wrong",
  faces: "Marked people",
  photo: "Picked a photo",
  photo_heads: "Looked for people in a photo",
  details: "Picked look details",
  typed_note: "Typed a look note",
  rest: "Is the rest right?",
  started: "Touch-up started",
  verdict: "Answered the result",
  retry: "Tried again",
  another: "Touched up someone else",
  team: "Sent to the team",
}

const time = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })

function detail(event: AdminTouchUp["events"][number]) {
  const d = event.data ?? {}
  if (event.step === "typed_problem") return `${event.text ?? ""}${d.topic ? ` → ${d.topic}` : ""}`
  if (event.step === "typed_note") return `${event.text ?? ""} → ${typeof d.look === "string" ? d.look : "left out"}`
  if (event.step === "started") return `${d.kind === "remake" ? "Remake" : `${d.people} ${d.people === 1 ? "person" : "people"}`}`
  if (event.step === "photo_heads") return `${d.found ?? 0} found`
  return event.text ?? ""
}

/** The customer's touch-up chat for this portrait: every step, every attempt, and a way to give a touch-up back. */
export function TouchUpPanel({ touchUp, userId }: { touchUp: AdminTouchUp; userId: string }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [message, setMessage] = useState("")
  const give = () =>
    start(async () => {
      const result = await giveTouchUpBackAction({ userId })
      setMessage(result.message)
      if (result.ok) router.refresh()
    })

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className={H2}>
          Touch-up chat <span className="font-normal text-ink-6">· {touchUp.left} left{touchUp.status === "sent_to_team" ? " · sent to the team" : ""}</span>
        </h2>
        <button type="button" onClick={give} disabled={pending} className={BTN_SMALL}>
          {pending ? "Giving…" : "Give a touch-up back"}
        </button>
      </div>
      {message ? <p className="px-1 text-[13px] text-ink-6">{message}</p> : null}
      <Plate>
        <div className="space-y-3 py-4">
          {touchUp.attempts.length ? (
            <ol className="space-y-1.5">
              {touchUp.attempts.map((a, i) => (
                <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-x-3 text-[14px]">
                  <span className="text-ink">
                    Touch-up {i + 1}: {a.kind === "remake" ? "remake" : `${a.people} ${a.people === 1 ? "person" : "people"}`}, {a.status}
                    {a.verdict ? `, customer said ${a.verdict === "good" ? "looks right" : "not right"}` : ""}
                    {!a.used ? " (didn't count)" : ""}
                  </span>
                  <span className="text-[13px] text-ink-6">{time(a.created_at)}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-[14px] text-ink-6">No touch-up made yet.</p>
          )}
          {touchUp.events.length ? (
            <details className="text-[13.5px]">
              <summary className="cursor-pointer text-ink-5">Every step ({touchUp.events.length})</summary>
              <ol className="mt-2 space-y-1">
                {touchUp.events.map((event, i) => (
                  <li key={i} className="grid grid-cols-[88px_1fr] gap-2">
                    <span className="text-ink-6">{time(event.at)}</span>
                    <span className="text-ink">
                      {STEP_LABELS[event.step] ?? event.step}
                      {detail(event) ? <span className="text-ink-5">: {detail(event)}</span> : null}
                    </span>
                  </li>
                ))}
              </ol>
            </details>
          ) : null}
        </div>
      </Plate>
    </section>
  )
}
