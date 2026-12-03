import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { TOUCH_UPS_TABLE, logChat } from "@/lib/portrait-touch-up/server"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * The customer's answer to "Does this look right now?" for one attempt. A "no" doesn't give the touch-up back: the
 * render was made, and a free retry for saying no would invite saying no (owner, Nov 2026). It decides what the chat
 * offers next, and the admin sees it.
 */
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })

  const body = await req.json().catch(() => null)
  const attemptId = body?.attemptId
  const verdict = body?.verdict
  if (typeof attemptId !== "string" || !UUID.test(attemptId) || (verdict !== "good" && verdict !== "bad")) {
    return NextResponse.json({ error: "Invalid answer" }, { status: 400 })
  }

  const { data, error } = await supabaseAdmin
    .from(TOUCH_UPS_TABLE)
    .update({ verdict })
    .eq("id", attemptId)
    .eq("user_id", user.id)
    .not("result_portrait_id", "is", null)
    .select("root_id")
  if (error) return NextResponse.json({ error: "Could not save your answer" }, { status: 500 })
  const row = data?.[0]
  if (!row) return NextResponse.json({ error: "Touch-up not found" }, { status: 404 })
  await logChat(user.id, row.root_id, [{ by: "customer", step: "verdict", text: verdict === "good" ? "Looks right" : "Still not right", data: { attemptId } }])
  return NextResponse.json({ ok: true })
}
