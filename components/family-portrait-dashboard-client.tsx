"use client"

import FamilyPortraitClient from "@/components/family-portrait-client"
import { useState } from "react"

interface Props {
  user: { email: string; id: string }
  initialCredits: number
  isPaymentSuccess: boolean
  initialThemeId?: string
}

export default function FamilyPortraitDashboardClient({ user, initialCredits, initialThemeId }: Props) {
  const [userCredits] = useState(initialCredits)

  // The tool renders its own workspace (canvas + steps).
  return <FamilyPortraitClient userCredits={userCredits} user={user} initialThemeId={initialThemeId} />
}
