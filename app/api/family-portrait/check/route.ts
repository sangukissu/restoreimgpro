import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { supabaseAdmin } from '@/utils/supabase/admin'
import { compressImageBuffer, describePortraitPhotos } from '@/lib/photo-people-check'
import { FEATURE_CREDIT_COSTS } from '@/lib/pricing'

/**
 * "Who's in it" for the family portrait: one Gemini call over all the customer's photos.
 *
 * Only for signed-in customers who can afford a portrait, so browsing visitors never cost a call, and capped per
 * day so adding and removing photos can't run up calls. The browser sends small copies (about 768 px); the
 * full-size photos are uploaded later, when the portrait is generated.
 */

/** Room for a 40-second Gemini attempt plus a quick retry, so Vercel doesn't stop the function first. */
export const maxDuration = 60

const MAX_PHOTOS = 8
const MAX_PHOTO_BYTES = 1_500_000
const DAILY_CHECK_LIMIT = 30

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })

  const { data: profile, error: profileError } = await supabase
    .from('user_profiles')
    .select('credits')
    .eq('user_id', user.id)
    .single()
  if (profileError) return NextResponse.json({ error: 'Failed to check credits' }, { status: 500 })
  if ((profile?.credits ?? 0) < FEATURE_CREDIT_COSTS.familyPortrait.credits) {
    return NextResponse.json({ error: 'Credits needed', code: 'NEEDS_CREDITS' }, { status: 402 })
  }

  let images: unknown
  try {
    images = (await req.json())?.images
  } catch {
    return NextResponse.json({ error: 'Send JSON' }, { status: 400 })
  }
  if (!Array.isArray(images) || images.length === 0 || images.length > MAX_PHOTOS) {
    return NextResponse.json({ error: `Send 1 to ${MAX_PHOTOS} photos.` }, { status: 400 })
  }

  // Daily cap. Until the portrait_photo_checks table exists, the query fails and the cap is skipped.
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { count, error: capError } = await supabaseAdmin
    .from('portrait_photo_checks')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('created_at', since)
  if (capError) console.warn('[portrait-check] daily cap unavailable:', capError.message)
  else if ((count ?? 0) >= DAILY_CHECK_LIMIT) {
    return NextResponse.json({ error: 'Daily check limit reached', code: 'CHECK_LIMIT' }, { status: 429 })
  }

  let compressed
  try {
    compressed = await Promise.all(
      images.map(async (image) => {
        const match = typeof image === 'string' ? /^data:(image\/[a-z+.-]+);base64,(.+)$/i.exec(image) : null
        if (!match) throw new Error('not an image')
        const buffer = Buffer.from(match[2], 'base64')
        if (buffer.byteLength === 0 || buffer.byteLength > MAX_PHOTO_BYTES) throw new Error('image too large')
        return compressImageBuffer(buffer, match[1])
      })
    )
  } catch {
    return NextResponse.json({ error: 'One of the photos could not be read.' }, { status: 400 })
  }

  const { photos, failure } = await describePortraitPhotos(compressed)

  const { error: logError } = await supabaseAdmin
    .from('portrait_photo_checks')
    .insert({ user_id: user.id, photo_count: compressed.length, ok: Boolean(photos), failure: failure ?? null })
  if (logError && !capError) console.warn('[portrait-check] could not record check:', logError.message)

  // On failure the browser asks the customer who is in each photo instead of guessing.
  if (!photos) return NextResponse.json({ error: 'Check unavailable', code: 'CHECK_FAILED' }, { status: 503 })
  return NextResponse.json({ photos })
}
