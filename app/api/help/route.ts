import { NextResponse, type NextRequest } from "next/server"
import { Resend } from "resend"
import { createClient } from "@/utils/supabase/server"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { adminEmailSender } from "@/lib/admin/email/send"
import { BRAND } from "@/lib/site-copy"
import {
  HELP_TOPICS,
  MAX_HELP_MESSAGE_LENGTH,
  cleanFeedbackText,
  feedbackOptionLabel,
} from "@/lib/product-feedback"

const MAX_MESSAGES_PER_HOUR = 5

async function notifySupport(input: { email: string; userId: string; topic: string; message: string; pagePath: string }) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured")

  const topic = feedbackOptionLabel(HELP_TOPICS, input.topic)
  const { error } = await new Resend(apiKey).emails.send({
    from: adminEmailSender().from,
    to: BRAND.supportEmail,
    replyTo: input.email,
    subject: `[Help] ${topic} from ${input.email}`,
    text: `${input.message}\n\nTopic: ${topic}\nPage: ${input.pagePath || "unknown"}\nUser: ${input.userId}\n\nReply to this email to answer them directly.`,
  })
  if (error) throw new Error(error.message)
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => null)
  const topic = HELP_TOPICS.some((option) => option.value === body?.topic) ? (body.topic as string) : null
  // Keep line breaks here: people write paragraphs when something is wrong.
  const message = typeof body?.message === "string" ? body.message.trim().slice(0, MAX_HELP_MESSAGE_LENGTH) : ""
  if (!topic || message.length < 3) {
    return NextResponse.json({ error: "Please choose a topic and write a short message" }, { status: 400 })
  }
  const pagePath = cleanFeedbackText(body?.pagePath, 200)

  const { count, error: countError } = await supabaseAdmin
    .from("product_feedback")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("kind", "help")
    .gte("created_at", new Date(Date.now() - 3_600_000).toISOString())
  if (countError) return NextResponse.json({ error: "Could not send your message" }, { status: 500 })
  if ((count ?? 0) >= MAX_MESSAGES_PER_HOUR) {
    return NextResponse.json(
      { error: `You've sent a few messages already. Please email ${BRAND.supportEmail} directly.` },
      { status: 429 },
    )
  }

  const { error } = await supabaseAdmin
    .from("product_feedback")
    .insert({ user_id: user.id, kind: "help", reason: topic, note: message, page_path: pagePath || null })
  if (error) {
    console.error("[help] save failed", error)
    return NextResponse.json({ error: "Could not send your message" }, { status: 500 })
  }

  try {
    await notifySupport({ email: user.email, userId: user.id, topic, message, pagePath })
  } catch (notifyError) {
    // The message is saved and visible in the admin Feedback tab.
    console.error("[help] notification failed", notifyError)
  }

  return NextResponse.json({ ok: true })
}
