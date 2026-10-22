import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export function parsePage(value: string | undefined) {
  return Math.max(1, Number.parseInt(value ?? "1", 10) || 1)
}

/** Prev / next links that keep the page's other query params (filters, search, sort). */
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
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600">
      <span className="tabular-nums">
        {first.toLocaleString()}–{last.toLocaleString()} of {total.toLocaleString()} {noun}
      </span>
      <div className="flex items-center gap-2">
        <Button asChild variant="outline" size="sm" className={page <= 1 ? "pointer-events-none opacity-50" : ""}>
          <Link href={href(page - 1)} aria-disabled={page <= 1} scroll={false}>
            <ChevronLeft className="size-4" /> Prev
          </Link>
        </Button>
        <span className="tabular-nums">
          Page {page} of {totalPages}
        </span>
        <Button asChild variant="outline" size="sm" className={page >= totalPages ? "pointer-events-none opacity-50" : ""}>
          <Link href={href(page + 1)} aria-disabled={page >= totalPages} scroll={false}>
            Next <ChevronRight className="size-4" />
          </Link>
        </Button>
      </div>
    </div>
  )
}
