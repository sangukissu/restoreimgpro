"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { BTN_SMALL, FIELD } from "@/components/admin/AdminUi"
import { saveReviewFixAction, setReviewStatusAction } from "@/app/admin/reviews/actions"
import type { ReviewStatus } from "@/lib/reviews"

/** Approve / hide / fix typos for one review. */
export function ReviewActions({ id, status, canShow, words }: { id: string; status: ReviewStatus; canShow: boolean; words: string }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [message, setMessage] = useState("")
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(words)

  const run = (task: () => Promise<{ ok: boolean; message: string }>) =>
    start(async () => {
      const result = await task()
      setMessage(result.message)
      if (result.ok) {
        setEditing(false)
        router.refresh()
      }
    })

  return (
    <div className="mt-2.5 space-y-2">
      {editing ? (
        <div className="space-y-2">
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={4} className={`${FIELD} py-2.5 text-[15px] leading-[1.5]`} />
          <div className="text-[12.5px] text-ink-6">Fix spelling and typos only. Never change what they said.</div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={pending} onClick={() => run(() => saveReviewFixAction(id, draft))} className={BTN_SMALL}>Save fix</button>
            <button type="button" disabled={pending} onClick={() => { setEditing(false); setDraft(words) }} className={BTN_SMALL}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {status !== "approved" && canShow ? (
            <button type="button" disabled={pending} onClick={() => run(() => setReviewStatusAction(id, "approved"))} className={BTN_SMALL}>Approve</button>
          ) : null}
          {status !== "hidden" ? (
            <button type="button" disabled={pending} onClick={() => run(() => setReviewStatusAction(id, "hidden"))} className={BTN_SMALL}>Hide</button>
          ) : null}
          {status !== "waiting" ? (
            <button type="button" disabled={pending} onClick={() => run(() => setReviewStatusAction(id, "waiting"))} className={BTN_SMALL}>Back to waiting</button>
          ) : null}
          <button type="button" disabled={pending} onClick={() => setEditing(true)} className={BTN_SMALL}>Fix typos</button>
        </div>
      )}
      {message ? <div aria-live="polite" className="text-[13px] text-ink-5">{message}</div> : null}
    </div>
  )
}
