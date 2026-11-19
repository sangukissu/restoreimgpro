"use client"

import React, { useEffect, useRef, useState } from "react"
import { DashboardShell } from "@/components/dashboard/app-shell"
import PaymentModal from "@/components/payment-modal"
import PaymentSuccessModal from "@/components/payment-success-modal"
import { CheckoutFeedback } from "@/components/dashboard/checkout-feedback"
import { useRouter, useSearchParams } from "next/navigation"
import { useCredits } from "@/hooks/use-credits"
import { trackConversion } from "@/lib/analytics"
import { purgeCheckoutDrafts } from "@/lib/checkout-draft"

interface PaymentControllerProps {
  user: {
    name: string
    email: string
    avatar: string
    id: string
  }
  initialCreditBalance: number
  children: React.ReactNode
}

type CheckoutMarker = {
  planId?: string
  planName?: string
  planTier?: string
  credits?: number
  amount?: number
  currency?: string
  startedAt?: string
  sessionId?: string
}

function readCheckoutMarker(): CheckoutMarker | null {
  try {
    const marker = localStorage.getItem("buyCheckout")
    return marker ? JSON.parse(marker) : null
  } catch {
    return null
  }
}

function clearCheckoutMarker() {
  try {
    localStorage.removeItem("buyCheckout")
  } catch {
    // Ignore storage issues after checkout completion.
  }
}

export default function PaymentController({ user, initialCreditBalance, children }: PaymentControllerProps) {
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [requestedPlanId, setRequestedPlanId] = useState<string | null>(null)
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false)
  const [checkoutMessage, setCheckoutMessage] = useState("")
  const searchParams = useSearchParams()
  const router = useRouter()
  const cancelledAttemptId = searchParams.get("checkout") === "cancelled" ? searchParams.get("attempt") : null

  const { credits, refreshCredits } = useCredits(initialCreditBalance, user.id)
  const refreshCreditsRef = useRef(refreshCredits)
  refreshCreditsRef.current = refreshCredits
  const previousCreditsRef = useRef(Number(credits || 0))

  // Tool pages read their balance from the server render, so any change (a top-up, or credits a tool just used)
  // re-runs it, and their own "You have N" stays right. router.refresh() keeps client state, including results.
  useEffect(() => {
    const current = Number(credits || 0)
    if (current !== previousCreditsRef.current) router.refresh()
    previousCreditsRef.current = current
  }, [credits, router])

  useEffect(() => {
    void purgeCheckoutDrafts(user.id)
  }, [user.id])

  useEffect(() => {
    if (searchParams.get("checkout") === "cancelled") clearCheckoutMarker()
  }, [searchParams])

  useEffect(() => {
    const planId = searchParams.get("buyPlan")
    if (!planId) return
    setRequestedPlanId(planId)
    setShowPaymentModal(true)
    const url = new URL(window.location.href)
    url.searchParams.delete("buyPlan")
    window.history.replaceState(null, "", url.pathname + url.search + url.hash)
  }, [searchParams])

  useEffect(() => {
    if (searchParams.get("payment") !== "success") return
    const marker = readCheckoutMarker()
    if (!marker?.sessionId) return
    let cancelled = false

    async function verifyPayment() {
      for (let i = 0; i < 5 && !cancelled; i++) {
        try {
          const response = await fetch(`/api/dodopayments/checkout?session_id=${encodeURIComponent(marker!.sessionId!)}`, { cache: "no-store" })
          if (!response.ok) throw new Error("Status unavailable")
          const status = await response.json()
          if (cancelled) return
          if (status.completed || status.payment_status === "succeeded") {
            const dedupeKey = `oa_payment_completed:${marker!.sessionId}`
            try {
              if (!sessionStorage.getItem(dedupeKey)) {
                trackConversion("purchase", {
                  order_id: marker!.sessionId!,
                  plan_id: marker!.planId,
                  plan_name: marker!.planName,
                  plan_tier: marker!.planTier,
                  credits: marker!.credits,
                  amount: marker!.amount,
                  currency: marker!.currency || "USD",
                })
                sessionStorage.setItem(dedupeKey, "1")
              }
            } catch { /* Analytics should never block checkout. */ }
            clearCheckoutMarker()
            setCheckoutMessage("")
            setShowPaymentSuccess(true)
            setTimeout(() => setShowPaymentSuccess(false), 5000)
            // Credits land just after the checkout is marked complete, so look again shortly.
            void refreshCreditsRef.current()
            setTimeout(() => void refreshCreditsRef.current(), 3000)
            return
          }
          if (["failed", "cancelled", "requires_payment_method"].includes(status.payment_status)) {
            clearCheckoutMarker()
            setCheckoutMessage("Payment wasn't completed. You can try again or contact support@bringback.pro.")
            return
          }
        } catch { /* Retry while payment status settles. */ }
        await new Promise((resolve) => setTimeout(resolve, 2000))
      }
      if (!cancelled) setCheckoutMessage("We're confirming your payment. Your credits will update when it completes.")
    }
    void verifyPayment()
    return () => { cancelled = true }
  }, [searchParams])

  const handleBuyCredits = () => {
    setRequestedPlanId(null)
    setShowPaymentModal(true)
  }

  // Listen for custom event from child components (e.g., animate page)
  useEffect(() => {
    const handler = () => handleBuyCredits()
    window.addEventListener('open-payment-modal', handler)
    return () => window.removeEventListener('open-payment-modal', handler)
  }, [])

  const handlePaymentSkip = () => {
    setShowPaymentModal(false)
  }

  const handlePaymentSuccess = (_newCredits: number) => {
    // Credits are updated via webhook + realtime; just show success toast
    setShowPaymentModal(false)
    setIsProcessingPayment(false)
    setShowPaymentSuccess(true)
    setTimeout(() => setShowPaymentSuccess(false), 5000)
  }

  const handlePaymentError = (_error: string) => {
    setIsProcessingPayment(false)
    setShowPaymentModal(false)
  }

  return (
    <DashboardShell user={{ email: user.email }} credits={Number(credits || 0)} onBuyCredits={handleBuyCredits}>
      {checkoutMessage && (
        <p className="mx-auto mb-4 max-w-[1200px] px-4 sm:px-6 lg:px-8" role="status">
          <span className="block plate-corners-sm bg-surface-2 px-4 py-3 text-[14px] text-ink-4">{checkoutMessage}</span>
        </p>
      )}
      {children}

      {cancelledAttemptId && <CheckoutFeedback key={cancelledAttemptId} attemptId={cancelledAttemptId} />}

      <PaymentModal
        isOpen={showPaymentModal}
        initialPlanId={requestedPlanId}
        credits={Number(credits || 0)}
        onClose={() => setShowPaymentModal(false)}
        onSkip={handlePaymentSkip}
        onSuccess={handlePaymentSuccess}
        onError={handlePaymentError}
        isProcessing={isProcessingPayment}
        setIsProcessing={setIsProcessingPayment}
      />

      <PaymentSuccessModal
        isOpen={showPaymentSuccess}
        onClose={() => setShowPaymentSuccess(false)}
        userCredits={Number(credits || 0)}
      />
    </DashboardShell>
  )
}
