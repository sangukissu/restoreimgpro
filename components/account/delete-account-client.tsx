"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { AlertTriangle, Loader2, ShieldOff, Trash2 } from "lucide-react"
import { FOCUS } from "@/components/workspace/kit"

const HOLD_SECONDS = 5
const PLATE = "plate-corners bg-surface-2 p-2 sm:p-2.5"
const INSET = "plate-corners-sm bg-surface p-5 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] sm:p-6"

const DELETED_ITEMS = [
  "Your profile, account and login",
  "Every restored photo, family portrait, animation and video you made",
  "Your credit balance and feedback history",
]

export function DeleteAccountClient({ userEmail }: { userEmail: string }) {
  const router = useRouter()
  const [typedEmail, setTypedEmail] = useState("")
  const [holdProgress, setHoldProgress] = useState(0)
  const [isHolding, setIsHolding] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const holdStartRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)

  const emailMatches = typedEmail.trim().toLowerCase() === userEmail.toLowerCase()
  const canSubmit = emailMatches && !submitting

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const startHold = () => {
    if (!canSubmit) return
    setIsHolding(true)
    holdStartRef.current = performance.now()
    setHoldProgress(0)
    const tick = (now: number) => {
      if (holdStartRef.current === null) return
      const elapsed = (now - holdStartRef.current) / 1000
      const next = Math.min(1, elapsed / HOLD_SECONDS)
      setHoldProgress(next)
      if (next >= 1) {
        void doSubmit()
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  const cancelHold = () => {
    setIsHolding(false)
    holdStartRef.current = null
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    setHoldProgress(0)
  }

  const doSubmit = async () => {
    setIsHolding(false)
    holdStartRef.current = null
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    setSubmitting(true)
    setError(null)
    try {
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmEmail: typedEmail.trim() }),
      })
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string }
        throw new Error(payload.error || "Deletion failed. Please try again.")
      }
      router.replace("/dashboard/account/deleted")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Deletion failed. Please try again.")
      setSubmitting(false)
      setHoldProgress(0)
    }
  }

  return (
    <div className="mt-7 space-y-3 sm:mt-8">
      <section className={PLATE}>
        <div className={INSET}>
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="size-[18px] shrink-0 text-red-600 dark:text-red-400" strokeWidth={2} />
            <h2 className="!text-[17px] !leading-[1.3] !tracking-[-0.015em]">What will be deleted</h2>
          </div>
          <ul className="m-0 mt-3.5 flex list-none flex-col gap-2 p-0">
            {DELETED_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] text-ink-4">
                <span aria-hidden="true" className="mt-[9px] size-1 shrink-0 rounded-full bg-ink-7" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={PLATE}>
        <div className={INSET}>
          <label htmlFor="confirm-email" className="block text-[15px] font-medium text-ink">
            Type your email to confirm
          </label>
          <p className="mt-1 break-words !text-[13.5px] !leading-[1.45] !text-ink-6">
            Your email is <span className="font-medium text-ink">{userEmail}</span>
          </p>
          <input
            id="confirm-email"
            type="email"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={typedEmail}
            onChange={(e) => setTypedEmail(e.target.value)}
            disabled={submitting}
            placeholder={userEmail}
            className={`mt-3.5 h-12 w-full rounded-[14px] bg-surface-2 px-4 text-[15px] text-ink placeholder:text-ink-7 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.1)] disabled:opacity-50 ${FOCUS}`}
          />
          {typedEmail.length > 0 && !emailMatches ? (
            <p role="alert" className="mt-2 !text-[13.5px] !leading-[1.45] !text-red-700 dark:!text-red-300">
              That doesn&apos;t match. Type it exactly as shown.
            </p>
          ) : null}
        </div>
      </section>

      <section className="pt-2">
        <button
          type="button"
          onMouseDown={startHold}
          onMouseUp={cancelHold}
          onMouseLeave={cancelHold}
          onTouchStart={startHold}
          onTouchEnd={cancelHold}
          onTouchCancel={cancelHold}
          disabled={!canSubmit}
          aria-disabled={!canSubmit}
          className={`relative h-12 w-full select-none overflow-hidden rounded-full text-[15px] font-medium transition-colors duration-150 disabled:cursor-not-allowed ${FOCUS} ${
            canSubmit || submitting ? "bg-red-700 text-white hover:bg-red-800" : "bg-surface-3 text-ink-6"
          }`}
        >
          <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-black/30" style={{ width: `${holdProgress * 100}%` }} />
          <span className="relative z-10 flex items-center justify-center gap-2">
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Deleting your account…
              </>
            ) : isHolding ? (
              <>
                <ShieldOff className="size-4" />
                Keep holding… {Math.max(0, HOLD_SECONDS - Math.floor(holdProgress * HOLD_SECONDS))}s
              </>
            ) : emailMatches ? (
              <>
                <Trash2 className="size-4" />
                Hold for {HOLD_SECONDS} seconds to delete
              </>
            ) : (
              <>Type your email to continue</>
            )}
          </span>
        </button>
        {error ? (
          <div className="mt-3 rounded-[14px] bg-red-50 px-4 py-3 text-[13.5px] text-red-700 dark:bg-red-950/40 dark:text-red-300" role="alert">
            {error}
          </div>
        ) : null}
        <p className="mt-3 text-center !text-[13.5px] !leading-[1.45] !text-ink-6">This can&apos;t be undone.</p>
      </section>
    </div>
  )
}
