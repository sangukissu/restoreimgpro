import AnimateDashboardClient from "@/components/animate-dashboard-client"
import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import { getDashboardIdentity } from "@/lib/auth/dashboard-identity"
import { imageSrc } from "@/lib/media-src"

export default async function AnimatePage({ 
  searchParams, 
}: { 
  searchParams: Promise<{ payment?: string }> 
}) {
  const supabase = await createClient()

  const user = await getDashboardIdentity()

  if (!user) {
    redirect("/login")
  }

  // Fetch user credits from database
  const { data: profile, error } = await supabase
    .from("user_profiles")
    .select("credits")
    .eq("user_id", user.id)
    .single()

  const credits = profile?.credits || 0
  const resolvedSearchParams = await searchParams
  const isPaymentSuccess = resolvedSearchParams.payment === "success"

  // A video still being made from the last half hour: the page picks it back up instead of starting blank.
  const { data: active } = await supabase
    .from("video_generations")
    .select("id, status, original_image_url, preset_id, preset_name, created_at")
    .eq("user_id", user.id)
    .in("status", ["uploading", "generating"])
    .is("deleted_by_customer_at", null)
    .gte("created_at", new Date(Date.now() - 30 * 60 * 1000).toISOString())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  return (
    <AnimateDashboardClient
      user={{ email: user.email || "", id: user.id }}
      initialCredits={credits}
      isPaymentSuccess={isPaymentSuccess}
      resumeJob={
        active
          ? {
              id: active.id,
              status: active.status as "uploading" | "generating",
              originalImageUrl: imageSrc(active.original_image_url) ?? "",
              preset_id: active.preset_id,
              preset_name: active.preset_name,
              created_at: active.created_at,
            }
          : null
      }
    />
  )
}
