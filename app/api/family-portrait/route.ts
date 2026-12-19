import { NextRequest, NextResponse } from 'next/server'
import { fal } from '@fal-ai/client'
import mime from 'mime'
import { createClient } from '@/utils/supabase/server'
import { supabaseAdmin } from '@/utils/supabase/admin'
import { getR2SignedUrl, deleteR2Object } from '@/lib/r2'
import { keepUpload } from '@/lib/media-retention'
import { buildAdvancedFamilyPortraitPrompt } from '@/lib/family-portrait/prompt-builder'
import type { ClothingMode } from '@/lib/family-portrait/themes'
import { MAX_PORTRAIT_SUBJECTS, getThemeById } from '@/lib/family-portrait/themes'
import { TOO_MANY_PEOPLE_CODE, countPeopleInPhoto, describePortraitPhotos, fetchAndCompressImage, tooManyPeopleMessage } from '@/lib/photo-people-check'
import { castTotals, parseCast } from '@/lib/family-portrait/cast'
import { LARGE_GROUP_FROM, isPortraitAspectRatio, renderSettings, type PortraitAspectRatio } from '@/lib/family-portrait/render'
import { parseSkinTone } from '@/lib/family-portrait/colour-balance'
import { PORTRAIT_COST, beginPortrait } from '@/lib/family-portrait-jobs'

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

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    // Check user credits (charged when the render starts, in beginPortrait)
    const { data: userProfile, error: profileError } = await supabase
      .from('user_profiles')
      .select('credits')
      .eq('user_id', user.id)
      .single()

    if (profileError) {
      return NextResponse.json({ error: 'Failed to check credits' }, { status: 500 })
    }

    if (!userProfile || (userProfile.credits ?? 0) < PORTRAIT_COST) {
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
    let rawSkinTone: unknown = null
    // The customer ticked that a group past BEST_LIKENESS_MAX comes out less like the photos; kept as a record.
    let largeGroupAgreed = false

    if (contentType.includes('application/json')) {
      const body = await req.json()
      images = Array.isArray(body?.images) ? body.images.slice(0, 8) : []
      rawCast = body?.cast ?? null
      rawSkinTone = body?.skinTone ?? null
      largeGroupAgreed = body?.largeGroupAgreed === true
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
    let aspectRatio: PortraitAspectRatio = requestedAspectRatio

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
    // The kept upload behind each image, in Image order (null for one that wasn't kept), for a touch-up's "remake".
    const keptPerImage: (string | null)[] = []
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
        keptPerImage[uploadedUrls.length] = kept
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

    // A person small in their photo arrives as a closer view in place of the photo (lib/family-portrait/close-up),
    // so every person is one image. A page opened before 29 Nov 2026 may still send close-ups as extras: they are
    // ignored, never sent, since each image costs and the full photo already shows that person.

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

    // 5 or more always get the biggest landscape canvas, whatever shape the page sent (an old page could send 4:3).
    if (Math.max(personCount + petCount, subjectsInPhotos) >= LARGE_GROUP_FROM) aspectRatio = '16:9'

    // The prompt names every reference photo by number and says who is in it (Image 1..N).
    const prompt = buildAdvancedFamilyPortraitPrompt({
      themeId,
      personCount: personCount > 0 ? personCount : Math.max(1, uploadedUrls.length),
      petCount,
      aspectRatio,
      clothingMode,
      imageCount: uploadedUrls.length,
      cast,
    })
    const render = renderSettings(personCount + petCount, aspectRatio)
    const falInput = {
      prompt,
      image_urls: uploadedUrls,
      num_images: 1,
      output_format: 'png',
      // Groups of 5 or more: about 2.4 MP at high quality, so every face keeps enough pixels for a likeness.
      quality: render.quality,
      // Plans the group layout before rendering; helps place up to 8 people without dropping or merging anyone.
      reasoning_effort: 'high',
      image_size: render.image_size,
    }

    // Rendered in the background (lib/family-portrait-jobs): this answers as soon as the render is queued, and fal's
    // webhook saves the portrait even if the customer's connection drops. The page then waits on
    // /api/family-portrait/status, and so does My Media.
    const started = await beginPortrait({
      userId: user.id,
      aspectRatio,
      inputImageCount: images.length,
      inputKeys,
      finishOptions: { themeId, skinTone: parseSkinTone(rawSkinTone), ...(largeGroupAgreed ? { largeGroupAgreed: true as const } : {}) },
      input: falInput,
      // The exact render, so a touch-up can remake the whole portrait from the same photos (lib/portrait-touch-up).
      columns: {
        render_input: {
          ...falInput,
          image_urls: undefined,
          inputKeys: uploadedUrls.map((_, i) => keptPerImage[i] ?? null),
          cast,
        },
      },
    })
    if (!started.ok) {
      return NextResponse.json({ error: started.error, creditsRemaining: started.creditsRemaining }, { status: started.status })
    }
    return NextResponse.json(
      { portrait: started.portrait, creditsRemaining: started.creditsRemaining, creditsDeducted: PORTRAIT_COST },
      { status: 202 }
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
