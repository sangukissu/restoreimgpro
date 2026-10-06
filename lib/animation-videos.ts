/**
 * Animation sample clips shown on /ai-photo-animation (hero + styles grid).
 *
 * Shared by the client styles grid and the page's VideoObject structured data,
 * so the schema always describes exactly the videos the page plays.
 * Thumbnails are real frames from each clip (public/videos/thumbs/), extracted
 * with ffmpeg at 2.5s. uploadDate is when the clip was first committed.
 */

export type AnimationStyleVideo = {
  name: string
  description: string
  src: string
  /** Still shown before the clip loads in the styles grid. */
  photoSrc: string
  /** Real frame from the clip, used as the schema thumbnail. */
  thumbnail: string
  /** ISO 8601 duration. */
  duration: string
  uploadDate: string
}

export const ANIMATION_HERO_VIDEO = {
  name: "Old photo animated with a subtle blink and head tilt",
  description:
    "A still family portrait animated by BringBack into a short silent clip with a natural blink and small head tilt.",
  src: "/videos/blink-tilt-animation.mp4",
  thumbnail: "/videos/thumbs/blink-tilt-animation.webp",
  duration: "PT6S",
  uploadDate: "2025-08-19",
} as const

export const ANIMATION_STYLE_VIDEOS: AnimationStyleVideo[] = [
  {
    name: "Gentle Smile",
    description: "A gradual smile with restrained facial movement. Clear, front-facing portraits usually provide the best reference.",
    src: "/videos/gentle-smile.mp4",
    photoSrc: "/gentle-smile.webp",
    thumbnail: "/videos/thumbs/gentle-smile.webp",
    duration: "PT6S",
    uploadDate: "2025-11-05",
  },
  {
    name: "Smile + Wave",
    description: "Adds a smile and attempts a short hand wave. Use a photo where the upper body and hands are visible for a more usable result.",
    src: "/videos/video-animation1.mp4",
    photoSrc: "/vintage-family-portraits-colorized.webp",
    thumbnail: "/videos/thumbs/video-animation1.webp",
    duration: "PT6S",
    uploadDate: "2025-08-19",
  },
  {
    name: "Subtle Blink + Head Tilt",
    description: "Adds a blink and small head tilt while keeping the rest of the frame relatively still.",
    src: "/videos/head-tilt.mp4",
    photoSrc: "/head-tilt.webp",
    thumbnail: "/videos/thumbs/head-tilt.webp",
    duration: "PT5S",
    uploadDate: "2025-11-05",
  },
  {
    name: "Smile + Look Around",
    description: "Adds a smile with eye and head movement. Review eye direction and facial details before using the clip.",
    src: "/videos/smile-and-look.mp4",
    photoSrc: "/look-around.webp",
    thumbnail: "/videos/thumbs/smile-and-look.webp",
    duration: "PT6S",
    uploadDate: "2025-08-19",
  },
  {
    name: "Warm Gaze",
    description: "Uses restrained eye movement and a slight smile for a quieter portrait animation.",
    src: "/videos/warm-gaze.mp4",
    photoSrc: "/torn-restored.webp",
    thumbnail: "/videos/thumbs/warm-gaze.webp",
    duration: "PT5S",
    uploadDate: "2025-11-05",
  },
  {
    name: "Soft Nod",
    description: "Adds a small nod with limited background movement, suited to formal or tightly framed portraits.",
    src: "/videos/gentle-node.mp4",
    photoSrc: "/after-noise-removal.webp",
    thumbnail: "/videos/thumbs/gentle-node.webp",
    duration: "PT5S",
    uploadDate: "2025-11-05",
  },
  {
    name: "Peaceful Presence",
    description: "Uses minimal breathing and facial movement when you want less change from the source image.",
    src: "/videos/peaceful-presence.mp4",
    photoSrc: "/water-damage-restored.webp",
    thumbnail: "/videos/thumbs/peaceful-presence.webp",
    duration: "PT5S",
    uploadDate: "2025-11-05",
  },
  {
    name: "Loving Recognition",
    description: "Adds soft eye movement and a small smile. Results are most predictable when faces are clear and similarly sized.",
    src: "/videos/loving.mp4",
    photoSrc: "/historical-wedding-photo-colorized.webp",
    thumbnail: "/videos/thumbs/loving.webp",
    duration: "PT5S",
    uploadDate: "2025-11-05",
  },
  {
    name: "Gentle Talking",
    description: "Adds speech-like mouth and facial movement without generating audio. It does not recreate the person's real voice or mannerisms.",
    src: "/videos/speaking.mp4",
    photoSrc: "/fade-restored.webp",
    thumbnail: "/videos/thumbs/speaking.webp",
    duration: "PT5S",
    uploadDate: "2025-11-05",
  },
]
