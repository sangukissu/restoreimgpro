"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { ActionBar, DropZone, PhotoTile, Step, StepNote, ToolHeader, Workspace } from "@/components/workspace/kit"
import { useRouter } from "next/navigation"
import { useImageCrop } from "@/hooks/use-image-crop"
import { GenerationStage } from "@/components/workspace/stage"

interface NostalgicHugClientProps {
    user: {
        email: string
        id: string
    }
    initialCredits: number
    isPaymentSuccess: boolean
}

export default function NostalgicHugClient({ user, initialCredits, isPaymentSuccess }: NostalgicHugClientProps) {
    const router = useRouter()
    const [credits, setCredits] = useState(initialCredits)
    const [loading, setLoading] = useState(false)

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
            toast.success("Video generation started! You will be redirected to My Media to view the progress.")

            setTimeout(() => {
                router.push("/dashboard/my-media")
            }, 2000)

        } catch (error: any) {
            toast.error(error.message)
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

    return (
        <>
            <CropDialog />
            <Workspace
                canvas={
                    loading ? (
                        <GenerationStage scene="hug" images={[previewA, previewB]} title="Starting your hug video" typical="it continues in My Media" />
                    ) : (
                        <div className="flex flex-1 items-center justify-center p-2 sm:p-6">
                            <div className="flex w-full max-w-[640px] items-start gap-2 sm:gap-4">
                                {slot("personA", previewA, "Their photo", "Add their photo")}
                                {slot("personB", previewB, "Your photo", "Add your photo")}
                            </div>
                        </div>
                    )
                }
                panel={
                    <>
                        <ToolHeader title="Nostalgic Hug" description="A short video of you and someone you miss, holding each other." />
                        <Step n={1} title="Add their photo" state={personAFile ? "done" : "active"}>
                            <StepNote>One person, with the face clearly visible. If the print is damaged, <a href="/dashboard/restore" className="font-medium text-ink underline decoration-edge/30 underline-offset-[3px]">restore it first</a>.</StepNote>
                        </Step>
                        <Step n={2} title="Add your photo" state={personBFile ? "done" : personAFile ? "active" : "todo"}>
                            <StepNote>A recent photo of you, on your own, looking towards the camera.</StepNote>
                        </Step>
                        <Step n={3} title="Create the video" state={loading ? "active" : both ? "active" : "todo"}>
                            <StepNote>Takes a few minutes. It keeps going if you leave and appears in My Media.</StepNote>
                        </Step>
                        <ActionBar
                            label="Create hug video"
                            cost={19}
                            credits={credits}
                            onAction={generateVideo}
                            disabled={!both}
                            busy={loading}
                            busyLabel="Starting…"
                        />
                    </>
                }
            />
        </>
    )
}
