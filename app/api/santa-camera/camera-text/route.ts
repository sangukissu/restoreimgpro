import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { validateOwnedTempSantaKey } from "@/lib/restore-helpers"
import { copyR2Object, deleteR2Object, getR2ObjectSize } from "@/lib/r2"
import { SANTA_CAMERA_TEXT_SUFFIX, SANTA_ROW_COLUMNS, SANTA_TABLE, toClip, type SantaRow } from "@/lib/santa-camera-jobs"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const MAX_BYTES = 60 * 1024 * 1024

/**
 * The browser burned the camera text into a finished clip and uploaded that MP4 (to the temp folder). This makes it
 * the clip's video and deletes the copy without the text. Only for the customer's own finished clip, once.
 */
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })

  const body = await req.json().catch(() => ({}))
  const id = typeof body?.id === "string" ? body.id : ""
  const key = typeof body?.key === "string" ? body.key : ""
  if (!UUID.test(id) || !validateOwnedTempSantaKey(key, user.id) || !key.endsWith(".mp4")) {
    return NextResponse.json({ error: "Invalid clip" }, { status: 400 })
  }

  const { data: row } = await supabaseAdmin
    .from(SANTA_TABLE)
    .select(SANTA_ROW_COLUMNS)
    .eq("id", id)
    .eq("user_id", user.id)
    .eq("status", "completed")
    .is("deleted_by_customer_at", null)
    .maybeSingle()
  const current = (row as SantaRow | null)?.result_gif_url
  if (!row || !current) return NextResponse.json({ error: "Clip not found" }, { status: 404 })
  if (current.endsWith(SANTA_CAMERA_TEXT_SUFFIX)) {
    await deleteR2Object(key).catch(() => {})
    return NextResponse.json({ clip: toClip(row as SantaRow) })
  }

  const size = await getR2ObjectSize(key)
  if (!size || size > MAX_BYTES) return NextResponse.json({ error: "The upload didn't arrive" }, { status: 400 })

  const finalKey = `videos/${user.id}/${Date.now()}-santa-camera-${id.slice(0, 8)}${SANTA_CAMERA_TEXT_SUFFIX}`
  await copyR2Object(key, finalKey, "video/mp4")
  const { data: updated } = await supabaseAdmin
    .from(SANTA_TABLE)
    .update({ result_gif_url: finalKey })
    .eq("id", id)
    .eq("result_gif_url", current)
    .select(SANTA_ROW_COLUMNS)
  await deleteR2Object(key).catch(() => {})
  if (!updated?.length) {
    // Saved from another tab at the same moment: keep theirs.
    await deleteR2Object(finalKey).catch(() => {})
    const { data: latest } = await supabaseAdmin.from(SANTA_TABLE).select(SANTA_ROW_COLUMNS).eq("id", id).maybeSingle()
    return NextResponse.json({ clip: latest ? toClip(latest as SantaRow) : null })
  }
  await deleteR2Object(current).catch(() => {})
  return NextResponse.json({ clip: toClip(updated[0] as SantaRow) })
}
