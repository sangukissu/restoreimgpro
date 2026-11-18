"use client"

import { useEffect, useState } from "react"
import { Mail } from "lucide-react"
import { BTN_SECONDARY } from "@/components/workspace/kit"
import { cardSeasonOpen, handPhotoToCardMaker } from "@/lib/christmas-card/handoff"

/** "Make it a card": opens the free card maker with this result already in it. Only shown in season. */
export function MakeCardButton({ url, tool }: { url?: string | null; tool: string }) {
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(cardSeasonOpen()), [])
  if (!open || !url) return null
  return (
    <button type="button" onClick={() => handPhotoToCardMaker(url, tool)} className={BTN_SECONDARY}>
      <Mail className="size-4" />
      Make it a Christmas card · free
    </button>
  )
}
