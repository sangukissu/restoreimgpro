import { redirect } from "next/navigation"
import { SearchView } from "@/components/admin/views"
import { requireAdminPage } from "@/lib/admin/guard"
import { searchEverything } from "@/lib/admin/data"

export default async function AdminSearch({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdminPage()
  const q = ((await searchParams).q ?? "").trim()
  const hits = q ? await searchEverything(q) : []
  if (hits.length === 1) redirect(hits[0].href)
  return <SearchView q={q} hits={hits} />
}
