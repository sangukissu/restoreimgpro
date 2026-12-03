import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { canTouchUp, listChoices, loadPortrait, loadState, touchUpsLeft } from "@/lib/portrait-touch-up/server"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * The touch-up page's data. With ?portrait=<id>: that portrait, its photos, the conversation so far and every attempt.
 * Without: the customer's recent family portraits to pick from. Both say how many touch-ups they have left.
 */
export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })

  const id = req.nextUrl.searchParams.get("portrait")
  try {
    if (!id) {
      const [choices, left] = await Promise.all([listChoices(user.id), touchUpsLeft(user.id)])
      return NextResponse.json({ choices, touchUpsLeft: left })
    }
    if (!UUID.test(id)) return NextResponse.json({ error: "Invalid portrait" }, { status: 400 })
    const portrait = await loadPortrait(user.id, id)
    if (!canTouchUp(portrait)) return NextResponse.json({ error: "This portrait can't be touched up" }, { status: 404 })
    return NextResponse.json({ state: await loadState(user.id, portrait) })
  } catch (err) {
    console.error("[touch-up] load failed", err)
    return NextResponse.json({ error: "Could not load your portrait" }, { status: 500 })
  }
}
