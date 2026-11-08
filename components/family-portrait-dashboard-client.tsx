"use client"

import FamilyPortraitClient from "@/components/family-portrait-client"

interface Props {
  user: { email: string; id: string }
  initialCredits: number
  isPaymentSuccess: boolean
  initialThemeId?: string
}

export default function FamilyPortraitDashboardClient({ user, initialCredits, initialThemeId }: Props) {
  // The tool renders its own workspace (canvas + steps).
  return <FamilyPortraitClient userCredits={initialCredits} user={user} initialThemeId={initialThemeId} />
}
