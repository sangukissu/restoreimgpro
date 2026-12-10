import { supabaseAdmin } from "@/utils/supabase/admin"
import { getR2ObjectBuffer, getR2ObjectStream } from "@/lib/r2"
import { parseHeadBox } from "@/lib/family-portrait/close-up"
import { PORTRAIT_TABLE } from "@/lib/family-portrait-jobs"
import { findHeads } from "./gemini"
import type { ChatEvent, FoundHead, SourcePhoto, TouchUpAttempt, TouchUpChoice, TouchUpState } from "./shared"

/** Server only: loading portraits, counting touch-ups and keeping the conversation for the touch-up page. */

export const TOUCH_UPS_TABLE = "portrait_touch_ups" as const
export const CHATS_TABLE = "portrait_touch_up_chats" as const

/** Photos are kept 30 days (lib/media-retention); portraits older than this are shown but can only use a new photo. */
const CHOICE_DAYS = 45
const MAX_CHAT_EVENTS = 300

export type TouchUpPortrait = {
  id: string
  user_id: string
  status: "processing" | "completed" | "failed"
  composed_image_url: string | null
  aspect_ratio: string | null
  input_keys: string[] | null
  fixed_from_id: string | null
  faces: { people?: unknown } | null
  render_input: Record<string, unknown> | null
  finish_options: Record<string, unknown> | null
  deleted_by_customer_at: string | null
  created_at: string
}

const PORTRAIT_COLUMNS =
  "id, user_id, status, composed_image_url, aspect_ratio, input_keys, fixed_from_id, faces, render_input, finish_options, deleted_by_customer_at, created_at"

export const proxyUrl = (key: string, width?: 320 | 640) =>
  `/api/image-proxy?key=${encodeURIComponent(key)}${width ? `&width=${width}` : ""}`

export async function loadPortrait(userId: string, id: string): Promise<TouchUpPortrait | null> {
  const { data, error } = await supabaseAdmin.from(PORTRAIT_TABLE).select(PORTRAIT_COLUMNS).eq("id", id).eq("user_id", userId).maybeSingle()
  if (error) throw new Error(error.message)
  return (data as TouchUpPortrait | null) ?? null
}

/** The portrait the customer first made: touch-ups of touch-ups lead back to it. Its photos are the ones offered. */
export async function findRoot(userId: string, portrait: TouchUpPortrait): Promise<TouchUpPortrait> {
  let current = portrait
  for (let i = 0; i < 8 && current.fixed_from_id; i++) {
    const parent = await loadPortrait(userId, current.fixed_from_id)
    if (!parent) break
    current = parent
  }
  return current
}

/** A finished portrait of theirs, still in My Media, saved as a PNG in R2 (its size is read from the PNG header). */
export function canTouchUp(portrait: TouchUpPortrait | null): portrait is TouchUpPortrait & { composed_image_url: string } {
  const key = portrait?.composed_image_url
  return !!portrait && portrait.status === "completed" && !portrait.deleted_by_customer_at && !!key && key.startsWith("images/") && key.toLowerCase().endsWith(".png")
}

export async function touchUpsLeft(userId: string): Promise<number> {
  const { data, error } = await supabaseAdmin.rpc("touch_ups_left", { p_user_id: userId })
  if (error) throw new Error(error.message)
  return typeof data === "number" ? data : 0
}

/** A stored list of heads, or null. */
export function storedHeads(raw: unknown): FoundHead[] | null {
  const people = (raw as { people?: unknown } | null)?.people
  if (!Array.isArray(people)) return null
  const heads = people
    .map((p: { head?: unknown; who?: unknown }) => {
      const head = parseHeadBox(p?.head)
      return head ? { head, who: typeof p?.who === "string" ? p.who : "a person" } : null
    })
    .filter((h): h is FoundHead => !!h)
  return heads.length ? heads : null
}

/** Finds the heads in a portrait once and keeps them on its row. */
export async function headsForPortrait(portrait: TouchUpPortrait & { composed_image_url: string }): Promise<FoundHead[] | null> {
  const stored = storedHeads(portrait.faces)
  if (stored) return stored
  const { body, contentType } = await getR2ObjectBuffer(portrait.composed_image_url)
  const heads = await findHeads(new Uint8Array(body), contentType)
  if (heads) {
    await supabaseAdmin
      .from(PORTRAIT_TABLE)
      .update({ faces: { people: heads, at: new Date().toISOString() } })
      .eq("id", portrait.id)
  }
  return heads
}

/** Width and height from a PNG's header, without decoding it. Null if it isn't a PNG. */
function pngSize(bytes: Uint8Array): { width: number; height: number } | null {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
  if (bytes.length < 24 || signature.some((v, i) => bytes[i] !== v)) return null
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  return { width: view.getUint32(16), height: view.getUint32(20) }
}

/** Width and height of a stored PNG, reading only its first bytes. */
export async function storedPngSize(key: string): Promise<{ width: number; height: number } | null> {
  try {
    const { body } = await getR2ObjectStream(key, "bytes=0-63")
    const bytes: Uint8Array = await body.transformToByteArray()
    return pngSize(bytes)
  } catch {
    return null
  }
}

/** How many people each of the portrait's photos shows, from the cast saved with newer portraits. */
function peopleInPhotos(root: TouchUpPortrait): (number | null)[] {
  const input = root.render_input as { cast?: unknown; inputKeys?: unknown } | null
  const cast = Array.isArray(input?.cast) ? (input.cast as { faces?: unknown; people?: unknown[] }[]) : null
  const keys = Array.isArray(input?.inputKeys) ? (input.inputKeys as (string | null)[]) : null
  return (root.input_keys ?? []).map((key) => {
    const index = keys ? keys.indexOf(key) : -1
    const photo = cast && index >= 0 ? cast[index] : null
    if (!photo) return null
    const faces = Number(photo.faces)
    return Number.isFinite(faces) && faces > 0 ? faces : Array.isArray(photo.people) ? photo.people.length : null
  })
}

/** "Remake the whole portrait" needs the exact render saved with it and every one of its photos still kept. */
export function canRemake(root: TouchUpPortrait): boolean {
  const input = root.render_input as { prompt?: unknown; inputKeys?: unknown } | null
  if (!input || typeof input.prompt !== "string" || !Array.isArray(input.inputKeys) || input.inputKeys.length === 0) return false
  const kept = new Set(root.input_keys ?? [])
  return input.inputKeys.every((key) => typeof key === "string" && kept.has(key))
}

export async function loadChat(userId: string, rootId: string) {
  const { data } = await supabaseAdmin.from(CHATS_TABLE).select("id, events, status, feedback_id").eq("user_id", userId).eq("root_id", rootId).maybeSingle()
  return data as { id: string; events: ChatEvent[]; status: "open" | "sent_to_team"; feedback_id: string | null } | null
}

/** Adds steps to the conversation. Never fails the request it belongs to. */
export async function logChat(userId: string, rootId: string, events: Omit<ChatEvent, "at">[], patch: Record<string, unknown> = {}) {
  try {
    const now = new Date().toISOString()
    const chat = await loadChat(userId, rootId)
    const next = [...(chat?.events ?? []), ...events.map((e) => ({ ...e, at: now }))].slice(-MAX_CHAT_EVENTS)
    if (chat) {
      await supabaseAdmin.from(CHATS_TABLE).update({ events: next, updated_at: now, ...patch }).eq("id", chat.id)
    } else {
      await supabaseAdmin.from(CHATS_TABLE).insert({ user_id: userId, root_id: rootId, events: next, ...patch })
    }
  } catch (err) {
    console.warn("[touch-up] could not save the conversation", err)
  }
}

type AttemptRow = {
  id: string
  kind: "face" | "remake"
  portrait_id: string
  result_portrait_id: string | null
  targets: unknown[]
  used: boolean
  verdict: "good" | "bad" | null
  created_at: string
}

export async function loadAttempts(userId: string, rootId: string): Promise<TouchUpAttempt[]> {
  const { data, error } = await supabaseAdmin
    .from(TOUCH_UPS_TABLE)
    .select("id, kind, portrait_id, result_portrait_id, targets, used, verdict, created_at")
    .eq("user_id", userId)
    .eq("root_id", rootId)
    .order("created_at", { ascending: true })
  if (error) throw new Error(error.message)
  const rows = (data ?? []) as AttemptRow[]
  const resultIds = rows.map((r) => r.result_portrait_id).filter((id): id is string => !!id)
  const results = new Map<string, { status: TouchUpAttempt["status"]; key: string | null; deleted: boolean }>()
  if (resultIds.length) {
    const { data: portraits } = await supabaseAdmin
      .from(PORTRAIT_TABLE)
      .select("id, status, composed_image_url, deleted_by_customer_at")
      .in("id", resultIds)
    for (const p of portraits ?? []) results.set(p.id, { status: p.status, key: p.composed_image_url, deleted: !!p.deleted_by_customer_at })
  }
  return rows.map((row) => {
    const result = row.result_portrait_id ? results.get(row.result_portrait_id) : undefined
    return {
      id: row.id,
      kind: row.kind,
      portraitId: row.portrait_id,
      resultId: result && !result.deleted ? row.result_portrait_id : null,
      status: result ? result.status : row.used ? "starting" : "failed",
      resultUrl: result?.key && !result.deleted ? proxyUrl(result.key) : null,
      verdict: row.verdict,
      used: row.used,
      people: Array.isArray(row.targets) ? row.targets.length : 0,
      createdAt: row.created_at,
    }
  })
}

/** Everything the touch-up page needs to show one portrait. */
export async function loadState(userId: string, portrait: TouchUpPortrait & { composed_image_url: string }): Promise<TouchUpState> {
  const root = await findRoot(userId, portrait)
  const [attempts, chat, left, size] = await Promise.all([
    loadAttempts(userId, root.id),
    loadChat(userId, root.id),
    touchUpsLeft(userId),
    storedPngSize(portrait.composed_image_url),
  ])
  const counts = peopleInPhotos(root)
  const photos: SourcePhoto[] = (root.input_keys ?? []).map((key, i) => ({ key, url: proxyUrl(key, 640), number: i + 1, people: counts[i] ?? null }))
  return {
    root: { id: root.id, url: root.composed_image_url ? proxyUrl(root.composed_image_url) : "", createdAt: root.created_at },
    base: {
      id: portrait.id,
      url: proxyUrl(portrait.composed_image_url),
      width: size?.width ?? null,
      height: size?.height ?? null,
      faces: storedHeads(portrait.faces),
    },
    photos,
    photosKept: photos.length > 0,
    remakeAvailable: canRemake(root),
    attempts,
    events: chat?.events ?? [],
    touchUpsLeft: left,
    sentToTeam: chat?.status === "sent_to_team",
  }
}

/** Their recent family portraits, newest first, for the picker. */
export async function listChoices(userId: string): Promise<TouchUpChoice[]> {
  const since = new Date(Date.now() - CHOICE_DAYS * 86_400_000).toISOString()
  const { data, error } = await supabaseAdmin
    .from(PORTRAIT_TABLE)
    .select("id, composed_image_url, created_at, input_keys, fixed_from_id, status, deleted_by_customer_at")
    .eq("user_id", userId)
    .eq("status", "completed")
    .is("deleted_by_customer_at", null)
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(40)
  if (error) throw new Error(error.message)
  return ((data ?? []) as (TouchUpPortrait & { input_keys: string[] | null })[])
    .filter((p) => canTouchUp(p))
    .map((p) => ({
      id: p.id,
      url: proxyUrl(p.composed_image_url as string, 640),
      createdAt: p.created_at,
      photosKept: !!p.fixed_from_id || (p.input_keys?.length ?? 0) > 0,
      touchedUp: !!p.fixed_from_id,
    }))
}

/** A file this customer just uploaded for a touch-up (the staging area; kept for 30 days once used). */
export function isOwnStagedUpload(key: unknown, userId: string): key is string {
  return typeof key === "string" && key.startsWith(`temp/family-portraits/${userId}/`) && !key.includes("..") && key.length < 300
}

/** Uses of the small Gemini calls (typed messages, finding people in a photo) in the last 24 hours. */
export async function dailyGeminiUses(userId: string): Promise<number> {
  const since = Date.now() - 86_400_000
  const { data } = await supabaseAdmin
    .from(CHATS_TABLE)
    .select("events")
    .eq("user_id", userId)
    .gte("updated_at", new Date(since).toISOString())
  let uses = 0
  for (const chat of data ?? []) {
    for (const event of (chat.events ?? []) as ChatEvent[]) {
      if (event.data?.gemini === true && Date.parse(event.at) > since) uses++
    }
  }
  return uses
}
