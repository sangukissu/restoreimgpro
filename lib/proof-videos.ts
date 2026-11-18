/**
 * The proof videos: one real, unedited run of each tool, recorded on BringBack with real credits.
 * Made by scripts/record-demos (record.mjs captures, edit.py cuts). Only waits are sped up, and the
 * video says so on screen. Chapter times are where each step starts in the finished file
 * (edit.py's time map applied to the recorded click times).
 *
 * When a video is re-rendered, update its duration, speed, realWait, fast and chapters here
 * (edit.py prints them all on its PROOF line, including check for a sped-up photo check).
 */
import { DASHBOARD_CTA } from "@/lib/site-copy"

export type ProofToolId = "restore" | "family-portrait" | "add-person" | "remove-person" | "animate"

export type ProofChapter = { at: number; label: string }

export type ProofVideo = {
  id: ProofToolId
  /** Tool name as the app shows it. */
  title: string
  credits: number
  /** Where the tool lives, shown in the window frame and used for "Try it" links. */
  href: string
  /** With sound (soft clicks and a chime). Played muted inline until someone turns sound on. */
  src: string
  poster: string
  /** Seconds. */
  duration: number
  /** How much faster the wait plays than it really took. */
  speed: number
  /** Seconds the generation really took. */
  realWait: number
  /** When the sped-up stretch starts and ends in the video, for the progress bar. */
  fast: [number, number]
  /** A second, shorter wait that is sped up too (the family portrait's photo check), labelled on screen. */
  check?: { fast: [number, number]; speed: number; realWait: number }
  chapters: ProofChapter[]
  recorded: string
  /** One sentence for the video's structured data. */
  description: string
}

const base = "/videos/proof"

export const PROOF_VIDEOS: Record<ProofToolId, ProofVideo> = {
  restore: {
    id: "restore",
    title: "Restore a photo",
    credits: 1,
    href: DASHBOARD_CTA.restore,
    src: `${base}/restore.mp4`,
    poster: `${base}/restore.jpg`,
    duration: 21.7,
    speed: 4,
    realWait: 20,
    fast: [11.55, 15.9],
    chapters: [
      { at: 0, label: "Add and crop the photo" },
      { at: 4.1, label: "Choose colour" },
      { at: 9.8, label: "Restoring" },
      { at: 16, label: "The result" },
    ],
    recorded: "2026-11-12",
    description: "A torn black-and-white photo restored and colourised on BringBack, recorded in one real run.",
  },
  "family-portrait": {
    id: "family-portrait",
    title: "Family portrait",
    credits: 2,
    href: DASHBOARD_CTA.familyPortrait,
    src: `${base}/family-portrait.mp4`,
    poster: `${base}/family-portrait.jpg`,
    duration: 46.1,
    speed: 10,
    realWait: 61,
    fast: [34.8, 40.8],
    check: { fast: [20.57, 23.17], speed: 3, realWait: 8 },
    chapters: [
      { at: 0, label: "Add a photo of each person" },
      { at: 18.7, label: "Check the photos" },
      { at: 25.1, label: "Choose a setting" },
      { at: 32.1, label: "Creating the portrait" },
      { at: 40.9, label: "The result" },
    ],
    recorded: "2026-11-18",
    description: "Dad, Mom and Son, each from their own photo, joined into one family portrait on BringBack, recorded in one real run.",
  },
  "add-person": {
    id: "add-person",
    title: "Add a person",
    credits: 2,
    href: DASHBOARD_CTA.addPerson,
    src: `${base}/add-person.mp4`,
    poster: `${base}/add-person.jpg`,
    duration: 31.1,
    speed: 5,
    realWait: 32,
    fast: [19.33, 25.33],
    chapters: [
      { at: 0, label: "Add the family photo" },
      { at: 5.2, label: "Add the person" },
      { at: 10.4, label: "Choose where they stand" },
      { at: 17.6, label: "Adding them" },
      { at: 25.7, label: "The result" },
    ],
    recorded: "2026-11-12",
    description: "A grandmother added into an existing family photo on BringBack, recorded in one real run.",
  },
  "remove-person": {
    id: "remove-person",
    title: "Remove a person",
    credits: 2,
    href: DASHBOARD_CTA.removePerson,
    src: `${base}/remove-person.mp4`,
    poster: `${base}/remove-person.jpg`,
    duration: 22.1,
    speed: 4,
    realWait: 18,
    fast: [12.42, 16.33],
    chapters: [
      { at: 0, label: "Add the photo" },
      { at: 3.9, label: "Paint over the person" },
      { at: 10.7, label: "Removing" },
      { at: 16.7, label: "The result" },
    ],
    recorded: "2026-11-12",
    description: "A stranger removed from a travel photo and the background rebuilt on BringBack, recorded in one real run.",
  },
  animate: {
    id: "animate",
    title: "Animate a photo",
    credits: 10,
    href: DASHBOARD_CTA.animate,
    src: `${base}/animate.mp4`,
    poster: `${base}/animate.jpg`,
    duration: 24.2,
    speed: 27,
    realWait: 162,
    fast: [8.55, 14.55],
    chapters: [
      { at: 0, label: "Add the photo" },
      { at: 4.7, label: "Choose a movement" },
      { at: 6.8, label: "Creating the video" },
      { at: 15.3, label: "The result" },
    ],
    recorded: "2026-11-11",
    description: "An old portrait animated with a gentle smile on BringBack, recorded in one real run.",
  },
}

export function formatClock(s: number) {
  const t = Math.max(0, Math.round(s))
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`
}

/** "20s" or "2m 42s". */
export function formatWait(s: number) {
  const t = Math.round(s)
  return t >= 60 ? `${Math.floor(t / 60)}m ${String(t % 60).padStart(2, "0")}s` : `${t}s`
}

/** The honest line shown with every video. */
export function proofCaption(v: ProofVideo) {
  return `Real run on BringBack, nothing staged. The wait is shown ${v.speed}× faster; it really took ${formatWait(v.realWait)}.`
}

/** schema.org VideoObject for the page that should rank for this video. */
export function proofVideoJsonLd(v: ProofVideo, siteUrl = "https://bringback.pro") {
  const secs = Math.round(v.duration)
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: `${v.title} on BringBack: a real run`,
    description: v.description,
    thumbnailUrl: `${siteUrl}${v.poster}`,
    contentUrl: `${siteUrl}${v.src}`,
    uploadDate: `${v.recorded}T00:00:00Z`,
    duration: `PT${secs}S`,
    publisher: { "@type": "Organization", name: "BringBack", url: `${siteUrl}/` },
  }
}
