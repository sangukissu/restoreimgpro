import type { GroupOption } from "@/components/admin/CaseActions"
import { parsePage } from "@/components/admin/Pager"
import { EmailsView } from "@/components/admin/views"
import { requireAdminPage } from "@/lib/admin/guard"
import { getRequestNow, listEmailLogs } from "@/lib/admin/data"
import { greetingName } from "@/lib/admin/email/render"
import { adminEmailContext } from "@/lib/admin/email/send"
import { MAX_SEGMENT_RECIPIENTS, SEGMENTS, countSegment, segmentMembers } from "@/lib/admin/segments"

// Group sends go out in batches of 100 with a pause between them.
export const maxDuration = 300

export default async function AdminEmails({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdminPage()
  const { page } = await searchParams
  const now = getRequestNow()
  const [logs, groups] = await Promise.all([
    listEmailLogs(parsePage(page)),
    Promise.all(
      SEGMENTS.map(async (s): Promise<GroupOption> => {
        const [count, sample] = await Promise.all([countSegment(s.key, now), segmentMembers(s.key, 1, now)])
        const first = sample.rows[0]
        return { key: s.key, label: s.label, count, template: s.template, sample: first ? { name: greetingName(first.name), email: first.email, credits: first.credits } : null }
      })
    ),
  ])
  return <EmailsView logs={logs} groups={groups} context={adminEmailContext()} maxRecipients={MAX_SEGMENT_RECIPIENTS} now={now} />
}
