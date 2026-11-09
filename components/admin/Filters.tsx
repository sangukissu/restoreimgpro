"use client"

import { useState } from "react"
import Link from "next/link"
import { SlidersHorizontal } from "lucide-react"
import { BTN_SMALL } from "@/components/admin/AdminUi"
import { Sheet } from "@/components/admin/Sheet"
import { cn } from "@/lib/utils"

export type FilterGroup = { label: string; options: { label: string; href: string; active: boolean }[] }

function Options({ group, onPick }: { group: FilterGroup; onPick?: () => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {group.options.map((o) => (
        <Link
          key={o.label}
          href={o.href}
          scroll={false}
          onClick={onPick}
          aria-current={o.active ? "true" : undefined}
          className={cn(
            "inline-flex h-10 items-center rounded-full px-4 text-[14px] transition-colors lg:h-9 lg:px-3.5 lg:text-[13.5px]",
            o.active ? "bg-ink text-surface" : "bg-surface-2 text-ink-4 hover:bg-surface-3"
          )}
        >
          {o.label}
        </Link>
      ))}
    </div>
  )
}

/** Every choice is visible. On a phone they wait behind one button that names what's showing. */
export function Filters({ groups }: { groups: FilterGroup[] }) {
  const [open, setOpen] = useState(false)
  const summary = groups.map((g) => g.options.find((o) => o.active)?.label).filter(Boolean).join(" · ")
  return (
    <>
      <div className="lg:hidden">
        <button type="button" onClick={() => setOpen(true)} className={`${BTN_SMALL} max-w-full`}>
          <SlidersHorizontal className="size-4 shrink-0" />
          <span className="truncate">{summary}</span>
        </button>
        <Sheet open={open} onOpenChange={setOpen} title="Show">
          <div className="space-y-4 pb-3">
            {groups.map((g) => (
              <div key={g.label} className="space-y-2">
                <div className="text-[13px] text-ink-6">{g.label}</div>
                <Options group={g} onPick={() => setOpen(false)} />
              </div>
            ))}
          </div>
        </Sheet>
      </div>
      <div className="hidden space-y-1.5 lg:block">
        {groups.map((g) => (
          <Options key={g.label} group={g} />
        ))}
      </div>
    </>
  )
}
