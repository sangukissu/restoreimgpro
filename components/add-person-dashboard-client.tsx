"use client"

import AddPersonClient from "@/components/add-person-client"

interface Props {
  user: { email: string; id: string }
  initialCredits: number
  isPaymentSuccess: boolean
}

export default function AddPersonDashboardClient({ user, initialCredits, isPaymentSuccess }: Props) {
  // The tool renders its own workspace (canvas + steps); tips live in its step notes.
  return <AddPersonClient userCredits={initialCredits} user={user} />
}
