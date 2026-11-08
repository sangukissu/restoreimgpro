"use client"

import { useEffect, useRef } from "react"
import { useToast } from "@/hooks/use-toast"
import {
  registerCheckoutDraftSource,
  takeCheckoutDraft,
  type CheckoutDraftSnapshot,
  type CheckoutDraftTool,
} from "@/lib/checkout-draft"

/**
 * Saves a tool's work before the redirect to checkout and puts it back on return.
 * `capture` returns null when there is nothing worth keeping. A saved draft is only applied when
 * the tool is still empty, so it can never overwrite something the user has started since.
 */
export function useCheckoutDraft({
  tool,
  userId,
  capture,
  restore,
}: {
  tool: CheckoutDraftTool
  userId: string
  capture: () => CheckoutDraftSnapshot | null | Promise<CheckoutDraftSnapshot | null>
  restore: (draft: CheckoutDraftSnapshot) => void | Promise<void>
}) {
  const { toast } = useToast()
  const captureRef = useRef(capture)
  const restoreRef = useRef(restore)
  const toastRef = useRef(toast)
  const restoreAttemptedRef = useRef(false)

  captureRef.current = capture
  restoreRef.current = restore
  toastRef.current = toast

  useEffect(
    () => registerCheckoutDraftSource({ tool, userId, capture: () => captureRef.current() }),
    [tool, userId],
  )

  useEffect(() => {
    if (restoreAttemptedRef.current) return
    restoreAttemptedRef.current = true

    void (async () => {
      const draft = await takeCheckoutDraft(tool, userId)
      if (!draft) return
      if (await captureRef.current()) return
      try {
        await restoreRef.current(draft)
        toastRef.current.success("Your photos and settings are still here.")
      } catch {
        // A draft that can't be applied leaves the tool in its normal empty state.
      }
    })()
  }, [tool, userId])
}
