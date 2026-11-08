"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Download } from "lucide-react"
import { toast } from "sonner"
import { ActionBar, BTN_PRIMARY, BTN_QUIET, DropZone, PhotoTile, ResultActions, Step, StepNote, ToolHeader, Workspace } from "@/components/workspace/kit"
import { useImageCrop } from "@/hooks/use-image-crop"
import { GenerationStage } from "@/components/workspace/stage"
import { ResultFeedback } from "@/components/workspace/result-feedback"
import CustomVideoPlayer from "@/components/custom-video-player"
import { createClient as createSupabaseClient } from "@/utils/supabase/client"
import { videoSrc } from "@/lib/media-src"
import { trackEvent } from "@/lib/analytics"

type HugStatus = "uploading" | "generating" | "completed" | "failed"

/** The video being made: started here, or picked back up after a reload. */
type HugJob = {
    id: string
    status: HugStatus
    created_at: string
    imageA: string | null
    imageB: string | null
    videoUrl?: string | null
}

interface NostalgicHugClientProps {
    user: {
        email: string
        id: string
    }
    initialCredits: number
    isPaymentSuccess: boolean
    resumeJob?: HugJob | null
}

export default function NostalgicHugClient({ user, initialCredits, isPaymentSuccess, resumeJob }: NostalgicHugClientProps) {
    const [credits, setCredits] = useState(initialCredits)
    useEffect(() => setCredits(initialCredits), [initialCredits])
    const [loading, setLoading] = useState(false)
    const [job, setJob] = useState<HugJob | null>(resumeJob ?? null)
    const making = job?.status === "uploading" || job?.status === "generating"
    const activeId = making ? job!.id : null

    // Follow the video while it's made: live updates, with a quiet check every few seconds in case one is missed.
    useEffect(() => {
        if (!activeId) return
        let stopped = false
        const apply = (status?: HugStatus, url?: string | null) => {
            if (stopped || !status) return
            // The live update and the check can both report the end; only the first one counts.
            if (status === "completed" && url) {
                stopped = true
                trackEvent("hug_generation_completed", { generation_id: activeId })
                setJob((j) => (j && j.id === activeId ? { ...j, status, videoUrl: videoSrc(url) } : j))
                toast.success("Your hug video is ready")
            } else if (status === "failed") {
                stopped = true
                trackEvent("hug_generation_failed", { generation_id: activeId })
                setJob((j) => (j && j.id === activeId ? { ...j, status } : j))
                // The server has already returned the credits; show the balance it now has.
                setCredits((c) => c + 19)
            } else if (status === "generating") {
                setJob((j) => (j && j.id === activeId && j.status !== status ? { ...j, status } : j))
            }
        }
        const supabase = createSupabaseClient()
        const channel = supabase
            .channel(`nostalgic-hug-${activeId}`)
            .on(
                "postgres_changes",
                { event: "UPDATE", schema: "public", table: "nostalgic_hug_generations", filter: `id=eq.${activeId}` },
                (payload) => {
                    const row = payload.new as { status?: HugStatus; video_url?: string | null }
                    apply(row.status, row.video_url)
                },
            )
            .subscribe()
        const check = async () => {
            try {
                const res = await fetch(`/api/nostalgic-hug/status?id=${encodeURIComponent(activeId)}`, { cache: "no-store" })
                if (!res.ok) return
                const data = (await res.json()) as { status?: HugStatus; videoUrl?: string | null }
                apply(data.status, data.videoUrl)
            } catch {
                /* the next check will try again */
            }
        }
        const timer = window.setInterval(check, 8000)
        check()
        return () => {
            stopped = true
            window.clearInterval(timer)
            supabase.removeChannel(channel)
        }
    }, [activeId])

    const startOver = () => {
        setJob(null)
        setPersonAFile(null)
        setPersonBFile(null)
    }

    const download = async (url: string) => {
        try {
            const blob = await (await fetch(url)).blob()
            const href = URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = href
            a.download = `bringback-nostalgic-hug-${new Date().toISOString().slice(0, 10)}.mp4`
            document.body.appendChild(a)
            a.click()
            a.remove()
            URL.revokeObjectURL(href)
        } catch {
            window.open(url, "_blank")
        }
    }

    const [personAFile, setPersonAFile] = useState<File | null>(null)
    const [personBFile, setPersonBFile] = useState<File | null>(null)
    const [cropTarget, setCropTarget] = useState<"personA" | "personB" | null>(null)

    const { startCropping, CropDialog } = useImageCrop({
        onCropped: (file) => {
            if (cropTarget === "personA") setPersonAFile(file)
            if (cropTarget === "personB") setPersonBFile(file)
        },
        onCancel: () => setCropTarget(null),
        onAllProcessed: () => setCropTarget(null),
    })

    const pick = (files: File[], target: "personA" | "personB") => {
        const file = files[0]
        if (file) {
            setCropTarget(target)
            startCropping([file])
        }
    }

    const previewA = useMemo(() => (personAFile ? URL.createObjectURL(personAFile) : null), [personAFile])
    const previewB = useMemo(() => (personBFile ? URL.createObjectURL(personBFile) : null), [personBFile])
    useEffect(() => () => { if (previewA) URL.revokeObjectURL(previewA) }, [previewA])
    useEffect(() => () => { if (previewB) URL.revokeObjectURL(previewB) }, [previewB])

    const checkCredits = (cost: number) => {
        if (credits < cost) {
            toast.error(`Insufficient credits. This process requires ${cost} credits.`)
            return false
        }
        return true
    }

    const compressImage = async (file: File): Promise<File> => {
        if (file.size <= 4 * 1024 * 1024) {
            return file
        }

        return new Promise((resolve, reject) => {
            const img = new window.Image()
            img.src = URL.createObjectURL(file)
            img.onload = () => {
                const canvas = document.createElement("canvas")
                const ctx = canvas.getContext("2d")
                if (!ctx) {
                    resolve(file)
                    return
                }

                const MAX_WIDTH = 2048
                const MAX_HEIGHT = 2048
                let width = img.width
                let height = img.height

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height = Math.round((height *= MAX_WIDTH / width))
                        width = MAX_WIDTH
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width = Math.round((width *= MAX_HEIGHT / height))
                        height = MAX_HEIGHT
                    }
                }

                canvas.width = width
                canvas.height = height
                ctx.drawImage(img, 0, 0, width, height)

                canvas.toBlob(
                    (blob) => {
                        if (blob) {
                            const newFile = new File([blob], file.name, {
                                type: "image/jpeg",
                                lastModified: Date.now(),
                            })
                            resolve(newFile)
                        } else {
                            resolve(file)
                        }
                    },
                    "image/jpeg",
                    0.95
                )
            }
            img.onerror = () => resolve(file)
        })
    }

    const generateVideo = async () => {
        if (!personAFile || !personBFile) return
        if (!checkCredits(19)) return

        setLoading(true)
        try {
            const compressedFileA = await compressImage(personAFile)
            const compressedFileB = await compressImage(personBFile)
            
            const formData = new FormData()
            formData.append("image1", compressedFileA)
            formData.append("image2", compressedFileB)

            const response = await fetch("/api/nostalgic-hug/video", {
                method: "POST",
                body: formData,
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Failed to generate video")
            }

            setCredits(data.creditsRemaining)
            trackEvent("hug_generation_started", { generation_id: data.generationId })
            // Stay here: the stage keeps showing the two photos until the video is ready.
            setJob({ id: data.generationId, status: "generating", created_at: new Date().toISOString(), imageA: previewA, imageB: previewB })
        } catch (error: any) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    const slot = (target: "personA" | "personB", preview: string | null, label: string, title: string) => (
        <div className="flex min-w-0 flex-1 flex-col">
            <div className="mb-2 px-1 text-[13px] font-medium text-ink-5">{label}</div>
            {preview ? (
                <PhotoTile
                    src={preview}
                    alt={label}
                    onRemove={() => (target === "personA" ? setPersonAFile(null) : setPersonBFile(null))}
                />
            ) : (
                <DropZone compact onFiles={(files) => pick(files, target)} title={title} hint="one person, face clear" className="aspect-square [&>button]:h-full" />
            )}
        </div>
    )

    const both = Boolean(personAFile && personBFile)
    const done = job?.status === "completed" && Boolean(job.videoUrl)
    const failed = job?.status === "failed"

    let canvas: React.ReactNode
    if (loading || making) {
        canvas = (
            <GenerationStage
                scene="hug"
                images={making ? [job!.imageA ?? previewA, job!.imageB ?? previewB] : [previewA, previewB]}
                title={loading ? "Starting your hug video" : "Creating your hug video"}
                typical="usually a few minutes"
                startedAt={making ? job!.created_at : undefined}
            />
        )
    } else if (done) {
        canvas = (
            <div className="flex flex-1 items-center justify-center p-2 sm:p-4">
                <CustomVideoPlayer url={job!.videoUrl!} poster={job!.imageA ?? undefined} className="w-full max-w-[720px] overflow-hidden rounded-[16px]" />
            </div>
        )
    } else if (failed) {
        canvas = (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
                <div className="text-[16px] font-medium text-ink">This video couldn&apos;t be made</div>
                <div className="max-w-sm text-[13.5px] leading-[1.5] text-ink-6">
                    Your 19 credits are back in your balance. Try again with clear, front-facing photos of one person each.
                </div>
            </div>
        )
    } else {
        canvas = (
            <div className="flex flex-1 items-center justify-center p-2 sm:p-6">
                <div className="flex w-full max-w-[640px] items-start gap-2 sm:gap-4">
                    {slot("personA", previewA, "Their photo", "Add their photo")}
                    {slot("personB", previewB, "Your photo", "Add your photo")}
                </div>
            </div>
        )
    }

    return (
        <>
            <CropDialog />
            <Workspace
                canvas={canvas}
                panel={
                    done || failed ? (
                        <>
                            <ToolHeader
                                status
                                title={done ? "Your hug video is ready" : "Your credits are back"}
                                description={done ? "It's also saved in My Media." : "The video couldn't be made from these photos."}
                            />
                            <ResultActions>
                                {done ? <ResultFeedback key={job?.id} tool="hug" generationId={job?.id} /> : null}
                                {done ? (
                                    <button type="button" onClick={() => download(job!.videoUrl!)} className={BTN_PRIMARY}>
                                        <Download className="size-4" />
                                        Download video
                                    </button>
                                ) : null}
                                {done ? (
                                    <Link href="/dashboard/my-media" className={`${BTN_QUIET} w-full`}>
                                        See in My Media
                                    </Link>
                                ) : null}
                                <button type="button" onClick={startOver} className={failed ? BTN_PRIMARY : `${BTN_QUIET} w-full`}>
                                    {failed ? "Try again" : "Make another"}
                                </button>
                            </ResultActions>
                        </>
                    ) : (
                    <>
                        <ToolHeader title="Nostalgic Hug" description="A short video of you and someone you miss, holding each other." />
                        <Step n={1} title="Add their photo" state={personAFile ? "done" : "active"}>
                            <StepNote>One person, with the face clearly visible. If the print is damaged, <a href="/dashboard/restore" className="font-medium text-ink underline decoration-edge/30 underline-offset-[3px]">restore it first</a>.</StepNote>
                        </Step>
                        <Step n={2} title="Add your photo" state={personBFile ? "done" : personAFile ? "active" : "todo"}>
                            <StepNote>A recent photo of you, on your own, looking towards the camera.</StepNote>
                        </Step>
                        <Step n={3} title="Create the video" state={loading || making ? "active" : both ? "active" : "todo"}>
                            <StepNote>
                                Takes a few minutes. Stay here to watch it finish, or come back later: it keeps going and is saved in My Media.
                            </StepNote>
                        </Step>
                        <ActionBar
                            label="Create hug video"
                            cost={19}
                            credits={credits}
                            onAction={generateVideo}
                            disabled={!both || making}
                            busy={loading || making}
                            busyLabel={making ? "Creating…" : "Starting…"}
                        />
                    </>
                    )
                }
            />
        </>
    )
}
