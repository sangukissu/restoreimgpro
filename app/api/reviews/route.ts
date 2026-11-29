import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { closeReviewMessage, getStanding, qualifies } from "@/lib/reviews-server"
import {
  MAX_REVIEW_COUNTRY_LENGTH,
  MAX_REVIEW_LENGTH,
  MAX_REVIEW_NAME_LENGTH,
  MIN_REVIEW_LENGTH,
  cleanReviewText,
  type ReviewSource,
} from "@/lib/reviews"

/** A customer sends their review. It waits for the admin; nothing reaches the site from here. */
export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 })

  const body = await request.json().catch(() => null)
  const text = cleanReviewText(body?.body, MAX_REVIEW_LENGTH)
  const name = cleanReviewText(body?.displayName, MAX_REVIEW_NAME_LENGTH).replace(/\n/g, " ")
  const country = cleanReviewText(body?.country, MAX_REVIEW_COUNTRY_LENGTH).replace(/\n/g, " ")
  const showWords = body?.showWords === true
  const showName = body?.showName === true
  const source: ReviewSource = body?.source === "thumbs_up" ? "thumbs_up" : "message"

  if (text.length < MIN_REVIEW_LENGTH) return NextResponse.json({ error: "Write a sentence or two first." }, { status: 400 })
  if (showName && !name) return NextResponse.json({ error: "Add the name to show, or untick it." }, { status: 400 })

  // The rules are checked again here: someone whose results went wrong since the ask isn't asked to finish.
  const standing = await getStanding(user.id)
  if (!qualifies(standing)) {
    return NextResponse.json({ error: "Thanks for wanting to help. We can't take a review from this account right now." }, { status: 403 })
  }

  const { error } = await supabaseAdmin.from("customer_reviews").insert({
    user_id: user.id,
    body: text,
    display_name: name || null,
    country: country || null,
    show_words: showWords,
    show_name: showName,
    source,
  })
  if (error) {
    if (error.code === "23505") return NextResponse.json({ ok: true, already: true })
    console.error("[reviews] insert failed:", error)
    return NextResponse.json({ error: "That didn't send. Please try again." }, { status: 500 })
  }

  await closeReviewMessage(user.id).catch((err) => console.error("[reviews] close message failed:", err))
  return NextResponse.json({ ok: true })
}
