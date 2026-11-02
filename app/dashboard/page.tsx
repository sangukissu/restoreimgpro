import { redirect } from "next/navigation"

/**
 * The dashboard has no home page: it opens straight into the workspace on Restore, where most visits start.
 * Query strings (?payment=success, ?buyPlan=…) are carried over so checkout returns still work.
 */
export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(await searchParams)) {
    for (const v of Array.isArray(value) ? value : value === undefined ? [] : [value]) params.append(key, v)
  }
  const query = params.toString()
  redirect(`/dashboard/restore${query ? `?${query}` : ""}`)
}
