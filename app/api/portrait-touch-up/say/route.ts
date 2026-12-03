import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { sortLookNote, sortProblem } from "@/lib/portrait-touch-up/gemini"
import { DAILY_TYPED_LIMIT, cleanTyped } from "@/lib/portrait-touch-up/shared"
import { canTouchUp, dailyGeminiUses, findRoot, loadPortrait, logChat } from "@/lib/portrait-touch-up/server"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Button presses the page records, so the conversation reads in order for the customer and the admin. */
const CHOICES = new Set(["problem", "faces", "photo", "details", "rest", "confirm", "retry", "another", "done"])

/**
 * What the customer said in the chat.
 *   { kind: "choice", name, value }   a button they pressed, recorded as it is
 *   { kind: "problem", text }         what's wrong, in their words: sorted into face / people / other
 *   { kind: "note", text }            how the person really looks: turned into a short phrase, or refused
 * Gemini only sorts; every reply the customer reads is a fixed line in the page.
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

  try {
    const portrait = await loadPortrait(user.id, portraitId)
    if (!canTouchUp(portrait)) return NextResponse.json({ error: "This portrait can't be touched up" }, { status: 404 })
    const root = await findRoot(user.id, portrait)

    if (body?.kind === "choice") {
      const name = cleanTyped(body?.name, 20)
      if (!CHOICES.has(name)) return NextResponse.json({ error: "Unknown choice" }, { status: 400 })
      await logChat(user.id, root.id, [{ by: "customer", step: name, text: cleanTyped(body?.value, 120) }])
      return NextResponse.json({ ok: true })
    }

    const text = cleanTyped(body?.text)
    if (!text) return NextResponse.json({ error: "Type a short message" }, { status: 400 })
    if (body?.kind !== "problem" && body?.kind !== "note") return NextResponse.json({ error: "Unknown message" }, { status: 400 })
    if ((await dailyGeminiUses(user.id)) >= DAILY_TYPED_LIMIT) {
      return NextResponse.json({ limited: true })
    }

    if (body.kind === "problem") {
      const topic = await sortProblem(text)
      await logChat(user.id, root.id, [{ by: "customer", step: "typed_problem", text, data: { gemini: true, topic } }])
      return NextResponse.json({ topic })
    }
    const { look, understood } = await sortLookNote(text)
    await logChat(user.id, root.id, [{ by: "customer", step: "typed_note", text, data: { gemini: true, look } }])
    return NextResponse.json({ look, understood })
  } catch (err) {
    console.error("[touch-up] say failed", err)
    return NextResponse.json({ error: "That didn't go through. Please try again." }, { status: 500 })
  }
}
