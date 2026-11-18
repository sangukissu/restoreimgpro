import { Empty, PageHead, Plate, ROW, Section } from "@/components/admin/AdminUi"
import { NewAnnouncementButton, type AudienceOption } from "@/components/admin/Announcements"
import { requireAdminPage } from "@/lib/admin/guard"
import { getRequestNow, listAnnouncements } from "@/lib/admin/data"
import { formatDate, plural, timeAgo } from "@/lib/admin/format"
import { SEGMENTS, countSegment } from "@/lib/admin/segments"

// One notification is written per person in the group.
export const maxDuration = 120

/** BringBack news in customers' dashboards: write one, and see who has opened the ones already sent. */
export default async function AdminAnnouncements() {
  await requireAdminPage()
  const now = getRequestNow()
  const [announcements, audiences] = await Promise.all([
    listAnnouncements(),
    Promise.all(SEGMENTS.map(async (s): Promise<AudienceOption> => ({ key: s.key, label: s.label, count: await countSegment(s.key, now) }))),
  ])
  const labelOf = (key: string) => SEGMENTS.find((s) => s.key === key)?.label ?? key

  return (
    <>
      <PageHead title="Announcements" aside={<NewAnnouncementButton audiences={audiences} />} />
      <Section title="Sent">
        <Plate>
          {announcements.length === 0 ? (
            <Empty>No announcements yet. They show under News in customers&apos; dashboards.</Empty>
          ) : (
            <ul>
              {announcements.map((a) => {
                const share = a.recipients ? Math.round((a.seen / a.recipients) * 100) : 0
                return (
                  <li key={a.id} className={`${ROW} py-3`}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate text-[15px] font-medium leading-5 text-ink">{a.title}</span>
                      <span className="shrink-0 text-[12.5px] text-ink-6" title={formatDate(a.created_at)}>{timeAgo(a.created_at, now)}</span>
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-[13.5px] leading-[19px] text-ink-5">{a.body}</div>
                    <div className="mt-1 text-[13px] tabular-nums text-ink-6">
                      {labelOf(a.segment)} · sent to {plural(a.recipients, "person", "people")} · seen by {a.seen.toLocaleString()} ({share}%){a.show_card ? " · shown as a card" : ""}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Plate>
      </Section>
    </>
  )
}
