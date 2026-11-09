import { parsePage } from "@/components/admin/Pager"
import { LogView } from "@/components/admin/views"
import { requireAdminPage } from "@/lib/admin/guard"
import { AUDIT_FILTERS, getRequestNow, listAuditLog, listDeletions, usersById } from "@/lib/admin/data"

const FILTERS = [...AUDIT_FILTERS, "deletions"]

export default async function AdminLog({ searchParams }: { searchParams: Promise<{ filter?: string; page?: string }> }) {
  await requireAdminPage()
  const { filter: raw, page } = await searchParams
  const filter = FILTERS.includes(raw ?? "") ? (raw as string) : ""
  const now = getRequestNow()

  if (filter === "deletions") {
    const result = await listDeletions(parsePage(page))
    return <LogView kind="deletions" result={result} filter={filter} filters={FILTERS} users={new Map()} now={now} />
  }
  const result = await listAuditLog(filter, parsePage(page))
  const users = await usersById(result.rows.map((a) => a.target_user_id))
  return <LogView kind="audit" result={result} filter={filter} filters={FILTERS} users={users} now={now} />
}
