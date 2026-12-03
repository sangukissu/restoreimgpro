import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { PORTRAIT_TABLE, failPortrait, finishPortrait } from "@/lib/family-portrait-jobs"

/**
 * fal calls this when a family portrait finishes. Only acted on when the request id matches the one stored for that
 * portrait, so a made-up call can't finish or fail someone's portrait.
 */
export async function POST(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

  const body = await req.json().catch(() => null)
  const requestId = typeof body?.request_id === "string" ? body.request_id : ""
  const status = body?.status
  if (!requestId || (status !== "OK" && status !== "ERROR")) {
    return NextResponse.json({ error: "Invalid webhook" }, { status: 400 })
  }

  const { data: row } = await supabaseAdmin.from(PORTRAIT_TABLE).select("id, fal_request_id").eq("id", id).maybeSingle()
  if (!row || row.fal_request_id !== requestId) return NextResponse.json({ error: "Unknown portrait" }, { status: 404 })

  try {
    const payloadError = body?.payload_error
    if (status === "ERROR" || payloadError) {
      const detail = body?.error ?? payloadError ?? body?.payload?.detail
      const message = typeof detail === "string" ? detail : JSON.stringify(detail ?? "Generation failed")
      await failPortrait(id, message)
    } else {
      await finishPortrait(id, requestId, body?.payload)
    }
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[family-portrait] webhook failed", id, err)
    // A 500 makes fal retry later.
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
