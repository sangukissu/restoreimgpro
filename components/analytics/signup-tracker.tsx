"use client"

import { useEffect } from "react"
import { trackEvent } from "@/lib/analytics"

/** `signup_completed`, once per account, the first time an account made in the last hour opens the dashboard. */
export function SignupTracker({ userId, createdAt }: { userId: string; createdAt: string | null }) {
  useEffect(() => {
    if (!createdAt || Date.now() - Date.parse(createdAt) > 60 * 60 * 1000) return
    const key = `oa_signup_tracked:${userId}`
    try {
      if (localStorage.getItem(key)) return
      localStorage.setItem(key, "1")
    } catch {}
    trackEvent("signup_completed")
  }, [userId, createdAt])

  return null
}
