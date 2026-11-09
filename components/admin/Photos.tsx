"use client"

import { useEffect, useState, useTransition } from "react"
import Link from "next/link"
import { Maximize2 } from "lucide-react"
import { Compare } from "@/components/ui/compare"
import { BTN_SMALL, H2 } from "@/components/admin/AdminUi"
import { revealFeedbackMediaAction, revealJobMediaAction, revealUserMediaAction, type MediaResult } from "@/app/admin/actions"
import type { MediaItem } from "@/lib/admin/types"

function Tile({ item, userId }: { item: MediaItem; userId: string }) {
  const [broken, setBroken] = useState(false)
  const body = broken ? (
    <div className="grid aspect-[4/5] place-items-center px-3 text-center text-[13px] text-ink-6">This file is no longer available</div>
  ) : item.kind === "video" ? (
    <video src={item.src} controls playsInline preload="metadata" onError={() => setBroken(true)} className="aspect-[4/5] w-full bg-surface-3 object-contain" />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={item.src} alt={item.label} loading="lazy" onError={() => setBroken(true)} className="aspect-[4/5] w-full bg-surface-3 object-contain" />
  )
  return (
    <figure className="min-w-0">
      <div className="relative overflow-hidden rounded-[14px] bg-surface-3">
        {item.ref ? (
          <Link href={`/admin/users/${userId}?focus=${item.ref}`} aria-label={`Open ${item.label}`}>
            {body}
          </Link>
        ) : (
          body
        )}
        {!broken && item.kind === "image" && (
          <a href={item.full} target="_blank" rel="noreferrer" aria-label="Open full size" className="absolute right-1.5 top-1.5 grid size-9 place-items-center rounded-full bg-black/45 text-white">
            <Maximize2 className="size-4" />
          </a>
        )}
      </div>
      <figcaption className="mt-1 truncate px-0.5 text-[13px] text-ink-6">{item.label}</figcaption>
    </figure>
  )
}

export function Gallery({ items, userId }: { items: MediaItem[]; userId: string }) {
  const before = items.find((i) => i.label === "Before")
  const after = items.find((i) => i.label === "After")
  if (before && after) {
    return (
      <div className="space-y-1.5">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] sm:aspect-[5/4]">
          <Compare firstImage={before.src} secondImage={after.src} firstImageAlt="Before" secondImageAlt="After" beforeLabel="Before" afterLabel="After" className="!aspect-auto absolute inset-0 size-full rounded-[14px] border-0" />
        </div>
        <div className="flex gap-4 px-0.5 text-[13px] text-ink-6">
          <a href={before.full} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">Open before</a>
          <a href={after.full} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">Open after</a>
        </div>
      </div>
    )
  }
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {items.map((item) => (
        <Tile key={item.full + item.label} item={item} userId={userId} />
      ))}
    </div>
  )
}

/** The photos behind the item this page was opened on. Opening the page is the view, and it's logged. */
export function ItemPhotos({ userId, tool, jobId, feedbackId }: { userId: string; tool?: string; jobId?: string; feedbackId?: string }) {
  const [result, setResult] = useState<MediaResult | null>(null)
  useEffect(() => {
    let live = true
    const load = feedbackId ? revealFeedbackMediaAction({ feedbackId, userId }) : revealJobMediaAction({ tool: tool ?? "", id: jobId ?? "", userId })
    load.then((r) => live && setResult(r))
    return () => {
      live = false
    }
  }, [userId, tool, jobId, feedbackId])

  if (!result) return <div className="aspect-[5/4] animate-pulse rounded-[14px] bg-surface-3" />
  if (!result.ok) return <div className="py-2 text-[14px] text-red-600">{result.message}</div>
  if (result.items.length === 0) return <div className="py-2 text-[14px] text-ink-6">No files were saved for this one.</div>
  return <Gallery items={result.items} userId={userId} />
}

/** All of a customer's photos, only after asking for them. */
export function AllPhotos({ userId }: { userId: string }) {
  const [result, setResult] = useState<MediaResult | null>(null)
  const [pending, start] = useTransition()
  if (!result) {
    return (
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className={H2}>Photos and results</h2>
        <button type="button" disabled={pending} onClick={() => start(async () => setResult(await revealUserMediaAction(userId)))} className={BTN_SMALL}>
          {pending ? "Loading…" : "Show all"}
        </button>
      </div>
    )
  }
  return (
    <section className="space-y-2">
      <h2 className={`${H2} px-1`}>Photos and results</h2>
      {!result.ok ? (
        <div className="px-1 text-[14px] text-red-600">{result.message}</div>
      ) : result.items.length === 0 ? (
        <div className="px-1 text-[14px] text-ink-6">Nothing saved yet.</div>
      ) : (
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
          {result.items.map((item) => (
            <Tile key={item.full + item.label} item={item} userId={userId} />
          ))}
        </div>
      )}
    </section>
  )
}
