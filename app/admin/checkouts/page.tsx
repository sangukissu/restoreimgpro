import { redirect } from "next/navigation"

/** Checkouts now live in Payments. Kept so old links still land in the right place. */
export default async function AdminCheckouts({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams
  redirect(`/admin/payments?show=checkouts${status ? `&status=${encodeURIComponent(status)}` : ""}`)
}
