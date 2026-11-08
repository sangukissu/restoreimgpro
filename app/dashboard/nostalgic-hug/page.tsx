import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import NostalgicHugClient from "@/components/nostalgic-hug-client"
import { getDashboardIdentity } from "@/lib/auth/dashboard-identity"
import { imageSrc } from "@/lib/media-src"

export default async function NostalgicHugPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const supabase = await createClient()

    const user = await getDashboardIdentity()

    if (!user) {
        return redirect("/login")
    }

    const { data: profile } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("user_id", user.id)
        .single()

    const resolvedSearchParams = await searchParams
    const isPaymentSuccess = resolvedSearchParams.payment === "success"

    // A hug video still being made from the last half hour: the page picks it back up instead of starting blank.
    const { data: active } = await supabase
        .from("nostalgic_hug_generations")
        .select("id, status, sofa_image_url, hug_image_url, created_at")
        .eq("user_id", user.id)
        .in("status", ["uploading", "generating"])
        .gte("created_at", new Date(Date.now() - 30 * 60 * 1000).toISOString())
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()

    return (
        <NostalgicHugClient
            user={{
                email: user.email || "",
                id: user.id,
            }}
            initialCredits={profile?.credits || 0}
            isPaymentSuccess={isPaymentSuccess}
            resumeJob={
                active
                    ? {
                          id: active.id,
                          status: active.status as "uploading" | "generating",
                          created_at: active.created_at,
                          imageA: imageSrc(active.sofa_image_url),
                          imageB: imageSrc(active.hug_image_url),
                      }
                    : null
            }
        />
    )
}
