import type React from "react"
import type { Metadata } from "next"
import AdminNav from "@/components/admin/AdminNav"
import { MigrationNotice } from "@/components/admin/AdminUi"
import { requireAdminPage } from "@/lib/admin/guard"
import { countQueue, isAdminSchemaReady } from "@/lib/admin/data"

export const dynamic = "force-dynamic"

// Admin surface: never index, never follow. Same posture as the dashboard.
export const metadata: Metadata = {
  title: "Admin | BringBack AI",
  description: "Internal administration for BringBack AI.",
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage()
  const ready = await isAdminSchemaReady()
  const openCount = ready ? await countQueue() : 0

  return (
    <div className="min-h-dvh bg-surface lg:flex">
      <AdminNav openCount={openCount} />
      <main className="min-w-0 flex-1 px-3 pb-28 pt-4 sm:px-6 sm:pt-6 lg:pb-10 lg:pt-8">
        <div className="mx-auto max-w-[1040px] space-y-4">{ready ? children : <MigrationNotice />}</div>
      </main>
    </div>
  )
}
