import { redirect } from "next/navigation"
import { createClient } from "@/utils/supabase/server"
import SantaCameraClient from "@/components/santa-camera-client"
import { getDashboardIdentity } from "@/lib/auth/dashboard-identity"
import { isSantaSeasonOpen } from "@/lib/santa-camera"

export const metadata = {
  title: "Santa Camera",
  description: "A night-vision camera clip of your own room, with Santa leaving a gift by the tree.",
}

export default async function SantaCameraPage() {
  const supabase = await createClient()
  const user = await getDashboardIdentity()

  if (!user) {
    redirect("/login")
  }

  const { data: profile } = await supabase.from("user_profiles").select("credits").eq("user_id", user.id).single()

  return (
    <SantaCameraClient
      user={{ email: user.email || "", id: user.id }}
      initialCredits={profile?.credits || 0}
      seasonOpen={isSantaSeasonOpen()}
    />
  )
}
