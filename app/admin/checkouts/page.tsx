import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyRow, FilterTabs, Panel, UserLink } from "@/components/admin/AdminUi"
import EmailDialogButton from "@/components/admin/EmailDialogButton"
import { Pager, parsePage } from "@/components/admin/Pager"
import { StatusBadge } from "@/components/admin/StatusBadge"
import { requireAdminPage } from "@/lib/admin/guard"
import { CHECKOUT_FILTERS, PAGE_SIZE, checkoutState, countCheckouts, getRequestNow, listCheckouts, usersById } from "@/lib/admin/data"
import { greetingName } from "@/lib/admin/email/render"
import { adminEmailContext } from "@/lib/admin/email/send"
import { formatDate, formatMoney, timeAgo } from "@/lib/admin/format"

const LABELS: Record<string, string> = { "": "All", abandoned: "Abandoned", completed: "Completed", failed: "Failed", open: "Open now" }

export default async function AdminCheckouts({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  await requireAdminPage()
  const { status: raw, page: rawPage } = await searchParams
  const status = (CHECKOUT_FILTERS as readonly string[]).includes(raw ?? "") ? (raw as string) : ""
  const now = getRequestNow()

  const [result, counts] = await Promise.all([
    listCheckouts(status, parsePage(rawPage), now),
    Promise.all(CHECKOUT_FILTERS.map((f) => countCheckouts(f, now))),
  ])
  const users = await usersById(result.rows.map((c) => c.user_id))
  const emailContext = adminEmailContext()

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">
        Every time someone opens checkout. Abandoned means opened over 30 minutes ago and never completed or failed. Exit reasons come from the
        feedback prompt shown when people leave checkout.
      </p>
      <FilterTabs base="/admin/checkouts" current={status} options={CHECKOUT_FILTERS.map((f, i) => ({ value: f, label: LABELS[f], count: counts[i] }))} />
      <Panel>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Opened</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Exit reason</TableHead>
              <TableHead>Reminder</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.rows.length === 0 && <EmptyRow colSpan={8}>No checkouts.</EmptyRow>}
            {result.rows.map((c) => {
              const user = users.get(c.user_id)
              const state = checkoutState(c, now)
              return (
                <TableRow key={c.id}>
                  <TableCell className="whitespace-nowrap text-sm">{formatDate(c.created_at)}</TableCell>
                  <TableCell>
                    <UserLink id={c.user_id} email={user?.email} />
                    {user && user.completed_payments > 0 && state !== "completed" && (
                      <div className="text-xs text-emerald-700">has paid before</div>
                    )}
                  </TableCell>
                  <TableCell className="text-sm">
                    {c.plan_id ?? "—"}
                    {c.country_code && <span className="text-gray-500"> · {c.country_code}</span>}
                  </TableCell>
                  <TableCell>{c.price_cents != null ? formatMoney(c.price_cents) : "—"}</TableCell>
                  <TableCell>
                    <StatusBadge status={state} />
                  </TableCell>
                  <TableCell className="max-w-xs text-sm">
                    {c.exit_reason ?? "—"}
                    {c.exit_note && <div className="text-xs text-gray-500">“{c.exit_note}”</div>}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-gray-500">{c.reminder_sent_at ? timeAgo(c.reminder_sent_at, now) : "—"}</TableCell>
                  <TableCell className="text-right">
                    {user?.email && state === "abandoned" && (
                      <EmailDialogButton
                        userId={user.id}
                        recipient={{ name: greetingName(user.name, user.email), email: user.email, credits: user.credits }}
                        template="abandoned_checkout"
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
      <Pager basePath="/admin/checkouts" params={{ status }} page={result.page} totalPages={result.totalPages} total={result.total} pageSize={PAGE_SIZE} noun="checkouts" />
    </div>
  )
}
