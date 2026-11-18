import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { replyAsCustomer } from "@/lib/notifications/server"

/** A customer's reply to a personal message or account update. Goes to the admin Today queue, never to email. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  const { id } = await params
  const body = await req.json().catch(() => null)
  const result = await replyAsCustomer(user.id, id, body?.body)
  if (!result.ok) return NextResponse.json({ error: result.message }, { status: result.status })
  return NextResponse.json({ reply: result.reply })
}
