import { parsePage } from "@/components/admin/Pager"
import { TodayView } from "@/components/admin/views"
import { requireAdminPage } from "@/lib/admin/guard"
import { getLatestRetentionRun, getOverview, getRequestNow, listQueue, usersById } from "@/lib/admin/data"
import { retentionMode } from "@/lib/media-retention-cleanup"

export default async function AdminToday({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdminPage()
  const { page } = await searchParams
  const [overview, queue, retention] = await Promise.all([getOverview(), listQueue(parsePage(page)), getLatestRetentionRun()])
  const users = await usersById(queue.rows.map((row) => row.user_id))
  return (
    <TodayView
      queue={queue}
      users={users}
      overview={overview}
      retention={retention}
      cleanupOn={retentionMode() === "delete"}
      now={getRequestNow()}
    />
  )
}
