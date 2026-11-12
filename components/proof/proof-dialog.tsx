"use client"

import React, { useState } from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { Play, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { trackEvent } from "@/lib/analytics"
import { PROOF_VIDEOS, formatClock, proofCaption, type ProofToolId } from "@/lib/proof-videos"
import { ProofPlayer } from "./proof-player"

type DialogProps = {
  tool: ProofToolId
  open: boolean
  onOpenChange: (open: boolean) => void
  placement: string
  /** The next step under the video (a "Buy credits" button, a "Try it" link). */
  action?: React.ReactNode
}

/** A proof video in a dialog: opened by the viewer, so it starts at once, with sound when the browser allows. */
export function ProofDialog({ tool, open, onOpenChange, placement, action }: DialogProps) {
  const video = PROOF_VIDEOS[tool]
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[110] bg-[rgb(18_15_13/0.78)] backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-[110] w-[min(1080px,calc(100vw-24px),calc((100dvh-190px)*1.6))] -translate-x-1/2 -translate-y-1/2 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 duration-200"
        >
          <div className="plate-corners bg-surface-2 p-2 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)] sm:p-2.5">
            <div className="flex items-center justify-between gap-3 px-2 pb-2 pt-1 sm:px-3 sm:pb-2.5">
              {/* A div, not the default h2: globals.css sizes bare headings above any utility class. */}
              <DialogPrimitive.Title asChild>
                <div className="text-[15px] font-medium leading-snug text-ink sm:text-[16px]">
                  {video.title}{" "}
                  <span className="font-normal text-ink-6">
                    · a real run · {video.credits} credit{video.credits === 1 ? "" : "s"}
                  </span>
                </div>
              </DialogPrimitive.Title>
              <DialogPrimitive.Close className="grid size-9 shrink-0 place-items-center rounded-full text-ink-5 outline-none transition-colors hover:bg-surface-3 hover:text-ink focus-visible:ring-[3px] focus-visible:ring-primary/35">
                <X className="size-[18px]" />
                <span className="sr-only">Close</span>
              </DialogPrimitive.Close>
            </div>

            <ProofPlayer video={video} placement={placement} autoPlay="now" sound />

            <div className="flex flex-col gap-3 px-2 pb-1.5 pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-3 sm:pt-3.5">
              <p className="m-0 max-w-xl text-pretty text-[13.5px] leading-[1.5] text-ink-5">{proofCaption(video)}</p>
              {action ? <div className="flex shrink-0 justify-start sm:justify-end">{action}</div> : null}
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

type LinkProps = {
  tool: ProofToolId
  placement: string
  /** Defaults to "See a real run · 0:22". */
  label?: React.ReactNode
  action?: React.ReactNode | ((close: () => void) => React.ReactNode)
  className?: string
}

/** A quiet "See a real run" link that opens the tool's proof video. */
export function ProofVideoLink({ tool, placement, label, action, className }: LinkProps) {
  const [open, setOpen] = useState(false)
  const video = PROOF_VIDEOS[tool]
  const close = () => setOpen(false)
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true)
          trackEvent("proof_video", { action: "open", tool, placement })
        }}
        className={cn(
          "group inline-flex items-center gap-2 rounded-full text-[14px] font-medium text-ink outline-none transition-colors hover:text-ink-3 focus-visible:ring-[3px] focus-visible:ring-primary/35",
          className
        )}
      >
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-white transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none">
          <Play className="ml-px size-3 fill-white" />
        </span>
        <span className="underline decoration-edge/25 decoration-dashed underline-offset-4 group-hover:decoration-edge/60">
          {label ?? "See a real run"}
        </span>
        <span className="tabular-nums text-ink-6">{formatClock(video.duration)}</span>
      </button>
      {open ? (
        <ProofDialog
          tool={tool}
          open={open}
          onOpenChange={setOpen}
          placement={placement}
          action={typeof action === "function" ? action(close) : action}
        />
      ) : null}
    </>
  )
}
