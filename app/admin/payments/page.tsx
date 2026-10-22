import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyRow, FilterTabs, Panel, UserLink } from "@/components/admin/AdminUi"
import EmailDialogButton from "@/components/admin/EmailDialogButton"
import { Pager, parsePage } from "@/components/admin/Pager"
import { StatusBadge } from "@/components/admin/StatusBadge"
import { requireAdminPage } from "@/lib/admin/guard"
import { PAGE_SIZE, PAYMENT_FILTERS, countPayments, listPayments, usersById } from "@/lib/admin/data"
import { greetingName } from "@/lib/admin/email/render"
import { adminEmailContext } from "@/lib/admin/email/send"
import { formatDate, formatMoney } from "@/lib/admin/format"

const LABELS: Record<string, string> = { "": "All", completed: "Completed", pending: "Pending", failed: "Failed" }

export default async function AdminPayments({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  await requireAdminPage()
  const { status: raw, page: rawPage } = await searchParams
  const status = (PAYMENT_FILTERS as readonly string[]).includes(raw ?? "") ? (raw as string) : ""

  const [result, counts] = await Promise.all([listPayments(status, parsePage(rawPage)), Promise.all(PAYMENT_FILTERS.map((f) => countPayments(f)))])
  const users = await usersById(result.rows.map((p) => p.user_id))
  const emailContext = adminEmailContext()

  return (
    <div className="space-y-4">
      <FilterTabs base="/admin/payments" current={status} options={PAYMENT_FILTERS.map((f, i) => ({ value: f, label: LABELS[f], count: counts[i] }))} />
      <Panel>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Credits</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Dodo payment</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.rows.length === 0 && <EmptyRow colSpan={8}>No payments.</EmptyRow>}
            {result.rows.map((p) => {
              const user = users.get(p.user_id)
              return (
                <TableRow key={p.id}>
                  <TableCell className="whitespace-nowrap text-sm">{formatDate(p.created_at)}</TableCell>
                  <TableCell>
                    <UserLink id={p.user_id} email={user?.email} />
                  </TableCell>
                  <TableCell>{formatMoney(p.amount_cents)}</TableCell>
                  <TableCell>
                    <StatusBadge status={p.status} />
                  </TableCell>
                  <TableCell className="tabular-nums">{p.credits_purchased}</TableCell>
                  <TableCell className="text-sm">{p.payment_plan_id ?? "—"}</TableCell>
                  <TableCell className="text-xs text-gray-500">{p.dodo_payment_id ?? "—"}</TableCell>
                  <TableCell className="text-right">
                    {user?.email && (
                      <EmailDialogButton
                        userId={user.id}
                        recipient={{ name: greetingName(user.name, user.email), email: user.email, credits: user.credits }}
                        template={p.status === "completed" ? "purchase_thanks" : "abandoned_checkout"}
                        context={emailContext}
                      />
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Panel>
      <Pager basePath="/admin/payments" params={{ status }} page={result.page} totalPages={result.totalPages} total={result.total} pageSize={PAGE_SIZE} noun="payments" />
    </div>
  )
}
