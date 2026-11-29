import { NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { listForUser } from "@/lib/notifications/server"
import { ensureReviewMessage } from "@/lib/reviews-server"

/** The signed-in customer's inbox: newest activity first, the unread count, and the one-time dashboard card. */
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  // The review invitation is created here, the moment their 3rd result can be seen. A failure never blocks the inbox.
  await ensureReviewMessage(user.id).catch((error) => console.error("[notifications] review message failed:", error))
  try {
    return NextResponse.json(await listForUser(user.id), { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("[notifications] list failed:", error)
    return NextResponse.json({ error: "Couldn't load notifications" }, { status: 500 })
  }
}
