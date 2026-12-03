import Link from "next/link"
import { BTN_SMALL, Dot, Empty, FIELD, Fact, PageHead, Plate, ROW, RowLink, Section, Status, type Tone, toneFor } from "@/components/admin/AdminUi"
import { AllPhotos, ItemPhotos } from "@/components/admin/Photos"
import { CaseActions, DeleteAccountButton, DoneButton, GroupEmailButton, type EmailContext, type GroupOption } from "@/components/admin/CaseActions"
import { SentEmailRow, TemplateRow } from "@/components/admin/EmailLog"
import { Filters, type FilterGroup } from "@/components/admin/Filters"
import { BackLink, CopyTextButton } from "@/components/admin/FormBits"
import { ConversationPanel } from "@/components/admin/Conversation"
import { TouchUpPanel } from "@/components/admin/TouchUpPanel"
import { Pager } from "@/components/admin/Pager"
import { PAGE_SIZE, type Paged, type SearchHit, type UserDetail, type UserSort } from "@/lib/admin/data"
import { greetingName } from "@/lib/admin/email/render"
import { ADMIN_EMAIL_TEMPLATES } from "@/lib/admin/email/templates"
import { describeAudit, formatDate, formatMoney, plural, shortDate, shortId, timeAgo } from "@/lib/admin/format"
import { presetFor } from "@/lib/admin/presets"
import { STAGE_TEMPLATE, USER_TABS, type GroupCounts, type GroupKey } from "@/lib/admin/segments"
import {
  LIFECYCLE_LABELS,
  TOOL_LABELS,
  type AdminUserSummary,
  type AuditRow,
  type CheckoutRow,
  type DeletionRow,
  type EmailLogRow,
  type FeedbackRow,
  type FeedbackStats,
  type FocusDetail,
  type GenerationRow,
  type HistoryEvent,
  type JobDetail,
  type Overview,
  type PaymentRow,
  type QueueKind,
  type QueueRow,
  type RetentionRun,
  deletedLabel,
} from "@/lib/admin/types"
import { FEEDBACK_REASONS, FEEDBACK_TOOL_LABELS, HELP_TOPICS, feedbackOptionLabel, isFeedbackTool } from "@/lib/product-feedback"

type Users = Map<string, AdminUserSummary>

export function hrefWith(base: string, params: Record<string, string | undefined>) {
  const sp = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) if (value) sp.set(key, value)
  const qs = sp.toString()
  return qs ? `${base}?${qs}` : base
}

const caseHref = (userId: string, ref?: string) => (ref ? `/admin/users/${userId}?focus=${ref}` : `/admin/users/${userId}`)

function reasonLabel(tool: string | null, reason: string | null) {
  return isFeedbackTool(tool) ? feedbackOptionLabel(FEEDBACK_REASONS[tool], reason) : reason ?? ""
}

const toolName = (tool: string | null | undefined) => TOOL_LABELS[tool ?? ""] ?? tool ?? ""

// ---------------------------------------------------------------------------
// Today
// ---------------------------------------------------------------------------

const QUEUE_META: Record<QueueKind, { label: string; tone: Tone }> = {
  help: { label: "Help message", tone: "warn" },
  report: { label: "Bad result", tone: "bad" },
  credit_not_returned: { label: "Credit not returned", tone: "bad" },
  job_failed: { label: "Job failed", tone: "bad" },
  job_stuck: { label: "Job stuck", tone: "warn" },
  payment_failed: { label: "Payment failed", tone: "warn" },
  reply: { label: "Reply", tone: "warn" },
}

function queueDetail(row: QueueRow) {
  if (row.kind === "help") return [feedbackOptionLabel(HELP_TOPICS, row.reason), row.detail].filter(Boolean).join(" · ")
  if (row.kind === "report") return [toolName(row.tool), reasonLabel(row.tool, row.reason), row.detail].filter(Boolean).join(" · ")
  if (row.kind === "payment_failed") return [row.reason, row.detail].filter(Boolean).join(" · ")
  if (row.kind === "reply") return `In the dashboard: ${row.detail}`
  return [toolName(row.tool), row.detail].filter(Boolean).join(" · ")
}

function Numbers({ o }: { o: Overview }) {
  const conversion = o.total_users ? ((o.customers / o.total_users) * 100).toFixed(1) : "0"
  const cells: { label: string; value: string; note?: string; href?: string; alert?: boolean }[] = [
    { label: "Users", value: o.total_users.toLocaleString(), note: `+${o.signups_24h} today, +${o.signups_7d} this week`, href: "/admin/users" },
    { label: "Customers", value: o.customers.toLocaleString(), note: `${conversion}% conversion`, href: "/admin/users?group=customers" },
    { label: "Revenue", value: formatMoney(o.revenue_total_cents), note: `${formatMoney(o.revenue_30d_cents)} in 30 days`, href: "/admin/payments?status=completed" },
    { label: "Purchases, 7 days", value: String(o.purchases_7d), note: `${o.abandoned_checkouts} left checkout`, href: "/admin/payments?show=checkouts&status=abandoned" },
    { label: "Generations, 7 days", value: o.generations_7d.toLocaleString(), note: `${o.generations_active} running`, href: "/admin/generations" },
    { label: "Failed, 7 days", value: String(o.generations_failed_7d), href: "/admin/generations?state=failed", alert: o.generations_failed_7d > 0 },
    { label: "Stuck", value: String(o.generations_stuck), href: "/admin/generations?state=stuck", alert: o.generations_stuck > 0 },
    { label: "Unspent credits", value: o.outstanding_credits.toLocaleString() },
  ]
  return (
    <Plate className="grid grid-cols-2 gap-x-4 gap-y-3 py-4 sm:grid-cols-4">
      {cells.map((c) => {
        const body = (
          <>
            <div className="text-[13px] text-ink-6">{c.label}</div>
            <div className={`text-[19px] font-medium tabular-nums tracking-[-0.02em] ${c.alert ? "text-red-600" : "text-ink"}`}>{c.value}</div>
            {c.note && <div className="text-[12.5px] leading-4 text-ink-6">{c.note}</div>}
          </>
        )
        return c.href ? <Link key={c.label} href={c.href}>{body}</Link> : <div key={c.label}>{body}</div>
      })}
    </Plate>
  )
}

/** The cleanup runs at 00:00 UTC; a report older than this means a night was missed. */
const CLEANUP_LATE_MS = 36 * 3_600_000

/**
 * Media cleanup: whether last night's run happened and what it counted or deleted, and how to switch deleting on.
 * Until MEDIA_CLEANUP=on it only counts (lib/media-retention-cleanup).
 */
function MediaCleanup({ run, cleanupOn, now }: { run: RetentionRun | null; cleanupOn: boolean; now: number }) {
  const r = run?.report
  const late = !run || now - Date.parse(run.at) > CLEANUP_LATE_MS
  const counting = r?.mode !== "delete"
  const errors = r?.errors ?? []
  const tone: Tone = late || errors.length ? "bad" : counting ? "warn" : "good"
  const state = !run ? "Hasn't run yet" : late ? `Hasn't run since ${timeAgo(run.at, now)}` : counting ? "Counting only, nothing deleted" : "Deleting"
  const n = (v: number | undefined) => (v ?? 0).toLocaleString()
  const lines = r
    ? [
        counting
          ? `Would delete the uploads of ${plural(r.uploads?.rows ?? 0, "job")} older than 30 days (${plural(r.uploads?.files ?? 0, "file")})`
          : `Deleted the uploads of ${plural(r.uploads?.rows ?? 0, "job")} older than 30 days (${plural(r.uploads?.files ?? 0, "file")})${r.uploads?.orphansDeleted ? `, plus ${n(r.uploads.orphansDeleted)} stray uploads` : ""}`,
        counting ? `${n(r.warnings?.due)} inactive accounts to warn by email` : `${n(r.warnings?.sent)} warning emails sent`,
        counting ? `${n(r.expired?.due)} inactive accounts to clear` : `${n(r.expired?.deleted)} inactive accounts cleared`,
      ]
    : []
  return (
    <Plate className="space-y-2 py-4">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[15px] font-medium text-ink">Media cleanup</span>
        {run ? <span className="text-[13px] tabular-nums text-ink-6">Last run {timeAgo(run.at, now)}</span> : null}
      </div>
      <div className="flex items-center gap-1.5 text-[13.5px] text-ink-4">
        <Dot tone={tone} />
        {state}
      </div>
      {lines.length > 0 && (
        <ul className="space-y-0.5 text-[13.5px] leading-5 text-ink-5">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      {errors.length > 0 && <div className="text-[13px] leading-5 text-red-600 dark:text-red-400">{plural(errors.length, "error")}: {errors[0]}</div>}
      {r?.stoppedEarly && <div className="text-[13px] leading-5 text-ink-6">Ran out of time; the rest is picked up the next night.</div>}
      {counting && (
        <div className="text-[13px] leading-5 text-ink-6">
          {cleanupOn
            ? "Switched on: deleting starts at the next nightly run (00:00 UTC)."
            : "Happy with the count? In Cloudflare, open the bringback Worker, Settings, Variables and Secrets, and add MEDIA_CLEANUP with the value on. Deleting starts at the next nightly run (00:00 UTC)."}
        </div>
      )}
      <Link href="/admin/audit?filter=retention" className="inline-block text-[13px] text-ink-5 underline decoration-dashed underline-offset-4">
        Every report
      </Link>
    </Plate>
  )
}

export function TodayView({
  queue,
  users,
  overview,
  retention,
  cleanupOn,
  now,
}: {
  queue: Paged<QueueRow>
  users: Users
  overview: Overview
  retention: RetentionRun | null
  cleanupOn: boolean
  now: number
}) {
  return (
    <>
      <PageHead title="Today" aside={queue.total > 0 ? <span className="text-[14px] tabular-nums text-ink-6">{plural(queue.total, "thing")} to do</span> : undefined} />
      <Plate>
        {queue.rows.length === 0 ? (
          <Empty>Nothing needs you right now.</Empty>
        ) : (
          <ul>
            {queue.rows.map((row) => {
              const meta = QUEUE_META[row.kind]
              const detail = queueDetail(row)
              return (
                <li key={row.ref} className={`${ROW} flex items-center gap-3`}>
                  <RowLink href={caseHref(row.user_id, row.ref)}>
                    <Dot tone={meta.tone} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-[15px] leading-5 text-ink">{meta.label}</span>
                        <span className="shrink-0 text-[13px] tabular-nums text-ink-6">{timeAgo(row.at, now)}</span>
                      </span>
                      <span className="block truncate text-[13.5px] leading-[18px] text-ink-5">{users.get(row.user_id)?.email ?? shortId(row.user_id)}</span>
                      {detail && <span className="line-clamp-2 block text-[13px] leading-[18px] text-ink-6">{detail}</span>}
                    </span>
                  </RowLink>
                  <DoneButton refId={row.ref} userId={row.user_id} handled={false} />
                </li>
              )
            })}
          </ul>
        )}
      </Plate>
      <Pager basePath="/admin" params={{}} page={queue.page} totalPages={queue.totalPages} total={queue.total} pageSize={PAGE_SIZE} noun="to do" />
      <Numbers o={overview} />
      <MediaCleanup run={retention} cleanupOn={cleanupOn} now={now} />
    </>
  )
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

const SORT_LABELS: Record<UserSort, string> = {
  last_activity_at: "Latest activity",
  created_at: "Newest signups",
  last_paid_at: "Latest payment",
  revenue_cents: "Paid most",
  generations: "Most jobs",
  credits: "Credits",
  last_emailed_at: "Last emailed",
}

const DEFAULT_SORT: UserSort = "last_activity_at"

const sameMoment = (a: string | null | undefined, b: string, slackMs = 0) => !!a && Math.abs(new Date(a).getTime() - new Date(b).getTime()) <= slackMs

/** The thing a user did most recently, matching last_activity_at. */
function lastActivity(u: AdminUserSummary) {
  const at = u.last_activity_at
  if (sameMoment(u.last_paid_at, at)) return `Paid ${formatMoney(u.last_paid_cents ?? 0)}`
  if (sameMoment(u.last_generation_at, at)) return u.last_generation_state === "failed" ? `${toolName(u.last_generation_tool)} failed` : toolName(u.last_generation_tool)
  if (sameMoment(u.last_checkout_at, at)) return "Opened checkout"
  // Signing up signs you in a moment later.
  if (sameMoment(u.created_at, at, 2 * 60 * 1000)) return "Joined"
  return "Signed in"
}

/** One line of facts: name, when they joined, what they paid, jobs and credits. */
function userFacts(u: AdminUserSummary, now: number) {
  const money =
    u.completed_payments > 0
      ? `paid ${formatMoney(u.revenue_cents)}${u.completed_payments > 1 ? ` (${u.completed_payments}×)` : ""}`
      : u.stage === "checkout_abandoned"
        ? "stopped at checkout"
        : "never paid"
  return [
    u.name,
    `joined ${shortDate(u.created_at, now)}`,
    money,
    u.stage === "paid_no_generation" ? "no photo yet" : u.generations > 0 ? plural(u.generations, "job") : null,
    u.stage === "generation_failed" ? "last job failed" : null,
    plural(u.credits, "credit"),
  ]
    .filter(Boolean)
    .join(" · ")
}

export function UsersView({ result, counts, q, group, sort, asc, now }: { result: Paged<AdminUserSummary>; counts: GroupCounts; q: string; group: GroupKey; sort: UserSort; asc: boolean; now: number }) {
  const keep = { q: q || undefined, group: group === "all" ? undefined : group, sort: sort === DEFAULT_SORT ? undefined : sort, dir: asc ? "asc" : undefined }
  const groups: FilterGroup[] = [
    {
      label: "Show",
      options: USER_TABS.map((t) => ({
        label: `${t.label} ${(counts[t.key]?.total ?? 0).toLocaleString()}`,
        href: hrefWith("/admin/users", { ...keep, group: t.key === "all" ? undefined : t.key }),
        active: group === t.key,
      })),
    },
    {
      label: "Sort",
      options: (Object.keys(SORT_LABELS) as UserSort[]).map((s) => ({
        label: s === sort ? `${SORT_LABELS[s]} ${asc ? "↑" : "↓"}` : SORT_LABELS[s],
        href: hrefWith("/admin/users", { ...keep, sort: s === DEFAULT_SORT ? undefined : s, dir: s === sort && !asc ? "asc" : undefined }),
        active: s === sort,
      })),
    },
  ]
  return (
    <>
      <PageHead title="Users" aside={<span className="text-[13px] text-ink-6">Times in UTC</span>} />
      <form action="/admin/users">
        <input name="q" defaultValue={q} placeholder="Search email, name or user ID" aria-label="Search users" className={`${FIELD} h-12`} />
        {group !== "all" && <input type="hidden" name="group" value={group} />}
      </form>
      <Filters groups={groups} />
      <Plate>
        {result.rows.length === 0 ? (
          <Empty>No users match.</Empty>
        ) : (
          <ul>
            {result.rows.map((u) => (
              <li key={u.id} className={ROW}>
                <RowLink href={caseHref(u.id)}>
                  <Dot tone={toneFor(u.stage)} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] leading-5 text-ink">
                      {u.email || u.id}
                      {u.is_admin && <span className="text-ink-6"> · admin</span>}
                    </span>
                    <span className="block truncate text-[13px] leading-[18px] text-ink-6">{userFacts(u, now)}</span>
                  </span>
                  <span className="max-w-[45%] shrink-0 text-right" title={formatDate(u.last_activity_at)}>
                    <span className="block truncate text-[14px] leading-5 text-ink">{lastActivity(u)}</span>
                    <span className="block text-[13px] leading-[18px] tabular-nums text-ink-6">{timeAgo(u.last_activity_at, now)}</span>
                  </span>
                </RowLink>
              </li>
            ))}
          </ul>
        )}
      </Plate>
      <Pager basePath="/admin/users" params={keep} page={result.page} totalPages={result.totalPages} total={result.total} pageSize={PAGE_SIZE} noun="users" />
    </>
  )
}

// ---------------------------------------------------------------------------
// Generations
// ---------------------------------------------------------------------------

const STATE_LABELS: Record<string, string> = { "": "All", failed: "Failed", stuck: "Stuck", in_progress: "Running", completed: "Completed" }

export function GenerationsView({ result, users, state, tool, filters, now }: { result: Paged<GenerationRow>; users: Users; state: string; tool: string; filters: readonly string[]; now: number }) {
  const groups: FilterGroup[] = [
    { label: "Status", options: filters.map((s) => ({ label: STATE_LABELS[s], href: hrefWith("/admin/generations", { state: s || undefined, tool: tool || undefined }), active: state === s })) },
    { label: "Tool", options: ["", ...Object.keys(TOOL_LABELS)].map((t) => ({ label: t ? TOOL_LABELS[t] : "All tools", href: hrefWith("/admin/generations", { state: state || undefined, tool: t || undefined }), active: tool === t })) },
  ]
  return (
    <>
      <PageHead title="Generations" />
      <Filters groups={groups} />
      <Plate>
        {result.rows.length === 0 ? (
          <Empty>No jobs here.</Empty>
        ) : (
          <ul>
            {result.rows.map((g) => (
              <li key={`${g.tool}:${g.id}`} className={ROW}>
                <RowLink href={caseHref(g.user_id, `job:${g.tool}:${g.id}`)}>
                  <Dot tone={toneFor(g.state)} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] leading-5 text-ink">{toolName(g.tool)}</span>
                    <span className="block truncate text-[13.5px] leading-[18px] text-ink-5">{users.get(g.user_id)?.email ?? shortId(g.user_id)}</span>
                    {g.error_message && <span className="block truncate text-[13px] leading-[18px] text-red-600">{g.error_message}</span>}
                    {deletedLabel(g) && <span className="block text-[13px] leading-[18px] text-ink-6">{deletedLabel(g)}</span>}
                  </span>
                  <span className="shrink-0 text-[13px] tabular-nums text-ink-6">{timeAgo(g.created_at, now)}</span>
                </RowLink>
              </li>
            ))}
          </ul>
        )}
      </Plate>
      <Pager basePath="/admin/generations" params={{ state, tool }} page={result.page} totalPages={result.totalPages} total={result.total} pageSize={PAGE_SIZE} noun="jobs" />
    </>
  )
}

// ---------------------------------------------------------------------------
// Payments and checkouts
// ---------------------------------------------------------------------------

const PAYMENT_LABELS: Record<string, string> = { "": "All", completed: "Completed", pending: "Pending", failed: "Failed" }
const CHECKOUT_LABELS: Record<string, string> = { "": "All", abandoned: "Abandoned", open: "Open now", failed: "Failed", completed: "Completed", recovered: "Bought later" }

export function PaymentsView(props: { show: "payments"; result: Paged<PaymentRow>; users: Users; status: string; filters: readonly string[]; now: number } | { show: "checkouts"; result: Paged<CheckoutRow>; users: Users; status: string; filters: readonly string[]; now: number }) {
  const { show, users, status, filters, now } = props
  const labels = show === "payments" ? PAYMENT_LABELS : CHECKOUT_LABELS
  const groups: FilterGroup[] = [
    {
      label: "Show",
      options: [
        { label: "Payments", href: "/admin/payments", active: show === "payments" },
        { label: "Checkouts", href: "/admin/payments?show=checkouts&status=abandoned", active: show === "checkouts" },
      ],
    },
    { label: "Status", options: filters.map((f) => ({ label: labels[f], href: hrefWith("/admin/payments", { show: show === "checkouts" ? "checkouts" : undefined, status: f || undefined }), active: status === f })) },
  ]
  return (
    <>
      <PageHead title="Payments" />
      <Filters groups={groups} />
      <Plate>
        {props.result.rows.length === 0 ? (
          <Empty>Nothing here.</Empty>
        ) : (
          <ul>
            {props.show === "payments"
              ? props.result.rows.map((p) => (
                  <li key={p.id} className={ROW}>
                    <RowLink href={caseHref(p.user_id, `payment:${p.id}`)}>
                      <Dot tone={toneFor(p.status)} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] leading-5 tabular-nums text-ink">{formatMoney(p.amount_cents)}</span>
                        <span className="block truncate text-[13.5px] leading-[18px] text-ink-5">{users.get(p.user_id)?.email ?? shortId(p.user_id)}</span>
                        <span className="block truncate text-[13px] leading-[18px] text-ink-6">{[p.payment_plan_id, `${p.credits_purchased} credits`, p.status].filter(Boolean).join(" · ")}</span>
                      </span>
                      <span className="shrink-0 text-[13px] tabular-nums text-ink-6">{timeAgo(p.created_at, now)}</span>
                    </RowLink>
                  </li>
                ))
              : props.result.rows.map((c) => (
                  <li key={c.id} className={ROW}>
                    <RowLink href={caseHref(c.user_id, `checkout:${c.id}`)}>
                      <Dot tone={toneFor(c.state)} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] leading-5 text-ink">{[c.plan_id ?? "Checkout", c.price_cents != null ? formatMoney(c.price_cents) : null].filter(Boolean).join(" · ")}</span>
                        <span className="block truncate text-[13.5px] leading-[18px] text-ink-5">{users.get(c.user_id)?.email ?? shortId(c.user_id)}</span>
                        <span className="block truncate text-[13px] leading-[18px] text-ink-6">{[CHECKOUT_LABELS[c.state], c.exit_reason, c.exit_note, c.reminder_sent_at ? "reminded" : null].filter(Boolean).join(" · ")}</span>
                      </span>
                      <span className="shrink-0 text-[13px] tabular-nums text-ink-6">{timeAgo(c.created_at, now)}</span>
                    </RowLink>
                  </li>
                ))}
          </ul>
        )}
      </Plate>
      <Pager basePath="/admin/payments" params={{ show: show === "checkouts" ? "checkouts" : undefined, status }} page={props.result.page} totalPages={props.result.totalPages} total={props.result.total} pageSize={PAGE_SIZE} noun={show} />
    </>
  )
}

// ---------------------------------------------------------------------------
// Feedback
// ---------------------------------------------------------------------------

const FEEDBACK_LABELS: Record<string, string> = { open: "To do", done: "Done", reports: "All bad results", help: "All help", likes: "Likes" }

export function FeedbackView({ result, users, stats, filter, filters, now }: { result: Paged<FeedbackRow>; users: Users; stats: FeedbackStats; filter: string; filters: readonly string[]; now: number }) {
  const likes = stats.by_tool.reduce((sum, t) => sum + t.likes, 0)
  const dislikes = stats.by_tool.reduce((sum, t) => sum + t.dislikes, 0)
  const rated = likes + dislikes
  const rate = (t: { likes: number; dislikes: number }) => (t.likes + t.dislikes ? Math.round((t.dislikes / (t.likes + t.dislikes)) * 100) : 0)
  const sorted = [...stats.by_tool].sort((a, b) => rate(b) - rate(a))
  const worst = sorted[0]
  const groups: FilterGroup[] = [{ label: "Show", options: filters.map((f) => ({ label: FEEDBACK_LABELS[f], href: hrefWith("/admin/feedback", { filter: f === "open" ? undefined : f }), active: filter === f })) }]
  const toolLabel = (t: string) => (isFeedbackTool(t) ? FEEDBACK_TOOL_LABELS[t] : t)
  return (
    <>
      <PageHead title="Feedback" />
      <Filters groups={groups} />
      <Plate>
        {result.rows.length === 0 ? (
          <Empty>Nothing here.</Empty>
        ) : (
          <ul>
            {result.rows.map((f) => {
              const help = f.kind === "help"
              const title = help ? `Help: ${feedbackOptionLabel(HELP_TOPICS, f.reason)}` : f.verdict === "like" ? `Liked ${toolName(f.tool)}` : `${toolName(f.tool)}: ${reasonLabel(f.tool, f.reason) || "Disliked"}`
              return (
                <li key={f.id} className={ROW}>
                  <RowLink href={caseHref(f.user_id, `feedback:${f.id}`)}>
                    <Dot tone={f.handled_at || f.verdict === "like" ? "idle" : help ? "warn" : "bad"} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] leading-5 text-ink">{title}</span>
                      <span className="block truncate text-[13.5px] leading-[18px] text-ink-5">{users.get(f.user_id)?.email ?? shortId(f.user_id)}</span>
                      {f.note && <span className="block truncate text-[13px] leading-[18px] text-ink-6">{f.note}</span>}
                    </span>
                    <span className="shrink-0 text-[13px] tabular-nums text-ink-6">{timeAgo(f.created_at, now)}</span>
                  </RowLink>
                </li>
              )
            })}
          </ul>
        )}
      </Plate>
      <Pager basePath="/admin/feedback" params={{ filter: filter === "open" ? undefined : filter }} page={result.page} totalPages={result.totalPages} total={result.total} pageSize={PAGE_SIZE} noun="messages" />

      <Section title="By tool">
        <Plate>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 py-4 sm:grid-cols-4">
            <Fact label="Results rated">{rated}</Fact>
            <Fact label="Dislike rate">{rated ? `${Math.round((dislikes / rated) * 100)}%` : "—"}</Fact>
            <Fact label="Fix first">{worst && rate(worst) > 0 ? toolLabel(worst.tool) : "—"}</Fact>
            <Fact label="Help messages">{stats.help}</Fact>
          </dl>
          {sorted.length > 0 && (
            <ul className="border-t border-edge/[0.08]">
              {sorted.map((t) => (
                <li key={t.tool} className={`${ROW} flex items-center gap-3 py-3`}>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] leading-5 text-ink">{toolLabel(t.tool)}</span>
                    <span className="block truncate text-[13px] leading-[18px] text-ink-6">{t.top_reason ? `${reasonLabel(t.tool, t.top_reason)} (${t.top_count})` : "No reasons given"}</span>
                  </span>
                  <span className="shrink-0 text-right text-[13px] tabular-nums text-ink-6">{t.likes} liked · {t.dislikes} disliked · {rate(t)}%</span>
                </li>
              ))}
            </ul>
          )}
        </Plate>
      </Section>
    </>
  )
}

// ---------------------------------------------------------------------------
// Emails
// ---------------------------------------------------------------------------

/** "63 people · 6 already emailed · 57 new · last sent 1d ago" */
function groupSummary(g: GroupOption, maxRecipients: number, now: number) {
  const fresh = g.count - g.emailed
  return [
    plural(g.count, "person", "people"),
    g.emailed > 0 ? `${g.emailed.toLocaleString()} already emailed` : null,
    g.emailed > 0 ? `${fresh.toLocaleString()} new` : null,
    fresh > maxRecipients ? `over the ${maxRecipients.toLocaleString()} limit` : null,
    g.lastSentAt ? `last sent ${timeAgo(g.lastSentAt, now)}` : null,
  ]
    .filter(Boolean)
    .join(" · ")
}

export function EmailsView({ logs, groups, context, maxRecipients, now }: { logs: Paged<EmailLogRow>; groups: GroupOption[]; context: EmailContext; maxRecipients: number; now: number }) {
  return (
    <>
      <PageHead title="Emails" />
      <Section title="Write to a group">
        <Plate>
          <ul>
            {groups.map((g) => (
              <li key={g.key} className={`${ROW} flex items-center gap-3 py-2.5`}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] leading-5 text-ink">{g.label}</span>
                  <span className="block text-[13px] leading-[18px] tabular-nums text-ink-6">{groupSummary(g, maxRecipients, now)}</span>
                </span>
                <GroupEmailButton group={g} context={context} maxRecipients={maxRecipients} />
              </li>
            ))}
          </ul>
        </Plate>
      </Section>
      <Section title="Sent">
        <Plate>
          {logs.rows.length === 0 ? (
            <Empty>Nothing sent yet.</Empty>
          ) : (
            <ul>
              {logs.rows.map((e) => (
                <SentEmailRow key={e.id} email={e} when={timeAgo(e.created_at, now)} fullDate={formatDate(e.created_at)} />
              ))}
            </ul>
          )}
        </Plate>
        <Pager basePath="/admin/emails" params={{}} page={logs.page} totalPages={logs.totalPages} total={logs.total} pageSize={PAGE_SIZE} noun="emails" />
      </Section>
      <Section title="Templates">
        <Plate>
          <ul>
            {ADMIN_EMAIL_TEMPLATES.map((t) => (
              <TemplateRow key={t.key} label={t.label} subject={t.subject} body={t.body} appUrl={context.appUrl} />
            ))}
          </ul>
        </Plate>
      </Section>
    </>
  )
}

// ---------------------------------------------------------------------------
// Log
// ---------------------------------------------------------------------------

const AUDIT_LABELS: Record<string, string> = { "": "All", credits: "Credits", email: "Emails", photos: "Photos", retention: "Retention", account: "Accounts", case: "Done marks", deletions: "Customer deletions" }

export function LogView(props: { filter: string; filters: string[]; users: Users; now: number } & ({ kind: "audit"; result: Paged<AuditRow> } | { kind: "deletions"; result: Paged<DeletionRow> })) {
  const { filter, filters, users, now } = props
  const groups: FilterGroup[] = [{ label: "Show", options: filters.map((f) => ({ label: AUDIT_LABELS[f], href: hrefWith("/admin/audit", { filter: f || undefined }), active: filter === f })) }]
  return (
    <>
      <PageHead title="Log" />
      <Filters groups={groups} />
      <Plate>
        {props.result.rows.length === 0 ? (
          <Empty>Nothing recorded yet.</Empty>
        ) : (
          <ul>
            {props.kind === "audit"
              ? props.result.rows.map((a) => {
                  const body = (
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] leading-5 text-ink">{describeAudit(a)}</span>
                      <span className="block truncate text-[13px] leading-[18px] text-ink-6">{[a.target_user_id ? users.get(a.target_user_id)?.email : null, a.actor_email, timeAgo(a.created_at, now)].filter(Boolean).join(" · ")}</span>
                    </span>
                  )
                  return <li key={a.id} className={ROW}>{a.target_user_id ? <RowLink href={caseHref(a.target_user_id)}>{body}</RowLink> : <div className="py-3">{body}</div>}</li>
                })
              : props.result.rows.map((d) => (
                  <li key={d.id} className={`${ROW} flex items-center gap-3 py-3`}>
                    <Dot tone={toneFor(d.status)} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] leading-5 text-ink">{d.email_at_deletion ?? "Unknown email"}</span>
                      <span className="block truncate text-[13px] leading-[18px] text-ink-6">{[d.status, d.error_message].filter(Boolean).join(" · ")}</span>
                    </span>
                    <span className="shrink-0 text-[13px] tabular-nums text-ink-6">{timeAgo(d.created_at, now)}</span>
                  </li>
                ))}
          </ul>
        )}
      </Plate>
      <Pager basePath="/admin/audit" params={{ filter }} page={props.result.page} totalPages={props.result.totalPages} total={props.result.total} pageSize={PAGE_SIZE} noun="entries" />
    </>
  )
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

export function SearchView({ q, hits }: { q: string; hits: SearchHit[] }) {
  return (
    <>
      <PageHead title="Search" />
      <form action="/admin/search">
        <input name="q" defaultValue={q} autoFocus placeholder="Email, name, or any ID" aria-label="Search" className={`${FIELD} h-12`} />
      </form>
      {q && (
        <Plate>
          {hits.length === 0 ? (
            <Empty>Nothing found for {q}.</Empty>
          ) : (
            <ul>
              {hits.map((h) => (
                <li key={h.key} className={ROW}>
                  <RowLink href={h.href}>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] leading-5 text-ink">{h.title}</span>
                      <span className="block truncate text-[13px] leading-[18px] text-ink-6">{h.sub}</span>
                    </span>
                  </RowLink>
                </li>
              ))}
            </ul>
          )}
        </Plate>
      )}
    </>
  )
}

// ---------------------------------------------------------------------------
// One customer, opened on one item
// ---------------------------------------------------------------------------

function JobFacts({ job }: { job: JobDetail }) {
  return (
    <>
      <Fact label="Status"><Status status={job.state} className="!text-[15px] !text-ink" /></Fact>
      <Fact label="When">{formatDate(job.created_at)}</Fact>
      <Fact label="Cost">{plural(job.cost, "credit")}</Fact>
      {job.credit && <Fact label="Credit">{job.credit === "returned" ? "Returned" : "Not returned"}</Fact>}
      {job.facts.map((f) => <Fact key={f.label} label={f.label}>{f.value}</Fact>)}
      {job.error_message && <div className="col-span-2"><Fact label="Error"><span className="text-red-600">{job.error_message}</span></Fact></div>}
      <div className="col-span-2"><Fact label="Job ID"><span className="break-all text-[13px] text-ink-5">{job.id}</span></Fact></div>
    </>
  )
}

function PaymentFacts({ focus }: { focus: Extract<FocusDetail, { kind: "payment" }> }) {
  const { payment: p, webhooks } = focus
  const delivered = webhooks.find((w) => w.event_type === "payment_succeeded" && w.processed)
  return (
    <>
      <Fact label="Amount">{formatMoney(p.amount_cents)}</Fact>
      <Fact label="Status"><Status status={p.status} className="!text-[15px] !text-ink" /></Fact>
      <Fact label="Plan">{p.payment_plan_id ?? "—"}</Fact>
      <Fact label="Credits bought">{p.credits_purchased}</Fact>
      <Fact label="When">{formatDate(p.created_at)}</Fact>
      <Fact label="Credits delivered">
        {delivered ? `Yes, ${formatDate(delivered.created_at)}` : p.status === "completed" ? "No record. Older payments have none" : "No"}
      </Fact>
      {p.dodo_payment_id && (
        <div className="col-span-2">
          <Fact label="Dodo payment">
            <span className="break-all text-[13px] text-ink-5">{p.dodo_payment_id}</span>
            <CopyTextButton text={p.dodo_payment_id} />
          </Fact>
        </div>
      )}
      {webhooks.length > 0 && <div className="col-span-2"><Fact label="Payment events"><span className="text-[14px] text-ink-5">{webhooks.map((w) => `${w.event_type.replace(/_/g, " ")}, ${formatDate(w.created_at)}`).join("; ")}</span></Fact></div>}
    </>
  )
}

function CheckoutFacts({ c }: { c: CheckoutRow }) {
  return (
    <>
      <Fact label="Status"><Status status={c.state} className="!text-[15px] !text-ink" /></Fact>
      <Fact label="Opened">{formatDate(c.created_at)}</Fact>
      <Fact label="Plan">{c.plan_id ?? "—"}</Fact>
      <Fact label="Price">{c.price_cents != null ? formatMoney(c.price_cents) : "—"}</Fact>
      <Fact label="Country">{c.country_code ?? "—"}</Fact>
      <Fact label="Reminder">{c.reminder_sent_at ? formatDate(c.reminder_sent_at) : "Not sent"}</Fact>
      {c.exit_reason && <div className="col-span-2"><Fact label="Why they left">{[c.exit_reason, c.exit_note].filter(Boolean).join(": ")}</Fact></div>}
    </>
  )
}

function FeedbackFacts({ f, job }: { f: FeedbackRow; job: JobDetail | null }) {
  if (f.kind === "help") {
    return (
      <>
        <Fact label="Topic">{feedbackOptionLabel(HELP_TOPICS, f.reason)}</Fact>
        <Fact label="When">{formatDate(f.created_at)}</Fact>
        <div className="col-span-2"><Fact label="Message"><span className="whitespace-pre-wrap">{f.note}</span></Fact></div>
        {f.page_path && <div className="col-span-2"><Fact label="Page">{f.page_path}</Fact></div>}
      </>
    )
  }
  return (
    <>
      <Fact label="Tool">{toolName(f.tool)}</Fact>
      <Fact label="When">{formatDate(f.created_at)}</Fact>
      <Fact label="Verdict">{f.verdict === "like" ? "Liked" : "Disliked"}</Fact>
      {f.reason && <Fact label="Reason">{reasonLabel(f.tool, f.reason)}</Fact>}
      {f.note && <div className="col-span-2"><Fact label="Their note">{f.note}</Fact></div>}
      {f.review_expires_at && <div className="col-span-2"><Fact label="Shared copy">Deleted {formatDate(f.review_expires_at)}</Fact></div>}
      {job && <><Fact label="Job status"><Status status={job.state} className="!text-[15px] !text-ink" /></Fact><Fact label="Cost">{plural(job.cost, "credit")}</Fact></>}
    </>
  )
}

function focusTitle(focus: FocusDetail) {
  switch (focus.kind) {
    case "job":
      return toolName(focus.job.tool)
    case "payment":
      return "Payment"
    case "checkout":
      return "Checkout"
    case "feedback":
      return focus.feedback.kind === "help" ? "Help message" : `${toolName(focus.feedback.tool)} feedback`
    case "reply":
      return "Dashboard conversation"
  }
}

function FocusPanel({ focus, userId }: { focus: FocusDetail; userId: string }) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="!text-[17px] !font-medium !leading-6 !tracking-[-0.02em] text-ink">{focusTitle(focus)}</h2>
        <DoneButton refId={focus.ref} userId={userId} handled={focus.handled} />
      </div>
      {focus.kind === "job" && <ItemPhotos userId={userId} tool={focus.job.tool} jobId={focus.job.id} />}
      {focus.kind === "feedback" && focus.feedback.kind === "result" && <ItemPhotos userId={userId} feedbackId={focus.feedback.id} />}
      {focus.kind === "reply" ? (
        <Plate>
          <ConversationPanel thread={focus.thread} userId={userId} />
        </Plate>
      ) : (
      <Plate>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 py-4">
          {focus.kind === "job" && <JobFacts job={focus.job} />}
          {focus.kind === "payment" && <PaymentFacts focus={focus} />}
          {focus.kind === "checkout" && <CheckoutFacts c={focus.checkout} />}
          {focus.kind === "feedback" && <FeedbackFacts f={focus.feedback} job={focus.job} />}
        </dl>
      </Plate>
      )}
      {focus.kind === "feedback" && focus.touchUp ? <TouchUpPanel touchUp={focus.touchUp} userId={userId} /> : null}
    </section>
  )
}

const HISTORY_PAGE = 40

export function CaseView({ detail, focus, history, context, showAll, now }: { detail: UserDetail; focus: FocusDetail | null; history: HistoryEvent[]; context: EmailContext; showAll: boolean; now: number }) {
  const { summary: u, auth } = detail
  const preset = presetFor(focus)
  const caseUser = { id: u.id, email: u.email, greeting: greetingName(u.name), credits: u.credits, isAdmin: u.is_admin }
  const shown = showAll ? history : history.slice(0, HISTORY_PAGE)

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <BackLink />
        <div className="hidden lg:block">
          <CaseActions user={caseUser} preset={preset} context={context} emailTemplate={STAGE_TEMPLATE[u.stage]} />
        </div>
      </div>

      <header className="flex items-start justify-between gap-4 px-1">
        <div className="min-w-0">
          <div className="flex items-center">
            <h1 className="truncate !text-[19px] !font-medium !leading-6 !tracking-[-0.02em] text-ink sm:!text-[22px] sm:!leading-7">{u.email || u.id}</h1>
            {u.email && <CopyTextButton text={u.email} />}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 text-[14px] text-ink-5">
            <Status status={u.stage} label={LIFECYCLE_LABELS[u.stage]} />
            {u.name && <span>· {u.name}</span>}
            {u.is_admin && <span>· admin</span>}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-[26px] font-medium leading-8 tabular-nums tracking-[-0.03em] text-ink">{u.credits.toLocaleString()}</div>
          <div className="text-[13px] text-ink-6">credits</div>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="min-w-0 space-y-4">
          {focus && <FocusPanel focus={focus} userId={u.id} />}
          <Plate>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 py-4 sm:grid-cols-3">
              <Fact label="Signed up"><span title={formatDate(u.created_at)}>{shortDate(u.created_at, now)} UTC</span></Fact>
              <Fact label="Last active"><span title={formatDate(u.last_activity_at)}>{timeAgo(u.last_activity_at, now)}</span></Fact>
              <Fact label="Paid">{u.revenue_cents ? `${formatMoney(u.revenue_cents)}, ${plural(u.completed_payments, "payment")}` : "Nothing yet"}</Fact>
              <Fact label="Jobs">{u.generations}{u.failed_generations > 0 ? `, ${u.failed_generations} failed` : ""}</Fact>
              <Fact label="Last emailed">{timeAgo(u.last_emailed_at, now)}</Fact>
              <Fact label="Sign-in">{[u.provider, auth?.email_confirmed_at ? "confirmed" : "not confirmed"].filter(Boolean).join(", ")}</Fact>
              <div className="col-span-2 sm:col-span-3"><Fact label="User ID"><span className="break-all text-[13px] text-ink-5">{u.id}</span><CopyTextButton text={u.id} /></Fact></div>
            </dl>
          </Plate>
          <AllPhotos userId={u.id} />
          <div className="hidden lg:block"><DeleteAccountButton user={caseUser} /></div>
        </div>

        <Section title="History" aside={<span className="text-[12.5px] text-ink-6">Credit amounts are approximate</span>}>
          <Plate>
            <ul>
              {shown.map((e) => {
                const body = (
                  <>
                    <Dot tone={e.tone} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14.5px] leading-5 text-ink">{e.title}</span>
                      {e.detail && <span className="line-clamp-2 block text-[13px] leading-[18px] text-ink-6">{e.detail}</span>}
                      <span className="block text-[12.5px] leading-[18px] text-ink-7">{timeAgo(e.at, now)}</span>
                    </span>
                    {e.credits !== undefined && e.credits !== 0 && <span className="shrink-0 text-[14px] tabular-nums text-ink-4">{e.credits > 0 ? `+${e.credits}` : `−${Math.abs(e.credits)}`}</span>}
                  </>
                )
                return (
                  <li key={e.key} className={ROW}>
                    {e.ref ? <RowLink href={caseHref(u.id, e.ref)} className="py-2.5">{body}</RowLink> : <div className="flex items-center gap-3 py-2.5">{body}</div>}
                  </li>
                )
              })}
            </ul>
          </Plate>
          {!showAll && history.length > HISTORY_PAGE && (
            <Link href={hrefWith(`/admin/users/${u.id}`, { focus: focus?.ref, all: "1" })} className={BTN_SMALL}>
              Show all {history.length}
            </Link>
          )}
        </Section>
      </div>

      <div className="lg:hidden"><DeleteAccountButton user={caseUser} /></div>
      <div className="lg:hidden">
        <CaseActions user={caseUser} preset={preset} context={context} emailTemplate={STAGE_TEMPLATE[u.stage]} />
      </div>
    </>
  )
}
