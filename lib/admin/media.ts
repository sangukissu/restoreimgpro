import { FEATURE_CREDIT_COSTS } from "@/lib/pricing"
import type { JobDetail, MediaItem } from "./types"

type Row = Record<string, unknown>

type Source = {
  table: string
  columns: string[]
  cost: number
  facts: (row: Row) => { label: string; value: string }[]
  media: (row: Row) => { label: string; kind: "image" | "video"; value: unknown }[]
}

const str = (value: unknown) => (typeof value === "string" ? value : "")

/** The customer's uploads behind a result, kept 30 days. */
const uploads = (r: Row) =>
  (Array.isArray(r.input_keys) ? r.input_keys : []).map((value, i, all) => ({ label: all.length > 1 ? `Upload ${i + 1}` : "Upload", kind: "image" as const, value }))

/** Where each tool keeps its record and files. Columns checked against the live schema on 2026-11-09. */
export const JOB_SOURCES: Record<string, Source> = {
  restore: {
    table: "image_restorations",
    columns: ["original_image_url", "restored_image_url", "credits_charged", "credit_refunded"],
    cost: FEATURE_CREDIT_COSTS.restore.credits,
    facts: () => [],
    media: (r) => [
      { label: "Before", kind: "image", value: r.original_image_url },
      { label: "After", kind: "image", value: r.restored_image_url },
    ],
  },
  animate: {
    table: "video_generations",
    columns: ["original_image_url", "video_url", "preset_name"],
    cost: FEATURE_CREDIT_COSTS.animate.credits,
    facts: (r) => (str(r.preset_name) ? [{ label: "Animation", value: str(r.preset_name) }] : []),
    media: (r) => [
      { label: "Photo", kind: "image", value: r.original_image_url },
      { label: "Video", kind: "video", value: r.video_url },
    ],
  },
  hug: {
    table: "nostalgic_hug_generations",
    columns: ["sofa_image_url", "hug_image_url", "video_url"],
    cost: 19, // Nostalgic Hug was retired in Nov 2026; kept so past jobs still show in admin.
    facts: () => [],
    media: (r) => [
      { label: "First photo", kind: "image", value: r.sofa_image_url },
      { label: "Second photo", kind: "image", value: r.hug_image_url },
      { label: "Video", kind: "video", value: r.video_url },
    ],
  },
  add_person: {
    table: "add_person_generations",
    columns: ["composed_image_url", "placement", "context", "aspect_ratio", "input_keys"],
    cost: FEATURE_CREDIT_COSTS.addPerson.credits,
    facts: (r) => [
      ...(str(r.placement) ? [{ label: "Placement", value: str(r.placement) }] : []),
      ...(str(r.context) ? [{ label: "Their note", value: str(r.context) }] : []),
    ],
    media: (r) => [{ label: "Result", kind: "image", value: r.composed_image_url }, ...uploads(r)],
  },
  remove_person: {
    table: "remove_person_generations",
    columns: ["result_image_url", "instruction", "aspect_ratio", "input_keys"],
    cost: FEATURE_CREDIT_COSTS.removePerson.credits,
    facts: (r) => (str(r.instruction) ? [{ label: "Their note", value: str(r.instruction) }] : []),
    media: (r) => [{ label: "Result", kind: "image", value: r.result_image_url }, ...uploads(r)],
  },
  family_portrait: {
    table: "family_portraits",
    columns: ["composed_image_url", "aspect_ratio", "input_image_count", "input_keys", "fixed_from_id"],
    cost: FEATURE_CREDIT_COSTS.familyPortrait.credits,
    facts: (r) => [
      ...(typeof r.input_image_count === "number" ? [{ label: "Photos used", value: String(r.input_image_count) }] : []),
      // A touch-up (lib/portrait-touch-up): it used one of their free touch-ups, not credits.
      ...(str(r.fixed_from_id) ? [{ label: "Touch-up of", value: `portrait ${str(r.fixed_from_id).slice(0, 8)}, no credits` }] : []),
    ],
    media: (r) => [{ label: "Result", kind: "image", value: r.composed_image_url }, ...uploads(r)],
  },
}

export function jobCost(tool: string) {
  return JOB_SOURCES[tool]?.cost ?? 0
}

export function jobFacts(tool: string, row: Row): Pick<JobDetail, "facts" | "credit"> {
  const facts = JOB_SOURCES[tool]?.facts(row) ?? []
  let credit: JobDetail["credit"] = null
  if (tool === "restore" && row.status === "failed") {
    credit = row.credit_refunded ? "returned" : Number(row.credits_charged ?? 0) > 0 ? "not_returned" : null
  }
  return { facts, credit }
}

/** Only files in our own store go through the guarded route; a bad key can never reach it. */
export function isStoredKey(value: string) {
  return !!value && !/^https?:\/\//.test(value) && !value.startsWith("/") && !value.includes("..")
}

export function mediaUrls(value: string, kind: "image" | "video", width: 320 | 640 = 640) {
  if (!isStoredKey(value)) return { src: value, full: value }
  const key = encodeURIComponent(value)
  return {
    src: kind === "image" ? `/admin/media?key=${key}&width=${width}` : `/admin/media?key=${key}`,
    full: `/admin/media?key=${key}&open=1`,
  }
}

export function jobMedia(tool: string, row: Row, width: 320 | 640 = 640): MediaItem[] {
  const source = JOB_SOURCES[tool]
  if (!source) return []
  return source.media(row).flatMap((m) => {
    const value = str(m.value)
    if (!value) return []
    return [{ label: m.label, kind: m.kind, ...mediaUrls(value, m.kind, width) }]
  })
}
