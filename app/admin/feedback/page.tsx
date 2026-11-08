import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyRow, Panel, Section, StatCard, UserLink } from "@/components/admin/AdminUi"
import { requireAdminPage } from "@/lib/admin/guard"
import { getProductFeedback, getRequestNow, usersById, type ProductFeedbackRow } from "@/lib/admin/data"
import { timeAgo } from "@/lib/admin/format"
import { getR2SignedUrl } from "@/lib/r2"
import {
  FEEDBACK_REASONS,
  FEEDBACK_TOOLS,
  FEEDBACK_TOOL_LABELS,
  HELP_TOPICS,
  feedbackOptionLabel,
  isFeedbackTool,
} from "@/lib/product-feedback"

const RECENT_LIMIT = 50

function reasonLabel(row: ProductFeedbackRow) {
  return isFeedbackTool(row.tool) ? feedbackOptionLabel(FEEDBACK_REASONS[row.tool], row.reason) : row.reason ?? ""
}

function topReason(rows: ProductFeedbackRow[]) {
  const counts = new Map<string, number>()
  for (const row of rows) {
    if (row.reason) counts.set(reasonLabel(row), (counts.get(reasonLabel(row)) ?? 0) + 1)
  }
  const [top] = [...counts.entries()].sort((a, b) => b[1] - a[1])
  return top ? `${top[0]} (${top[1]})` : "—"
}

export default async function AdminFeedback() {
  await requireAdminPage()
  const rows = await getProductFeedback()
  const now = getRequestNow()

  const votes = rows.filter((row) => row.kind === "result")
  const dislikes = votes.filter((row) => row.verdict === "dislike")
  const help = rows.filter((row) => row.kind === "help")
  const recentDislikes = dislikes.filter((row) => row.reason).slice(0, RECENT_LIMIT)
  const recentHelp = help.slice(0, RECENT_LIMIT)

  const byTool = FEEDBACK_TOOLS.map((tool) => {
    const toolVotes = votes.filter((row) => row.tool === tool)
    const toolDislikes = toolVotes.filter((row) => row.verdict === "dislike")
    return {
      tool,
      likes: toolVotes.length - toolDislikes.length,
      dislikes: toolDislikes.length,
      rate: toolVotes.length ? Math.round((toolDislikes.length / toolVotes.length) * 100) : null,
      top: topReason(toolDislikes),
    }
  })

  const worst = byTool.filter((row) => row.rate !== null).sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0))[0]
  const users = await usersById([...recentDislikes, ...recentHelp].map((row) => row.user_id))
  const reviewLinks = new Map(
    await Promise.all(
      recentDislikes
        .filter((row) => row.review_key)
        .map(async (row) => [row.id, await getR2SignedUrl(row.review_key as string, 3600)] as const),
    ),
  )

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Results rated" value={votes.length} />
        <StatCard
          label="Dislike rate"
          value={votes.length ? `${Math.round((dislikes.length / votes.length) * 100)}%` : "—"}
          hint={`${dislikes.length} of ${votes.length}`}
        />
        <StatCard label="Fix first" value={worst ? FEEDBACK_TOOL_LABELS[worst.tool] : "—"} hint={worst ? `${worst.rate}% disliked · ${worst.top}` : undefined} />
        <StatCard label="Help messages" value={help.length} />
      </div>

      <Section title="By tool" description="Where people are unhappy, and why.">
        <Panel>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tool</TableHead>
                <TableHead>Liked</TableHead>
                <TableHead>Disliked</TableHead>
                <TableHead>Dislike rate</TableHead>
                <TableHead>Top reason</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {byTool.map((row) => (
                <TableRow key={row.tool}>
                  <TableCell className="text-sm font-medium">{FEEDBACK_TOOL_LABELS[row.tool]}</TableCell>
                  <TableCell className="text-sm tabular-nums">{row.likes}</TableCell>
                  <TableCell className="text-sm tabular-nums">{row.dislikes}</TableCell>
                  <TableCell className="text-sm tabular-nums">{row.rate === null ? "—" : `${row.rate}%`}</TableCell>
                  <TableCell className="text-sm">{row.top}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </Section>

      <Section title="What went wrong" description="Latest reports. Photos only appear when the customer chose to share one, for 14 days.">
        <Panel>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Tool</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Note</TableHead>
                <TableHead>Copy</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentDislikes.length === 0 && <EmptyRow colSpan={6}>No reports yet.</EmptyRow>}
              {recentDislikes.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="whitespace-nowrap text-sm text-gray-500">{timeAgo(row.created_at, now)}</TableCell>
                  <TableCell className="text-sm"><UserLink id={row.user_id} email={users.get(row.user_id)?.email} /></TableCell>
                  <TableCell className="whitespace-nowrap text-sm">{isFeedbackTool(row.tool) ? FEEDBACK_TOOL_LABELS[row.tool] : row.tool}</TableCell>
                  <TableCell className="text-sm">{reasonLabel(row)}</TableCell>
                  <TableCell className="max-w-md whitespace-normal text-sm text-gray-600">{row.note}</TableCell>
                  <TableCell className="text-sm">
                    {reviewLinks.has(row.id) ? (
                      <a href={reviewLinks.get(row.id)} target="_blank" rel="noreferrer" className="font-medium text-brand-orange hover:underline">
                        Open
                      </a>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </Section>

      <Section title="Help messages" description="Each one is also emailed to support, and replying goes straight to the customer.">
        <Panel>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Topic</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Page</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentHelp.length === 0 && <EmptyRow colSpan={5}>No messages yet.</EmptyRow>}
              {recentHelp.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="whitespace-nowrap text-sm text-gray-500">{timeAgo(row.created_at, now)}</TableCell>
                  <TableCell className="text-sm"><UserLink id={row.user_id} email={users.get(row.user_id)?.email} /></TableCell>
                  <TableCell className="whitespace-nowrap text-sm">{feedbackOptionLabel(HELP_TOPICS, row.reason)}</TableCell>
                  <TableCell className="max-w-lg whitespace-pre-wrap text-sm text-gray-600">{row.note}</TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-gray-500">{row.page_path}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </Section>
    </div>
  )
}
