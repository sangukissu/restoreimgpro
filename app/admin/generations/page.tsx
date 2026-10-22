import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyRow, FilterTabs, Panel, UserLink } from "@/components/admin/AdminUi"
import EmailDialogButton from "@/components/admin/EmailDialogButton"
import { Pager, parsePage } from "@/components/admin/Pager"
import { StatusBadge } from "@/components/admin/StatusBadge"
import { requireAdminPage } from "@/lib/admin/guard"
import { GENERATION_FILTERS, PAGE_SIZE, countGenerations, getRequestNow, listGenerations, usersById } from "@/lib/admin/data"
import { greetingName } from "@/lib/admin/email/render"
import { adminEmailContext } from "@/lib/admin/email/send"
import { formatDate, shortId, timeAgo } from "@/lib/admin/format"
import { TOOL_LABELS } from "@/lib/admin/types"

const STATE_LABELS: Record<string, string> = { "": "All", failed: "Failed", stuck: "Stuck", in_progress: "In progress", completed: "Completed" }

export default async function AdminGenerations({ searchParams }: { searchParams: Promise<{ state?: string; tool?: string; page?: string }> }) {
  await requireAdminPage()
  const { state: rawState, tool: rawTool, page: rawPage } = await searchParams
  const state = (GENERATION_FILTERS as readonly string[]).includes(rawState ?? "") ? (rawState as string) : ""
  const tool = rawTool && rawTool in TOOL_LABELS ? rawTool : ""
  const now = getRequestNow()

  const [result, stateCounts, toolCounts] = await Promise.all([
    listGenerations({ state, tool, page: parsePage(rawPage) }),
    Promise.all(GENERATION_FILTERS.map((s) => countGenerations(s, tool))),
    Promise.all(["", ...Object.keys(TOOL_LABELS)].map((t) => countGenerations(state, t))),
  ])
  const users = await usersById(result.rows.map((g) => g.user_id))
  const emailContext = adminEmailContext()

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">
        Every job across all tools. Stuck means it hasn&apos;t completed or failed for over an hour. Add person, remove person and family portrait only
        record successful jobs, so their failures don&apos;t appear here.
      </p>
      <FilterTabs
        base="/admin/generations"
        param="state"
        current={state}
        keep={{ tool: tool || undefined }}
        options={GENERATION_FILTERS.map((s, i) => ({ value: s, label: STATE_LABELS[s], count: stateCounts[i] }))}
      />
      <FilterTabs
        base="/admin/generations"
        param="tool"
        current={tool}
        keep={{ state: state || undefined }}
        options={["", ...Object.keys(TOOL_LABELS)].map((t, i) => ({ value: t, label: t ? TOOL_LABELS[t] : "All tools", count: toolCounts[i] }))}
      />
      <Panel>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Job</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Tool</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Error</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.rows.length === 0 && <EmptyRow colSpan={7}>No jobs.</EmptyRow>}
            {result.rows.map((g) => {
              const user = users.get(g.user_id)
              return (
                <TableRow key={`${g.tool}:${g.id}`}>
                  <TableCell className="font-mono text-xs" title={g.id}>
                    {shortId(g.id)}
                  </TableCell>
                  <TableCell>
                    <UserLink id={g.user_id} email={user?.email} />
                  </TableCell>
                  <TableCell className="text-sm">{TOOL_LABELS[g.tool] ?? g.tool}</TableCell>
                  <TableCell>
                    <StatusBadge status={g.state} />
                    {g.state !== g.status && <div className="mt-1 text-xs text-gray-500">{g.status}</div>}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm">
                    {formatDate(g.created_at)}
                    <div className="text-xs text-gray-500">{timeAgo(g.created_at, now)}</div>
                  </TableCell>
                  <TableCell className="max-w-sm text-xs text-red-600">{g.error_message ?? "—"}</TableCell>
                  <TableCell className="text-right">
                    {user?.email && (g.state === "failed" || g.state === "stuck") && (
                      <EmailDialogButton
                        userId={user.id}
                        recipient={{ name: greetingName(user.name, user.email), email: user.email, credits: user.credits }}
                        template="generation_failed"
                        context={emailContext}
                      />
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Panel>
      <Pager
        basePath="/admin/generations"
        params={{ state, tool }}
        page={result.page}
        totalPages={result.totalPages}
        total={result.total}
        pageSize={PAGE_SIZE}
        noun="jobs"
      />
    </div>
  )
}
