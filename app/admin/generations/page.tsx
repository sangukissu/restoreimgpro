import { parsePage } from "@/components/admin/Pager"
import { GenerationsView } from "@/components/admin/views"
import { requireAdminPage } from "@/lib/admin/guard"
import { GENERATION_FILTERS, getRequestNow, listGenerations, usersById } from "@/lib/admin/data"
import { TOOL_LABELS } from "@/lib/admin/types"

export default async function AdminGenerations({ searchParams }: { searchParams: Promise<{ state?: string; tool?: string; page?: string }> }) {
  await requireAdminPage()
  const { state: rawState, tool: rawTool, page } = await searchParams
  const state = (GENERATION_FILTERS as readonly string[]).includes(rawState ?? "") ? (rawState as string) : ""
  const tool = rawTool && rawTool in TOOL_LABELS ? rawTool : ""
  const result = await listGenerations({ state, tool, page: parsePage(page) })
  const users = await usersById(result.rows.map((g) => g.user_id))
  return <GenerationsView result={result} users={users} state={state} tool={tool} filters={GENERATION_FILTERS} now={getRequestNow()} />
}
