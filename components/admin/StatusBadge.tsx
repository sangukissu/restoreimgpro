import { cn } from "@/lib/utils"
import { LIFECYCLE_LABELS, type LifecycleStage } from "@/lib/admin/types"

const TONES = {
  good: "border-emerald-200 bg-emerald-50 text-emerald-700",
  warn: "border-amber-200 bg-amber-50 text-amber-700",
  bad: "border-red-200 bg-red-50 text-red-700",
  info: "border-sky-200 bg-sky-50 text-sky-700",
  muted: "border-gray-200 bg-gray-50 text-gray-600",
} as const

type Tone = keyof typeof TONES

const STATUS_TONES: Record<string, Tone> = {
  completed: "good",
  sent: "good",
  customer: "good",
  pending: "warn",
  abandoned: "warn",
  open: "info",
  in_progress: "info",
  processing: "info",
  uploading: "info",
  generating: "info",
  stuck: "warn",
  checkout_abandoned: "warn",
  paid_no_generation: "warn",
  tried_free: "info",
  failed: "bad",
  generation_failed: "bad",
}

export function StatusBadge({ status, label, className }: { status: string; label?: string; className?: string }) {
  const tone = STATUS_TONES[status] ?? "muted"
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium", TONES[tone], className)}>
      {label ?? status.replace(/_/g, " ")}
    </span>
  )
}

export function StageBadge({ stage }: { stage: LifecycleStage }) {
  return <StatusBadge status={stage} label={LIFECYCLE_LABELS[stage] ?? stage} />
}
