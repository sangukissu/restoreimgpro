import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { MAX_OPEN_TEAM_REQUESTS, cleanTyped } from "@/lib/portrait-touch-up/shared"
import { CHATS_TABLE, canTouchUp, findRoot, loadAttempts, loadChat, loadPortrait, logChat } from "@/lib/portrait-touch-up/server"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Sends the portrait to the team: a thumbs-down report on the original portrait (so it shows in admin Today, with
 * its photos kept while the report is open), with a plain summary of what the chat tried. The admin's case view shows
 * the whole conversation. One open request per portrait, a few per customer, so it can't be used to flood the team.
 */
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })

  const body = await req.json().catch(() => null)
  const portraitId = body?.portraitId
  if (typeof portraitId !== "string" || !UUID.test(portraitId)) return NextResponse.json({ error: "Invalid portrait" }, { status: 400 })
  const message = cleanTyped(body?.message, 300)

  try {
    const portrait = await loadPortrait(user.id, portraitId)
    if (!canTouchUp(portrait)) return NextResponse.json({ error: "Portrait not found" }, { status: 404 })
    const root = await findRoot(user.id, portrait)
    const chat = await loadChat(user.id, root.id)
    if (chat?.status === "sent_to_team") return NextResponse.json({ ok: true, already: true })

    const { count } = await supabaseAdmin
      .from(CHATS_TABLE)
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "sent_to_team")
      .gte("updated_at", new Date(Date.now() - 7 * 86_400_000).toISOString())
    if ((count ?? 0) >= MAX_OPEN_TEAM_REQUESTS) {
      return NextResponse.json({ error: "Our team is already looking at your other portraits. We'll reply to those first." }, { status: 429 })
    }

    const attempts = await loadAttempts(user.id, root.id)
    const finished = attempts.filter((a) => a.status === "completed")
    const tried = finished.length
      ? `Touch-up chat: ${finished.length} touch-up${finished.length === 1 ? "" : "s"} made (${finished.map((a) => (a.verdict === "good" ? "looked right" : a.verdict === "bad" ? "not right" : "no answer")).join(", ")}).`
      : "Touch-up chat: no touch-up made."
    const note = `${tried}${message ? ` Customer: ${message}` : ""}`.slice(0, 900)

    const { data: feedbackId, error } = await supabaseAdmin.rpc("record_generation_feedback", {
      p_user_id: user.id,
      p_tool: "family_portrait",
      p_generation_id: root.id,
      p_verdict: "dislike",
      p_reason: "face_changed",
      p_note: note,
    })
    if (error || !feedbackId) throw new Error(error?.message ?? "no feedback id")
    // A report they made before may already be marked done: this is a new request, so it shows in Today again.
    await supabaseAdmin.from("admin_handled").delete().eq("ref", `feedback:${feedbackId}`)

    await logChat(user.id, root.id, [{ by: "customer", step: "team", text: message || undefined }], {
      status: "sent_to_team",
      feedback_id: feedbackId,
    })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("[touch-up] send to team failed", err)
    return NextResponse.json({ error: "That didn't send. Please try again." }, { status: 500 })
  }
}
