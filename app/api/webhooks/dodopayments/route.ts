import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { headers } from "next/headers"
import crypto from "crypto"
import { lazy } from "@/lib/lazy"

const WEBHOOK_SECRET = (process.env.DODO_WEBHOOK_SECRET || process.env.DODO_PAYMENTS_WEBHOOK_KEY)!
const supabase = lazy(() => createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!))

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const headersList = await headers()

    // Get webhook headers as per Standard Webhooks spec
    const webhookId = headersList.get("webhook-id")
    const webhookSignature = headersList.get("webhook-signature")
    const webhookTimestamp = headersList.get("webhook-timestamp")

    if (!webhookId || !webhookSignature || !webhookTimestamp) {
      return NextResponse.json({ error: "Missing webhook headers" }, { status: 400 })
    }

    // Verify webhook signature using Standard Webhooks approach
    const isValid = verifyWebhookSignature(webhookId, webhookTimestamp, body, webhookSignature, WEBHOOK_SECRET)

    if (!isValid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
    }

    // Idempotency: skip if this webhook-id was already processed
    const { data: existingEvent, error: existingEventError } = await supabase
      .from("webhook_events")
      .select("id")
      .eq("event_id", webhookId)
      .single()

    if (!existingEventError && existingEvent) {
      return NextResponse.json({ received: true, duplicate: true })
    }

    // Parse the webhook payload
    const webhookData = JSON.parse(body)

    // Normalize event type (support both dot and underscore styles)
    const rawType = webhookData?.type || webhookData?.event || webhookData?.event_type
    const eventType = typeof rawType === "string" ? rawType.replace(/\./g, "_") : ""

    // Route by normalized event type
    if (eventType === "payment_succeeded") {
      await handlePaymentSucceeded(webhookData, webhookId)
    } else if (eventType === "payment_failed") {
      await handlePaymentFailed(webhookData, webhookId)
    } else if (eventType === "payment_cancelled") {
      await handlePaymentCancelled(webhookData, webhookId)
    } else {
      // Unhandled webhook type - no action needed
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}

function verifyWebhookSignature(
  webhookId: string,
  webhookTimestamp: string,
  payload: string,
  webhookSignature: string,
  secret: string,
): boolean {
  try {
    // Remove whsec_ prefix if present
    const cleanSecret = secret.startsWith("whsec_") ? secret.substring(6) : secret

    // Decode the base64 secret
    const key = Buffer.from(cleanSecret, "base64")

    // Create the signed payload: msgId.timestamp.payload
    const signedPayload = `${webhookId}.${webhookTimestamp}.${payload}`

    // Create HMAC SHA256 signature and encode as base64
    const expectedSignature = crypto.createHmac("sha256", key).update(signedPayload, "utf8").digest("base64")

    // Parse received signatures (can be multiple: "v1,sig1 v1,sig2")
    const receivedSignatures = webhookSignature.split(" ")

    // Check each signature
    for (const versionedSignature of receivedSignatures) {
      const [version, signature] = versionedSignature.split(",")

      if (version !== "v1") {
        continue
      }

      // Use timing-safe comparison
      if (signature && timingSafeEqual(signature, expectedSignature)) {
        return true
      }
    }

    return false
  } catch (error) {
    return false
  }
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false
  }

  const bufferA = Buffer.from(a, "utf8")
  const bufferB = Buffer.from(b, "utf8")

  return crypto.timingSafeEqual(bufferA, bufferB)
}

/**
 * What a discounted sale really brought in, in US cents and before tax, so revenue stays comparable
 * with list prices. Sales without a discount keep the list price. Dodo reports amounts in the
 * smallest currency unit, and total_amount includes tax.
 */
function resolveAmountPaidCents(paymentData: any, listPriceCents: number): number {
  const discounted =
    (Array.isArray(paymentData.discounts) && paymentData.discounts.length > 0) || Boolean(paymentData.discount_id)
  if (!discounted) return listPriceCents

  const usdAmounts =
    paymentData.currency === "USD"
      ? { gross: paymentData.total_amount, tax: paymentData.tax }
      : paymentData.settlement_currency === "USD"
        ? { gross: paymentData.settlement_amount, tax: paymentData.settlement_tax }
        : null
  if (!usdAmounts || !Number.isInteger(usdAmounts.gross)) return listPriceCents

  const net = usdAmounts.gross - (Number.isInteger(usdAmounts.tax) ? usdAmounts.tax : 0)
  return net >= 0 ? Math.min(net, listPriceCents) : listPriceCents
}

async function handlePaymentSucceeded(webhookData: any, webhookId: string) {
  try {
    const paymentData = webhookData.data
    const paymentId = paymentData.id || paymentData.payment_id
    const attemptId = paymentData.metadata?.checkout_attempt_id
    const checkoutUserId = paymentData.metadata?.user_id

    // This is the authoritative conversion signal for checkout recovery.
    if (typeof attemptId === "string" && typeof checkoutUserId === "string") {
      const { error: attemptError } = await supabase
        .from("checkout_attempts")
        .update({ completed_at: new Date().toISOString() })
        .eq("id", attemptId)
        .eq("user_id", checkoutUserId)
        .is("completed_at", null)
      if (attemptError) console.error("Failed to mark checkout complete", attemptError)
    }

    // Find the payment in our database using the DodoPayments payment ID
    let payment: any
    const { data: existingPayment, error: paymentError } = await supabase
      .from("payments")
      .select("*")
      .eq("dodo_payment_id", paymentId)
      .single()

    if (paymentError || !existingPayment) {
      // Get the amount_cents from metadata
      const amountCents = paymentData.metadata?.amount_cents ? Number.parseInt(paymentData.metadata.amount_cents) : 0
      const credits = paymentData.metadata?.credits ? Number.parseInt(paymentData.metadata.credits) : 0
      const userId = paymentData.metadata?.user_id
      const planIdRaw = paymentData.metadata?.plan_id
      const planId = typeof planIdRaw === "string" && planIdRaw.trim() ? planIdRaw.trim() : null

      if (amountCents === 0 || isNaN(amountCents)) {
        return
      }
      const amountPaidCents = resolveAmountPaidCents(paymentData, amountCents)

      if (credits === 0 || isNaN(credits)) {
        return
      }

      if (!userId) {
        return
      }

      // Create payment record from webhook data
      const { data: newPayment, error: createError } = await supabase
        .from("payments")
        .insert({
          user_id: userId,
          dodo_payment_id: paymentId,
          amount_cents: amountPaidCents,
          credits_purchased: credits,
          status: "completed",
          payment_plan_id: planId,
        })
        .select()
        .single()

      if (createError) {
        return
      }

      payment = newPayment
    } else {
      // Update existing payment
      const amountPaidCents = resolveAmountPaidCents(paymentData, existingPayment.amount_cents)
      payment = { ...existingPayment, amount_cents: amountPaidCents }
      await supabase
        .from("payments")
        .update({ status: "completed", amount_cents: amountPaidCents })
        .eq("id", payment.id)
    }

    // Use credits_purchased from the payment record instead of hardcoded 5
    const creditsToAdd = payment.credits_purchased

    if (!creditsToAdd || creditsToAdd <= 0) {
      return
    }

    // Get current user profile
    const { data: profile, error: profileError } = await supabase
      .from("user_profiles")
      .select("credits, email")
      .eq("user_id", payment.user_id)
      .single()

    if (profileError) {
      // Get user email from auth.users table
      const { data: authUser, error: authError } = await supabase.auth.admin.getUserById(payment.user_id)

      if (authError) {
        return
      }

      const userEmail = authUser.user?.email || ""
      const userName = authUser.user?.user_metadata?.name || authUser.user?.email || "User"

      // Validate email before creating profile
      if (!userEmail || userEmail.trim() === "") {
        return
      }

      // Create new user profile if it doesn't exist
      const { error: createError } = await supabase.from("user_profiles").insert({
        user_id: payment.user_id,
        credits: creditsToAdd,
        email: userEmail.trim(),
        name: userName,
      })

      if (createError) {
        return
      }
    } else {
      // Update existing user credits
      const newCredits = (profile.credits || 0) + creditsToAdd

      const { error: creditsError } = await supabase
        .from("user_profiles")
        .update({
          credits: newCredits,
        })
        .eq("user_id", payment.user_id)

      if (creditsError) {
        return
      }
    }

    // Log the webhook event for tracking using the proper webhook_events table
    await logWebhookEvent(
      webhookId,
      (typeof webhookData.type === "string" ? webhookData.type.replace(/\./g, "_") : "payment_succeeded"),
      payment.id,
      webhookData.business_id
    )

  } catch (error) {
    // Payment processing failed
  }
}

async function handlePaymentFailed(webhookData: any, webhookId: string) {
  try {
    const paymentData = webhookData.data || {}
    const paymentId = paymentData.id || paymentData.payment_id
    const attemptId = paymentData.metadata?.checkout_attempt_id
    const checkoutUserId = paymentData.metadata?.user_id

    // Failed payments often have no row in payments yet. Track the checkout attempt directly.
    if (typeof attemptId === "string" && typeof checkoutUserId === "string") {
      const { error: attemptError } = await supabase
        .from("checkout_attempts")
        .update({ failed_at: new Date().toISOString() })
        .eq("id", attemptId)
        .eq("user_id", checkoutUserId)
        .is("completed_at", null)
      if (attemptError) throw attemptError
    }

    let paymentRecordId: string | null = null
    if (paymentId) {
      const { data: payment, error: paymentError } = await supabase
        .from("payments")
        .select("id, status")
        .eq("dodo_payment_id", paymentId)
        .maybeSingle()
      if (paymentError) throw paymentError

      if (payment) {
        paymentRecordId = payment.id
        if (payment.status !== "completed" && payment.status !== "succeeded") {
          const { error: updateError } = await supabase
            .from("payments")
            .update({ status: "failed" })
            .eq("id", payment.id)
          if (updateError) throw updateError
        }
      }
    }

    await logWebhookEvent(
      webhookId,
      (typeof webhookData.type === "string" ? webhookData.type.replace(/\./g, "_") : "payment_failed"),
      paymentRecordId,
      webhookData.business_id
    )
  } catch (error) {
    console.error("Failed to process payment failure", error)
    throw error
  }
}

async function handlePaymentCancelled(webhookData: any, webhookId: string) {
  try {
    const paymentData = webhookData.data
    const paymentId = paymentData.id || paymentData.payment_id

    // Find the payment in our database
    const { data: payment, error: paymentError } = await supabase
      .from("payments")
      .select("id")
      .eq("dodo_payment_id", paymentId)
      .single()

    if (paymentError || !payment) {
      return
    }

    // Update payment status to cancelled
    const { error: updateError } = await supabase
      .from("payments")
      .update({
        status: "cancelled",
      })
      .eq("dodo_payment_id", paymentId)

    if (updateError) {
      return
    }

    // Log the webhook event for tracking
    await logWebhookEvent(
      webhookId,
      (typeof webhookData.type === "string" ? webhookData.type.replace(/\./g, "_") : "payment_cancelled"),
      payment.id,
      webhookData.business_id
    )

  } catch (error) {
    // Payment cancelled handling error
  }
}

// Helper function to log webhook events consistently
async function logWebhookEvent(eventId: string, eventType: string, paymentId: string | null, businessId?: string) {
  try {
    const { error: logError } = await supabase.from("webhook_events").insert({
      event_id: eventId,
      event_type: eventType,
      payment_id: paymentId,
      processed: true,
    })

    if (logError) {
      return false
    }

    return true
  } catch (error) {
    return false
  }
}
