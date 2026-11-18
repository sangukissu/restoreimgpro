import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { dismissCardForUser, openForUser } from "@/lib/notifications/server"

async function signedIn() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

/** Opens one notification with its conversation, and marks it read (the admin's "Seen"). */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await signedIn()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  const { id } = await params
  const opened = await openForUser(user.id, id)
  if (!opened) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(opened, { headers: { "Cache-Control": "no-store" } })
}

/** { action: "dismiss_card" }: "Got it" on the dashboard card. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await signedIn()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  const { id } = await params
  const body = await req.json().catch(() => null)
  if (body?.action !== "dismiss_card") return NextResponse.json({ error: "Unknown action" }, { status: 400 })
  const done = await dismissCardForUser(user.id, id)
  return done ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found" }, { status: 404 })
}
