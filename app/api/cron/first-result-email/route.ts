import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { isAuthorizedCronRequest } from "@/lib/cron-auth"
import { sendAdminEmails, type AdminEmailRecipient } from "@/lib/admin/email/send"
import { greetingName } from "@/lib/admin/email/render"

export const dynamic = "force-dynamic"
export const maxDuration = 60

const DAY_MS = 86_400_000
const MAX_PER_RUN = 100

const SUBJECT = "How did your photo turn out?"
const BODY = `Hi {{name}},

Thank you for trusting BringBack with your photos. I'm Harvansh, and I built it.

What's the one thing that didn't work the way you hoped?

Just reply. I read every answer myself, and it decides what I fix next. I'll only ask once.

Warmly,
Harvansh
BringBack`

/**
 * Asks each new customer one question, about a day after their first purchase. The window runs from
 * one to three days so a missed run still catches people, without reaching older customers.
 */
export async function GET(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const now = Date.now()
  const windowStart = new Date(now - 3 * DAY_MS).toISOString()
  const windowEnd = new Date(now - DAY_MS).toISOString()

  const { data: recent, error: recentError } = await supabaseAdmin
    .from("payments")
    .select("user_id")
    .eq("status", "completed")
    .gte("created_at", windowStart)
    .lte("created_at", windowEnd)
  if (recentError) return NextResponse.json({ error: recentError.message }, { status: 500 })

  const candidates = [...new Set((recent ?? []).map((row) => row.user_id as string))]
  if (candidates.length === 0) return NextResponse.json({ ok: true, sent: 0 })

  const [{ data: earlier, error: earlierError }, { data: profiles, error: profileError }, { data: summaries, error: summaryError }] =
    await Promise.all([
      supabaseAdmin.from("payments").select("user_id").eq("status", "completed").lt("created_at", windowStart).in("user_id", candidates),
      supabaseAdmin.from("user_profiles").select("user_id, email, name, credits, is_admin").is("first_result_email_sent_at", null).in("user_id", candidates),
      supabaseAdmin.from("admin_user_summary").select("id, generations").in("id", candidates),
    ])
  if (earlierError || profileError || summaryError) {
    return NextResponse.json({ error: (earlierError ?? profileError ?? summaryError)?.message }, { status: 500 })
  }

  const returningBuyers = new Set((earlier ?? []).map((row) => row.user_id as string))
  const madeSomething = new Set((summaries ?? []).filter((row) => Number(row.generations) > 0).map((row) => row.id as string))

  const recipients: AdminEmailRecipient[] = (profiles ?? [])
    .filter((p) => p.email && !p.is_admin && !returningBuyers.has(p.user_id) && madeSomething.has(p.user_id))
    .slice(0, MAX_PER_RUN)
    .map((p) => ({ userId: p.user_id, email: p.email, name: greetingName(p.name, p.email), credits: p.credits ?? 0 }))

  if (recipients.length === 0) return NextResponse.json({ ok: true, sent: 0 })

  // Marked first: someone missing this email is better than someone getting it twice.
  const { error: markError } = await supabaseAdmin
    .from("user_profiles")
    .update({ first_result_email_sent_at: new Date(now).toISOString() })
    .in("user_id", recipients.map((r) => r.userId as string))
  if (markError) return NextResponse.json({ error: markError.message }, { status: 500 })

  const outcome = await sendAdminEmails(
    recipients,
    {
      subject: SUBJECT,
      body: BODY,
      templateKey: "first_result_follow_up",
      idempotencyKey: `first-result:${new Date(now).toISOString().slice(0, 10)}`,
    },
    "system:first-result-email",
  )

  const { error: auditError } = await supabaseAdmin.from("admin_audit_log").insert({
    actor_email: "system:first-result-email",
    action: "email.auto",
    details: { subject: SUBJECT, sent: outcome.sent, failed: outcome.failed },
  })
  if (auditError) console.error("[first-result-email] audit write failed", auditError.message)

  return NextResponse.json({ ok: true, ...outcome })
}
