import { redirect } from "next/navigation"
import TouchUpClient from "@/components/portrait-touch-up/touch-up-client"
import { getDashboardIdentity } from "@/lib/auth/dashboard-identity"

export const metadata = {
  title: "Touch up a portrait",
  robots: { index: false, follow: false },
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Touch up a family portrait where someone doesn't look like themselves (lib/portrait-touch-up). Reached from a
 * thumbs down on a portrait and from My Media; never linked from pricing or marketing pages.
 */
export default async function TouchUpPage({ searchParams }: { searchParams: Promise<{ portrait?: string }> }) {
  const user = await getDashboardIdentity()
  if (!user) redirect("/login")
  const { portrait } = await searchParams
  return <TouchUpClient initialPortraitId={portrait && UUID.test(portrait) ? portrait : null} />
}
