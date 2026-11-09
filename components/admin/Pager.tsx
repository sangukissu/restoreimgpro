import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

export function parsePage(value: string | undefined) {
  return Math.max(1, Number.parseInt(value ?? "1", 10) || 1)
}

const STEP = "inline-flex h-11 items-center gap-1 rounded-full bg-surface-2 px-4 text-[14px] font-medium text-ink-3 transition-colors hover:bg-surface-3"

/** Previous and next, keeping the page's filters. */
export function Pager({
  basePath,
  params,
  page,
  totalPages,
  total,
  pageSize,
  noun = "items",
}: {
  basePath: string
  params: Record<string, string | undefined>
  page: number
  totalPages: number
  total: number
  pageSize: number
  noun?: string
}) {
  if (total === 0) return null
  const href = (target: number) => {
    const sp = new URLSearchParams()
    for (const [key, value] of Object.entries(params)) if (value && key !== "page") sp.set(key, value)
    if (target > 1) sp.set("page", String(target))
    const qs = sp.toString()
    return qs ? `${basePath}?${qs}` : basePath
  }
  const first = (page - 1) * pageSize + 1
  const last = Math.min(total, page * pageSize)

  return (
    <div className="flex items-center justify-between gap-2 pt-1">
      <span className="text-[13px] tabular-nums text-ink-6">
        {first.toLocaleString()}–{last.toLocaleString()} of {total.toLocaleString()} {noun}
      </span>
      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          <Link href={href(page - 1)} aria-label="Previous page" aria-disabled={page <= 1} className={cn(STEP, page <= 1 && "pointer-events-none opacity-40")}>
            <ChevronLeft className="size-4" />
          </Link>
          <Link href={href(page + 1)} aria-label="Next page" aria-disabled={page >= totalPages} className={cn(STEP, page >= totalPages && "pointer-events-none opacity-40")}>
            <ChevronRight className="size-4" />
          </Link>
        </div>
      )}
    </div>
  )
}
