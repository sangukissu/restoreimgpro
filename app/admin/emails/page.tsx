import type { GroupOption } from "@/components/admin/CaseActions"
import { parsePage } from "@/components/admin/Pager"
import { EmailsView } from "@/components/admin/views"
import { requireAdminPage } from "@/lib/admin/guard"
import { getRequestNow, listEmailLogs } from "@/lib/admin/data"
import { greetingName } from "@/lib/admin/email/render"
import { adminEmailContext } from "@/lib/admin/email/send"
import { MAX_SEGMENT_RECIPIENTS, SEGMENTS, groupCounts, segmentMembers } from "@/lib/admin/segments"

// Group sends go out in batches of 100 with a pause between them.
export const maxDuration = 300

export default async function AdminEmails({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdminPage()
  const { page } = await searchParams
  const now = getRequestNow()
  const [logs, counts, samples] = await Promise.all([
    listEmailLogs(parsePage(page)),
    groupCounts(),
    // One real person per group, for the preview. Someone not emailed yet when there is one.
    Promise.all(SEGMENTS.map(async (s) => (await segmentMembers(s.key, 1, true)).rows[0] ?? (await segmentMembers(s.key, 1)).rows[0] ?? null)),
  ])
  const groups = SEGMENTS.map((s, i): GroupOption => {
    const c = counts[s.key]
    const first = samples[i]
    return {
      key: s.key,
      label: s.label,
      count: c.total,
      emailed: c.emailed,
      lastSentAt: c.last_sent_at,
      template: s.template,
      sample: first ? { name: greetingName(first.name), email: first.email, credits: first.credits } : null,
    }
  })
  return <EmailsView logs={logs} groups={groups} context={adminEmailContext()} maxRecipients={MAX_SEGMENT_RECIPIENTS} now={now} />
}
