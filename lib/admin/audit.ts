import { supabaseAdmin } from "@/utils/supabase/admin"

type Details = Record<string, unknown>

/** The action must not go ahead unprotected, so a failed audit write throws. */
export async function recordAudit(actorEmail: string, action: string, targetUserId: string | null, details: Details = {}) {
  const { error } = await supabaseAdmin
    .from("admin_audit_log")
    .insert({ actor_email: actorEmail, action, target_user_id: targetUserId, details })
  if (error) throw new Error(`Could not write the audit log, so nothing was done. ${error.message}`)
}

/**
 * Writes the entry before an outside call, so an attempt is on record even if the
 * process dies mid-way. A retry with the same key reuses the same entry.
 */
export async function startAudit(
  actorEmail: string,
  action: string,
  targetUserId: string | null,
  details: Details,
  idempotencyKey: string
): Promise<string> {
  const insert = await supabaseAdmin
    .from("admin_audit_log")
    .insert({
      actor_email: actorEmail,
      action,
      target_user_id: targetUserId,
      details: { ...details, outcome: "started" },
      idempotency_key: idempotencyKey,
    })
    .select("id")
    .single()
  if (!insert.error && insert.data) return insert.data.id as string

  if (insert.error?.code === "23505") {
    const existing = await supabaseAdmin.from("admin_audit_log").select("id").eq("idempotency_key", idempotencyKey).single()
    if (existing.data) return existing.data.id as string
  }
  throw new Error(`Could not write the audit log, so nothing was done. ${insert.error?.message ?? ""}`.trim())
}

/** Records how the attempt ended. Failure here leaves the honest "started" entry in place. */
export async function finishAudit(id: string, details: Details, outcome: string) {
  const { error } = await supabaseAdmin
    .from("admin_audit_log")
    .update({ details: { ...details, outcome } })
    .eq("id", id)
  if (error) console.error("[admin] audit finish failed", id, error.message)
}
