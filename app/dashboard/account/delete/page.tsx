import { redirect } from "next/navigation"
import { createClient } from "@/utils/supabase/server"
import { DeleteAccountClient } from "@/components/account/delete-account-client"
import { getDashboardIdentity } from "@/lib/auth/dashboard-identity"

export const metadata = {
  title: "Delete account",
  description: "Permanently delete your BringBack account and all associated data.",
}

export default async function DeleteAccountPage() {
  const supabase = await createClient()
  const user = await getDashboardIdentity()
  if (!user || !user.email) {
    redirect("/login")
  }

  return (
    <div className="mx-auto w-full max-w-[560px] px-4 pb-32 pt-6 sm:pt-10">
      <h1 className="!text-[30px] !leading-[1.12] !tracking-[-0.03em] sm:!text-[36px]">Delete your account</h1>
      <p className="mt-3 text-pretty !text-[15.5px] !leading-[1.55] !text-ink-5">
        This is permanent. Once you confirm, your account and all of its data
        are removed, and we can&apos;t bring them back.
      </p>

      <DeleteAccountClient userEmail={user.email} />
    </div>
  )
}
