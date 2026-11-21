"use client"

import { Check, Download, Loader2, X } from "lucide-react"
import { MakeCardButton } from "@/components/christmas-card/make-card-button"
import { AnimatePhotoButton } from "@/components/animate/animate-photo-button"
import { BTN_PRIMARY, BTN_QUIET, CanvasCompare, FOCUS, ResultActions, ToolHeader, Workspace } from "@/components/workspace/kit"
import { GenerationStage } from "@/components/workspace/stage"
import { ResultFeedback } from "@/components/workspace/result-feedback"

export type BatchComparisonItem = {
  clientId: string
  fileName: string
  localPreviewUrl?: string
  originalUrl?: string
  restoredUrl?: string
  restorationId?: string
  status: "selected" | "uploading" | "processing" | "completed" | "failed"
  error?: string
}

interface BatchComparisonWorkspaceProps {
  items: BatchComparisonItem[]
  activeItemId: string | null
  onActiveItemChange: (clientId: string) => void
  onStartOver: () => void
  onDownload: (restoredUrl: string) => void
}

function statusLabel(status: BatchComparisonItem["status"]) {
  if (status === "uploading") return "Uploading"
  if (status === "processing") return "Restoring"
  if (status === "completed") return "Ready"
  if (status === "failed") return "Couldn't restore · credit returned"
  return "Waiting"
}

function StatusMark({ status }: { status: BatchComparisonItem["status"] }) {
  if (status === "completed")
    return (
      <span className="grid size-5 place-items-center rounded-full bg-ink text-surface">
        <Check className="size-3" strokeWidth={3} />
      </span>
    )
  if (status === "failed")
    return (
      <span className="grid size-5 place-items-center rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">
        <X className="size-3" strokeWidth={3} />
      </span>
    )
  return <Loader2 className="size-4 animate-spin text-ink-6" />
}

/*
 * Several photos restoring at once, on the same workspace as every tool: the photo you're looking at fills the
 * canvas (working, then the before and after slider), and the panel lists the whole batch with each photo's state.
 */
export default function BatchComparisonWorkspace({
  items,
  activeItemId,
  onActiveItemChange,
  onStartOver,
  onDownload,
}: BatchComparisonWorkspaceProps) {
  const activeItem =
    items.find((item) => item.clientId === activeItemId) || items.find((item) => item.status === "completed") || items[0]
  const completedCount = items.filter((item) => item.status === "completed").length
  const allSettled = items.every((item) => item.status === "completed" || item.status === "failed")
  const activeReady = activeItem?.status === "completed" && activeItem.originalUrl && activeItem.restoredUrl

  const canvas = activeReady ? (
    <CanvasCompare before={activeItem.originalUrl!} after={activeItem.restoredUrl!} />
  ) : activeItem?.status === "failed" ? (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
      <div className="text-[16px] font-medium text-ink">This photo couldn&apos;t be restored</div>
      <div className="max-w-sm text-[13.5px] leading-[1.5] text-ink-6">
        {activeItem.error || "Its credit has been returned to your balance. Try a clearer scan of the same print."}
      </div>
    </div>
  ) : (
    <GenerationStage
      key={activeItem?.clientId}
      scene="restore"
      images={[activeItem?.originalUrl || activeItem?.localPreviewUrl]}
      title={activeItem?.status === "uploading" ? "Uploading this photo" : "Restoring this photo"}
      typical="usually about a minute"
    />
  )

  return (
    <Workspace
      canvas={canvas}
      panel={
        <>
          <ToolHeader status
            title={allSettled ? "Your photos are ready" : "Restoring your photos"}
            description={
              allSettled
                ? "Pick a photo to compare it with the original, then download it."
                : "You can leave this page. Finished photos are saved to My Media."
            }
          />

          <div className="mb-2 flex items-center justify-between px-1 text-[13px] tabular-nums text-ink-6">
            <span>Photos</span>
            <span>
              {completedCount} of {items.length} ready
            </span>
          </div>
          <ul className="m-0 grid list-none gap-1 p-0">
            {items.map((item) => {
              const on = item.clientId === activeItem?.clientId
              const thumb = item.restoredUrl || item.originalUrl || item.localPreviewUrl
              return (
                <li key={item.clientId}>
                  <button
                    type="button"
                    onClick={() => onActiveItemChange(item.clientId)}
                    aria-current={on ? "true" : undefined}
                    className={`flex w-full items-center gap-3 rounded-[14px] p-2 text-left transition-colors ${FOCUS} ${
                      on ? "bg-surface shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.12)]" : "hover:bg-surface-3"
                    }`}
                  >
                    <span className="relative size-11 shrink-0 overflow-hidden rounded-[10px] bg-surface-3">
                      {thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={thumb} alt="" className="size-full object-cover" />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-medium text-ink">{item.fileName}</span>
                      <span className={`block text-[12.5px] ${item.status === "failed" ? "text-red-700 dark:text-red-300" : "text-ink-6"}`}>
                        {statusLabel(item.status)}
                      </span>
                    </span>
                    <StatusMark status={item.status} />
                  </button>
                </li>
              )
            })}
          </ul>

          <ResultActions>
            {activeReady ? (
              <ResultFeedback key={activeItem?.restorationId} tool="restore" generationId={activeItem?.restorationId} />
            ) : null}
            <button
              type="button"
              disabled={!activeReady}
              onClick={() => activeItem?.restoredUrl && onDownload(activeItem.restoredUrl)}
              className={BTN_PRIMARY}
            >
              <Download className="size-4" />
              {activeReady ? "Download this photo" : "Waiting for this photo…"}
            </button>
            {activeReady ? <AnimatePhotoButton url={activeItem?.restoredUrl} tool="restore_batch" /> : null}
            {activeReady ? <MakeCardButton url={activeItem?.restoredUrl} tool="restore" /> : null}
            <button type="button" onClick={onStartOver} className={`${BTN_QUIET} w-full`}>
              Restore more photos
            </button>
          </ResultActions>
        </>
      }
    />
  )
}
