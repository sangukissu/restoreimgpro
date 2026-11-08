"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/checkouts", label: "Checkouts" },
  { href: "/admin/generations", label: "Generations" },
  { href: "/admin/feedback", label: "Feedback" },
  { href: "/admin/emails", label: "Emails" },
  { href: "/admin/audit", label: "Audit log" },
]

export default function AdminNav() {
  const pathname = usePathname()
  return (
    <nav
      className="-mx-1 flex gap-1 overflow-x-auto border-b border-gray-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="Admin sections"
    >
      {TABS.map((tab) => {
        const active = tab.href === "/admin" ? pathname === tab.href : pathname.startsWith(tab.href)
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm transition-colors",
              active
                ? "border-brand-orange font-semibold text-brand-black"
                : "border-transparent text-gray-500 hover:text-brand-black"
            )}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}
