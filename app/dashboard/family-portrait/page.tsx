import { redirect } from "next/navigation"
import { createClient } from "@/utils/supabase/server"
import FamilyPortraitDashboardClient from "@/components/family-portrait-dashboard-client"
import { getDashboardIdentity } from "@/lib/auth/dashboard-identity"
import { FAMILY_PORTRAIT_THEMES } from "@/lib/family-portrait/themes"

export const metadata = {
  title: "Family Portrait – Combine Individual Photos",
  description:
    "Combine up to 8 people and pets from separate photos into one cohesive family photo using BringBack's AI compositor. Choose aspect ratio and get a high‑quality image in seconds.",
}

export default async function FamilyPortraitPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string; theme?: string }>
}) {
  const supabase = await createClient()

  const user = await getDashboardIdentity()

  if (!user) {
    redirect("/login")
  }

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("credits")
    .eq("user_id", user.id)
    .single()

  const credits = profile?.credits || 0
  const resolvedSearchParams = await searchParams
  const isPaymentSuccess = resolvedSearchParams.payment === "success"
  // Landing pages can deep-link a theme (e.g. /ai-christmas-family-photo → ?theme=christmas-magic).
  // Unknown ids are ignored so a bad link falls back to the wizard's default.
  const initialThemeId = FAMILY_PORTRAIT_THEMES.some((t) => t.id === resolvedSearchParams.theme)
    ? resolvedSearchParams.theme
    : undefined

  return (
    <FamilyPortraitDashboardClient
      user={{ email: user.email || "", id: user.id }}
      initialCredits={credits}
      isPaymentSuccess={isPaymentSuccess}
      initialThemeId={initialThemeId}
    />
  )
}
