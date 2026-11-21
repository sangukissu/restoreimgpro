import { supabaseAdmin } from "@/utils/supabase/admin"
import { deleteR2Object } from "@/lib/r2"

/**
 * Every tool's table and the columns that point at files: the result and the customer's own uploads (the
 * "before" photo, the photo a video was made from, the two hug photos, input_keys).
 */
export const MEDIA_TABLES = {
  image_restorations: ["restored_image_url", "original_image_url"],
  family_portraits: ["composed_image_url", "input_keys"],
  add_person_generations: ["composed_image_url", "input_keys"],
  remove_person_generations: ["result_image_url", "input_keys"],
  video_generations: ["video_url", "original_image_url"],
  nostalgic_hug_generations: ["video_url", "sofa_image_url", "hug_image_url"],
  santa_camera_generations: ["result_gif_url", "input_keys"],
} as const satisfies Record<string, readonly string[]>

/** Just the uploads (deleted after 30 days); the rest are results. */
export const UPLOAD_COLUMNS: Record<MediaTable, readonly string[]> = {
  image_restorations: ["original_image_url"],
  family_portraits: ["input_keys"],
  add_person_generations: ["input_keys"],
  remove_person_generations: ["input_keys"],
  video_generations: ["original_image_url"],
  nostalgic_hug_generations: ["sofa_image_url", "hug_image_url"],
  santa_camera_generations: ["input_keys"],
}

export type MediaTable = keyof typeof MEDIA_TABLES

const SUPABASE_HOST = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").host
  } catch {
    return ""
  }
})()

/**
 * Deletes one stored file. R2 keys and our older Supabase Storage links are deleted; anything else (fal links) is
 * not ours to delete and counts as done. Only files in this customer's own folder are touched, whatever the row says.
 * Returns an error message, or null when there is nothing left to do.
 */
export async function deleteStoredFile(value: unknown, userId: string): Promise<string | null> {
  if (typeof value !== "string" || !value) return null
  try {
    if (!/^https?:\/\//.test(value)) {
      if (!value.includes(`/${userId}/`)) return `not in their folder: ${value}`
      await deleteR2Object(value)
      return null
    }
    const url = new URL(value)
    const match = url.pathname.match(/^\/storage\/v1\/object\/(?:public|sign|authenticated)\/([^/]+)\/(.+)$/)
    if (url.host !== SUPABASE_HOST || !match) return null
    const [, bucket, rawPath] = match
    const path = decodeURIComponent(rawPath)
    if (!path.startsWith(`${userId}/`)) return `not in their folder: ${bucket}/${path}`
    const { error } = await supabaseAdmin.storage.from(bucket).remove([path])
    return error ? error.message : null
  } catch (err) {
    return err instanceof Error ? err.message : String(err)
  }
}

/**
 * Deletes the files in some columns of one row. Returns what each column should hold afterwards: null when all its
 * files are gone, or whatever couldn't be deleted (so it isn't lost track of), plus the problems.
 */
export async function deleteRowFiles(row: Record<string, unknown>, columns: readonly string[], userId: string, where: string) {
  const after: Record<string, unknown> = {}
  const failures: string[] = []
  let clean = true
  for (const column of columns) {
    const value = row[column]
    const values = Array.isArray(value) ? value : [value]
    const kept: unknown[] = []
    for (const v of values) {
      const problem = await deleteStoredFile(v, userId)
      if (problem) {
        failures.push(`${where}.${column}: ${problem}`)
        kept.push(v)
      }
    }
    if (kept.length > 0) clean = false
    after[column] = kept.length === 0 ? null : Array.isArray(value) ? kept : kept[0]
  }
  return { after, failures, clean }
}

/**
 * The customer deleted these (all of theirs in the table when no ids are given), or their account went unused for
 * 3 months (reason "inactive"). The files go now; each row stays as a record marked deleted_by_customer_at with the
 * reason and its file links cleared, so the admin and the stats keep it. A file that could not be deleted keeps its
 * link, so it isn't lost track of.
 */
export async function deleteCustomerMedia(
  userId: string,
  table: MediaTable,
  ids?: string[],
  reason: "customer" | "inactive" = "customer",
): Promise<{ rows: number; failures: string[] }> {
  const columns: readonly string[] = MEDIA_TABLES[table]
  let query = supabaseAdmin.from(table).select(["id", ...columns].join(", ")).eq("user_id", userId).is("deleted_by_customer_at", null)
  if (ids) query = query.in("id", ids)
  const { data, error } = await query
  if (error) throw new Error(error.message)
  const rows = (data ?? []) as unknown as Record<string, unknown>[]
  if (rows.length === 0) return { rows: 0, failures: [] }

  const now = new Date().toISOString()
  const failures: string[] = []
  const cleanIds: string[] = []
  for (let i = 0; i < rows.length; i += 10) {
    await Promise.all(
      rows.slice(i, i + 10).map(async (row) => {
        const result = await deleteRowFiles(row, columns, userId, table)
        failures.push(...result.failures)
        if (result.clean) {
          cleanIds.push(row.id as string)
          return
        }
        const { error: updateError } = await supabaseAdmin
          .from(table)
          .update({ ...result.after, deleted_by_customer_at: now, deleted_reason: reason })
          .eq("id", row.id)
          .eq("user_id", userId)
        if (updateError) failures.push(`${table}: ${updateError.message}`)
      }),
    )
  }
  // In chunks, so the id list stays well inside the request's URL limit.
  const cleared = Object.fromEntries(columns.map((column) => [column, null]))
  for (let i = 0; i < cleanIds.length; i += 100) {
    const { error: updateError } = await supabaseAdmin
      .from(table)
      .update({ ...cleared, deleted_by_customer_at: now, deleted_reason: reason })
      .eq("user_id", userId)
      .in("id", cleanIds.slice(i, i + 100))
    if (updateError) throw new Error(updateError.message)
  }
  if (failures.length > 0) console.error("[media-deletion] some files could not be deleted", failures)
  return { rows: rows.length, failures }
}
