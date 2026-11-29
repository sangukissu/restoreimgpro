import path from "node:path"
import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { copyR2Object } from "@/lib/r2"
import { claimThumbsUpAsk } from "@/lib/reviews-server"
import {
  FEEDBACK_REASONS,
  MAX_FEEDBACK_NOTE_LENGTH,
  OTHER_REASON,
  REVIEW_COPY_DAYS,
  cleanFeedbackText,
  isFeedbackTool,
  type FeedbackTool,
} from "@/lib/product-feedback"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Where each tool keeps its results. Never taken from the browser. */
const RESULT_SOURCES: Record<FeedbackTool, { table: string; column: string }> = {
  restore: { table: "image_restorations", column: "restored_image_url" },
  family_portrait: { table: "family_portraits", column: "composed_image_url" },
  add_person: { table: "add_person_generations", column: "composed_image_url" },
  remove_person: { table: "remove_person_generations", column: "result_image_url" },
  animate: { table: "video_generations", column: "video_url" },
}

async function keepCopyForReview(feedbackId: string, resultKey: unknown) {
  // Older results can be full URLs on another host; only files in R2 can be copied.
  if (typeof resultKey !== "string" || !resultKey || /^https?:\/\//.test(resultKey)) return
  const reviewKey = `feedback-review/${feedbackId}${path.extname(resultKey)}`
  try {
    await copyR2Object(resultKey, reviewKey)
    await supabaseAdmin
      .from("product_feedback")
      .update({
        review_key: reviewKey,
        review_expires_at: new Date(Date.now() + REVIEW_COPY_DAYS * 86_400_000).toISOString(),
      })
      .eq("id", feedbackId)
  } catch (error) {
    // The feedback itself is already saved.
    console.error("[generation-feedback] review copy failed", error)
  }
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => null)
  const tool = body?.tool
  const generationId = body?.generationId
  const verdict = body?.verdict
  if (!isFeedbackTool(tool) || typeof generationId !== "string" || !UUID.test(generationId)) {
    return NextResponse.json({ error: "Invalid feedback" }, { status: 400 })
  }
  if (verdict !== "like" && verdict !== "dislike") {
    return NextResponse.json({ error: "Invalid feedback" }, { status: 400 })
  }

  const note = verdict === "dislike" ? cleanFeedbackText(body?.note, MAX_FEEDBACK_NOTE_LENGTH) : ""
  const reason =
    verdict === "dislike" && FEEDBACK_REASONS[tool].some((option) => option.value === body?.reason)
      ? (body.reason as string)
      : null
  if (reason === OTHER_REASON && !note) {
    return NextResponse.json({ error: "Please tell us what went wrong" }, { status: 400 })
  }

  const source = RESULT_SOURCES[tool]
  const { data: generation, error: generationError } = await supabaseAdmin
    .from(source.table)
    .select(`id, status, ${source.column}`)
    .eq("id", generationId)
    .eq("user_id", user.id)
    .is("deleted_by_customer_at", null)
    .maybeSingle()
  if (generationError) return NextResponse.json({ error: "Could not save feedback" }, { status: 500 })
  if (!generation) return NextResponse.json({ error: "Result not found" }, { status: 404 })
  const result = generation as unknown as Record<string, unknown>
  if (result.status !== "completed") {
    return NextResponse.json({ error: "This result isn't finished" }, { status: 409 })
  }

  const { data, error } = await supabaseAdmin.rpc("record_generation_feedback", {
    p_user_id: user.id,
    p_tool: tool,
    p_generation_id: generationId,
    p_verdict: verdict,
    p_reason: reason,
    p_note: note || null,
  })
  if (error || !data) {
    console.error("[generation-feedback] save failed", error)
    return NextResponse.json({ error: "Could not save feedback" }, { status: 500 })
  }

  if (reason && body?.shareForReview === true) {
    await keepCopyForReview(data as string, result[source.column])
  }

  // A thumbs up is the happiest moment to ask for a review: the answer says whether to open the review box.
  let reviewAsk = false
  if (verdict === "like") {
    reviewAsk = await claimThumbsUpAsk(user.id).catch((err) => {
      console.error("[generation-feedback] review ask check failed", err)
      return false
    })
  }

  return NextResponse.json({ ok: true, reviewAsk })
}
