import { parsePage } from "@/components/admin/Pager"
import { FeedbackView } from "@/components/admin/views"
import { requireAdminPage } from "@/lib/admin/guard"
import { FEEDBACK_FILTERS, getFeedbackStats, getRequestNow, listFeedback, usersById } from "@/lib/admin/data"

export default async function AdminFeedback({ searchParams }: { searchParams: Promise<{ filter?: string; page?: string }> }) {
  await requireAdminPage()
  const { filter: raw, page } = await searchParams
  const filter = (FEEDBACK_FILTERS as readonly string[]).includes(raw ?? "") ? (raw as string) : "open"
  const [result, stats] = await Promise.all([listFeedback(filter, parsePage(page)), getFeedbackStats()])
  const users = await usersById(result.rows.map((row) => row.user_id))
  return <FeedbackView result={result} users={users} stats={stats} filter={filter} filters={FEEDBACK_FILTERS} now={getRequestNow()} />
}
