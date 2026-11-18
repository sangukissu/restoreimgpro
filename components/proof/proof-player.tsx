"use client"

import React, { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react"
import { Lock, Maximize, Minimize, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react"
import { cn } from "@/lib/utils"
import { trackEvent } from "@/lib/analytics"
import { formatClock, type ProofVideo } from "@/lib/proof-videos"

export type ProofPlayerHandle = {
  seek: (seconds: number, play?: boolean) => void
  play: () => void
}

type Props = {
  video: ProofVideo
  /** Where the player sits, for analytics ("home_hero", "tool_page", "pricing", "dashboard"). */
  placement: string
  /** "inview": muted, starts when it scrolls into view. "now": starts at once (a dialog the viewer opened). */
  autoPlay?: "inview" | "now" | false
  /** Try to start with sound; falls back to muted if the browser refuses. */
  sound?: boolean
  onTime?: (seconds: number) => void
  onEnded?: () => void
  /** Told when the viewer turns sound on or off, so the next video can start the same way. */
  onMutedChange?: (muted: boolean) => void
  /** Shown over the last frame after the video ends, next to Replay. */
  endAction?: React.ReactNode
  className?: string
}

function autoplayAllowed() {
  if (typeof window === "undefined") return false
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  return !(conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? ""))
}

const ICON_BTN =
  "grid size-9 shrink-0 place-items-center rounded-full text-white outline-none transition-colors hover:bg-white/15 focus-visible:ring-[3px] focus-visible:ring-white/40"

/**
 * The player for the proof videos: a real run of a tool, framed as the browser window it was recorded in.
 * Muted until the viewer asks for sound, quiet chrome that wakes on hover or tap, chapter marks on the bar
 * and the sped-up stretch shown hatched, so the bar itself says which part was fast-forwarded.
 */
export const ProofPlayer = React.forwardRef<ProofPlayerHandle, Props>(function ProofPlayer(
  { video, placement, autoPlay = "inview", sound = false, onTime, onEnded, onMutedChange, endAction, className },
  ref
) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const hideTimer = useRef<number | undefined>(undefined)
  const reported = useRef({ play: false, complete: false })
  const onTimeRef = useRef(onTime)
  onTimeRef.current = onTime

  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)
  const [muted, setMuted] = useState(true)
  const [time, setTime] = useState(0)
  const [chrome, setChrome] = useState(true)
  const [fullscreen, setFullscreen] = useState(false)

  const duration = video.duration
  const track = useCallback(
    (action: string, extra?: Record<string, string | number | boolean>) =>
      trackEvent("proof_video", { action, tool: video.id, placement, ...extra }),
    [video.id, placement]
  )

  const wake = useCallback(() => {
    setChrome(true)
    window.clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) setChrome(false)
    }, 2200)
  }, [])

  const start = useCallback(
    (withSound: boolean) => {
      const v = videoRef.current
      if (!v) return
      v.muted = !withSound
      setMuted(!withSound)
      v.play().catch(() => {
        // Sound was refused (no recent tap): play muted instead of not at all.
        if (!withSound) return
        v.muted = true
        setMuted(true)
        v.play().catch(() => {})
      })
    },
    []
  )

  const togglePlay = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) {
      if (v.ended) v.currentTime = 0
      // A deliberate tap on a muted, not-yet-started video means "show me": give it sound.
      start(started ? !v.muted : true)
    } else {
      v.pause()
    }
    wake()
  }, [start, started, wake])

  const toggleMute = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    const next = !v.muted
    v.muted = next
    setMuted(next)
    onMutedChange?.(next)
    if (!next) {
      track("sound_on")
      if (v.paused) start(true)
    }
    wake()
  }, [start, track, wake, onMutedChange])

  const seek = useCallback(
    (s: number, play = true) => {
      const v = videoRef.current
      if (!v) return
      v.currentTime = Math.min(Math.max(0, s), duration - 0.05)
      setTime(v.currentTime)
      onTimeRef.current?.(v.currentTime)
      setEnded(false)
      if (play && v.paused) start(!v.muted)
      wake()
    },
    [duration, start, wake]
  )

  useImperativeHandle(ref, () => ({ seek, play: () => start(!muted) }), [seek, start, muted])

  const seekFromPointer = (clientX: number) => {
    const bar = barRef.current
    if (!bar) return
    const r = bar.getBoundingClientRect()
    seek(((clientX - r.left) / r.width) * duration, false)
  }

  const toggleFullscreen = useCallback(() => {
    const wrap = wrapRef.current
    const v = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
    if (!wrap) return
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
    } else if (wrap.requestFullscreen) {
      wrap.requestFullscreen().catch(() => v?.webkitEnterFullscreen?.())
      track("fullscreen")
    } else {
      v?.webkitEnterFullscreen?.()
    }
  }, [track])

  // Start when asked: at once, or muted once it is well into view (and pause when it leaves).
  useEffect(() => {
    const v = videoRef.current
    if (!v || !autoPlay) return
    if (autoPlay === "now") start(sound)
    else if (!autoplayAllowed()) return
    // "inview" starts on first sight. Both pause when scrolled away and resume when back,
    // but never restart something the viewer paused themselves.
    let kicked = autoPlay === "now"
    let pausedByScroll = false
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if ((pausedByScroll || !kicked) && !v.ended) start(!v.muted)
          kicked = true
          pausedByScroll = false
        } else if (!v.paused) {
          pausedByScroll = true
          v.pause()
        }
      },
      { threshold: 0.45 }
    )
    io.observe(v)
    return () => io.disconnect()
  }, [autoPlay, sound, start])

  // Smooth progress while playing.
  useEffect(() => {
    if (!playing) return
    let raf = 0
    const tick = () => {
      const v = videoRef.current
      if (v) {
        setTime(v.currentTime)
        onTimeRef.current?.(v.currentTime)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  useEffect(() => {
    const onFs = () => setFullscreen(document.fullscreenElement === wrapRef.current)
    document.addEventListener("fullscreenchange", onFs)
    return () => {
      document.removeEventListener("fullscreenchange", onFs)
      window.clearTimeout(hideTimer.current)
    }
  }, [])

  const onKeyDown = (e: React.KeyboardEvent) => {
    const k = e.key.toLowerCase()
    if (k === " " || k === "k") togglePlay()
    else if (k === "m") toggleMute()
    else if (k === "f") toggleFullscreen()
    else if (k === "arrowright") seek(time + 5, false)
    else if (k === "arrowleft") seek(time - 5, false)
    else return
    e.preventDefault()
  }

  const pct = (s: number) => `${Math.min(100, Math.max(0, (s / duration) * 100))}%`
  const showChrome = chrome || !playing
  const host = `bringback.pro${video.href}`

  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      role="group"
      aria-label={`${video.title}: a real run on BringBack, ${formatClock(duration)}`}
      onKeyDown={onKeyDown}
      onMouseMove={wake}
      onMouseLeave={() => playing && setChrome(false)}
      className={cn(
        "group/proof relative isolate overflow-hidden bg-surface outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35",
        fullscreen ? "flex flex-col bg-black" : "plate-corners-sm shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.08)]",
        className
      )}
    >
      {/* The browser window it was recorded in */}
      {!fullscreen && (
        <div className="flex h-8 items-center gap-3 border-b border-edge/[0.07] bg-surface-2 px-3 sm:h-9 sm:px-4">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-ink/15" />
            <span className="size-2.5 rounded-full bg-ink/15" />
            <span className="size-2.5 rounded-full bg-ink/15" />
          </div>
          <div className="mx-auto flex min-w-0 items-center gap-1.5 rounded-full bg-surface px-3 py-0.5 text-[11.5px] text-ink-6 shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.07)] sm:text-[12px]">
            <Lock className="size-3 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span className="truncate">{host}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink-6 sm:text-[12px]">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/50 motion-reduce:hidden" />
              <span className="relative size-2 rounded-full bg-emerald-500" />
            </span>
            <span className="hidden sm:inline">Real run</span>
          </div>
        </div>
      )}

      <div className={cn("relative bg-[#f6f4f1]", fullscreen ? "my-auto aspect-[16/10] max-h-full w-full" : "aspect-[16/10]")}>
        <video
          ref={videoRef}
          src={video.src}
          poster={video.poster}
          preload="none"
          playsInline
          muted={muted}
          disablePictureInPicture
          aria-label={`${video.title}, recorded on BringBack`}
          onClick={() => {
            const v = videoRef.current
            // A tap on a video playing muted is a request for sound, not a pause.
            if (v && !v.paused && v.muted) toggleMute()
            else togglePlay()
          }}
          onPlay={() => {
            setStarted(true)
            setPlaying(true)
            setEnded(false)
            wake()
            if (!reported.current.play) {
              reported.current.play = true
              track("play", { muted: videoRef.current?.muted ?? true })
            }
          }}
          onPause={() => {
            setPlaying(false)
            setChrome(true)
          }}
          onEnded={() => {
            setPlaying(false)
            setEnded(true)
            setTime(duration)
            onTimeRef.current?.(duration)
            if (!reported.current.complete) {
              reported.current.complete = true
              track("complete")
            }
            onEnded?.()
          }}
          className="absolute inset-0 size-full cursor-pointer object-cover"
        />

        {/* Before it starts: one clear way in */}
        {!started && (
          <button
            type="button"
            onClick={() => {
              start(true)
              track("tap_play")
            }}
            className="group/play absolute inset-0 grid place-items-center bg-black/10 outline-none transition-colors hover:bg-black/15"
            aria-label={`Play ${video.title}, ${formatClock(duration)}`}
          >
            <span className="flex items-center gap-3 rounded-full bg-[rgb(24_20_18/0.86)] py-2 pl-2 pr-5 text-white shadow-[0_12px_32px_-8px_rgb(0_0_0/0.45)] backdrop-blur-md transition-transform duration-200 group-hover/play:scale-[1.03] motion-reduce:transition-none">
              <span className="grid size-10 place-items-center rounded-full bg-primary sm:size-11">
                <Play className="ml-0.5 size-4 fill-white sm:size-[18px]" />
              </span>
              <span className="text-left">
                <span className="block text-[14px] font-medium leading-tight sm:text-[15px]">Watch the real run</span>
                <span className="block text-[12px] tabular-nums text-white/65">{formatClock(duration)} · with sound</span>
              </span>
            </span>
          </button>
        )}

        {/* Ended: replay, plus whatever the page wants to offer next */}
        {ended && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[rgb(24_20_18/0.55)] p-4 backdrop-blur-[2px]">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  seek(0)
                  track("replay")
                }}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white/95 px-4 text-[14px] font-medium text-ink outline-none transition-colors hover:bg-white focus-visible:ring-[3px] focus-visible:ring-white/50"
              >
                <RotateCcw className="size-4" />
                Watch again
              </button>
              {endAction}
            </div>
          </div>
        )}

        {/* Sound nudge while it plays muted */}
        {started && playing && muted && (
          <button
            type="button"
            onClick={toggleMute}
            className="absolute right-2.5 top-2.5 z-20 inline-flex h-8 items-center gap-1.5 rounded-full bg-[rgb(24_20_18/0.72)] px-3 text-[12.5px] font-medium text-white backdrop-blur-md outline-none transition-colors hover:bg-[rgb(24_20_18/0.88)] focus-visible:ring-[3px] focus-visible:ring-white/40 sm:right-3 sm:top-3"
          >
            <VolumeX className="size-3.5" />
            Sound on
          </button>
        )}

        {/* Controls */}
        {started && !ended && (
          <div
            className={cn(
              "absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-3 pb-2 pt-10 transition-opacity duration-300 sm:px-4 sm:pb-3",
              showChrome ? "opacity-100" : "pointer-events-none opacity-0"
            )}
          >
            <div
              ref={barRef}
              role="slider"
              tabIndex={-1}
              aria-label="Seek"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(time)}
              aria-valuetext={`${formatClock(time)} of ${formatClock(duration)}`}
              className="group/bar relative flex h-5 cursor-pointer items-center"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                seekFromPointer(e.clientX)
              }}
              onPointerMove={(e) => e.buttons === 1 && seekFromPointer(e.clientX)}
            >
              <div className="relative h-[4px] w-full overflow-hidden rounded-full bg-white/25 transition-[height] group-hover/bar:h-[6px]">
                {/* the sped-up stretch, hatched */}
                {[video.fast, ...(video.check ? [video.check.fast] : [])].map(([a, b]) => (
                  <div
                    key={a}
                    className="absolute inset-y-0 bg-[repeating-linear-gradient(135deg,rgb(255_255_255/0.45)_0_3px,transparent_3px_6px)]"
                    style={{ left: pct(a), width: `calc(${pct(b)} - ${pct(a)})` }}
                  />
                ))}
                <div className="absolute inset-y-0 left-0 bg-primary" style={{ width: pct(time) }} />
                {video.chapters.slice(1).map((c) => (
                  <span key={c.at} className="absolute inset-y-0 w-[2px] -translate-x-1/2 bg-black/50" style={{ left: pct(c.at) }} />
                ))}
              </div>
              <span
                className="absolute size-3 -translate-x-1/2 scale-0 rounded-full bg-white shadow transition-transform group-hover/bar:scale-100"
                style={{ left: pct(time) }}
              />
            </div>

            <div className="mt-0.5 flex items-center gap-1 text-white sm:gap-2">
              <button type="button" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"} className={cn(ICON_BTN, "-ml-1.5")}>
                {playing ? <Pause className="size-4 fill-white" /> : <Play className="ml-0.5 size-4 fill-white" />}
              </button>
              <button type="button" onClick={toggleMute} aria-label={muted ? "Turn sound on" : "Mute"} className={ICON_BTN}>
                {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
              </button>
              <span className="text-[12px] font-medium tabular-nums text-white/85">
                {formatClock(time)} <span className="text-white/45">/ {formatClock(duration)}</span>
              </span>
              {time >= video.fast[0] && time <= video.fast[1] ? (
                <span className="ml-1 hidden rounded-full bg-white/15 px-2 py-0.5 text-[11.5px] font-medium text-white/90 sm:inline">
                  Wait sped up {video.speed}×
                </span>
              ) : video.check && time >= video.check.fast[0] && time <= video.check.fast[1] ? (
                <span className="ml-1 hidden rounded-full bg-white/15 px-2 py-0.5 text-[11.5px] font-medium text-white/90 sm:inline">
                  Photo check sped up {video.check.speed}×
                </span>
              ) : null}
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={fullscreen ? "Exit full screen" : "Full screen"}
                className={cn(ICON_BTN, "ml-auto -mr-1.5")}
              >
                {fullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
})
