import { parsePage } from "@/components/admin/Pager"
import { TodayView } from "@/components/admin/views"
import { requireAdminPage } from "@/lib/admin/guard"
import { getOverview, getRequestNow, listQueue, usersById } from "@/lib/admin/data"

export default async function AdminToday({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdminPage()
  const { page } = await searchParams
  const [overview, queue] = await Promise.all([getOverview(), listQueue(parsePage(page))])
  const users = await usersById(queue.rows.map((row) => row.user_id))
  return <TodayView queue={queue} users={users} overview={overview} now={getRequestNow()} />
}
