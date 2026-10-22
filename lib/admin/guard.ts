import { notFound, redirect } from "next/navigation"
import { getCurrentAdminUser } from "@/lib/admin"
import { createClient } from "@/utils/supabase/server"

export type AdminActor = { id: string; email: string }

/**
 * Pages: signed out → /login, signed in but not admin → 404 so the panel stays
 * invisible. Called by the layout AND every page, because Next renders them in
 * parallel, so a layout-only check would not stop a page from loading data.
 */
export async function requireAdminPage(): Promise<AdminActor> {
  const admin = await getCurrentAdminUser()
  if (admin) return { id: admin.id, email: admin.email ?? "" }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login?next=/admin")
  notFound()
}

/** Server actions are public POST endpoints, so every action re-checks. */
export async function requireAdminAction(): Promise<AdminActor> {
  const admin = await getCurrentAdminUser()
  if (!admin) throw new Error("Not authorized")
  return { id: admin.id, email: admin.email ?? "" }
}
