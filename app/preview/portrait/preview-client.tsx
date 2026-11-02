"use client"

import { DashboardShell } from "@/components/dashboard/app-shell"
import FamilyPortraitClient from "@/components/family-portrait-client"

export function PortraitPreview() {
  return (
    <DashboardShell user={{ email: "margaret.hale@example.com" }} credits={18} onBuyCredits={() => {}} pathOverride="/dashboard/family-portrait">
      <FamilyPortraitClient user={{ email: "margaret.hale@example.com", id: "preview" }} userCredits={18} />
    </DashboardShell>
  )
}
