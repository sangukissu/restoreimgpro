import { notFound } from "next/navigation"
import { CaseView } from "@/components/admin/views"
import { requireAdminPage } from "@/lib/admin/guard"
import { getFocus, getRequestNow, getUserDetail, isUuid } from "@/lib/admin/data"
import { adminEmailContext } from "@/lib/admin/email/send"
import { buildHistory } from "@/lib/admin/history"

// Deleting an account removes every stored file, which can take a while.
export const maxDuration = 60

export default async function AdminUser({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ focus?: string; all?: string }> }) {
  await requireAdminPage()
  const { id } = await params
  if (!isUuid(id)) notFound()
  const { focus: ref, all } = await searchParams

  const [detail, focus] = await Promise.all([getUserDetail(id), getFocus(ref, id)])
  if (!detail) notFound()

  return <CaseView detail={detail} focus={focus} history={buildHistory(detail)} context={adminEmailContext()} showAll={all === "1"} now={getRequestNow()} />
}
