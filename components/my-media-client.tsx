"use client"

import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { Download, Loader2, Trash2 } from "lucide-react"
import { BTN_PRIMARY, BTN_QUIET, FOCUS } from "@/components/workspace/kit"
import { PageHeader } from "@/components/dashboard/app-shell"
import Link from "next/link"
import { createClient as createSupabaseClient } from "@/utils/supabase/client"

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
  const [deletingImageKey, setDeletingImageKey] = useState<string | null>(null)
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


  const handleDeleteImage = async (image: {
    id: string
    url: string | null
    type: string
    title: string
  }) => {
    const confirmed = window.confirm(
      `Delete this ${image.title.toLowerCase()}? Published Family Heritage keepsakes keep their own preserved copies.`,
    )
    if (!confirmed) return

    const itemKey = `${image.type}:${image.id}`
    setDeletingImageKey(itemKey)

    try {
      const response = await fetch('/api/delete-media', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: image.id,
          sourceType: image.type,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to delete image')
      }

      setMediaImages((current) => current.filter((item) => !(item.id === image.id && item.type === image.type)))
      toast.success('Image deleted')
    } catch (error) {
      console.error('Error deleting image:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to delete image')
    } finally {
      setDeletingImageKey(null)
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
  const when = (iso: string) => {
    const d = new Date(iso)
    const sameYear = d.getFullYear() === new Date().getFullYear()
    return d.toLocaleDateString(undefined, sameYear ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" })
  }
  const total = (mediaImages?.length ?? 0) + (mediaVideos?.length ?? 0)

  type Tile =
    | { kind: "photo"; key: string; created_at: string; image: (typeof mediaImages)[number] }
    | { kind: "video"; key: string; created_at: string; video: (typeof mediaVideos)[number] }

  const tiles: Tile[] = [
    ...(filter !== "videos" ? (mediaImages ?? []).map((image) => ({ kind: "photo" as const, key: `p:${image.type}:${image.id}`, created_at: image.created_at, image })) : []),
    ...(filter !== "photos" ? (mediaVideos ?? []).map((video) => ({ kind: "video" as const, key: `v:${video.type}:${video.id}`, created_at: video.created_at, video })) : []),
  ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  const ICON_BTN = `grid size-8 shrink-0 place-items-center sm:size-9 rounded-full text-ink-5 transition-colors hover:bg-surface-3 hover:text-ink disabled:opacity-40 ${FOCUS}`
  const SEG = (on: boolean) =>
    `inline-flex h-9 items-center rounded-full px-4 text-[14px] font-medium transition-colors ${FOCUS} ${
      on ? "bg-surface text-ink shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]" : "text-ink-5 hover:text-ink"
    }`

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
          {(["all", "photos", "videos"] as const).map((f) => (
            <button key={f} type="button" role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={SEG(filter === f)}>
              {f === "all" ? "All" : f === "photos" ? `Photos · ${mediaImages?.length ?? 0}` : `Videos · ${mediaVideos?.length ?? 0}`}
            </button>
          ))}
        </div>
      ) : null}

      {tiles.length ? (
        <ul className="m-0 mt-4 grid list-none grid-cols-2 gap-2 rounded-[24px] bg-surface-2 p-1.5 sm:grid-cols-3 sm:gap-2.5 sm:rounded-[30px] sm:p-2 lg:grid-cols-4">
          {tiles.map((t) => {
            if (t.kind === "video") {
              const v = t.video
              return (
                <li key={t.key} className="flex min-w-0 flex-col overflow-hidden rounded-[18px] bg-surface shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                  <div className="relative aspect-square bg-surface-3">
                    {v.video_url ? (
                      <video src={videoSrc(v.video_url)} className="absolute inset-0 size-full object-cover" controls playsInline preload="metadata" />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center text-[13px] text-ink-6">
                        <span className="flex items-center gap-2">
                          <Loader2 className="size-4 animate-spin" /> Still being made
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 px-2.5 py-2 sm:px-3">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-medium text-ink">{v.type === "nostalgic-hug" ? "Nostalgic Hug" : v.preset_name || "Animation"}</div>
                      <div className="whitespace-nowrap text-[12px] text-ink-6">{when(v.created_at)}</div>
                    </div>
                    {v.video_url ? (
                      <button type="button" aria-label="Download video" title="Download" onClick={() => handleDownload(videoSrc(v.video_url!), `video-${v.id}.mp4`)} className={ICON_BTN}>
                        <Download className="size-4" />
                      </button>
                    ) : null}
                  </div>
                </li>
              )
            }
            const image = t.image
            const deleting = deletingImageKey === `${image.type}:${image.id}`
            return (
              <li key={t.key} className="flex min-w-0 flex-col overflow-hidden rounded-[18px] bg-surface shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                <div className="relative aspect-square bg-surface-3">
                  {image.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imageSrc(image.url)} alt={image.title} loading="lazy" className="absolute inset-0 size-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center text-[13px] text-ink-6">
                      {image.status === "failed" ? "Couldn't be made" : (
                        <span className="flex items-center gap-2">
                          <Loader2 className="size-4 animate-spin" /> Still being made
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-0 px-2.5 py-2 sm:gap-0.5 sm:px-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13.5px] font-medium text-ink">{image.title}</div>
                    <div className="whitespace-nowrap text-[12px] text-ink-6">{when(image.created_at)}</div>
                  </div>
                  {image.url ? (
                    <button type="button" aria-label="Download photo" title="Download" onClick={() => handleDownload(imageSrc(image.url!), `image-${image.id}.jpg`)} className={ICON_BTN}>
                      <Download className="size-4" />
                    </button>
                  ) : null}
                  <button type="button" aria-label="Delete photo" title="Delete" onClick={() => handleDeleteImage(image)} disabled={deleting} className={ICON_BTN}>
                    {deleting ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="mt-6 rounded-[24px] bg-surface-2 px-6 py-14 text-center">
          <div className="text-[16px] font-medium text-ink">{total ? "Nothing in this view yet" : "Nothing here yet"}</div>
          <div className="mx-auto mt-1.5 max-w-sm text-[14px] leading-[1.5] text-ink-6">
            Restored photos, portraits and videos appear here as soon as they&apos;re ready, and stay until you delete them.
          </div>
          {!total ? (
            <Link href="/dashboard/restore" className={`${BTN_PRIMARY} mx-auto mt-5 !w-auto`}>
              Restore a photo
            </Link>
          ) : null}
        </div>
      )}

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
