import { parsePage } from "@/components/admin/Pager"
import { UsersView } from "@/components/admin/views"
import { requireAdminPage } from "@/lib/admin/guard"
import { USER_SORTS, getOverview, getRequestNow, listUsers, type UserSort } from "@/lib/admin/data"
import { isStage } from "@/lib/admin/types"

type Params = { q?: string; stage?: string; page?: string; sort?: string; dir?: string }

function isSort(value: string | undefined): value is UserSort {
  return !!value && (USER_SORTS as readonly string[]).includes(value)
}

export default async function AdminUsers({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdminPage()
  const params = await searchParams
  const q = (params.q ?? "").trim()
  const stage = isStage(params.stage) ? params.stage : undefined
  const sort: UserSort = isSort(params.sort) ? params.sort : "created_at"
  const asc = params.dir === "asc"
  const [result, overview] = await Promise.all([listUsers({ q, stage, page: parsePage(params.page), sort, asc }), getOverview()])
  return <UsersView result={result} overview={overview} q={q} stage={stage} sort={sort} asc={asc} now={getRequestNow()} />
}
