"use client"

import { useState, useEffect, useMemo } from "react"
import { motion } from "framer-motion"
import { useToast } from "@/hooks/use-toast"
import { Trash2 } from "lucide-react"
import { BTN_PRIMARY, BTN_QUIET, FOCUS } from "@/components/workspace/kit"
import { PageHeader } from "@/components/dashboard/app-shell"
import { MediaGallery, type MediaItem } from "@/components/my-media/media-gallery"
import Link from "next/link"
import { createClient as createSupabaseClient } from "@/utils/supabase/client"

/** What each kind of photo is called in the gallery. */
const PHOTO_LABEL: Record<string, string> = {
  restoration: "Restored photo",
  "family-portrait": "Family portrait",
  "add-person": "Person added",
  "remove-person": "Person removed",
}

interface MyMediaClientProps {
  user: {
    email: string
    id: string
  }
  initialCredits: number
  isPaymentSuccess: boolean
  videos: {
    id: string
    video_url: string | null
    preset_name: string
    created_at: string
    status?: string
    type?: string
  }[]
  images?: {
    id: string
    url: string | null
    created_at: string
    status: string
    type: string
    title: string
  }[]
}

function getImageSourceType(type: string) {
  if (type === "family-portrait") return "family_portrait"
  if (type === "add-person") return "add_person"
  if (type === "remove-person") return "remove_person"
  return "restoration"
}

export default function MyMediaClient({ user, initialCredits, videos, images = [] }: MyMediaClientProps) {
  const [credits, setCredits] = useState(initialCredits)
  const [mediaVideos, setMediaVideos] = useState(videos)
  const [mediaImages, setMediaImages] = useState(images)

  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false)
  const [isDeletingAllMedia, setIsDeletingAllMedia] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    setMediaVideos(videos)
  }, [videos])

  useEffect(() => {
    setMediaImages(images)
  }, [images])

  useEffect(() => {
    const supabase = createSupabaseClient()

    const mergeVideo = (video: {
      id: string
      video_url: string | null
      preset_name: string
      created_at: string
      status?: string
      type?: string
    }) => {
      setMediaVideos((current) => {
        const next = current.filter((item) => !(item.id === video.id && item.type === video.type))
        return [video, ...next].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      })
    }

    const mergeImage = (image: {
      id: string
      url: string | null
      created_at: string
      status: string
      type: string
      title: string
    }) => {
      setMediaImages((current) => {
        const next = current.filter((item) => !(item.id === image.id && item.type === image.type))
        return [image, ...next].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      })
    }

    // A row the customer deleted is kept as a record with its files gone; it leaves the screen, never comes back.
    const forgetIfDeleted = (row: unknown) => {
      const r = row as { id?: string; deleted_by_customer_at?: string | null } | null
      if (!r?.id || !r.deleted_by_customer_at) return false
      setMediaImages((current) => current.filter((item) => item.id !== r.id))
      setMediaVideos((current) => current.filter((item) => item.id !== r.id))
      return true
    }

    const channel = supabase
      .channel(`my-media-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'video_generations',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const record = payload.new as {
            id: string
            video_url: string | null
            preset_name: string
            created_at: string
            status?: string
          }

          if (forgetIfDeleted(payload.new)) return
          if (!record?.id) {
            return
          }

          mergeVideo({
            id: record.id,
            video_url: record.video_url,
            preset_name: record.preset_name,
            created_at: record.created_at,
            status: record.status,
            type: 'animation',
          })
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'nostalgic_hug_generations',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const record = payload.new as {
            id: string
            video_url: string | null
            created_at: string
            status?: string
          }

          if (forgetIfDeleted(payload.new)) return
          if (!record?.id) {
            return
          }

          mergeVideo({
            id: record.id,
            video_url: record.video_url,
            preset_name: 'Nostalgic Hug',
            created_at: record.created_at,
            status: record.status,
            type: 'nostalgic-hug',
          })
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'image_restorations',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const record = payload.new as {
            id: string
            restored_image_url: string | null
            created_at: string
            status: string
          }

          if (forgetIfDeleted(payload.new)) return
          if (!record?.id) {
            return
          }

          // Only surface completed restorations with a real output URL. Failed
          // rows are auto-refunded server-side and must never appear here.
          if (record.status !== 'completed' || !record.restored_image_url) {
            return
          }

          mergeImage({
            id: record.id,
            url: record.restored_image_url,
            created_at: record.created_at,
            status: record.status,
            type: 'restoration',
            title: 'Restored Photo',
          })
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'family_portraits',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const record = payload.new as {
            id: string
            composed_image_url: string | null
            created_at: string
            status: string
          }

          if (forgetIfDeleted(payload.new)) return
          if (!record?.id) {
            return
          }

          mergeImage({
            id: record.id,
            url: record.composed_image_url,
            created_at: record.created_at,
            status: record.status || 'processing',
            type: 'family-portrait',
            title: 'Family Portrait',
          })
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'add_person_generations',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const record = payload.new as {
            id: string
            composed_image_url: string | null
            created_at: string
            status: string
          }

          if (forgetIfDeleted(payload.new)) return
          if (!record?.id) {
            return
          }

          mergeImage({
            id: record.id,
            url: record.composed_image_url,
            created_at: record.created_at,
            status: record.status || 'processing',
            type: 'add-person',
            title: 'Added Person Photo',
          })
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'remove_person_generations',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const record = payload.new as {
            id: string
            result_image_url: string | null
            created_at: string
            status: string
          }

          if (forgetIfDeleted(payload.new)) return
          if (!record?.id) {
            return
          }

          mergeImage({
            id: record.id,
            url: record.result_image_url,
            created_at: record.created_at,
            status: record.status || 'processing',
            type: 'remove-person',
            title: 'Removed Object Photo',
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user.id])

  // Portraits render in the background and aren't sent live, so ask after any still being made until each one
  // finishes (it gets its image) or fails (it leaves, and the customer is told their credits are back).
  const portraitsBeingMade = useMemo(
    () => (mediaImages ?? []).filter((i) => i.type === "family-portrait" && i.status === "processing").map((i) => i.id),
    [mediaImages],
  )
  const portraitsKey = portraitsBeingMade.join(",")
  useEffect(() => {
    if (!portraitsKey) return
    const ids = portraitsKey.split(",")
    let stopped = false
    const check = async () => {
      for (const id of ids) {
        try {
          const res = await fetch(`/api/family-portrait/status?id=${id}`, { cache: "no-store" })
          if (stopped) return
          if (res.status === 404) {
            setMediaImages((current) => current.filter((item) => item.id !== id))
            continue
          }
          if (!res.ok) continue
          const { portrait, credits: balance } = await res.json()
          if (stopped || !portrait || portrait.status === "processing") continue
          if (typeof balance === "number") setCredits(balance)
          if (portrait.status === "failed") {
            setMediaImages((current) => current.filter((item) => item.id !== id))
            toast.error(portrait.error || "A portrait couldn't be made. Your credits are back.")
          } else {
            setMediaImages((current) =>
              current.map((item) => (item.id === id && item.type === "family-portrait" ? { ...item, url: portrait.imageUrl, status: "completed" } : item)),
            )
          }
        } catch {
          // A dropped connection: the next round asks again.
        }
      }
    }
    check()
    const timer = setInterval(check, 8000)
    return () => {
      stopped = true
      clearInterval(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portraitsKey])

  const handleDeleteAllMedia = async () => {
    setIsDeletingAllMedia(true)

    try {
      const response = await fetch('/api/delete-all-media', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to delete media')
      }

      const result = await response.json()
      toast.success('All media deleted successfully!')

      // Refresh the page to show updated state
      window.location.reload()

    } catch (error) {
      console.error('Error deleting all media:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to delete media')
    } finally {
      setIsDeletingAllMedia(false)
      setShowDeleteConfirmation(false)
    }
  }


  /** The viewer has already asked "Delete this photo?", so this just deletes and reports back. */
  const deleteItem = async (item: MediaItem) => {
    try {
      const response = await fetch('/api/delete-media', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, sourceType: item.type }),
      })
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to delete photo')
      }
      setMediaImages((current) => current.filter((x) => !(x.id === item.id && x.type === item.type)))
      setMediaVideos((current) => current.filter((x) => !(x.id === item.id && x.type === item.type)))
      toast.success(item.kind === 'video' ? 'Video deleted' : 'Photo deleted')
      return true
    } catch (error) {
      console.error('Error deleting image:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to delete photo')
      return false
    }
  }

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download failed:', error);
      // Fallback to opening in new tab if fetch fails (e.g. due to CORS)
      window.open(url, '_blank');
    }
  };

  const [filter, setFilter] = useState<"all" | "photos" | "videos">("all")
  const imageSrc = (url: string) => (url.startsWith("images/") ? `/api/image-proxy?key=${encodeURIComponent(url)}` : url)
  const videoSrc = (url: string) => `/api/video-proxy?key=${encodeURIComponent(url)}`
  const total = (mediaImages?.length ?? 0) + (mediaVideos?.length ?? 0)
  const fileName = (label: string, iso: string, ext: string) =>
    `bringback-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${new Date(iso).toISOString().slice(0, 10)}.${ext}`

  const items: MediaItem[] = useMemo(
    () =>
      [
        ...(filter !== "videos"
          ? (mediaImages ?? []).map((image): MediaItem => {
              const touchedUp = image.title === "Touched-up portrait"
              const label = touchedUp ? image.title : PHOTO_LABEL[image.type] ?? image.title
              return {
                key: `p:${image.type}:${image.id}`,
                id: image.id,
                kind: "photo",
                type: image.type,
                label,
                created_at: image.created_at,
                src: image.url ? imageSrc(image.url) : null,
                failed: image.status === "failed",
                downloadName: fileName(label, image.created_at, "jpg"),
                deletable: true,
                // Quietly offered on finished family portraits only (lib/portrait-touch-up).
                touchUpHref:
                  image.type === "family-portrait" && image.status === "completed" && image.url
                    ? `/dashboard/touch-up?portrait=${image.id}`
                    : undefined,
              }
            })
          : []),
        ...(filter !== "photos"
          ? (mediaVideos ?? []).map((video): MediaItem => {
              const label = video.type === "nostalgic-hug" ? "Nostalgic hug" : video.type === "santa-camera" ? "Santa Camera clip" : "Animated photo"
              return {
                key: `v:${video.type}:${video.id}`,
                id: video.id,
                kind: "video",
                type: video.type ?? "animation",
                label,
                created_at: video.created_at,
                src: video.video_url ? videoSrc(video.video_url) : null,
                failed: video.status === "failed",
                downloadName: fileName(label, video.created_at, "mp4"),
                // Santa Camera clips can be deleted like photos (/api/delete-media knows them).
                deletable: video.type === "santa-camera",
              }
            })
          : []),
      ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filter, mediaImages, mediaVideos],
  )

  const FILTERS = [
    { id: "all" as const, label: "All", count: total },
    { id: "photos" as const, label: "Photos", count: mediaImages?.length ?? 0 },
    { id: "videos" as const, label: "Videos", count: mediaVideos?.length ?? 0 },
  ]

  return (
    <div className="mx-auto w-full max-w-[1120px] px-3 pt-5 sm:px-6 sm:pt-8">
      <PageHeader
        heading="My Media"
        aside={total ? `${total} item${total === 1 ? "" : "s"}` : undefined}
        action={
          total ? (
            <button type="button" onClick={() => setShowDeleteConfirmation(true)} disabled={isDeletingAllMedia} className={BTN_QUIET}>
              <Trash2 className="size-4" />
              Delete all
            </button>
          ) : null
        }
      />

      {total ? (
        <div className="mt-5 inline-flex gap-1 rounded-full bg-surface-2 p-1" role="tablist" aria-label="Show">
          {FILTERS.map((f) => {
            const on = filter === f.id
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setFilter(f.id)}
                className={`relative inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[14.5px] font-medium transition-colors duration-200 ${FOCUS} ${on ? "text-ink" : "text-ink-5 hover:text-ink"}`}
              >
                {on ? (
                  <motion.span
                    layoutId="my-media-filter"
                    transition={{ type: "spring", stiffness: 520, damping: 40 }}
                    className="absolute inset-0 rounded-full bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.06),0_0_0_1px_rgb(var(--edge-rgb)/0.08)]"
                  />
                ) : null}
                <span className="relative">{f.label}</span>
                {f.id !== "all" ? <span className="relative tabular-nums text-ink-6">{f.count}</span> : null}
              </button>
            )
          })}
        </div>
      ) : null}

      {items.length ? (
        <MediaGallery items={items} onDelete={deleteItem} onDownload={(item) => item.src && handleDownload(item.src, item.downloadName)} />
      ) : null}

      {!items.length ? (
        <div className="mt-6 rounded-[24px] bg-surface-2 px-6 py-14 text-center">
          <div className="text-[16px] font-medium text-ink">{total ? "Nothing in this view yet" : "Nothing here yet"}</div>
          <div className="mx-auto mt-1.5 max-w-sm text-[14px] leading-[1.5] text-ink-6">
            Restored photos, portraits and videos appear here as soon as they&apos;re ready, and stay while you use your account. After 3 months without a visit, we email you and delete them a week later.
          </div>
          {!total ? (
            <Link href="/dashboard/restore" className={`${BTN_PRIMARY} mx-auto mt-5 !w-auto`}>
              Restore a photo
            </Link>
          ) : null}
        </div>
      ) : null}

      {showDeleteConfirmation ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4" role="dialog" aria-modal="true" aria-labelledby="delete-all-title">
          <div className="w-full max-w-sm rounded-[24px] bg-surface p-5 shadow-[0_24px_60px_-12px_rgb(0_0_0/0.4)]">
            <div id="delete-all-title" className="text-[17px] font-medium text-ink">Delete everything in My Media?</div>
            <p className="mt-2 !text-[14px] !leading-[1.5] !text-ink-6">Every photo and video here is permanently deleted. This can&apos;t be undone.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setShowDeleteConfirmation(false)} disabled={isDeletingAllMedia} className={BTN_QUIET}>
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAllMedia}
                disabled={isDeletingAllMedia}
                className={`inline-flex h-10 items-center justify-center rounded-full bg-red-600 px-5 text-[14px] font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-60 ${FOCUS}`}
              >
                {isDeletingAllMedia ? "Deleting…" : "Delete all"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
