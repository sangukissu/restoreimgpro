import Link from "next/link"
import { ArrowDown, ArrowUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyRow, FilterTabs, Panel, UserLink } from "@/components/admin/AdminUi"
import EmailDialogButton from "@/components/admin/EmailDialogButton"
import { Pager, parsePage } from "@/components/admin/Pager"
import { StageBadge } from "@/components/admin/StatusBadge"
import { requireAdminPage } from "@/lib/admin/guard"
import { PAGE_SIZE, USER_SORTS, getOverview, getRequestNow, listUsers, type UserSort } from "@/lib/admin/data"
import { greetingName } from "@/lib/admin/email/render"
import { adminEmailContext } from "@/lib/admin/email/send"
import { formatMoney, timeAgo } from "@/lib/admin/format"
import { STAGE_TEMPLATE } from "@/lib/admin/segments"
import { LIFECYCLE_LABELS, TOOL_LABELS, isStage, type LifecycleStage } from "@/lib/admin/types"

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

  const [result, overview] = await Promise.all([
    listUsers({ q, stage, page: parsePage(params.page), sort, asc }),
    getOverview(),
  ])
  const emailContext = adminEmailContext()
  const now = getRequestNow()
  const keep = { q: q || undefined, stage, sort: params.sort, dir: params.dir }

  const sortHref = (key: UserSort) => {
    const sp = new URLSearchParams()
    if (q) sp.set("q", q)
    if (stage) sp.set("stage", stage)
    sp.set("sort", key)
    // Clicking the active column flips direction; a new column starts descending.
    sp.set("dir", key === sort && !asc ? "asc" : "desc")
    return `/admin/users?${sp.toString()}`
  }

  const SortHead = ({ label, column, right }: { label: string; column: UserSort; right?: boolean }) => (
    <TableHead className={right ? "text-right" : undefined}>
      <Link
        href={sortHref(column)}
        scroll={false}
        className={`inline-flex items-center gap-1 ${column === sort ? "text-brand-black font-semibold" : "hover:text-brand-black"}`}
      >
        {label}
        {column === sort && (asc ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />)}
      </Link>
    </TableHead>
  )

  return (
    <div className="space-y-4">
      <form className="flex flex-wrap gap-2" action="/admin/users">
        <Input name="q" defaultValue={q} placeholder="Search email, name or user ID" className="max-w-sm bg-white" />
        {stage && <input type="hidden" name="stage" value={stage} />}
        <Button type="submit" variant="secondary">
          Search
        </Button>
        {(q || stage) && (
          <Button asChild variant="ghost">
            <Link href="/admin/users">Clear</Link>
          </Button>
        )}
      </form>

      <FilterTabs
        base="/admin/users"
        param="stage"
        current={stage ?? ""}
        keep={{ q: q || undefined }}
        options={[
          { value: "", label: "All", count: overview.total_users },
          ...(Object.keys(LIFECYCLE_LABELS) as LifecycleStage[]).map((s) => ({
            value: s,
            label: LIFECYCLE_LABELS[s],
            count: overview.stage_counts[s] ?? 0,
          })),
        ]}
      />

      <Panel>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Stage</TableHead>
              <SortHead label="Signed up" column="created_at" />
              <SortHead label="Last seen" column="last_sign_in_at" />
              <SortHead label="Credits" column="credits" right />
              <SortHead label="Paid" column="revenue_cents" right />
              <SortHead label="Jobs" column="generations" right />
              <SortHead label="Last emailed" column="last_emailed_at" />
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.rows.length === 0 && <EmptyRow colSpan={9}>No users match.</EmptyRow>}
            {result.rows.map((u) => (
              <TableRow key={u.id}>
                <TableCell>
                  <UserLink id={u.id} email={u.email} />
                  {u.is_admin && <span className="ml-2 rounded bg-brand-black px-1.5 py-0.5 text-[10px] font-semibold text-white">ADMIN</span>}
                  <div className="text-xs text-gray-500">
                    {u.name || "—"}
                    {u.provider ? ` · ${u.provider}` : ""}
                  </div>
                </TableCell>
                <TableCell>
                  <StageBadge stage={u.stage} />
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">{timeAgo(u.created_at, now)}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">{timeAgo(u.last_sign_in_at, now)}</TableCell>
                <TableCell className="text-right tabular-nums">{u.credits.toLocaleString()}</TableCell>
                <TableCell className="text-right tabular-nums">{u.revenue_cents ? formatMoney(u.revenue_cents) : "—"}</TableCell>
                <TableCell className="text-right tabular-nums" title={u.last_generation_tool ? `Last: ${TOOL_LABELS[u.last_generation_tool] ?? u.last_generation_tool}` : undefined}>
                  {u.generations}
                  {u.failed_generations > 0 && <span className="text-xs text-red-600"> ({u.failed_generations} failed)</span>}
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm text-gray-500">{u.last_emailed_at ? timeAgo(u.last_emailed_at, now) : "—"}</TableCell>
                <TableCell className="text-right">
                  {u.email && (
                    <EmailDialogButton
                      userId={u.id}
                      recipient={{ name: greetingName(u.name, u.email), email: u.email, credits: u.credits }}
                      template={STAGE_TEMPLATE[u.stage]}
                      context={emailContext}
                    />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>

      <Pager basePath="/admin/users" params={keep} page={result.page} totalPages={result.totalPages} total={result.total} pageSize={PAGE_SIZE} noun="users" />
    </div>
  )
}
