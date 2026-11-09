import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { deleteAccount } from "@/lib/account-deletion"

export const maxDuration = 60

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || !user.email) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  let body: { confirmEmail?: string }
  try {
    body = (await request.json()) as { confirmEmail?: string }
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  if (typeof body.confirmEmail !== "string") {
    return NextResponse.json({ error: "Email confirmation is required" }, { status: 400 })
  }
  if (body.confirmEmail.trim().toLowerCase() !== user.email.toLowerCase()) {
    return NextResponse.json(
      { error: "Typed email does not match your account email" },
      { status: 400 }
    )
  }

  const result = await deleteAccount({
    userId: user.id,
    email: user.email,
    ipAddress:
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip") ??
      null,
    userAgent: request.headers.get("user-agent") ?? null,
  })

  if (!result.ok) {
    return NextResponse.json({ error: result.error, rowsDeleted: result.rowsDeleted }, { status: result.status })
  }
  return NextResponse.json({ ok: true, rowsDeleted: result.rowsDeleted, auditId: result.auditId })
}
