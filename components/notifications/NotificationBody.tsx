import Link from "next/link"
import { Coins, Megaphone } from "lucide-react"
import { originOf, reportTag, shortDate, type CustomerNotification, type NotificationKind } from "@/lib/notifications/shared"

type Tone = "dark" | "light"

const T = {
  dark: {
    // Global heading styles set a colour, so the heading needs a forced one (as the Help panel does).
    heading: "!text-white",
    title: "text-white",
    text: "text-white/75",
    muted: "text-white/55",
    quote: "bg-white/[0.07] text-white/80",
    button: "bg-white text-[#23211f]",
  },
  light: {
    heading: "!text-ink",
    title: "text-ink",
    text: "text-ink-4",
    muted: "text-ink-6",
    quote: "bg-surface-2 text-ink-4",
    button: "bg-ink text-surface",
  },
} as const

/** Who it's from, at a glance: your initial for personal messages, coins for account updates, a megaphone for news. */
export function OriginAvatar({ kind, size = 36 }: { kind: NotificationKind; size?: number }) {
  const style = { width: size, height: size }
  if (kind === "message") {
    return (
      <span aria-hidden="true" style={style} className="grid shrink-0 place-items-center rounded-full bg-[#cd6928] text-[14px] font-medium text-white">
        H
      </span>
    )
  }
  if (kind === "account") {
    return (
      <span aria-hidden="true" style={style} className="grid shrink-0 place-items-center rounded-full bg-emerald-500/20 text-emerald-500">
        <Coins className="size-[18px]" strokeWidth={2} />
      </span>
    )
  }
  return (
    <span aria-hidden="true" style={style} className="grid shrink-0 place-items-center rounded-full bg-[#7a6f66]/25 text-[#b8aea5]">
      <Megaphone className="size-[18px]" strokeWidth={2} />
    </span>
  )
}

export function CreditsChip({ credits }: { credits: number }) {
  return (
    <span className="inline-flex h-6 items-center rounded-full bg-emerald-500/15 px-2.5 text-[12.5px] font-medium text-emerald-600 dark:text-emerald-400">
      +{credits} credit{credits === 1 ? "" : "s"}
    </span>
  )
}

/**
 * One notification in full, as the customer reads it. Used by the inbox (dark) and the admin previews (light), so
 * what you preview is what they see.
 */
export function NotificationBody({ n, tone = "dark", onAction }: { n: CustomerNotification; tone?: Tone; onAction?: () => void }) {
  const t = T[tone]
  return (
    <article className="space-y-3">
      <header className="flex items-center gap-3">
        <OriginAvatar kind={n.kind} />
        <div className="min-w-0">
          <div className={`text-[13.5px] font-medium leading-5 ${t.title}`}>{originOf(n.kind)}</div>
          <div className={`text-[12.5px] leading-[18px] ${t.muted}`}>
            {n.report ? `${reportTag(n.report)} · ` : ""}
            {shortDate(n.createdAt)}
          </div>
        </div>
      </header>

      {n.imagePath ? (
        // Faces sit in the upper part of most photos, so the crop leans up rather than cutting through heads.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={n.imagePath} alt="" className="aspect-[4/3] w-full rounded-[16px] object-cover object-[center_25%]" />
      ) : null}

      <h3 className={`!text-[17px] !font-medium !leading-[1.3] !tracking-[-0.01em] ${t.heading}`}>{n.title}</h3>

      {n.creditsAdded ? <CreditsChip credits={n.creditsAdded} /> : null}

      {n.report?.quote ? (
        <blockquote className={`rounded-[14px] px-3 py-2 text-[13.5px] leading-[1.45] ${t.quote}`}>
          <span className={`block text-[12px] ${t.muted}`}>
            You told us{n.report.toolLabel && n.report.kind !== "help" ? ` about your ${n.report.toolLabel.toLowerCase()}` : ""}:
          </span>
          “{n.report.quote}”
        </blockquote>
      ) : null}

      <div className={`whitespace-pre-wrap break-words text-[14.5px] leading-[1.55] ${t.text}`}>{n.body}</div>

      {n.actionLabel && n.actionHref ? (
        <Link href={n.actionHref} onClick={onAction} className={`flex h-10 w-full items-center justify-center rounded-full text-[14px] font-medium ${t.button}`}>
          {n.actionLabel}
        </Link>
      ) : null}
    </article>
  )
}
