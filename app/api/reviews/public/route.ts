import { NextResponse } from "next/server"
import { listPublicReviews } from "@/lib/reviews-server"

/**
 * Approved reviews for the marketing pages. Fetched in the browser, not at build time: Cloudflare's build
 * machine has no database secrets, and an approval should show without a deploy. Cached for 10 minutes.
 */
export async function GET() {
  try {
    const reviews = await listPublicReviews()
    return NextResponse.json({ reviews }, { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" } })
  } catch (error) {
    console.error("[reviews] public list failed:", error)
    return NextResponse.json({ reviews: [] }, { headers: { "Cache-Control": "public, s-maxage=60" } })
  }
}
