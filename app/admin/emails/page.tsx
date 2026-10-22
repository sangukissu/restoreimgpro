import { Section, UserLink } from "@/components/admin/AdminUi"
import EmailComposer, { type ComposerSegment } from "@/components/admin/EmailComposer"
import { Pager, parsePage } from "@/components/admin/Pager"
import { StatusBadge } from "@/components/admin/StatusBadge"
import { requireAdminPage } from "@/lib/admin/guard"
import { PAGE_SIZE, getRequestNow, listEmailLogs } from "@/lib/admin/data"
import { greetingName } from "@/lib/admin/email/render"
import { adminEmailContext } from "@/lib/admin/email/send"
import { formatDate } from "@/lib/admin/format"
import { MAX_SEGMENT_RECIPIENTS, SEGMENTS, countSegment, isSegmentKey, segmentMembers } from "@/lib/admin/segments"

// Segment sends go out in batches of 100 with a pause between them.
export const maxDuration = 300

export default async function AdminEmails({ searchParams }: { searchParams: Promise<{ segment?: string; page?: string }> }) {
  await requireAdminPage()
  const { segment, page: rawPage } = await searchParams
  const now = getRequestNow()
  const [logs, segments] = await Promise.all([
    listEmailLogs(parsePage(rawPage)),
    Promise.all(
      SEGMENTS.map(async (s): Promise<ComposerSegment> => {
        const [count, sample] = await Promise.all([countSegment(s.key, now), segmentMembers(s.key, 1, now)])
        const first = sample.rows[0]
        return {
          key: s.key,
          label: s.label,
          count,
          template: s.template,
          sample: first ? { name: greetingName(first.name, first.email), email: first.email, credits: first.credits } : null,
        }
      })
    ),
  ])
  const { sender, appUrl } = adminEmailContext()

  return (
    <div className="space-y-10">
      <Section
        title="Send to a segment"
        description="Each person gets their own personalized copy (no shared To/CC). To email one person, use the Email button on their row."
      >
        <div className="rounded-2xl border border-gray-200 bg-white p-4">
          <EmailComposer
            mode="segment"
            segments={segments}
            defaultSegment={isSegmentKey(segment) ? segment : undefined}
            maxRecipients={MAX_SEGMENT_RECIPIENTS}
            sender={sender}
            appUrl={appUrl}
          />
        </div>
      </Section>

      <Section title="Sent emails" description="Every email sent from the admin panel, newest first.">
        <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white">
          {logs.total === 0 && <li className="p-8 text-center text-sm text-gray-500">Nothing sent yet.</li>}
          {logs.rows.map((e) => (
            <li key={e.id}>
              <details className="p-3">
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0 text-sm">
                    <span className="font-medium text-brand-black">{e.subject}</span>{" "}
                    <span className="text-gray-500">to {e.user_id ? <UserLink id={e.user_id} email={e.to_email} /> : e.to_email}</span>
                  </span>
                  <span className="flex items-center gap-2 text-xs text-gray-500">
                    <StatusBadge status={e.status} />
                    {e.batch_id && <span>segment</span>}
                    {formatDate(e.created_at)}
                  </span>
                </summary>
                <pre className="mt-3 whitespace-pre-wrap rounded-md bg-gray-50 p-3 font-sans text-sm">{e.body_text}</pre>
                <p className="mt-2 text-xs text-gray-500">
                  Sent by {e.sent_by}
                  {e.resend_id && (
                    <>
                      {" "}
                      · Resend ID <code>{e.resend_id}</code>
                    </>
                  )}
                </p>
                {e.error && <p className="mt-1 text-xs text-red-600">{e.error}</p>}
              </details>
            </li>
          ))}
        </ul>
        <Pager basePath="/admin/emails" params={{ segment }} page={logs.page} totalPages={logs.totalPages} total={logs.total} pageSize={PAGE_SIZE} noun="emails" />
      </Section>
    </div>
  )
}
