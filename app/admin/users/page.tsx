import { parsePage } from "@/components/admin/Pager"
import { UsersView } from "@/components/admin/views"
import { requireAdminPage } from "@/lib/admin/guard"
import { USER_SORTS, getRequestNow, listUsers, type UserSort } from "@/lib/admin/data"
import { groupCounts, isGroupKey, type GroupKey } from "@/lib/admin/segments"

type Params = { q?: string; group?: string; stage?: string; page?: string; sort?: string; dir?: string }

function isSort(value: string | undefined): value is UserSort {
  return !!value && (USER_SORTS as readonly string[]).includes(value)
}

/** Old links used ?stage=customer for the Customers number on Today. */
function groupFrom(params: Params): GroupKey {
  if (isGroupKey(params.group)) return params.group
  if (params.stage === "customer") return "customers"
  if (isGroupKey(params.stage)) return params.stage
  return "all"
}

export default async function AdminUsers({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdminPage()
  const params = await searchParams
  const q = (params.q ?? "").trim()
  const group = groupFrom(params)
  const sort: UserSort = isSort(params.sort) ? params.sort : "last_activity_at"
  const asc = params.dir === "asc"
  const [result, counts] = await Promise.all([listUsers({ q, group, page: parsePage(params.page), sort, asc }), groupCounts()])
  return <UsersView result={result} counts={counts} q={q} group={group} sort={sort} asc={asc} now={getRequestNow()} />
}
