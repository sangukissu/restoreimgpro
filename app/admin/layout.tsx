import type React from "react"
import type { Metadata } from "next"
import { Navbar } from "@/components/landing/Navbar"
import AdminNav from "@/components/admin/AdminNav"
import { MigrationNotice } from "@/components/admin/AdminUi"
import { requireAdminPage } from "@/lib/admin/guard"
import { isAdminSchemaReady } from "@/lib/admin/data"

export const dynamic = "force-dynamic"

// Admin surface: never index, never follow. Same posture as the dashboard.
export const metadata: Metadata = {
  title: "Admin | BringBack AI",
  description: "Internal administration for BringBack AI.",
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireAdminPage()
  const ready = await isAdminSchemaReady()

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col">
      <Navbar />
      <main className="flex-1 py-8 px-4 sm:px-8">
        <div className="max-w-[1320px] mx-auto space-y-6">
          <header>
            <h1 className="text-2xl sm:text-3xl font-bold text-brand-black">Admin</h1>
            <p className="text-sm text-gray-500">Signed in as {actor.email}. Hidden from everyone else.</p>
          </header>
          <AdminNav />
          {ready ? children : <MigrationNotice />}
        </div>
      </main>
    </div>
  )
}
