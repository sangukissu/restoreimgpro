import { NextResponse, type NextRequest } from "next/server"
import sharp from "sharp"
import { getCurrentAdminUser } from "@/lib/admin"
import { recordAudit } from "@/lib/admin/audit"
import { isStoredKey } from "@/lib/admin/media"
import { getR2ObjectBuffer, getR2ObjectStream } from "@/lib/r2"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const NO_STORE = "private, no-store"

/**
 * Customer files for the signed-in admin only. Screen-sized copies are covered by the
 * reveal action that logged the view; a full-size open (open=1) is logged here.
 */
export async function GET(request: NextRequest) {
  const admin = await getCurrentAdminUser()
  if (!admin) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const key = request.nextUrl.searchParams.get("key") ?? ""
  if (!isStoredKey(key)) return NextResponse.json({ error: "Invalid key" }, { status: 400 })

  try {
    if (request.nextUrl.searchParams.get("open") === "1") {
      await recordAudit(admin.email ?? "", "photo.opened", null, { key })
    }

    const requested = Number(request.nextUrl.searchParams.get("width"))
    if (requested === 320 || requested === 640) {
      const { body } = await getR2ObjectBuffer(key)
      const resized = await sharp(body, { failOn: "none" })
        .rotate()
        .resize({ width: requested, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer()
      return new Response(new Uint8Array(resized), { headers: { "Content-Type": "image/webp", "Cache-Control": NO_STORE } })
    }

    const range = request.headers.get("range")
    const object = await getR2ObjectStream(key, range)
    const headers: Record<string, string> = { "Content-Type": object.contentType, "Cache-Control": NO_STORE, "Accept-Ranges": "bytes" }
    if (object.contentLength) headers["Content-Length"] = String(object.contentLength)
    if (object.contentRange) headers["Content-Range"] = object.contentRange
    return new Response(object.body as BodyInit, { status: object.contentRange ? 206 : 200, headers })
  } catch (err: unknown) {
    const notFound = (err as { name?: string })?.name === "NoSuchKey"
    if (!notFound) console.error("[admin/media] failed", err)
    return NextResponse.json({ error: notFound ? "File not found" : "Could not load file" }, { status: notFound ? 404 : 500 })
  }
}
