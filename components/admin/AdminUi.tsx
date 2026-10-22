import Link from "next/link"
import { cn } from "@/lib/utils"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function StatCard({ label, value, hint, href, alert }: { label: string; value: string | number; hint?: string; href?: string; alert?: boolean }) {
  const body = (
    <div
      className={cn(
        "h-full rounded-2xl border bg-white p-4",
        alert ? "border-red-200" : "border-gray-200",
        href && "transition-colors hover:border-gray-300 hover:bg-gray-50"
      )}
    >
      <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</div>
      <div className={cn("mt-1 text-2xl font-bold tabular-nums", alert ? "text-red-600" : "text-brand-black")}>{value}</div>
      {hint && <div className="mt-1 text-xs text-gray-500">{hint}</div>}
    </div>
  )
  return href ? <Link href={href}>{body}</Link> : body
}

export function Section({ title, description, actions, children }: { title: string; description?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-brand-black">{title}</h2>
          {description && <p className="text-sm text-gray-500">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}

export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("overflow-x-auto rounded-2xl border border-gray-200 bg-white", className)}>{children}</div>
}

export function MigrationNotice() {
  return (
    <Alert>
      <AlertTitle>The admin panel needs its database migration</AlertTitle>
      <AlertDescription>
        Run <code>supabase/migrations/20261022_admin_panel.sql</code> in the Supabase SQL editor, then reload this page.
      </AlertDescription>
    </Alert>
  )
}

/** Pill links that set one query param while keeping the others. */
export function FilterTabs({
  base,
  param = "status",
  current,
  keep = {},
  options,
}: {
  base: string
  param?: string
  current: string
  keep?: Record<string, string | undefined>
  options: { value: string; label: string; count?: number }[]
}) {
  const href = (value: string) => {
    const sp = new URLSearchParams()
    for (const [key, v] of Object.entries(keep)) if (v && key !== param) sp.set(key, v)
    if (value) sp.set(param, value)
    const qs = sp.toString()
    return qs ? `${base}?${qs}` : base
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <Link
          key={o.value || "all"}
          href={href(o.value)}
          className={cn(
            "rounded-full border px-3 py-1 text-xs transition-colors",
            current === o.value
              ? "border-brand-black bg-brand-black text-white"
              : "border-gray-200 bg-white text-gray-600 hover:text-brand-black"
          )}
        >
          {o.label}
          {o.count !== undefined && <span className="ml-1 tabular-nums opacity-70">{o.count.toLocaleString()}</span>}
        </Link>
      ))}
    </div>
  )
}

export function EmptyRow({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="p-8 text-center text-sm text-gray-500">
        {children}
      </td>
    </tr>
  )
}

export function UserLink({ id, email }: { id: string; email?: string | null }) {
  return (
    <Link href={`/admin/users/${id}`} className="font-medium text-brand-black hover:underline">
      {email || id}
    </Link>
  )
}
