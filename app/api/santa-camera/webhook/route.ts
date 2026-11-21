import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { SANTA_TABLE, completeSantaStep, failSantaClip } from "@/lib/santa-camera-jobs"

/**
 * fal calls this when a Santa Camera clip finishes. Only acted on when the request id matches the one we stored
 * for that clip, so a made-up call can't finish or fail someone's clip.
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

  const { data: row } = await supabaseAdmin.from(SANTA_TABLE).select("id, fal_request_id").eq("id", id).maybeSingle()
  if (!row || row.fal_request_id !== requestId) return NextResponse.json({ error: "Unknown clip" }, { status: 404 })

  try {
    const payloadError = body?.payload_error
    if (status === "ERROR" || payloadError) {
      const detail = body?.error ?? payloadError ?? body?.payload?.detail
      const message = typeof detail === "string" ? detail : JSON.stringify(detail ?? "Generation failed")
      await failSantaClip(id, message)
    } else {
      // After the still this starts the video (with this same webhook); after the video it finishes the clip.
      await completeSantaStep(id, requestId, body?.payload)
    }
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[santa-camera] webhook failed", id, err)
    // A 500 makes fal retry later.
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
