import { supabaseAdmin } from "@/utils/supabase/admin"
import { deleteR2Object } from "@/lib/r2"

/**
 * Every tool's table and the columns that point at files: the result and the customer's own uploads (the
 * "before" photo, the photo a video was made from, the two hug photos).
 */
export const MEDIA_TABLES = {
  image_restorations: ["restored_image_url", "original_image_url"],
  family_portraits: ["composed_image_url"],
  add_person_generations: ["composed_image_url"],
  remove_person_generations: ["result_image_url"],
  video_generations: ["video_url", "original_image_url"],
  nostalgic_hug_generations: ["video_url", "sofa_image_url", "hug_image_url"],
} as const satisfies Record<string, readonly string[]>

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
async function deleteStoredFile(value: unknown, userId: string): Promise<string | null> {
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
 * The customer deleted these (all of theirs in the table when no ids are given). Their files go now; each row stays
 * as a record marked deleted_by_customer_at, with its file links cleared, so the admin and the stats keep it. A file
 * that could not be deleted keeps its link, so it isn't lost track of.
 */
export async function deleteCustomerMedia(userId: string, table: MediaTable, ids?: string[]): Promise<{ rows: number; failures: string[] }> {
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
        const kept: Record<string, unknown> = {}
        for (const column of columns) {
          const problem = await deleteStoredFile(row[column], userId)
          if (problem) {
            failures.push(`${table}.${column}: ${problem}`)
            kept[column] = row[column]
          }
        }
        if (Object.keys(kept).length === 0) {
          cleanIds.push(row.id as string)
          return
        }
        const cleared = Object.fromEntries(columns.map((column) => [column, column in kept ? kept[column] : null]))
        const { error: updateError } = await supabaseAdmin.from(table).update({ ...cleared, deleted_by_customer_at: now }).eq("id", row.id).eq("user_id", userId)
        if (updateError) failures.push(`${table}: ${updateError.message}`)
      }),
    )
  }
  // In chunks, so the id list stays well inside the request's URL limit.
  const cleared = Object.fromEntries(columns.map((column) => [column, null]))
  for (let i = 0; i < cleanIds.length; i += 100) {
    const { error: updateError } = await supabaseAdmin
      .from(table)
      .update({ ...cleared, deleted_by_customer_at: now })
      .eq("user_id", userId)
      .in("id", cleanIds.slice(i, i + 100))
    if (updateError) throw new Error(updateError.message)
  }
  if (failures.length > 0) console.error("[media-deletion] some files could not be deleted", failures)
  return { rows: rows.length, failures }
}
