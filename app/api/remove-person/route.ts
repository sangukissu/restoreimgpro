import { NextRequest, NextResponse } from "next/server"
import { fal } from "@fal-ai/client"
import mime from "mime"
import { createClient } from "@/utils/supabase/server"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { uploadImageToR2 } from "@/lib/r2"
import { uploadR2ObjectToFal, validateOwnedTempRemovePersonKey } from "@/lib/restore-helpers"
import { keepUpload } from "@/lib/media-retention"
import { changeCredits, recordFailedGeneration } from "@/lib/credits"

fal.config({
  credentials: process.env.FAL_KEY,
})

const REMOVE_PERSON_MODEL = "openai/gpt-image-2.6/sunburst/edit" as const
const aspectRatios = ["1:1", "4:3", "3:4", "16:9", "auto"] as const

function cleanInstruction(value: unknown) {
  if (typeof value !== "string") return ""
  return value.trim().replace(/[<>]/g, "").slice(0, 240)
}

function buildPrompt(instruction: string) {
  const intro =
    "Edit the input image using the provided mask (white marks the region to remove and inpaint; black marks regions to keep untouched) as a precise local selection guide for object removal/inpainting."
  const userNote = instruction ? `User note: ${instruction}` : null
  const rules = `Remove only the real-world object, person, or area directly covered by the white masked region. Do not infer a nearby person, face, body, or large object as the target unless the mask clearly covers that subject. If the mask is on a small object next to a person, remove only that small object and preserve the person completely.

Critical preservation rules:
- Keep the original photo's framing, aspect ratio, crop, border, grain, blur, damage, exposure, contrast, color temperature, sepia/black-and-white tone, and overall aged-photo look unchanged.
- Do not restore, enhance, recolor, colorize, beautify, sharpen, denoise, zoom, crop, reframe, or stylize the image.
- Copy every unmasked person, face, body, object, background detail, shadow, texture, and edge exactly as much as possible, except for tiny contact/occlusion areas along the mask boundary that must be completed after the masked target is removed.
- Only synthesize pixels needed to replace the masked subject/area and the small newly exposed contact area, using nearby body, clothing, background texture, lighting, perspective, and shadows.

Contact/occlusion repair rules:
- If the removed target was touching, covering, held by, or overlapping an unmasked person or object, reconstruct the newly exposed part of that unmasked person or object only where the target was removed.
- Complete interrupted hands, fingers, arms, sleeves, clothing folds, shadows, and nearby background surfaces so they look continuous, anatomically plausible, and natural after the masked target is gone.
- Keep this repair conservative: do not change an unmasked person's identity, face, expression, pose, body shape, clothing style, or unrelated areas.

- Do not leave halos, smears, repeated texture artifacts, ghost silhouettes, cutout edges, or color stains.

Output one photorealistic image with only the masked target removed and everything else preserved.`

  return [intro, userNote, rules].filter(Boolean).join("\n\n")
}
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    if (!process.env.FAL_KEY) {
      return NextResponse.json({ error: "Fal AI API key not configured" }, { status: 500 })
    }

    const { data: userProfile, error: profileError } = await supabase
      .from("user_profiles")
      .select("credits")
      .eq("user_id", user.id)
      .single()

    if (profileError) {
      return NextResponse.json({ error: "Failed to check credits" }, { status: 500 })
    }

    if (!userProfile || (userProfile.credits ?? 0) < 2) {
      return NextResponse.json(
        { error: "Insufficient credits", code: "INSUFFICIENT_CREDITS", requiresPayment: true },
        { status: 402 },
      )
    }

    const body = await req.json().catch(() => ({}))
    const photoKey = typeof body?.photo === "string" ? body.photo : ""
    const maskKey = typeof body?.mask === "string" ? body.mask : ""
    const aspectRatio = aspectRatios.includes(body?.aspect_ratio) ? body.aspect_ratio : "auto"
    const instruction = cleanInstruction(body?.instruction)

    if (!validateOwnedTempRemovePersonKey(photoKey, user.id) || !validateOwnedTempRemovePersonKey(maskKey, user.id) || photoKey === maskKey) {
      return NextResponse.json({ error: "Invalid photo or mask key" }, { status: 400 })
    }

    // Both uploads are kept 30 days so a problem with the result can be looked into.
    const [keptPhoto, keptMask] = await Promise.all([
      keepUpload(photoKey, user.id),
      keepUpload(maskKey, user.id),
    ])
    const inputKeys = [keptPhoto, keptMask].filter((key): key is string => Boolean(key))

    let photoFalUrl: string
    let maskFalUrl: string
    try {
      ;[photoFalUrl, maskFalUrl] = await Promise.all([
        uploadR2ObjectToFal(photoKey),
        uploadR2ObjectToFal(maskKey),
      ])
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Failed to prepare photo and mask" },
        { status: 400 },
      )
    }

    const recordFailure = (reason: string) =>
      recordFailedGeneration("remove_person_generations", user.id, reason, { instruction: instruction || null, aspect_ratio: aspectRatio, input_keys: inputKeys })

    let falOutput: any
    try {
      const result = await fal.subscribe(REMOVE_PERSON_MODEL, {
        input: {
          prompt: buildPrompt(instruction),
          image_urls: [photoFalUrl],
          mask_url: maskFalUrl,
          background: "opaque",
          quality: "medium",
          reasoning_effort: "medium",
          num_images: 1,
          output_format: "png",
          enable_safety_checker: true,
        },
        logs: true,
        onQueueUpdate: () => {},
      })
      falOutput = result.data
    } catch (falError: any) {
      const message = falError?.message || "Fal generation failed"
      const status = typeof falError?.status === "number" ? falError.status : undefined
      const lowered = message.toLowerCase()
      await recordFailure(message)
      if (
        status === 422 ||
        lowered.includes("content_policy") ||
        lowered.includes("safety") ||
        lowered.includes("moderation") ||
        lowered.includes("no_media_generated")
      ) {
        return NextResponse.json(
          { error: "This photo could not be processed by our safety filter. Please try a different photo or adjust the mask." },
          { status: 422 },
        )
      }
      if (message.includes("authentication") || message.includes("401")) {
        return NextResponse.json({ error: "Authentication failed with generation service." }, { status: 401 })
      }
      if (message.includes("rate limit") || message.includes("429")) {
        return NextResponse.json({ error: "Rate limit exceeded. Please try again later." }, { status: 429 })
      }
      if (message.includes("timeout") || message.includes("408")) {
        return NextResponse.json({ error: "Request timeout. Please try again." }, { status: 408 })
      }
      if (message.includes("model not found") || message.includes("404")) {
        return NextResponse.json({ error: "Generation model not available." }, { status: 503 })
      }
      return NextResponse.json({ error: "Generation service temporarily unavailable. Please try again." }, { status: 503 })
    }

    const generatedImageUrl = falOutput?.images?.[0]?.url
    if (!generatedImageUrl || typeof generatedImageUrl !== "string") {
      await recordFailure("No image returned from generation service")
      return NextResponse.json({ error: "No image returned from generation service" }, { status: 502 })
    }

    const imageResp = await fetch(generatedImageUrl)
    if (!imageResp.ok) {
      await recordFailure(`Failed to download generated image (${imageResp.status})`)
      return NextResponse.json({ error: "Failed to download generated image" }, { status: 502 })
    }

    const imageBuffer = Buffer.from(await imageResp.arrayBuffer())
    const contentType = imageResp.headers.get("content-type") || "image/png"
    const randomId = Math.random().toString(36).substring(2, 10)
    const extension = mime.getExtension(contentType) || "png"
    const fileName = `remove-person-${randomId}.${extension}`
    const finalImageKey = await uploadImageToR2(imageBuffer, fileName, user.id, contentType)

    const { data: rows, error: insertError } = await supabase
      .from("remove_person_generations")
      .insert({
        user_id: user.id,
        result_image_url: finalImageKey,
        instruction: instruction || null,
        aspect_ratio: aspectRatio,
        input_keys: inputKeys,
        status: "completed",
      })
      .select("id")

    if (insertError) {
      console.error("Remove person generation insert failed:", insertError)
    }

    const creditsRemaining = (await changeCredits(user.id, -2)) ?? (userProfile.credits ?? 0) - 2

    return NextResponse.json({
      imageUrl: `/api/image-proxy?key=${encodeURIComponent(finalImageKey)}`,
      generationId: rows?.[0]?.id || null,
      saveWarning: insertError ? "Generated image was returned, but history save failed. Check server logs." : null,
      creditsRemaining,
      success: true,
      creditsDeducted: 2,
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to remove object from photo" },
      { status: 500 },
    )
  }
}