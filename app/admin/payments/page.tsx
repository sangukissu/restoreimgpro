import { parsePage } from "@/components/admin/Pager"
import { PaymentsView } from "@/components/admin/views"
import { requireAdminPage } from "@/lib/admin/guard"
import { CHECKOUT_FILTERS, PAYMENT_FILTERS, getRequestNow, listCheckouts, listPayments, usersById } from "@/lib/admin/data"

export default async function AdminPayments({ searchParams }: { searchParams: Promise<{ show?: string; status?: string; page?: string }> }) {
  await requireAdminPage()
  const { show, status: raw, page } = await searchParams
  const now = getRequestNow()

  if (show === "checkouts") {
    const status = (CHECKOUT_FILTERS as readonly string[]).includes(raw ?? "") ? (raw as string) : ""
    const result = await listCheckouts(status, parsePage(page))
    const users = await usersById(result.rows.map((c) => c.user_id))
    return <PaymentsView show="checkouts" result={result} users={users} status={status} filters={CHECKOUT_FILTERS} now={now} />
  }

  const status = (PAYMENT_FILTERS as readonly string[]).includes(raw ?? "") ? (raw as string) : ""
  const result = await listPayments(status, parsePage(page))
  const users = await usersById(result.rows.map((p) => p.user_id))
  return <PaymentsView show="payments" result={result} users={users} status={status} filters={PAYMENT_FILTERS} now={now} />
}
