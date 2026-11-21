import { supabaseAdmin } from "@/utils/supabase/admin"
import { deleteR2Object } from "@/lib/r2"

const R2_DELETE_BATCH_SIZE = 25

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
    { table: "family_portraits", columns: ["composed_image_url", "input_keys"] },
    { table: "add_person_generations", columns: ["composed_image_url", "input_keys"] },
    { table: "remove_person_generations", columns: ["result_image_url", "input_keys"] },
    { table: "nostalgic_hug_generations", columns: ["sofa_image_url", "hug_image_url", "video_url"] },
    { table: "video_generations", columns: ["original_image_url", "video_url"] },
    { table: "santa_camera_generations", columns: ["result_gif_url", "input_keys"] },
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
        const raw = (row as unknown as Record<string, unknown>)[col]
        // input_keys holds a list; the other columns one value.
        for (const value of Array.isArray(raw) ? raw : [raw]) {
          // Older rows can hold full URLs on other hosts; only bare keys live in R2.
          if (typeof value === "string" && value.length > 0 && !/^https?:\/\//.test(value)) {
            keys.push(value)
          }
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

export type AccountDeletionResult =
  | { ok: true; rowsDeleted: Record<string, number>; auditId: string }
  | { ok: false; status: number; error: string; rowsDeleted?: Record<string, number> }

/** Removes a customer's data, files and login, recording the run in deletion_audit_log. */
export async function deleteAccount(input: {
  userId: string
  email: string
  ipAddress: string | null
  userAgent: string | null
}): Promise<AccountDeletionResult> {
  const { userId, email, ipAddress, userAgent } = input

  const { data: auditRow, error: auditInsertError } = await supabaseAdmin
    .from("deletion_audit_log")
    .insert({
      user_id: userId,
      email_at_deletion: email,
      ip_address: ipAddress,
      user_agent: userAgent,
      status: "started",
    })
    .select("id")
    .single()

  if (auditInsertError || !auditRow) {
    console.error("[account-delete] failed to write audit row:", auditInsertError?.message)
    return { ok: false, status: 500, error: "Could not start deletion. Please try again or contact support." }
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
  const { count: paymentsKept } = await supabaseAdmin
    .from("payments")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
  rowsDeleted.payments_kept = paymentsKept ?? 0

  // The rows below are the only record of which files belong to this user, so read them first.
  let r2Keys: string[] = []
  try {
    r2Keys = await collectR2Keys(userId)
  } catch (e) {
    errors.push(`r2 collection threw: ${e instanceof Error ? e.message : String(e)}`)
  }

  // Step 2: Delete user-owned rows. Order is FK-safe (children before parents).
  const deletionTargets: Array<{ table: string; column?: string }> = [
    { table: "image_restorations" },
    { table: "add_person_generations" },
    { table: "remove_person_generations" },
    { table: "santa_camera_generations" },
    { table: "nostalgic_hug_generations" },
    { table: "video_generations" },
    { table: "family_portraits" },
    { table: "product_feedback" },
    { table: "user_profiles" },
  ]

  for (const target of deletionTargets) {
    const { deleted, error } = await deleteRows(target.table, userId, target.column)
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

  // Step 4: Delete the auth.users row. This MUST be last, because the audit trail above needs the user to exist.
  let authDeleted = false
  try {
    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(userId)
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

  // Step 5: Update audit log to final state.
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
    return {
      ok: false,
      status: 500,
      error: "Account data was cleaned up but the auth record could not be removed. Please contact support.",
      rowsDeleted,
    }
  }

  return { ok: true, rowsDeleted, auditId }
}
