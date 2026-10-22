import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyRow, Panel, Section } from "@/components/admin/AdminUi"
import CreditAdjustForm from "@/components/admin/CreditAdjustForm"
import EmailDialogButton from "@/components/admin/EmailDialogButton"
import { CopyTextButton } from "@/components/admin/FormBits"
import { StageBadge, StatusBadge } from "@/components/admin/StatusBadge"
import { requireAdminPage } from "@/lib/admin/guard"
import { checkoutState, getRequestNow, getUserDetail, isUuid } from "@/lib/admin/data"
import { greetingName } from "@/lib/admin/email/render"
import { adminEmailContext } from "@/lib/admin/email/send"
import { formatDate, formatMoney, shortId, timeAgo } from "@/lib/admin/format"
import { STAGE_TEMPLATE } from "@/lib/admin/segments"
import { TOOL_LABELS } from "@/lib/admin/types"

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className="text-sm text-brand-black">{children}</dd>
    </div>
  )
}

export default async function AdminUser({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage()
  const { id } = await params
  if (!isUuid(id)) notFound()

  const detail = await getUserDetail(id)
  if (!detail) notFound()
  const { summary: u, auth } = detail
  const emailContext = adminEmailContext()
  const now = getRequestNow()
  const recipient = { name: greetingName(u.name, u.email), email: u.email, credits: u.credits }

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Link href="/admin/users" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-brand-black">
          <ArrowLeft className="h-4 w-4" /> Users
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold text-brand-black">{u.email || u.id}</h2>
              {u.email && <CopyTextButton text={u.email} />}
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              {u.id} <CopyTextButton text={u.id} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StageBadge stage={u.stage} />
            {u.email && (
              <EmailDialogButton
                userId={u.id}
                recipient={recipient}
                template={STAGE_TEMPLATE[u.stage]}
                context={emailContext}
                label="Send email"
                size="default"
                variant="default"
              />
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-4 lg:col-span-2">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Field label="Name">{u.name || "—"}</Field>
            <Field label="Sign-in method">{u.provider ?? "—"}</Field>
            <Field label="Signed up">{formatDate(u.created_at)}</Field>
            <Field label="Last sign-in">{u.last_sign_in_at ? timeAgo(u.last_sign_in_at, now) : "never"}</Field>
            <Field label="Email confirmed">{auth?.email_confirmed_at ? "yes" : "no"}</Field>
            <Field label="Lifetime revenue">{formatMoney(u.revenue_cents)}</Field>
            <Field label="Payments">{u.completed_payments}</Field>
            <Field label="Generations">
              {u.generations}
              {u.failed_generations > 0 && <span className="text-red-600"> ({u.failed_generations} failed)</span>}
            </Field>
            <Field label="Last emailed">{u.last_emailed_at ? timeAgo(u.last_emailed_at, now) : "never"}</Field>
          </dl>
        </div>
        <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4">
          <div>
            <div className="text-xs text-gray-500">Credit balance</div>
            <div className="text-3xl font-bold tabular-nums text-brand-black">{u.credits.toLocaleString()}</div>
          </div>
          <CreditAdjustForm userId={u.id} current={u.credits} />
        </div>
      </div>

      <Section title="Payments">
        <Panel>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Credits</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Dodo payment</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detail.payments.length === 0 && <EmptyRow colSpan={6}>No payments.</EmptyRow>}
              {detail.payments.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="whitespace-nowrap text-sm">{formatDate(p.created_at)}</TableCell>
                  <TableCell>{formatMoney(p.amount_cents)}</TableCell>
                  <TableCell>
                    <StatusBadge status={p.status} />
                  </TableCell>
                  <TableCell className="tabular-nums">{p.credits_purchased}</TableCell>
                  <TableCell className="text-sm">{p.payment_plan_id ?? "—"}</TableCell>
                  <TableCell className="text-xs text-gray-500">{p.dodo_payment_id ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </Section>

      <Section title="Checkout attempts">
        <Panel>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Opened</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Exit reason</TableHead>
                <TableHead>Reminder sent</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detail.checkouts.length === 0 && <EmptyRow colSpan={6}>No checkouts.</EmptyRow>}
              {detail.checkouts.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="whitespace-nowrap text-sm">{formatDate(c.created_at)}</TableCell>
                  <TableCell className="text-sm">
                    {c.plan_id ?? "—"}
                    {c.country_code && <span className="text-gray-500"> · {c.country_code}</span>}
                  </TableCell>
                  <TableCell>{c.price_cents != null ? formatMoney(c.price_cents) : "—"}</TableCell>
                  <TableCell>
                    <StatusBadge status={checkoutState(c, now)} />
                  </TableCell>
                  <TableCell className="max-w-xs text-sm">
                    {c.exit_reason ?? "—"}
                    {c.exit_note && <div className="text-xs text-gray-500">“{c.exit_note}”</div>}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">{c.reminder_sent_at ? timeAgo(c.reminder_sent_at, now) : "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </Section>

      <Section title="Generations" description={detail.generations.length === 100 ? "Latest 100." : undefined}>
        <Panel>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job</TableHead>
                <TableHead>Tool</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Error</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detail.generations.length === 0 && <EmptyRow colSpan={5}>No generations yet.</EmptyRow>}
              {detail.generations.map((g) => (
                <TableRow key={`${g.tool}:${g.id}`}>
                  <TableCell className="font-mono text-xs" title={g.id}>
                    {shortId(g.id)}
                  </TableCell>
                  <TableCell className="text-sm">{TOOL_LABELS[g.tool] ?? g.tool}</TableCell>
                  <TableCell>
                    <StatusBadge status={g.state} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm">{formatDate(g.created_at)}</TableCell>
                  <TableCell className="max-w-sm text-xs text-red-600">{g.error_message ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </Section>

      {detail.books.length > 0 && (
        <Section title="Memory books">
          <Panel>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {detail.books.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="text-sm">
                      {b.title || "Untitled"}
                      {b.honoree && <span className="text-gray-500"> · {b.honoree}</span>}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={b.status} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm">{formatDate(b.created_at)}</TableCell>
                    <TableCell className="whitespace-nowrap text-sm">{timeAgo(b.updated_at, now)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Panel>
        </Section>
      )}

      <Section title="Emails sent" description="Everything sent to this user from the admin panel.">
        <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white">
          {detail.emails.length === 0 && <li className="p-8 text-center text-sm text-gray-500">No emails sent yet.</li>}
          {detail.emails.map((e) => (
            <li key={e.id}>
              <details className="p-3">
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-brand-black">{e.subject}</span>
                  <span className="flex items-center gap-2 text-xs text-gray-500">
                    <StatusBadge status={e.status} />
                    {formatDate(e.created_at)} · by {e.sent_by}
                  </span>
                </summary>
                <pre className="mt-3 whitespace-pre-wrap rounded-md bg-gray-50 p-3 font-sans text-sm">{e.body_text}</pre>
                {e.error && <p className="mt-2 text-xs text-red-600">{e.error}</p>}
              </details>
            </li>
          ))}
        </ul>
      </Section>

      {detail.audit.length > 0 && (
        <Section title="Admin actions">
          <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white text-sm">
            {detail.audit.map((a) => (
              <li key={a.id} className="flex flex-wrap justify-between gap-2 p-3">
                <span>
                  <span className="font-mono text-xs">{a.action}</span> <span className="text-gray-500">{JSON.stringify(a.details)}</span>
                </span>
                <span className="text-xs text-gray-500">
                  {formatDate(a.created_at)} · {a.actor_email}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  )
}
