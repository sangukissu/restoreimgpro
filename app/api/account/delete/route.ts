import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { deleteR2Object } from "@/lib/r2"

export const maxDuration = 60

const R2_DELETE_BATCH_SIZE = 25

type CountedTable = { count: number }

async function countRows(
  table: string,
  userId: string,
  column = "user_id"
): Promise<CountedTable> {
  const { count, error } = await supabaseAdmin
    .from(table)
    .select("*", { count: "exact", head: true })
    .eq(column, userId)
  if (error) {
    console.error(`[account-delete] count ${table} failed:`, error.message)
    return { count: 0 }
  }
  return { count: count ?? 0 }
}

async function deleteRows(
  table: string,
  userId: string,
  column = "user_id"
): Promise<{ deleted: number; error: string | null }> {
  const { error, data } = await supabaseAdmin
    .from(table)
    .delete()
    .eq(column, userId)
    .select("id")
  if (error) return { deleted: 0, error: error.message }
  return { deleted: data?.length ?? 0, error: null }
}

async function collectR2Keys(userId: string): Promise<string[]> {
  const keys: string[] = []
  const candidateTables = [
    { table: "image_restorations", columns: ["restored_image_url", "original_image_url"] },
    { table: "family_portraits", columns: ["composed_image_url"] },
    { table: "add_person_generations", columns: ["composed_image_url"] },
    { table: "remove_person_generations", columns: ["result_image_url"] },
    { table: "nostalgic_hug_generations", columns: ["sofa_image_url", "hug_image_url", "video_url"] },
    { table: "video_generations", columns: ["original_image_url", "video_url"] },
    { table: "product_feedback", columns: ["review_key"] },
  ]
  for (const { table, columns } of candidateTables) {
    const selectColumns = columns.join(",")
    const { data, error } = await supabaseAdmin
      .from(table)
      .select(selectColumns)
      .eq("user_id", userId)
    if (error) continue
    for (const row of data || []) {
      for (const col of columns) {
        const value = (row as unknown as Record<string, unknown>)[col]
        // Older rows can hold full URLs on other hosts; only bare keys live in R2.
        if (typeof value === "string" && value.length > 0 && !/^https?:\/\//.test(value)) {
          keys.push(value)
        }
      }
    }
  }
  return [...new Set(keys)]
}

async function deleteStoredFiles(keys: string[]): Promise<string[]> {
  const failures: string[] = []
  for (let i = 0; i < keys.length; i += R2_DELETE_BATCH_SIZE) {
    const batch = keys.slice(i, i + R2_DELETE_BATCH_SIZE)
    const results = await Promise.allSettled(batch.map((key) => deleteR2Object(key)))
    results.forEach((result, index) => {
      if (result.status === "rejected") {
        failures.push(`${batch[index]}: ${result.reason instanceof Error ? result.reason.message : String(result.reason)}`)
      }
    })
  }
  return failures
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || !user.email) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  let body: { confirmEmail?: string }
  try {
    body = (await request.json()) as { confirmEmail?: string }
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  if (typeof body.confirmEmail !== "string") {
    return NextResponse.json({ error: "Email confirmation is required" }, { status: 400 })
  }
  if (body.confirmEmail.trim().toLowerCase() !== user.email.toLowerCase()) {
    return NextResponse.json(
      { error: "Typed email does not match your account email" },
      { status: 400 }
    )
  }

  const ipAddress =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    null
  const userAgent = request.headers.get("user-agent") ?? null

  const { data: auditRow, error: auditInsertError } = await supabaseAdmin
    .from("deletion_audit_log")
    .insert({
      user_id: user.id,
      email_at_deletion: user.email,
      ip_address: ipAddress,
      user_agent: userAgent,
      status: "started",
    })
    .select("id")
    .single()

  if (auditInsertError || !auditRow) {
    console.error("[account-delete] failed to write audit row:", auditInsertError?.message)
    return NextResponse.json(
      { error: "Could not start deletion. Please try again or contact support." },
      { status: 500 }
    )
  }

  const auditId = auditRow.id as string
  const rowsDeleted: Record<string, number> = {}
  const errors: string[] = []

  // Step 1: Anonymization policy
  // - auth.users.email is removed when we call auth.admin.deleteUser() at the end.
  // - user_profiles.email and user_profiles.name are removed because we delete
  //   the entire user_profiles row in step 2.
  // - The payments table has no PII columns (no email, no name). It only holds
  //   user_id (FK for legal traceability), amount, plan, date. So "anonymize,
  //   keep row" is auto-satisfied by deleting the PII sources above and leaving
  //   the payment row shell intact. We count it here for the audit summary.
  rowsDeleted.payments_kept = await (async () => {
    const { count } = await supabaseAdmin
      .from("payments")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
    return count ?? 0
  })()

  // The rows below are the only record of which files belong to this user, so read them first.
  let r2Keys: string[] = []
  try {
    r2Keys = await collectR2Keys(user.id)
  } catch (e) {
    errors.push(`r2 collection threw: ${e instanceof Error ? e.message : String(e)}`)
  }

  // Step 2: Delete user-owned rows. Order is FK-safe (children before parents).
  const deletionTargets: Array<{ table: string; column?: string }> = [
    { table: "image_restorations" },
    { table: "add_person_generations" },
    { table: "remove_person_generations" },
    { table: "nostalgic_hug_generations" },
    { table: "video_generations" },
    { table: "family_portraits" },
    { table: "product_feedback" },
    { table: "user_profiles" },
  ]

  for (const target of deletionTargets) {
    const { deleted, error } = await deleteRows(target.table, user.id, target.column)
    if (error) {
      errors.push(`${target.table}: ${error}`)
    } else {
      rowsDeleted[target.table] = deleted
    }
  }

  // Step 3: Delete the user's stored files.
  try {
    const failures = await deleteStoredFiles(r2Keys)
    errors.push(...failures.map((failure) => `r2 delete (${failure})`))
    rowsDeleted.r2_files_deleted = r2Keys.length - failures.length
  } catch (e) {
    errors.push(`r2 delete threw: ${e instanceof Error ? e.message : String(e)}`)
  }

  // Step 4: Delete the auth.users row. This MUST be last — once the user is gone,
  // we can no longer write to the audit log under their session.
  let authDeleted = false
  try {
    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(user.id)
    if (authError) {
      errors.push(`auth.deleteUser: ${authError.message}`)
    } else {
      authDeleted = true
      rowsDeleted.auth_users = 1
    }
  } catch (e) {
    errors.push(`auth.deleteUser threw: ${e instanceof Error ? e.message : String(e)}`)
  }

  const finalStatus = authDeleted && errors.length === 0 ? "completed" : "failed"
  const finalError = errors.length > 0 ? errors.slice(0, 5).join(" | ") : null

  // Step 5: Update audit log to final state. RLS blocks anon/authenticated so we
  // have to use the service-role client (already imported as supabaseAdmin).
  await supabaseAdmin
    .from("deletion_audit_log")
    .update({
      status: finalStatus,
      error_message: finalError,
      rows_deleted: rowsDeleted,
      completed_at: new Date().toISOString(),
    })
    .eq("id", auditId)

  if (!authDeleted) {
    return NextResponse.json(
      {
        error:
          "Account data was cleaned up but the auth record could not be removed. Please contact support.",
        rowsDeleted,
      },
      { status: 500 }
    )
  }

  return NextResponse.json({ ok: true, rowsDeleted, auditId })
}
