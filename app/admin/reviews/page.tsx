import Link from "next/link"
import { Empty, PageHead, Plate, ROW } from "@/components/admin/AdminUi"
import { Filters, type FilterGroup } from "@/components/admin/Filters"
import { ReviewActions } from "@/components/admin/ReviewActions"
import { requireAdminPage } from "@/lib/admin/guard"
import { getRequestNow, usersById } from "@/lib/admin/data"
import { formatDate, timeAgo } from "@/lib/admin/format"
import { supabaseAdmin } from "@/utils/supabase/admin"
import { MIN_REVIEWS_TO_SHOW, type ReviewStatus } from "@/lib/reviews"

const FILTERS: { key: ReviewStatus; label: string }[] = [
  { key: "waiting", label: "Waiting" },
  { key: "approved", label: "On the site" },
  { key: "hidden", label: "Hidden" },
]

type Row = {
  id: string
  user_id: string
  body: string
  edited_body: string | null
  display_name: string | null
  country: string | null
  show_words: boolean
  show_name: boolean
  source: "thumbs_up" | "message"
  status: ReviewStatus
  reviewed_by: string | null
  created_at: string
}

/** Customer reviews: nothing reaches the site until it's approved here. */
export default async function AdminReviews({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  await requireAdminPage()
  const { filter: raw } = await searchParams
  const filter: ReviewStatus = FILTERS.some((f) => f.key === raw) ? (raw as ReviewStatus) : "waiting"
  const now = getRequestNow()

  const [{ data, error }, { count: liveCount }] = await Promise.all([
    supabaseAdmin.from("customer_reviews").select("*").eq("status", filter).order("created_at", { ascending: false }).limit(200),
    supabaseAdmin.from("customer_reviews").select("id", { count: "exact", head: true }).eq("status", "approved").eq("show_words", true),
  ])
  if (error) throw new Error(error.message)
  const rows = (data ?? []) as Row[]
  const users = await usersById(rows.map((r) => r.user_id))
  const live = liveCount ?? 0

  const groups: FilterGroup[] = [
    { label: "Show", options: FILTERS.map((f) => ({ label: f.label, href: f.key === "waiting" ? "/admin/reviews" : `/admin/reviews?filter=${f.key}`, active: filter === f.key })) },
  ]

  return (
    <>
      <PageHead title="Reviews" />
      <div className="text-[13.5px] leading-[19px] text-ink-5">
        {live >= MIN_REVIEWS_TO_SHOW
          ? `${live} approved reviews are on the site.`
          : `${live} of ${MIN_REVIEWS_TO_SHOW} approved. The reviews section appears on the site once ${MIN_REVIEWS_TO_SHOW} are approved.`}
      </div>
      <Filters groups={groups} />
      <Plate>
        {rows.length === 0 ? (
          <Empty>{filter === "waiting" ? "No reviews waiting." : "None here."}</Empty>
        ) : (
          <ul>
            {rows.map((r) => {
              const user = users.get(r.user_id)
              const words = r.edited_body || r.body
              return (
                <li key={r.id} className={`${ROW} py-3.5`}>
                  <div className="flex items-baseline justify-between gap-3">
                    <Link href={`/admin/users/${r.user_id}`} className="min-w-0 truncate text-[14px] font-medium text-ink hover:underline">
                      {user?.email ?? r.user_id}
                    </Link>
                    <span className="shrink-0 text-[12.5px] text-ink-6" title={formatDate(r.created_at)}>{timeAgo(r.created_at, now)}</span>
                  </div>
                  <blockquote className="mt-1.5 whitespace-pre-line text-[15px] leading-[1.55] text-ink">“{words}”</blockquote>
                  {r.edited_body ? (
                    <div className="mt-1.5 whitespace-pre-line text-[13px] leading-[1.5] text-ink-6">They wrote: “{r.body}”</div>
                  ) : null}
                  <div className="mt-1.5 text-[13px] leading-[19px] text-ink-6">
                    {r.display_name ? `${r.display_name}` : "No name"}
                    {r.country ? ` · ${r.country}` : ""}
                    {" · "}
                    {r.show_words ? (r.show_name ? "may show words and name" : "may show words, not name") : "private: did not allow the site"}
                    {" · "}
                    {r.source === "thumbs_up" ? "asked after a thumbs up" : "asked by dashboard message"}
                    {r.reviewed_by ? ` · last changed by ${r.reviewed_by}` : ""}
                  </div>
                  <ReviewActions id={r.id} status={r.status} canShow={r.show_words} words={words} />
                </li>
              )
            })}
          </ul>
        )}
      </Plate>
    </>
  )
}
