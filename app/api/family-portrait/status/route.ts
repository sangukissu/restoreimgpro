import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { PORTRAIT_ROW_COLUMNS, PORTRAIT_TABLE, checkPortrait, toPortraitStatus, type PortraitRow } from "@/lib/family-portrait-jobs"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** One of the customer's portraits (?id=), for the page and My Media to wait on. A running one is checked with fal. */
export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })

  const id = req.nextUrl.searchParams.get("id")
  if (!id || !UUID.test(id)) return NextResponse.json({ error: "Invalid portrait" }, { status: 400 })

  const load = async () => {
    const { data, error } = await supabaseAdmin
      .from(PORTRAIT_TABLE)
      .select(PORTRAIT_ROW_COLUMNS)
      .eq("id", id)
      .eq("user_id", user.id)
      .is("deleted_by_customer_at", null)
      .maybeSingle()
    if (error) throw new Error(error.message)
    return data as PortraitRow | null
  }

  try {
    let row = await load()
    if (!row) return NextResponse.json({ error: "Portrait not found" }, { status: 404 })
    if (row.status === "processing") {
      await checkPortrait(row)
      row = (await load()) ?? row
    }
    const { data: profile } = await supabase.from("user_profiles").select("credits").eq("user_id", user.id).single()
    return NextResponse.json({ portrait: toPortraitStatus(row), credits: profile?.credits ?? null })
  } catch (err) {
    console.error("[family-portrait] status failed", id, err)
    return NextResponse.json({ error: "Could not load your portrait" }, { status: 500 })
  }
}
