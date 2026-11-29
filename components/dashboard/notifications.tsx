"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { ArrowLeft, Bell, Send } from "lucide-react"
import { CreditsChip, NotificationBody, OriginAvatar } from "@/components/notifications/NotificationBody"
import {
  MAX_REPLY_LENGTH,
  NOTIFICATIONS_REFRESH_EVENT,
  SENDER_NAME,
  canReply,
  originOf,
  reportTag,
  shortDate,
  type CustomerNotification,
  type NotificationList,
  type NotificationReply,
} from "@/lib/notifications/shared"

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-white/50"
const EMPTY: NotificationList = { items: [], unread: 0, card: null }

type Ctx = {
  list: NotificationList
  open: boolean
  setOpen: (open: boolean) => void
  /** Opens the inbox on one notification. */
  show: (id: string) => void
  activeId: string | null
  setActiveId: (id: string | null) => void
  refresh: () => Promise<void>
  dismissCard: (id: string) => Promise<void>
}

const NotificationsContext = createContext<Ctx | null>(null)

/**
 * Loads the signed-in customer's notifications when the dashboard opens and whenever the tab comes back into
 * focus. No open connection: a reply from Harvansh shows up the next time they look.
 */
export function NotificationsProvider({ children, enabled = true }: { children: React.ReactNode; enabled?: boolean }) {
  const [list, setList] = useState<NotificationList>(EMPTY)
  const [open, setOpen] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!enabled) return
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" })
      if (res.ok) setList(await res.json())
    } catch {
      // Offline or signed out: keep what's shown.
    }
  }, [enabled])

  useEffect(() => {
    refresh()
    const onVisible = () => document.visibilityState === "visible" && refresh()
    const onRefresh = () => refresh()
    document.addEventListener("visibilitychange", onVisible)
    window.addEventListener(NOTIFICATIONS_REFRESH_EVENT, onRefresh)
    return () => {
      document.removeEventListener("visibilitychange", onVisible)
      window.removeEventListener(NOTIFICATIONS_REFRESH_EVENT, onRefresh)
    }
  }, [refresh])

  const show = useCallback((id: string) => {
    setActiveId(id)
    setOpen(true)
  }, [])

  const dismissCard = useCallback(
    async (id: string) => {
      setList((current) => ({ ...current, card: null, items: current.items.map((n) => (n.id === id ? { ...n, card: false, read: true } : n)) }))
      await fetch(`/api/notifications/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "dismiss_card" }) }).catch(() => null)
      await refresh()
    },
    [refresh]
  )

  const value = useMemo(() => ({ list, open, setOpen, show, activeId, setActiveId, refresh, dismissCard }), [list, open, show, activeId, refresh, dismissCard])
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}

function useNotifications() {
  const ctx = useContext(NotificationsContext)
  if (!ctx) throw new Error("useNotifications needs NotificationsProvider")
  return ctx
}

// ---------------------------------------------------------------------------
// The bell and its inbox
// ---------------------------------------------------------------------------

export function NotificationsBell() {
  const { list, open, setOpen, setActiveId } = useNotifications()
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false)
    const onDown = (event: PointerEvent) => !rootRef.current?.contains(event.target as Node) && setOpen(false)
    window.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onDown)
    return () => {
      window.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onDown)
    }
  }, [open, setOpen])

  const label = list.unread ? `Notifications, ${list.unread} unread` : "Notifications"
  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => {
          if (!open) setActiveId(null)
          setOpen(!open)
        }}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`relative grid size-9 place-items-center rounded-full outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-primary/35 ${
          open ? "bg-surface-2 text-ink" : "text-ink-5 hover:bg-surface-2 hover:text-ink"
        }`}
      >
        <Bell className="size-5" strokeWidth={1.8} />
        {list.unread > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#cd6928] px-1 text-[11px] font-semibold tabular-nums text-white ring-2 ring-surface">
            {list.unread > 9 ? "9+" : list.unread}
          </span>
        ) : null}
      </button>
      <div
        role="dialog"
        aria-label="Notifications"
        inert={!open}
        // Phones: pinned to the screen edges under the header and clear of the dock (the bell isn't the rightmost
        // icon, so anchoring it to the bell pushed it off the left edge). Larger screens: hangs under the bell.
        className={`fixed inset-x-2 top-[52px] z-50 flex max-h-[calc(100dvh-9rem)] origin-top flex-col overflow-hidden sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:max-h-[min(78dvh,640px)] sm:w-[420px] sm:origin-top-right rounded-[24px] bg-[#23211f]/97 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_18px_48px_-10px_rgba(0,0,0,0.55)] backdrop-blur-xl transition-[opacity,translate,scale] duration-200 motion-reduce:transition-none ${
          open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none -translate-y-1 scale-[0.98] opacity-0"
        }`}
      >
        {open ? <Inbox /> : null}
      </div>
    </div>
  )
}

function Inbox() {
  const { list, activeId, setActiveId, setOpen } = useNotifications()
  const [tab, setTab] = useState<"you" | "news">("you")
  const personal = list.items.filter((n) => n.kind !== "announcement")
  const news = list.items.filter((n) => n.kind === "announcement")
  const unreadPersonal = personal.filter((n) => !n.read).length
  const unreadNews = news.filter((n) => !n.read).length

  // Open on News when only news is waiting.
  useEffect(() => {
    if (unreadPersonal === 0 && unreadNews > 0) setTab("news")
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (activeId) return <Conversation id={activeId} onBack={() => setActiveId(null)} onClose={() => setOpen(false)} />

  const shown = tab === "you" ? personal : news
  return (
    <>
      <div className="shrink-0 px-3.5 pb-2 pt-3.5">
        <h2 className="px-0.5 !text-[19px] !leading-[1.25] !tracking-[-0.02em] !text-white">Notifications</h2>
        <div role="tablist" aria-label="Kind of notification" className="mt-3 flex gap-1.5">
          {(
            [
              ["you", "For you", unreadPersonal],
              ["news", "News", unreadNews],
            ] as const
          ).map(([key, name, count]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors ${FOCUS} ${
                tab === key ? "bg-white text-[#23211f]" : "bg-white/[0.08] text-white/70 hover:text-white"
              }`}
            >
              {name}
              {count > 0 ? <span className={`tabular-nums ${tab === key ? "text-[#cd6928]" : "text-[#e08a4f]"}`}>{count}</span> : null}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-1.5">
        {shown.length === 0 ? (
          <p className="px-3 py-8 text-center !text-[13.5px] !leading-[1.5] !text-white/55">
            {tab === "you"
              ? `Nothing yet. If something goes wrong with a photo, ${SENDER_NAME}'s reply and any credits show up here.`
              : "No news yet. New settings and features will show up here."}
          </p>
        ) : (
          <ul className="m-0 list-none p-0">
            {shown.map((n) => (
              <li key={n.id}>
                <Row n={n} onOpen={() => setActiveId(n.id)} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

function Row({ n, onOpen }: { n: CustomerNotification; onOpen: () => void }) {
  const preview = n.body.replace(/^Hi [^,\n]*,\s*/i, "").replace(/\s+/g, " ").trim()
  return (
    <button type="button" onClick={onOpen} className={`flex w-full gap-3 rounded-[18px] px-2.5 py-3 text-left transition-colors hover:bg-white/[0.06] ${FOCUS}`}>
      <span className="relative">
        <OriginAvatar kind={n.kind} />
        {!n.read ? <span aria-label="Unread" className="absolute -left-0.5 -top-0.5 size-2.5 rounded-full bg-[#e08a4f] ring-2 ring-[#23211f]" /> : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-[12.5px] text-white/55">{originOf(n.kind)}</span>
          <span className="shrink-0 text-[12px] tabular-nums text-white/45">{shortDate(n.lastActivityAt)}</span>
        </span>
        <span className={`mt-0.5 block truncate text-[14.5px] leading-5 ${n.read ? "text-white/85" : "font-medium text-white"}`}>{n.title}</span>
        <span className="mt-0.5 line-clamp-2 block text-[13px] leading-[1.45] text-white/55">{preview}</span>
        {n.creditsAdded || n.report ? (
          <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {n.creditsAdded ? <CreditsChip credits={n.creditsAdded} /> : null}
            {n.report ? <span className="text-[12px] text-white/45">{reportTag(n.report)}</span> : null}
          </span>
        ) : null}
      </span>
    </button>
  )
}

/** One notification in full, the conversation under it, and a reply box for personal ones. */
function Conversation({ id, onBack, onClose }: { id: string; onBack: () => void; onClose: () => void }) {
  const { refresh } = useNotifications()
  const [item, setItem] = useState<CustomerNotification | null>(null)
  const [replies, setReplies] = useState<NotificationReply[]>([])
  const [failed, setFailed] = useState(false)
  const [text, setText] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const [sent, setSent] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let live = true
    fetch(`/api/notifications/${id}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!live) return
        setItem(data.item)
        setReplies(data.replies)
        refresh() // opening marks it read
      })
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [id, refresh])

  // Opens at the top so the message itself is read first; only a reply just sent scrolls down to show it.
  const shownReplies = useRef<number | null>(null)
  useEffect(() => {
    if (!item) return
    if (shownReplies.current !== null && replies.length > shownReplies.current) endRef.current?.scrollIntoView({ block: "nearest" })
    shownReplies.current = replies.length
  }, [item, replies.length])

  const send = async () => {
    const body = text.trim()
    if (!body || sending) return
    setSending(true)
    setError("")
    try {
      const res = await fetch(`/api/notifications/${id}/reply`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body }) })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || "That didn't send. Please try again.")
      setReplies((current) => [...current, data.reply])
      setText("")
      setSent(true)
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "That didn't send. Please try again.")
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <div className="flex shrink-0 items-center gap-1 px-2 pt-2">
        <button type="button" onClick={onBack} aria-label="Back to notifications" className={`grid size-9 place-items-center rounded-full text-white/70 hover:bg-white/[0.08] hover:text-white ${FOCUS}`}>
          <ArrowLeft className="size-[18px]" />
        </button>
        <span className="text-[13.5px] text-white/60">Notifications</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3.5 pb-3 pt-2">
        {failed ? (
          <p className="py-8 text-center !text-[13.5px] !text-white/55">This couldn&apos;t be opened. Please try again.</p>
        ) : !item ? (
          <p className="py-8 text-center !text-[13.5px] !text-white/55">Loading…</p>
        ) : (
          <>
            <NotificationBody n={item} onAction={onClose} />
            {replies.length > 0 ? (
              <ul className="m-0 mt-4 list-none space-y-2 border-t border-white/[0.08] p-0 pt-4">
                {replies.map((r) => (
                  <li key={r.id} className={`flex ${r.author === "customer" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] rounded-[16px] px-3 py-2 text-[14px] leading-[1.45] ${r.author === "customer" ? "bg-white text-[#23211f]" : "bg-white/[0.09] text-white/90"}`}>
                      <div className="whitespace-pre-wrap break-words">{r.body}</div>
                      <div className={`mt-0.5 text-[11.5px] ${r.author === "customer" ? "text-[#23211f]/50" : "text-white/45"}`}>
                        {r.author === "customer" ? "You" : SENDER_NAME} · {shortDate(r.createdAt)}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
            <div ref={endRef} />
          </>
        )}
      </div>
      {item && canReply(item.kind) ? (
        <div className="shrink-0 border-t border-white/[0.08] p-2.5">
          {sent && !error ? <p className="px-1.5 pb-2 !text-[12.5px] !text-white/60">Sent. {SENDER_NAME}&apos;s reply will show up here.</p> : null}
          {error ? <p role="alert" className="px-1.5 pb-2 !text-[12.5px] !text-[#f0a46e]">{error}</p> : null}
          <div className="flex items-end gap-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={2}
              maxLength={MAX_REPLY_LENGTH}
              aria-label={`Reply to ${SENDER_NAME}`}
              placeholder={`Reply to ${SENDER_NAME}`}
              className="min-h-[44px] flex-1 resize-none rounded-[16px] bg-white/[0.08] px-3 py-2.5 text-[14px] leading-[1.4] text-white outline-none placeholder:text-white/40 focus:ring-2 focus:ring-white/30"
            />
            <button type="button" onClick={send} disabled={!text.trim() || sending} aria-label="Send reply" className={`grid size-11 shrink-0 place-items-center rounded-full bg-white text-[#23211f] disabled:opacity-40 ${FOCUS}`}>
              <Send className="size-[18px]" />
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}

// ---------------------------------------------------------------------------
// The one-time card at the top of the dashboard
// ---------------------------------------------------------------------------

/**
 * Most people never tap a bell, so an unread personal message or credits note (or an announcement sent as a card)
 * shows once here. Open reads it in the inbox; Got it puts it away. Either way it stays in the bell.
 */
export function NotificationCard() {
  const { list, show, dismissCard } = useNotifications()
  const n = list.card
  if (!n) return null
  const lead = n.kind === "message" ? `${SENDER_NAME} sent you a message` : n.kind === "account" ? "Your account" : "News from BringBack"
  return (
    <div className="mx-auto w-full max-w-[1120px] px-2 pt-2 sm:px-6">
      <section aria-label="New notification" className="flex flex-col gap-3 rounded-[22px] bg-surface-2 p-3.5 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)] sm:flex-row sm:items-center sm:gap-4 sm:p-4">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <OriginAvatar kind={n.kind} size={40} />
          <div className="min-w-0">
            <div className="text-[12.5px] leading-[18px] text-ink-6">
              {lead}
              {n.report ? ` · ${reportTag(n.report)}` : ""}
            </div>
            <div className="text-[15px] font-medium leading-[1.35] text-ink">{n.title}</div>
            {n.creditsAdded ? (
              <div className="mt-1.5">
                <CreditsChip credits={n.creditsAdded} />
              </div>
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => dismissCard(n.id)} className="h-10 flex-1 rounded-full px-4 text-[14px] font-medium text-ink-5 transition-colors hover:bg-surface-3 hover:text-ink sm:flex-none">
            Got it
          </button>
          <button
            type="button"
            onClick={() => {
              window.scrollTo({ top: 0, behavior: "smooth" })
              show(n.id)
            }}
            className="h-10 flex-1 rounded-full bg-ink px-5 text-[14px] font-medium text-surface transition-transform active:scale-[0.97] sm:flex-none"
          >
            Open
          </button>
        </div>
      </section>
    </div>
  )
}
