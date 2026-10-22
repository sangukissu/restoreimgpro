import { CreditCard, ShoppingCart, TriangleAlert, UserPlus } from "lucide-react"
import { Section, StatCard, UserLink } from "@/components/admin/AdminUi"
import EmailDialogButton from "@/components/admin/EmailDialogButton"
import { Pager, parsePage } from "@/components/admin/Pager"
import { requireAdminPage } from "@/lib/admin/guard"
import { PAGE_SIZE, getOverview, getRequestNow, listActivity, usersById } from "@/lib/admin/data"
import { greetingName } from "@/lib/admin/email/render"
import { adminEmailContext } from "@/lib/admin/email/send"
import { formatMoney, timeAgo } from "@/lib/admin/format"
import { ACTIVITY_TEMPLATE } from "@/lib/admin/segments"
import type { ActivityEvent } from "@/lib/admin/types"

const KIND_META: Record<ActivityEvent["kind"], { label: string; icon: typeof UserPlus; tone: string }> = {
  signup: { label: "signed up", icon: UserPlus, tone: "text-sky-600" },
  purchase: { label: "purchased", icon: CreditCard, tone: "text-emerald-600" },
  checkout_abandoned: { label: "abandoned checkout", icon: ShoppingCart, tone: "text-amber-600" },
  generation_failed: { label: "had a job fail", icon: TriangleAlert, tone: "text-red-600" },
}

export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdminPage()
  const { page: rawPage } = await searchParams
  const [stats, activity] = await Promise.all([getOverview(), listActivity(parsePage(rawPage))])
  const users = await usersById(activity.rows.map((e) => e.user_id))
  const emailContext = adminEmailContext()
  const now = getRequestNow()
  const conversion = stats.total_users ? (stats.customers / stats.total_users) * 100 : 0
  const abandoned = stats.stage_counts.checkout_abandoned ?? 0

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label="Users"
          value={stats.total_users.toLocaleString()}
          hint={`+${stats.signups_24h} today · +${stats.signups_7d} this week`}
          href="/admin/users"
        />
        <StatCard label="Customers" value={stats.customers.toLocaleString()} hint={`${conversion.toFixed(1)}% conversion`} href="/admin/users?stage=customer" />
        <StatCard
          label="Revenue"
          value={formatMoney(stats.revenue_total_cents)}
          hint={`${formatMoney(stats.revenue_30d_cents)} last 30 days`}
          href="/admin/payments?status=completed"
        />
        <StatCard label="Purchases (7d)" value={stats.purchases_7d} hint={`${abandoned} users abandoned checkout`} href="/admin/checkouts?status=abandoned" />
        <StatCard label="Generations (7d)" value={stats.generations_7d.toLocaleString()} hint={`${stats.generations_active} in progress`} href="/admin/generations" />
        <StatCard
          label="Failed (7d)"
          value={stats.generations_failed_7d}
          hint={stats.generations_failed_7d ? "Needs attention" : "All good"}
          href="/admin/generations?state=failed"
          alert={stats.generations_failed_7d > 0}
        />
        <StatCard
          label="Stuck jobs"
          value={stats.generations_stuck}
          hint="Unfinished for over an hour"
          href="/admin/generations?state=stuck"
          alert={stats.generations_stuck > 0}
        />
        <StatCard label="Unspent credits" value={stats.outstanding_credits.toLocaleString()} hint="Across all users" />
      </div>

      <Section title="Activity" description="Newest signups, purchases, abandoned checkouts and failed jobs. Email anyone straight from here.">
        <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white">
          {activity.rows.length === 0 && <li className="p-8 text-center text-sm text-gray-500">No activity yet.</li>}
          {activity.rows.map((event) => {
            const meta = KIND_META[event.kind]
            const Icon = meta.icon
            const user = users.get(event.user_id)
            const emailedSince = user?.last_emailed_at && user.last_emailed_at >= event.at
            return (
              <li key={event.key} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${meta.tone}`} />
                  <div className="min-w-0">
                    <div className="text-sm">
                      <UserLink id={event.user_id} email={user?.email} /> <span className="text-gray-500">{meta.label}</span>
                      {event.detail && <span className="text-gray-500"> · {event.detail}</span>}
                    </div>
                    <div className="text-xs text-gray-500">
                      {timeAgo(event.at, now)}
                      {emailedSince && <span className="text-emerald-700"> · emailed {timeAgo(user.last_emailed_at, now)}</span>}
                    </div>
                  </div>
                </div>
                {user?.email && (
                  <EmailDialogButton
                    userId={user.id}
                    recipient={{ name: greetingName(user.name, user.email), email: user.email, credits: user.credits }}
                    template={ACTIVITY_TEMPLATE[event.kind]}
                    context={emailContext}
                  />
                )}
              </li>
            )
          })}
        </ul>
        <Pager basePath="/admin" params={{}} page={activity.page} totalPages={activity.totalPages} total={activity.total} pageSize={PAGE_SIZE} noun="events" />
      </Section>
    </div>
  )
}
