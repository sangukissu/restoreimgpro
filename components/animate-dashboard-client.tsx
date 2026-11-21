"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { Download } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import CustomVideoPlayer from './custom-video-player'
import { ActionBar, BTN_PRIMARY, BTN_QUIET, DropZone, FOCUS, ResultActions, Step, StepNote, ToolHeader, Workspace } from "@/components/workspace/kit"
import { createClient as createSupabaseClient } from "@/utils/supabase/client"
import { GenerationStage } from "@/components/workspace/stage"
import { ResultFeedback } from "@/components/workspace/result-feedback"
import { videoSrc } from "@/lib/media-src"
import { trackEvent } from "@/lib/analytics"

type AppState = "upload" | "processing" | "results"

interface AnimateDashboardClientProps {
  user: {
    email: string
    id: string
  }
  initialCredits: number
  isPaymentSuccess: boolean
  /** A video still being made when the page loaded (after a refresh, or coming back later). */
  resumeJob?: Omit<VideoGeneration, "video_id" | "videoUrl"> | null
}

interface VideoGeneration {
  id: string
  video_id: string
  status: 'uploading' | 'generating' | 'completed' | 'failed'
  originalImageUrl: string
  videoUrl?: string
  preset_id: string
  preset_name: string
  created_at: string
}

interface AnimationPreset {
  id: string
  name: string
  description: string
  prompt: string
}

const ANIMATION_PRESETS: AnimationPreset[] = [
  {
    id: 'gentle-smile',
    name: 'Gentle Smile',
    description: 'A warm, natural smile that develops gradually',
    prompt: 'The people in the image develop a warm, natural smile that appears gradually and holds for a moment'
  },
  {
    id: 'smile-wave',
    name: 'Smile + Wave',
    description: 'Friendly smile with a gentle wave gesture',
    prompt: 'The person in the image smiles warmly and waves their hand in a friendly greeting gesture'
  },
  {
    id: 'soft-nod',
    name: 'Soft Nod',
    description: 'A single, gentle nod of acknowledgment',
    prompt: 'The people in the image give a single, slow, gentle nod of acknowledgment with a peaceful expression'
  },
  {
    id: 'blink-tilt',
    name: 'Subtle Blink + Head Tilt',
    description: 'Natural blinking with slight head movement',
    prompt: 'The person in the image blinks naturally and tilts their head slightly with a gentle expression'
  },
  {
    id: 'smile-look',
    name: 'Smile + Look Around',
    description: 'Light smile with curious gaze movement',
    prompt: 'The person in the image smiles and looks around curiously, moving their eyes and head naturally'
  },
  {
    id: 'warm-gaze',
    name: 'Warm Gaze',
    description: 'Steady, loving eye contact with warmth',
    prompt: 'The people in the image maintain steady, warm eye contact with a loving, subtle smile and peaceful expression'
  },
  {
    id: 'peaceful-presence',
    name: 'Peaceful Presence',
    description: 'Minimal natural micro-movements',
    prompt: 'The people in the image show very subtle, natural micro-movements that suggest life and presence without dramatic changes'
  },
  {
    id: 'loving-recognition',
    name: 'Loving Recognition',
    description: 'A moment of gentle recognition and warmth',
    prompt: 'The people in the image show a moment of gentle recognition, with eyes softening and a hint of a smile'
  },
  {
    id: 'serene-moment',
    name: 'Gentle Talking',
    description: 'Calm expression with minimal movement while talking',
    prompt: 'The people in the image talks softly with lifelike, minimal movements, and micro-expressions. Keep it realistic and respectful.'
  }
]



export default function AnimateDashboardClient({ user, initialCredits, isPaymentSuccess, resumeJob }: AnimateDashboardClientProps) {
  const [appState, setAppState] = useState<AppState>(resumeJob ? "processing" : "upload")
  const [credits, setCredits] = useState(initialCredits)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null)
  const [isPreloadingImage, setIsPreloadingImage] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState<AnimationPreset>(ANIMATION_PRESETS[0])
  const [showAllPresets, setShowAllPresets] = useState(false)

  const [isProcessing, setIsProcessing] = useState(false)
  const [currentGeneration, setCurrentGeneration] = useState<VideoGeneration | null>(
    resumeJob ? { ...resumeJob, video_id: resumeJob.id } : null,
  )
  const [generations, setGenerations] = useState<VideoGeneration[]>([])
  const [error, setError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const reportedOutcomeRef = useRef<string | null>(null)

  useEffect(() => setCredits(initialCredits), [initialCredits])

  // Live updates and the status check can both report the end of a job; only the first one counts.
  const reportOutcome = useCallback((outcome: "completed" | "failed", id: string, presetId: string) => {
    if (reportedOutcomeRef.current === id) return
    reportedOutcomeRef.current = id
    trackEvent(`animation_generation_${outcome}`, { generation_id: id, preset_id: presetId })
  }, [])

  // Check for preloaded image from sessionStorage on mount
  useEffect(() => {
    const preloadedImageUrl = sessionStorage.getItem('preloadedImageUrl')
    if (preloadedImageUrl) {
      setIsPreloadingImage(true)
      // Convert URL to File object
      fetch(preloadedImageUrl)
        .then(async response => {
          if (!response.ok) throw new Error('Failed to fetch image')
          return response.blob()
        })
        .then(blob => {
          const type = /^image\/(jpeg|png|webp)$/.test(blob.type) ? blob.type : 'image/png'
          const file = new File([blob], `bringback-photo.${type.split('/')[1].replace('jpeg', 'jpg')}`, { type })
          setSelectedFile(file)
          setSelectedImageUrl(preloadedImageUrl)
          setError(null)
          // Clear the sessionStorage after using it
          sessionStorage.removeItem('preloadedImageUrl')
        })
        .catch(error => {
          console.error('Error loading preloaded image:', error)
          sessionStorage.removeItem('preloadedImageUrl')
          setError("We couldn't bring your photo across. Download it from My Media, then add it here.")
        })
        .finally(() => {
          setIsPreloadingImage(false)
        })
    }
  }, [])

  useEffect(() => {
    if (!currentGeneration || currentGeneration.id.startsWith('temp-')) {
      return
    }

    if (currentGeneration.status !== 'uploading' && currentGeneration.status !== 'generating') {
      return
    }

    const supabase = createSupabaseClient()
    const channel = supabase
      .channel(`video-generation-${currentGeneration.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'video_generations',
          filter: `id=eq.${currentGeneration.id}`,
        },
        (payload) => {
          const updatedGeneration = payload.new as {
            status: VideoGeneration['status']
            video_url?: string | null
            error_message?: string | null
          }

          const resolvedVideoUrl = updatedGeneration.video_url
            ? updatedGeneration.video_url.startsWith('videos/')
              ? `/api/video-proxy?key=${encodeURIComponent(updatedGeneration.video_url)}`
              : updatedGeneration.video_url
            : undefined

          setCurrentGeneration((previous) => previous
            ? {
                ...previous,
                status: updatedGeneration.status,
                videoUrl: resolvedVideoUrl || previous.videoUrl,
              }
            : previous
          )

          if (updatedGeneration.status === 'completed') {
            reportOutcome('completed', currentGeneration.id, currentGeneration.preset_id)
            setAppState('results')
            toast.success('Video is ready')
          }

          if (updatedGeneration.status === 'failed') {
            reportOutcome('failed', currentGeneration.id, currentGeneration.preset_id)
            // Leave "processing", or the loader stays up and the failure is never shown.
            setAppState('upload')
            setError(updatedGeneration.error_message || 'Video generation failed')
            toast.error(updatedGeneration.error_message || 'Video generation failed')
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentGeneration, reportOutcome, toast])

  // A backstop for the live updates: if one is missed (a dropped connection, or the job finishing just before
  // the page subscribed), a quiet check every few seconds still brings the result in.
  const activeId = currentGeneration && !currentGeneration.id.startsWith('temp-') &&
    (currentGeneration.status === 'uploading' || currentGeneration.status === 'generating')
    ? currentGeneration.id
    : null
  const activePresetId = currentGeneration?.preset_id ?? ''
  useEffect(() => {
    if (!activeId) return
    let stopped = false
    const check = async () => {
      try {
        const res = await fetch(`/api/fal/animate/status?id=${encodeURIComponent(activeId)}`, { cache: 'no-store' })
        if (!res.ok || stopped) return
        const data = (await res.json()) as { status?: VideoGeneration['status']; videoUrl?: string | null; error?: string }
        if (data.status === 'completed' && data.videoUrl) {
          reportOutcome('completed', activeId, activePresetId)
          setCurrentGeneration((prev) => (prev && prev.id === activeId ? { ...prev, status: 'completed', videoUrl: videoSrc(data.videoUrl) ?? undefined } : prev))
          setAppState('results')
        } else if (data.status === 'failed') {
          reportOutcome('failed', activeId, activePresetId)
          setCurrentGeneration((prev) => (prev && prev.id === activeId ? { ...prev, status: 'failed' } : prev))
          setAppState('upload')
          setError(data.error || 'Video generation failed')
        }
      } catch {
        /* the next check will try again */
      }
    }
    const id = window.setInterval(check, 8000)
    check()
    return () => {
      stopped = true
      window.clearInterval(id)
    }
  }, [activeId])



  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      return
    }

    // Validate file size (20MB limit)
    if (file.size > 20 * 1024 * 1024) {
      toast.error('Image size must be less than 20MB')
      return
    }

    setSelectedFile(file)
    const imageUrl = URL.createObjectURL(file)
    setSelectedImageUrl(imageUrl)
    setError(null)
  }, [toast])

  const generateVideo = async (file: File, preset: AnimationPreset): Promise<string> => {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('preset_id', preset.id)
    formData.append('preset_name', preset.name)
    formData.append('prompt', preset.prompt)

    const response = await fetch('/api/fal/animate', {
      method: 'POST',
      body: formData
    })

    if (!response.ok) {
      const errorData = await response.json()
      // Handle new error response format
      const errorMessage = errorData.error?.message || errorData.error || 'Failed to start video generation'
      throw new Error(errorMessage)
    }

    const data = await response.json()
    if (!data.success) {
      // Handle new error response format
      const errorMessage = data.error?.message || data.error || 'Generation failed'
      throw new Error(errorMessage)
    }

    // Update credits from server response
    if (typeof data.creditsRemaining === 'number') {
      setCredits(data.creditsRemaining)
    }

    return data.id
  }



  const handleGenerate = async () => {
    if (!selectedFile) {
      toast.error('Please select an image')
      return
    }

    if (credits < 10) {
      toast.error('Insufficient credits. Video generation requires 10 credits.')
      return
    }

    setIsProcessing(true)
    setError(null)

    // Create generation object immediately to prevent blank screen
    const tempGeneration: VideoGeneration = {
      id: 'temp-' + Date.now(),
      video_id: 'temp-' + Date.now(),
      status: 'uploading',
      originalImageUrl: selectedImageUrl || '',
      preset_id: selectedPreset.id,
      preset_name: selectedPreset.name,
      created_at: new Date().toISOString()
    }

    setCurrentGeneration(tempGeneration)
    setAppState("processing")

    try {
      // Start video generation
      const generationId = await generateVideo(selectedFile, selectedPreset)
      trackEvent("animation_generation_started", { generation_id: generationId, preset_id: selectedPreset.id })

      const newGeneration: VideoGeneration = {
        id: generationId,
        video_id: generationId,
        status: 'generating',
        originalImageUrl: selectedImageUrl || '',
        preset_id: selectedPreset.id,
        preset_name: selectedPreset.name,
        created_at: new Date().toISOString()
      }

      setCurrentGeneration(newGeneration)
      setGenerations(prev => [newGeneration, ...prev])
    } catch (error: any) {
      setError(error.message)
      toast.error(error.message)
      setAppState("upload")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleStartOver = () => {
    // Clean up URLs
    if (selectedImageUrl) {
      URL.revokeObjectURL(selectedImageUrl)
    }

    setAppState("upload")
    setSelectedFile(null)
    setSelectedImageUrl(null)
    setCurrentGeneration(null)

    setError(null)
    setIsProcessing(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleRetry = () => {
    setError(null)
    handleGenerate()
  }



  const handleDownloadVideo = (videoUrl: string) => {
    try {
      // Create a temporary anchor element and trigger download
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = videoUrl
      a.download = `animated-video-${Date.now()}.mp4`


      // Append to body, click, and remove
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)

      toast.success('Video downloaded successfully!')
    } catch (error) {
      console.error('Download error:', error)
      toast.error('Failed to download video. Please try again.')
    }
  }

  const status = currentGeneration?.status
  const working = appState === "processing" || status === "uploading" || status === "generating"
  const done = status === "completed" && Boolean(currentGeneration?.videoUrl)
  const failed = status === "failed"

  const pickFile = (files: File[]) => {
    const file = files[0]
    if (!file) return
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose a photo (JPG, PNG or WebP).")
      return
    }
    if (file.size > 20 * 1024 * 1024) {
      toast.error("That photo is over 20 MB. Please choose a smaller one.")
      return
    }
    if (selectedImageUrl) URL.revokeObjectURL(selectedImageUrl)
    setSelectedFile(file)
    setSelectedImageUrl(URL.createObjectURL(file))
    setError(null)
  }

  const presetList = (
    <div role="radiogroup" aria-label="Movement" className="grid gap-1">
      {ANIMATION_PRESETS.map((p) => {
        const on = p.id === selectedPreset.id
        return (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={working}
            onClick={() => setSelectedPreset(p)}
            className={`flex items-start gap-3 rounded-[12px] px-3 py-2 text-left transition-colors ${FOCUS} ${
              on ? "bg-surface shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.12)]" : "hover:bg-surface-3"
            }`}
          >
            <span
              aria-hidden="true"
              className={`mt-[3px] grid size-[16px] shrink-0 place-items-center rounded-full ${on ? "bg-ink" : "shadow-[inset_0_0_0_1.5px_rgb(var(--edge-rgb)/0.25)]"}`}
            >
              {on ? <span className="size-[6px] rounded-full bg-surface" /> : null}
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-medium text-ink">{p.name}</span>
              {on ? <span className="mt-0.5 block text-[12.5px] leading-[1.45] text-ink-6">{p.description}</span> : null}
            </span>
          </button>
        )
      })}
    </div>
  )

  let canvas: React.ReactNode
  if (done && currentGeneration?.videoUrl) {
    canvas = (
      <div className="flex flex-1 items-center justify-center p-2 sm:p-4">
        <CustomVideoPlayer url={currentGeneration.videoUrl} poster={currentGeneration.originalImageUrl} className="w-full max-w-[720px] overflow-hidden rounded-[16px]" />
      </div>
    )
  } else if (working) {
    canvas = (
      <GenerationStage
        scene="animate"
        images={[currentGeneration?.originalImageUrl || selectedImageUrl]}
        title={status === "uploading" ? "Uploading your photo" : "Creating your video"}
        typical="usually 1 to 3 minutes"
        startedAt={currentGeneration?.created_at}
      />
    )
  } else if (failed) {
    canvas = (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
        <div className="text-[16px] font-medium text-ink">This video couldn&apos;t be made</div>
        <div className="max-w-sm text-[13.5px] leading-[1.5] text-ink-6">Try again, or choose a clearer, front-facing photo.</div>
      </div>
    )
  } else if (selectedImageUrl) {
    canvas = (
      <div className="flex flex-1 items-center justify-center p-2 sm:p-4">
        <div className="relative w-full max-w-[560px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={selectedImageUrl} alt="Your photo" className="block max-h-[540px] w-full rounded-[16px] object-contain" />
          <button
            type="button"
            onClick={handleStartOver}
            aria-label="Remove this photo"
            className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/75 outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <span aria-hidden="true" className="text-[18px] leading-none">×</span>
          </button>
        </div>
      </div>
    )
  } else {
    canvas = (
      <DropZone
        onFiles={pickFile}
        busy={isPreloadingImage}
        title="Drop a photo to animate"
        hint="JPG, PNG or WebP up to 20 MB · one person or a small group"
      />
    )
  }

  const panel = done ? (
    <>
      <ToolHeader status title="Your video is ready" description={`${selectedPreset.name}, a few seconds long and silent.`} />
      <Step n={1} title="Add a photo" state="done" />
      <Step n={2} title="Choose a movement" state="done" />
      <Step n={3} title="Animate" state="done">
        <StepNote>Saved to My Media, where it stays while you use your account.</StepNote>
      </Step>
      <ResultActions>
        <ResultFeedback key={currentGeneration?.id} tool="animate" generationId={currentGeneration?.id} />
        <button type="button" onClick={() => handleDownloadVideo(currentGeneration!.videoUrl!)} className={BTN_PRIMARY}>
          <Download className="size-4" />
          Download video
        </button>
        <button type="button" onClick={handleStartOver} className={`${BTN_QUIET} w-full`}>
          Animate another photo
        </button>
      </ResultActions>
    </>
  ) : (
    <>
      <ToolHeader title="Animate a photo" description="Gentle, natural movement for a still portrait." />
      <Step n={1} title="Add a photo" state={selectedFile ? "done" : "active"}>
        {selectedFile ? null : <StepNote>A clear, front-facing portrait works best. Restore a damaged photo first.</StepNote>}
      </Step>
      <Step n={2} title="Choose a movement" state={selectedFile ? "active" : "todo"}>
        {presetList}
      </Step>
      {failed ? (
        <div className="mx-1 mb-1 rounded-[14px] bg-red-50 px-4 py-3 text-[13.5px] text-red-700 dark:bg-red-950/40 dark:text-red-300" role="alert">
          {error || "Generation failed. Please try again."}
        </div>
      ) : null}
      <ActionBar
        label={failed ? "Try again" : "Animate photo"}
        cost={10}
        proof="animate"
        credits={credits}
        onAction={failed ? handleRetry : handleGenerate}
        disabled={!selectedFile || isPreloadingImage}
        busy={working || isProcessing}
        busyLabel="Creating your video…"
        secondary={
          selectedFile && !working ? (
            <button type="button" onClick={handleStartOver} className={BTN_QUIET}>
              Start over
            </button>
          ) : null
        }
      />
    </>
  )

  return <Workspace canvas={canvas} panel={panel} />
}
