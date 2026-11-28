import { NextRequest, NextResponse } from 'next/server'
import { fal } from '@fal-ai/client'
import mime from 'mime'
import { createClient } from '@/utils/supabase/server'
import { supabaseAdmin } from '@/utils/supabase/admin'
import { getR2SignedUrl, deleteR2Object, uploadImageToR2 } from '@/lib/r2'
import { keepUpload } from '@/lib/media-retention'
import { buildAdvancedFamilyPortraitPrompt } from '@/lib/family-portrait/prompt-builder'
import type { ClothingMode } from '@/lib/family-portrait/themes'
import { MAX_PORTRAIT_SUBJECTS, getThemeById } from '@/lib/family-portrait/themes'
import { TOO_MANY_PEOPLE_CODE, countPeopleInPhoto, describePortraitPhotos, fetchAndCompressImage, tooManyPeopleMessage } from '@/lib/photo-people-check'
import { castTotals, parseCast } from '@/lib/family-portrait/cast'
import { isPortraitAspectRatio, renderSettings } from '@/lib/family-portrait/render'
import { changeCredits, recordFailedGeneration } from '@/lib/credits'

// Configure Fal AI client
fal.config({
  credentials: process.env.FAL_KEY,
})

// Fallback legacy background style mapping
const legacyBackgroundToThemeMap: Record<string, string> = {
  black: 'studio-matte-black',
  gray: 'studio-neutral-gray',
  beige: 'studio-warm-beige',
  gradient: 'studio-gradient',
  brown: 'studio-dark-brown',
  bokeh: 'studio-bokeh',
}

const FAMILY_PORTRAIT_MODEL = 'openai/gpt-image-2.6/sunburst/edit' as const

/**
 * Face close-ups the browser cropped (see lib/family-portrait/close-up.ts): one entry per photo, a storage key or
 * null. Only the customer's own fresh uploads are accepted. Anything malformed means no close-ups, never an error:
 * the portrait still works from the photos alone.
 */
function parseCloseUps(raw: unknown, photoCount: number, userId: string): (string | null)[] {
  const none = new Array<string | null>(photoCount).fill(null)
  if (!Array.isArray(raw) || raw.length !== photoCount) return none
  const own = (key: unknown): key is string =>
    typeof key === 'string' && key.startsWith('temp/') && key.includes(`/${userId}/`) && !key.includes('..')
  return raw.every((key) => key === null || own(key)) ? (raw as (string | null)[]) : none
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    // Check user credits (requires 2 credits)
    const { data: userProfile, error: profileError } = await supabase
      .from('user_profiles')
      .select('credits')
      .eq('user_id', user.id)
      .single()

    if (profileError) {
      return NextResponse.json({ error: 'Failed to check credits' }, { status: 500 })
    }

    if (!userProfile || (userProfile.credits ?? 0) < 2) {
      return NextResponse.json({
        error: 'Insufficient credits',
        code: 'INSUFFICIENT_CREDITS',
        requiresPayment: true,
      }, { status: 402 })
    }

    // Parse request body robustly: support JSON, formdata, and x-www-form-urlencoded
    const contentType = req.headers.get('content-type') || ''
    let images: Array<string | File> = []
    let requestedAspectRatio: unknown = '4:3'
    let themeId: string = 'studio-matte-black'
    let personCount: number = 0
    let petCount: number = 0
    let clothingMode: ClothingMode = 'preserve'
    let rawCast: unknown = null
    let rawCloseUps: unknown = null

    if (contentType.includes('application/json')) {
      const body = await req.json()
      images = Array.isArray(body?.images) ? body.images.slice(0, 8) : []
      rawCast = body?.cast ?? null
      rawCloseUps = body?.closeUps ?? null
      requestedAspectRatio = body?.aspectRatio || requestedAspectRatio
      themeId = body?.themeId || (body?.backgroundStyle ? legacyBackgroundToThemeMap[body.backgroundStyle] : themeId)
      personCount = typeof body?.personCount === 'number' && body.personCount > 0 ? body.personCount : images.length
      petCount = typeof body?.petCount === 'number' && body.petCount >= 0 ? body.petCount : 0
      clothingMode = body?.clothingMode === 'restyle' ? 'restyle' : (body?.clothingMode === 'preserve' ? 'preserve' : getThemeById(themeId).defaultClothingMode)
    } else if (contentType.includes('application/x-www-form-urlencoded')) {
      const raw = await req.text()
      const params = new URLSearchParams(raw)
      const imgParams = params.getAll('images')
      images = imgParams.slice(0, 8)
      requestedAspectRatio = params.get('aspectRatio') || requestedAspectRatio
      themeId = params.get('themeId') || (params.get('backgroundStyle') ? legacyBackgroundToThemeMap[params.get('backgroundStyle')!] : themeId)
      personCount = params.get('personCount') ? parseInt(params.get('personCount')!, 10) : images.length
      petCount = params.get('petCount') ? parseInt(params.get('petCount')!, 10) : 0
    } else if (contentType.includes('multipart/form-data')) {
      const form = await req.formData()
      const imgEntries = form.getAll('images')
      images = imgEntries.slice(0, 8) as Array<string | File>
      requestedAspectRatio = form.get('aspectRatio') || requestedAspectRatio
      themeId = (form.get('themeId') as string) || themeId
      personCount = form.get('personCount') ? parseInt(form.get('personCount') as string, 10) : images.length
      petCount = form.get('petCount') ? parseInt(form.get('petCount') as string, 10) : 0
    } else {
      try {
        const raw = await req.text()
        const body = JSON.parse(raw)
        images = Array.isArray(body?.images) ? body.images.slice(0, 8) : []
        requestedAspectRatio = body?.aspectRatio || requestedAspectRatio
        themeId = body?.themeId || themeId
        personCount = typeof body?.personCount === 'number' && body.personCount > 0 ? body.personCount : images.length
        petCount = typeof body?.petCount === 'number' && body.petCount >= 0 ? body.petCount : 0
      } catch {
        return NextResponse.json({
          error: 'Unsupported payload format. Send JSON (Content-Type: application/json).',
        }, { status: 415 })
      }
    }

    if (images.length === 0) {
      return NextResponse.json({ error: 'Provide at least 1 image for synthesis.' }, { status: 400 })
    }

    if (!isPortraitAspectRatio(requestedAspectRatio)) {
      return NextResponse.json({
        error: 'Unsupported aspect ratio. Choose 1:1, 3:4, 4:3, or 16:9.',
      }, { status: 400 })
    }
    const aspectRatio = requestedAspectRatio

    if (!Number.isInteger(personCount) || personCount < 1 || personCount > MAX_PORTRAIT_SUBJECTS) {
      return NextResponse.json({ error: `Person count must be an integer from 1 to ${MAX_PORTRAIT_SUBJECTS}.` }, { status: 400 })
    }
    if (!Number.isInteger(petCount) || petCount < 0 || petCount > 5) {
      return NextResponse.json({ error: 'Pet count must be an integer from 0 to 5.' }, { status: 400 })
    }
    if (personCount + petCount > MAX_PORTRAIT_SUBJECTS) {
      return NextResponse.json(
        { error: `A portrait can include up to ${MAX_PORTRAIT_SUBJECTS} people and pets in total.` },
        { status: 400 }
      )
    }

    if (!process.env.FAL_KEY) {
      return NextResponse.json({ error: 'Fal AI API key not configured' }, { status: 500 })
    }

    // The uploads, kept 30 days so a problem with the portrait can be looked into.
    const inputKeys: string[] = []
    /** Sends one input to Fal storage for a stable URL; an R2 upload is kept for 30 days, then its temp copy deleted. */
    const toFal = async (img: string | File): Promise<string> => {
      if (typeof img !== 'string') {
        const fileLike: any = img
        const blob = new Blob([await fileLike.arrayBuffer()], { type: fileLike.type || 'image/png' })
        return fal.storage.upload(blob)
      }
      if (img.startsWith('data:')) {
        const [meta, b64] = img.split(',')
        const mimeType = meta.substring(5, meta.indexOf(';')) || 'image/png'
        return fal.storage.upload(new Blob([Buffer.from(b64, 'base64')], { type: mimeType }))
      }
      // An R2 key or a standard URL
      const tempKey = img.startsWith('http') ? null : img
      const fetchUrl = tempKey ? await getR2SignedUrl(tempKey) : img
      const resp = await fetch(fetchUrl)
      if (!resp.ok) {
        throw new Error(`Failed to fetch image: ${resp.status}`)
      }
      const contentType = resp.headers.get('content-type') || mime.getType(fetchUrl) || 'image/png'
      const url = await fal.storage.upload(new Blob([await resp.arrayBuffer()], { type: contentType }))
      if (tempKey) {
        const kept = await keepUpload(tempKey, user.id)
        if (kept) inputKeys.push(kept)
        try {
          await deleteR2Object(tempKey)
        } catch (cleanupErr) {
          console.warn(`[family-portrait] Failed to delete temp R2 object ${tempKey}:`, cleanupErr)
        }
      }
      return url
    }

    // Upload all input images to Fal storage to obtain stable URLs
    const uploadedUrls: string[] = []
    for (const img of images) {
      try {
        uploadedUrls.push(await toFal(img))
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Unknown image upload error'
        return NextResponse.json({ error: `Failed to prepare image: ${message}` }, { status: 400 })
      }
    }

    // Face close-ups go after the photos, in photo order. One that fails to arrive is skipped, not fatal.
    const closeUpUrls: string[] = []
    const closeUps = await Promise.all(
      parseCloseUps(rawCloseUps, uploadedUrls.length, user.id).map(async (key) => {
        if (!key) return null
        try {
          return await toFal(key)
        } catch (e) {
          console.warn('[family-portrait] skipped a face close-up:', e)
          return null
        }
      })
    )
    for (const url of closeUps) if (url) closeUpUrls.push(url)

    // Who is in each photo: the list the customer confirmed in "Who's in it", from the photo check or filled in by
    // hand when the check failed, so no Gemini call is needed here. Only an older page sends none; then look now,
    // and if that fails too, use the counts the page sent and generic photo lines.
    let cast = parseCast(rawCast, uploadedUrls.length)
    if (!cast) {
      const compressed = await Promise.all(uploadedUrls.map(fetchAndCompressImage)).catch(() => null)
      cast = compressed ? (await describePortraitPhotos(compressed)).photos : null
    }
    let subjectsInPhotos: number
    if (cast) {
      const totals = castTotals(cast)
      personCount = Math.max(1, totals.people)
      petCount = totals.pets
      subjectsInPhotos = personCount + petCount
    } else {
      const faces = await Promise.all(uploadedUrls.map(countPeopleInPhoto))
      subjectsInPhotos = faces.reduce<number>((sum, count) => sum + (count ?? 0), 0) + petCount
    }
    if (subjectsInPhotos > MAX_PORTRAIT_SUBJECTS) {
      return NextResponse.json(
        {
          error: tooManyPeopleMessage(subjectsInPhotos),
          code: TOO_MANY_PEOPLE_CODE,
          details: { count: subjectsInPhotos, limit: MAX_PORTRAIT_SUBJECTS },
        },
        { status: 422 }
      )
    }

    // The prompt names every reference photo by number and says who is in it (Image 1..N).
    const prompt = buildAdvancedFamilyPortraitPrompt({
      themeId,
      personCount: personCount > 0 ? personCount : Math.max(1, uploadedUrls.length),
      petCount,
      aspectRatio,
      clothingMode,
      imageCount: uploadedUrls.length,
      cast,
      closeUps: closeUps.map(Boolean),
    })
    const render = renderSettings(personCount + petCount, aspectRatio)

    const recordFailure = (reason: string) =>
      recordFailedGeneration('family_portraits', user.id, reason, { aspect_ratio: aspectRatio, input_image_count: images.length, input_keys: inputKeys })

    // Compose the uploaded identity references with GPT Image 2.6 Sunburst.
    let falOutput: any
    try {
      const result = await fal.subscribe(FAMILY_PORTRAIT_MODEL, {
        input: {
          prompt,
          image_urls: [...uploadedUrls, ...closeUpUrls],
          num_images: 1,
          output_format: 'png',
          // Groups of 5 or more: about 2.4 MP at high quality, so every face keeps enough pixels for a likeness.
          quality: render.quality,
          // Plans the group layout before rendering; helps place up to 8 people without dropping or merging anyone.
          reasoning_effort: 'high',
          image_size: render.image_size,
        },
        logs: true,
        onQueueUpdate: () => {},
      })
      falOutput = result.data
    } catch (falError: any) {
      const msg = falError?.message || 'Fal generation failed'
      await recordFailure(msg)
      if (msg.includes('authentication') || msg.includes('401')) {
        return NextResponse.json({ error: 'Authentication failed with generation service.' }, { status: 401 })
      }
      if (msg.includes('rate limit') || msg.includes('429')) {
        return NextResponse.json({ error: 'Rate limit exceeded. Please try again later.' }, { status: 429 })
      }
      if (msg.includes('timeout') || msg.includes('408')) {
        return NextResponse.json({ error: 'Request timeout. Please try again.' }, { status: 408 })
      }
      if (msg.includes('model not found') || msg.includes('404')) {
        return NextResponse.json({ error: 'Generation model not available.' }, { status: 503 })
      }
      return NextResponse.json({ error: 'Generation service temporarily unavailable. Please try again.' }, { status: 503 })
    }

    if (!falOutput || !falOutput.images || !Array.isArray(falOutput.images) || falOutput.images.length === 0) {
      await recordFailure('No image returned from generation service')
      return NextResponse.json({ error: 'No image returned from generation service' }, { status: 502 })
    }

    const generatedImageUrl: string = falOutput.images[0].url
    if (!generatedImageUrl || typeof generatedImageUrl !== 'string') {
      await recordFailure('Invalid generation response')
      return NextResponse.json({ error: 'Invalid generation response' }, { status: 502 })
    }

    let finalImageUrl: string
    let responseImageUrl: string
    try {
      const imageResp = await fetch(generatedImageUrl)
      if (!imageResp.ok) {
        throw new Error(`Failed to download image: ${imageResp.status}`)
      }
      const buf = Buffer.from(await imageResp.arrayBuffer())
      const contentType = imageResp.headers.get('content-type') || 'image/png'
      const randomId = Math.random().toString(36).substring(2, 10)
      const fileExtension = mime.getExtension(contentType) || 'png'
      const fileName = `family-portrait-${randomId}.${fileExtension}`

      finalImageUrl = await uploadImageToR2(buf, fileName, user.id, contentType)
      responseImageUrl = `/api/image-proxy?key=${encodeURIComponent(finalImageUrl)}`
    } catch (storageError) {
      finalImageUrl = generatedImageUrl
      responseImageUrl = generatedImageUrl
    }

    const { data: fpRows, error: insertError } = await supabase
      .from('family_portraits')
      .insert({
        user_id: user.id,
        composed_image_url: finalImageUrl,
        aspect_ratio: aspectRatio,
        input_image_count: images.length,
        input_keys: inputKeys,
        status: 'completed',
      })
      .select('id')
    const familyPortraitId = fpRows?.[0]?.id

    const remaining = (await changeCredits(user.id, -2)) ?? (userProfile.credits ?? 0) - 2

    return NextResponse.json({ imageUrl: responseImageUrl, familyPortraitId, creditsRemaining: remaining, success: true, creditsDeducted: 2 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
