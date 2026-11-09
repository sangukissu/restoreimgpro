import { supabaseAdmin } from "@/utils/supabase/admin"

const MAX_TRIES = 6

/**
 * Moves a balance by `delta`, retrying if something else changed it in between, so a
 * job finishing can never overwrite a purchase or an admin's credit change. Never goes
 * below zero. Returns the new balance, or null if the balance couldn't be updated.
 */
export async function changeCredits(userId: string, delta: number): Promise<number | null> {
  for (let attempt = 0; attempt < MAX_TRIES; attempt++) {
    const { data: profile, error: readError } = await supabaseAdmin
      .from("user_profiles")
      .select("credits")
      .eq("user_id", userId)
      .maybeSingle()
    if (readError || !profile) {
      console.error("[credits] read failed", userId, readError?.message)
      return null
    }

    const before = profile.credits as number | null
    const after = Math.max(0, (before ?? 0) + delta)
    let update = supabaseAdmin.from("user_profiles").update({ credits: after }).eq("user_id", userId)
    update = before === null ? update.is("credits", null) : update.eq("credits", before)
    const { data: written, error: writeError } = await update.select("user_id")
    if (writeError) {
      console.error("[credits] write failed", userId, writeError.message)
      return null
    }
    if (written?.length) return after
  }
  console.error("[credits] gave up after retries", userId, delta)
  return null
}

/** Saves a failed attempt so support can see it. Never affects the customer's response. */
export async function recordFailedGeneration(
  table: "add_person_generations" | "remove_person_generations" | "family_portraits",
  userId: string,
  errorMessage: string,
  extra: Record<string, unknown> = {}
) {
  const { error } = await supabaseAdmin
    .from(table)
    .insert({ user_id: userId, status: "failed", error_message: errorMessage.slice(0, 500), ...extra })
  if (error) console.error("[generation] could not record failure", table, error.message)
}
