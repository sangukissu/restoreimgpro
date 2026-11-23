import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { logError } from "@/lib/error-handling"
import { checkVideoWithFal, type VideoJob } from "@/lib/video-jobs"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const generationId = searchParams.get('id')

    if (!generationId) {
      return NextResponse.json({ error: "Generation ID is required" }, { status: 400 })
    }

    const supabase = await createClient()

    // Get the generation record
    const fetchGeneration = () =>
      supabase.from("video_generations").select("*").eq("id", generationId).single()
    let { data: generation, error: fetchError } = await fetchGeneration()

    if (fetchError || !generation) {
      return NextResponse.json({ error: "Generation not found" }, { status: 404 })
    }

    // If fal's webhook never arrived, ask fal directly and finish the job from its answer.
    try {
      if (await checkVideoWithFal(generation as VideoJob)) {
        const refreshed = await fetchGeneration()
        if (refreshed.data) generation = refreshed.data
      }
    } catch (error) {
      logError(error instanceof Error ? error : new Error(String(error)), { context: "Video status fal check", generationId })
    }

    // If already completed, return the result
    if (generation.status === "completed") {
      return NextResponse.json({
        id: generationId,
        status: "completed",
        videoUrl: generation.video_url,
        falVideoId: generation.fal_video_id
      })
    }

    // If failed, return error
    if (generation.status === "failed") {
      return NextResponse.json({
        id: generationId,
        status: "failed",
        error: generation.error_message || "Video generation failed"
      })
    }

    if (!generation.fal_video_id) {
      return NextResponse.json({
        id: generationId,
        status: "uploading",
        message: "Preparing video generation..."
      })
    }

    return NextResponse.json({
      id: generationId,
      status: generation.status,
      videoUrl: generation.video_url,
      falVideoId: generation.fal_video_id,
      message: "Still generating."
    })

  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { context: 'Status endpoint error' })
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
