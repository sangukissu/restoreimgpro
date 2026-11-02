"use client"

import RemovePersonClient from "@/components/remove-person-client"

interface Props {
  user: { email: string; id: string }
  initialCredits: number
  isPaymentSuccess: boolean
}

export default function RemovePersonDashboardClient({ user, initialCredits, isPaymentSuccess }: Props) {
  // The tool renders its own workspace (canvas + steps); tips live in its step notes.
  return <RemovePersonClient userCredits={initialCredits} user={user} />
}
