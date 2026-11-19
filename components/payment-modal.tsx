"use client"

import { useEffect, useRef } from "react"
import PaymentPlan from "./payment-plan"

interface PaymentModalProps {
  isOpen: boolean
  initialPlanId?: string | null
  credits?: number
  onClose: () => void
  onSkip: () => void
  onSuccess: (newCredits: number) => void
  onError: (error: string) => void
  isProcessing: boolean
  setIsProcessing: (processing: boolean) => void
}

export default function PaymentModal({
  isOpen,
  initialPlanId,
  credits,
  onClose,
  onSuccess,
  onError,
  isProcessing,
  setIsProcessing,
}: PaymentModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isProcessing) onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [isOpen, isProcessing, onClose])

  useEffect(() => {
    if (isOpen) dialogRef.current?.focus()
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/45 backdrop-blur-sm sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isProcessing) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="credit-packs-title"
        tabIndex={-1}
        className="max-h-[94dvh] w-full max-w-[980px] overflow-hidden rounded-t-[28px] bg-surface text-ink shadow-[0_24px_80px_-20px_rgba(0,0,0,0.4)] outline-none sm:rounded-[28px]"
      >
        <PaymentPlan
          onSuccess={onSuccess}
          initialPlanId={initialPlanId}
          credits={credits}
          onError={onError}
          isProcessing={isProcessing}
          setIsProcessing={setIsProcessing}
          onClose={onClose}
        />
      </div>
    </div>
  )
}
