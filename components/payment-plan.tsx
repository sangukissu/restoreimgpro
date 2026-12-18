"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { ArrowRight, Check, LoaderCircle, Minus, ShieldCheck, Users, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { trackEvent } from "@/lib/analytics"
import { saveActiveCheckoutDraft } from "@/lib/checkout-draft"
import {
  CHRISTMAS_PACK_ENDS_LABEL,
  CHRISTMAS_PLAN_ID,
  FEATURE_CREDIT_COSTS,
  plansOnSale,
  pricePerPortrait,
  type PlanTier,
  type PublicPlan,
} from "@/lib/pricing"
import { BEST_LIKENESS_MAX, MAX_PORTRAIT_SUBJECTS } from "@/lib/family-portrait/themes"

interface PaymentPlanProps {
  onSuccess: (newCredits: number) => void
  initialPlanId?: string | null
  /** The customer's balance when the window opened; below one portrait counts as "ran out". */
  credits?: number
  onError: (error: string) => void
  isProcessing: boolean
  setIsProcessing: (processing: boolean) => void
  onClose?: () => void
}

type PaymentPlanOption = {
  id: string
  name: string
  price_cents: number
  credits: number
}

type CheckoutMarker = {
  planId: string
  planName: string
  planTier: string
  credits: number
  amount: number
  currency: string
  startedAt: string
  sessionId?: string
}

function getPlanTier(plan: PaymentPlanOption): PlanTier | "custom" {
  const name = plan.name.toLowerCase()
  if (plan.id === CHRISTMAS_PLAN_ID || name.includes("christmas")) return "christmas"
  if (name.includes("starter") || plan.credits === 4) return "starter"
  if (name.includes("pro") || name.includes("plus") || name.includes("value") || plan.credits === 20) return "pro"
  if (name.includes("family") || plan.credits === 60) return "family"
  return "custom"
}

function getPublicPlan(plan: PaymentPlanOption): PublicPlan | undefined {
  return plansOnSale().find((item) => item.tier === getPlanTier(plan))
}

const RAN_OUT_WINDOW_MS = 14 * 24 * 60 * 60 * 1000
const PAID_STATUSES = ["completed", "succeeded", "paid"]

type RanOutPick = { tier: PlanTier; message: string }

/**
 * Someone who bought in the last 14 days and can no longer afford a portrait has run out mid-project. Starter
 * buyers are shown the next step up, not a pack ten times their first spend; Value and Family buyers are shown
 * the Christmas Pack while it is on sale, otherwise the Family Pack.
 */
async function ranOutPick(plans: PaymentPlanOption[]): Promise<RanOutPick | null> {
  const res = await fetch("/api/payments/history", { cache: "no-store" })
  if (!res.ok) return null
  const payments = await res.json()
  if (!Array.isArray(payments)) return null
  const last = payments.find((payment: any) => PAID_STATUSES.includes(payment?.status))
  if (!last || Date.now() - Date.parse(last.created_at) > RAN_OUT_WINDOW_MS) return null
  const portraits = (credits: number) => Math.floor(credits / FEATURE_CREDIT_COSTS.familyPortrait.credits)
  const find = (tier: PlanTier) => plans.find((plan) => getPlanTier(plan) === tier)

  if (Number(last.credits_purchased) < 20) {
    const value = find("pro")
    const family = find("family")
    if (!value) return null
    return {
      tier: "pro",
      message: `You've used your credits. The Value Pack has ${value.credits}, enough for ${portraits(value.credits)} portraits${
        family ? `, and the Family Pack has ${family.credits}` : ""
      }.`,
    }
  }
  const christmas = find("christmas")
  if (christmas) {
    return {
      tier: "christmas",
      message: `You've used your credits. The Christmas Pack has ${christmas.credits}, enough for ${portraits(christmas.credits)} portraits, on sale until ${CHRISTMAS_PACK_ENDS_LABEL}.`,
    }
  }
  const family = find("family")
  return family
    ? { tier: "family", message: `You've used your credits. The Family Pack has ${family.credits}, enough for ${portraits(family.credits)} portraits.` }
    : null
}

function getPlanAnalytics(plan: PaymentPlanOption) {
  return {
    plan_id: plan.id,
    plan_name: plan.name,
    plan_tier: getPlanTier(plan),
    credits: plan.credits,
    amount: Number((plan.price_cents / 100).toFixed(2)),
    amount_cents: plan.price_cents,
    currency: "USD",
    payment_provider: "dodopayments",
    checkout_flow: "hosted",
  }
}

function saveCheckoutMarker(marker: CheckoutMarker) {
  try {
    localStorage.setItem("buyCheckout", JSON.stringify(marker))
  } catch {
    // Storage issues should not block the hosted checkout.
  }
}

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`

export default function PaymentPlan({ onError, isProcessing, setIsProcessing, onClose, initialPlanId, credits }: PaymentPlanProps) {
  const { toast, loading } = useToast()
  const [plans, setPlans] = useState<PaymentPlanOption[]>([])
  const [selectedPlanId, setSelectedPlanId] = useState("")
  const [loadingPlans, setLoadingPlans] = useState(true)
  const [ranOutMessage, setRanOutMessage] = useState("")
  // Read once when the window opens, so the balance updating later doesn't re-run the plan fetch.
  const ranOutRef = useRef(credits !== undefined && credits < FEATURE_CREDIT_COSTS.familyPortrait.credits)
  const lastTrackedPlanIdRef = useRef("")

  useEffect(() => {
    let cancelled = false
    const fetchPlans = async () => {
      try {
        const res = await fetch(`/api/payment-plans?t=${Date.now()}`, { cache: "no-store" })
        const data = await res.json()
        if (!res.ok || !Array.isArray(data)) throw new Error("Plans unavailable")
        if (cancelled) return
        setPlans(data)
        if (data.length > 0) {
          // Marketing links know the pack tier, not the database id, so either can preselect a plan.
          const requestedPlan = data.find(
            (plan: PaymentPlanOption) => plan.id === initialPlanId || getPlanTier(plan) === initialPlanId,
          )
          const starter = data.find((plan: PaymentPlanOption) => plan.credits === 4)
          setSelectedPlanId(requestedPlan?.id || starter?.id || data[0].id)
          if (!requestedPlan && ranOutRef.current) {
            const pick = await ranOutPick(data).catch(() => null)
            const picked = pick && data.find((plan: PaymentPlanOption) => getPlanTier(plan) === pick.tier)
            if (!cancelled && pick && picked) {
              setSelectedPlanId(picked.id)
              setRanOutMessage(pick.message)
            }
          }
        }
      } catch {
        if (!cancelled) onError("Failed to load plans. Please try again later.")
      } finally {
        if (!cancelled) setLoadingPlans(false)
      }
    }
    void fetchPlans()
    return () => { cancelled = true }
  }, [onError, initialPlanId])

  useEffect(() => {
    if (!selectedPlanId || !plans.length) return
    const selectedPlan = plans.find((plan) => plan.id === selectedPlanId)
    if (!selectedPlan || lastTrackedPlanIdRef.current === selectedPlanId) return
    const planAnalytics = getPlanAnalytics(selectedPlan)
    trackEvent("plan_viewed", {
      plan_id: selectedPlan.id,
      plan_name: selectedPlan.name,
      price: planAnalytics.amount,
      credits: selectedPlan.credits,
    })
    lastTrackedPlanIdRef.current = selectedPlanId
  }, [plans, selectedPlanId])

  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId)
  const pathname = usePathname()
  const showGroupLimit = pathname === "/dashboard/family-portrait" || pathname === "/dashboard/add-person"

  const handlePurchase = async () => {
    if (!selectedPlan) {
      onError("Please select a plan before continuing.")
      return
    }
    const planAnalytics = getPlanAnalytics(selectedPlan)
    setIsProcessing(true)
    const loadingToastId = loading("Creating checkout session...")

    try {
      const response = await fetch("/api/checkout/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
          returnTo: `${window.location.pathname}${window.location.search}`,
        }),
      })
      if (!response.ok) throw new Error("Failed to create checkout session")
      const { id: session_id, url } = await response.json()

      saveCheckoutMarker({
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        planTier: getPlanTier(selectedPlan),
        credits: selectedPlan.credits,
        amount: planAnalytics.amount,
        currency: "USD",
        startedAt: new Date().toISOString(),
        sessionId: session_id,
      })
      try {
        trackEvent("checkout_started", {
          plan_id: selectedPlan.id,
          plan_name: selectedPlan.name,
          price: planAnalytics.amount,
          credits: selectedPlan.credits,
        })
      } catch {
        // Analytics must not prevent checkout.
      }

      await saveActiveCheckoutDraft()

      toast.dismiss(loadingToastId)
      window.location.href = url
    } catch (error) {
      toast.dismiss(loadingToastId)
      onError(error instanceof Error ? error.message : "Failed to create checkout session. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleClose = () => {
    if (isProcessing) return
    try {
      if (selectedPlan) {
        trackEvent("plan_modal_closed", {
          plan_id: selectedPlan.id,
          plan_name: selectedPlan.name,
        })
      }
    } catch {
      // Analytics should not prevent the modal from closing.
    }
    onClose?.()
  }

  return (
    <div className="relative flex max-h-[94dvh] flex-col bg-surface">
      <div aria-hidden="true" className="mx-auto mt-2.5 h-1 w-9 shrink-0 rounded-full bg-ink/15 sm:hidden" />
      <header className="relative shrink-0 px-5 pb-4 pt-4 pr-14 sm:px-7 sm:pb-5 sm:pt-6 sm:pr-16">
        <p className="mb-1.5 text-[12px] font-medium text-ink-6">Pay once · Credits never expire</p>
        <h2 id="credit-packs-title" className="!text-[24px] !leading-[1.15] !tracking-[-0.03em] text-ink sm:!text-[28px]">
          Choose your credit pack
        </h2>
        <button
          type="button"
          onClick={handleClose}
          disabled={isProcessing}
          aria-label="Close credit packs"
          className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-surface-2 text-ink-5 outline-none transition-colors hover:bg-surface-3 hover:text-ink focus-visible:ring-[3px] focus-visible:ring-primary/35 disabled:opacity-50 sm:right-6 sm:top-6"
        >
          <X className="size-[18px]" />
        </button>
      </header>

      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-1.5 text-ink sm:px-7 sm:pb-6">
        {ranOutMessage ? (
          <p role="status" className="mb-3 plate-corners-sm bg-primary/[0.07] px-3.5 py-3 !text-[13.5px] !leading-[1.45] !text-ink">
            {ranOutMessage}
          </p>
        ) : null}
        {showGroupLimit ? (
          <p className="mb-3 flex items-start gap-2.5 plate-corners-sm bg-primary/[0.07] px-3.5 py-3 !text-[13.5px] !leading-[1.45] !text-ink-4">
            <Users className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={1.9} />
            <span>
              <span className="font-medium text-ink">Before you buy:</span>{" "}
              {pathname === "/dashboard/family-portrait" ? (
                <>
                  a portrait takes up to {MAX_PORTRAIT_SUBJECTS} people, but faces look most like the photos with {BEST_LIKENESS_MAX} or fewer. With {BEST_LIKENESS_MAX + 1} or {MAX_PORTRAIT_SUBJECTS}, some faces come out less like them and everyone is posed standing.
                </>
              ) : (
                <>this tool works for up to {MAX_PORTRAIT_SUBJECTS} people in total. In bigger groups AI distorts faces, so a large group photo won&apos;t come out well.</>
              )}
            </span>
          </p>
        ) : null}
        <div
          className={`grid items-start gap-2.5 sm:items-stretch ${plans.length > 3 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"}`}
          aria-label="Credit packs"
        >
          {loadingPlans
            ? [0, 1, 2].map((item) => <div key={item} className="h-[104px] animate-pulse plate-corners bg-surface-2" />)
            : plans.map((plan) => {
                const publicPlan = getPublicPlan(plan)
                const selected = selectedPlanId === plan.id
                const tier = getPlanTier(plan)
                const equivalents = publicPlan?.equivalents || [`${plan.credits} credits to use across BringBack tools`]
                return (
                  <button
                    key={plan.id}
                    type="button"
                    aria-pressed={selected}
                    aria-expanded={selected}
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`relative w-full plate-corners p-4 text-left outline-none transition-[background-color,box-shadow] duration-200 focus-visible:ring-[3px] focus-visible:ring-primary/35 ${
                      selected
                        ? "bg-primary/[0.055] shadow-[0_0_0_1.5px_var(--primary)]"
                        : "bg-surface-2 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)] hover:bg-surface-3"
                    }`}
                  >
                    <span className="flex items-start gap-3">
                      <span aria-hidden="true" className={`mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full border ${selected ? "border-primary bg-primary text-white" : "border-ink/20 bg-surface"}`}>
                        {selected ? <Check className="size-3" strokeWidth={2.5} /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-medium leading-snug text-ink">{publicPlan?.name || plan.name}</span>
                        <span className="mt-1 block text-[12.5px] tabular-nums text-ink-6">
                          {plan.credits} credits · ${(plan.price_cents / plan.credits / 100).toFixed(2)} each
                        </span>
                        <span className="mt-0.5 block text-[12.5px] tabular-nums text-ink-6">
                          {pricePerPortrait(plan.price_cents / 100, plan.credits)} a portrait
                        </span>
                      </span>
                      <span className="shrink-0 text-[19px] font-medium tabular-nums tracking-[-0.025em] text-ink">{money(plan.price_cents)}</span>
                    </span>
                    {tier !== "starter" && tier !== "custom" ? (
                      <span className="ml-[30px] mt-2.5 inline-block rounded-full bg-surface px-2 py-0.5 text-[10.5px] font-medium text-ink-6 shadow-[var(--plate-shadow)]">{publicPlan?.badge}</span>
                    ) : null}
                    <span
                      className={`grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none sm:grid-rows-[1fr] sm:opacity-100 ${selected ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                    >
                      <span className="min-h-0 overflow-hidden">
                        <span className="ml-[30px] mt-4 block border-t border-edge/10 pt-3.5">
                          <span className="mb-2.5 block text-[12px] font-medium text-ink">What this pack can cover</span>
                          {equivalents.map((item) => {
                            const unavailable = item.startsWith("Does not include")
                            return (
                              <span key={item} className="mt-2 flex items-start gap-2 text-[12.5px] leading-[1.4] text-ink-5">
                                {unavailable ? <Minus className="mt-0.5 size-3.5 shrink-0 text-ink-6" /> : <Check className="mt-0.5 size-3.5 shrink-0 text-primary" strokeWidth={2} />}
                                <span>{item}</span>
                              </span>
                            )
                          })}
                        </span>
                      </span>
                    </span>
                  </button>
                )
              })}
        </div>
      </div>

      <footer className="shrink-0 border-t border-edge/10 bg-surface px-4 py-3.5 sm:px-7 sm:py-4">
        <button
          type="button"
          onClick={handlePurchase}
          disabled={isProcessing || !selectedPlanId || loadingPlans}
          className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-full bg-primary px-5 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_5px_rgba(42,20,8,0.15)] outline-none transition-[background-color,scale] hover:bg-[#b96e32] active:scale-[0.99] focus-visible:ring-[3px] focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:opacity-55"
        >
          {isProcessing ? <LoaderCircle className="size-4 animate-spin" /> : null}
          <span>{isProcessing ? "Opening checkout…" : selectedPlan ? `Continue · ${money(selectedPlan.price_cents)}` : "Continue to checkout"}</span>
          {!isProcessing ? <ArrowRight className="size-4" /> : null}
        </button>
        <p className="mt-2.5 text-center text-[9px] leading-[1.5] text-ink-6">
          <ShieldCheck className="mr-1 inline size-3.5 align-[-2px]" /> Secure checkout by <a href="https://dodopayments.com" target="_blank" rel="noopener noreferrer" className="underline decoration-edge/30 underline-offset-2">Dodo Payments</a>
          {" · "}<a href="/refunds" target="_blank" rel="noopener noreferrer" className="underline decoration-edge/30 underline-offset-2">30-day refund policy</a>
        </p>
      </footer>
    </div>
  )
}
