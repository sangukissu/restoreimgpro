import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { getR2ObjectBuffer } from "@/lib/r2"
import { findHeads } from "@/lib/portrait-touch-up/gemini"
import { DAILY_TYPED_LIMIT } from "@/lib/portrait-touch-up/shared"
import {
  canTouchUp,
  dailyGeminiUses,
  findRoot,
  headsForPortrait,
  isOwnStagedUpload,
  loadPortrait,
  logChat,
} from "@/lib/portrait-touch-up/server"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Where the people are, so the customer can tap one instead of drawing.
 *   { portraitId }            the heads in a portrait (found once, then kept on the portrait)
 *   { portraitId, photoKey }  the heads in one of its photos, when the customer picked a photo of several people
 */
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })

  const body = await req.json().catch(() => null)
  const portraitId = body?.portraitId
  if (typeof portraitId !== "string" || !UUID.test(portraitId)) return NextResponse.json({ error: "Invalid portrait" }, { status: 400 })

  try {
    const portrait = await loadPortrait(user.id, portraitId)
    if (!canTouchUp(portrait)) return NextResponse.json({ error: "This portrait can't be touched up" }, { status: 404 })

    const photoKey = body?.photoKey
    if (photoKey === undefined || photoKey === null) {
      return NextResponse.json({ heads: await headsForPortrait(portrait) })
    }

    const root = await findRoot(user.id, portrait)
    const ownPhoto = (typeof photoKey === "string" && (root.input_keys ?? []).includes(photoKey)) || isOwnStagedUpload(photoKey, user.id)
    if (!ownPhoto) return NextResponse.json({ error: "Photo not found" }, { status: 404 })
    if ((await dailyGeminiUses(user.id)) >= DAILY_TYPED_LIMIT) return NextResponse.json({ heads: null, limited: true })
    const { body: bytes, contentType } = await getR2ObjectBuffer(photoKey as string)
    const heads = await findHeads(new Uint8Array(bytes), contentType)
    await logChat(user.id, root.id, [{ by: "system", step: "photo_heads", data: { gemini: true, found: heads?.length ?? 0 } }])
    return NextResponse.json({ heads })
  } catch (err) {
    console.error("[touch-up] finding heads failed", err)
    return NextResponse.json({ heads: null })
  }
}
