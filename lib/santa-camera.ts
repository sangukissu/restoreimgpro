/**
 * Santa Camera: an 8-second night-vision "security camera" video of the customer's own room, with Santa leaving a gift
 * by the tree. Made in two steps: Sunburst turns the photo into one night-vision still of the empty room, then MiniMax
 * H3 animates it with Santa. The camera text (room, ticking clock, date) is drawn by code, in the browser, because
 * video models scramble ticking digits. Seasonal. Shared by the server and the browser, so nothing secret here.
 * Server-side job handling lives in lib/santa-camera-jobs.ts; the camera text in lib/santa-camera-hud.ts.
 */

export const SANTA_CAMERA_PATH = "/dashboard/santa-camera"
export const SANTA_CAMERA_PAGE_PATH = "/santa-camera"
export const SANTA_CAMERA_PAGE_URL = "https://bringback.pro/santa-camera"

/** New clips can be made until 25 December, 11:59 pm Pacific. Clips already made stay in My Media. */
export const SANTA_CAMERA_ENDS_AT = "2026-12-26T07:59:59Z"

export function isSantaSeasonOpen(now = Date.now()) {
  return now < Date.parse(SANTA_CAMERA_ENDS_AT)
}

/** The room photo is resized in the browser to this long edge before upload (also fixes sideways phone photos). */
export const SANTA_PHOTO_MAX_EDGE = 1536

export const SANTA_ROOMS = [
  { id: "living-room", label: "Living room", hud: "LIVING ROOM" },
  { id: "family-room", label: "Family room", hud: "FAMILY ROOM" },
  { id: "lounge", label: "Lounge", hud: "LOUNGE" },
  { id: "hallway", label: "Hallway", hud: "HALLWAY" },
] as const

export type SantaRoomId = (typeof SANTA_ROOMS)[number]["id"]

export function santaRoom(id: unknown) {
  return SANTA_ROOMS.find((room) => room.id === id) ?? SANTA_ROOMS[0]
}

/** Santa comes on the night of the 24th, so the camera's date is always 25 December. */
export function santaDateLabel(now = new Date()) {
  return `25 DEC ${now.getUTCFullYear()}`
}

/** 480p looks like a real home camera, and is the cheapest and fastest MiniMax setting. */
export const SANTA_VIDEO = { seconds: 8, resolution: "480P" } as const

/** The upload's name records the photo's size (room-<width>x<height>.jpg), handy when looking into a clip. */
export function santaPhotoName(width: number, height: number) {
  return `room-${Math.round(width)}x${Math.round(height)}.jpg`
}

/**
 * Step 1 (Sunburst): the family's photo as one frame of night-vision camera footage of the empty room. No text: the
 * camera text is drawn by code on the finished video, so it is identical on every frame and the clock really ticks.
 */
export function buildSantaStillPrompt({ roomName }: { roomName: string }) {
  return `#image1 is a real photo of a family's ${roomName}. Turn it into a single frame of real home security camera footage, recorded at 2 AM with the lights off.

Keep the room exactly as it is: the same walls, doorways, windows, furniture, rugs, Christmas tree, wrapped gifts, decorations, and the exact same camera angle and framing as #image1. Do not add, remove or move anything. No people in the room.

Look: infrared night vision. Black and white with a faint cool tint, windows pitch black outside, the room lit only by a dim infrared light from the camera, deep grainy shadows in the corners, a soft white glow around the Christmas tree lights, fine sensor noise, a slightly soft wide-angle lens. Not cinematic, not sharp, not colourful.

No text, numbers, timestamps, borders, corner brackets, logos or watermarks anywhere in the image.`
}

/**
 * Step 2 (MiniMax H3): the still comes to life. From the prompt that produced the first steady, convincing test video,
 * without the on-screen text (the code adds it afterwards). Santa must stay far from the camera: left free to choose,
 * the model brought him in from the edge beside the camera and he filled the frame. The empty room is also sent as
 * the last frame (see santa-camera-jobs.ts), so he always leaves.
 */
export function buildSantaVideoPrompt() {
  return `Real home security camera footage. The camera is fixed high on the wall and never moves, pans or zooms. The room stays completely still the whole time. Keep the black-and-white infrared night-vision look and the grain exactly as they are in the image.

A real, older, slightly heavy Santa Claus in a worn red suit (dark grey under infrared), white fur trim, black boots, a full white beard and a cloth sack over his shoulder.

He is always far from the camera, in the back half of the room near the Christmas tree. He looks small in the picture: from boots to hat he is about one third of the picture's height. He never walks toward the camera and never passes in front of it.

0–2 s: the room is empty and still.
2–4 s: Santa walks in quietly from the back of the room, through a doorway or from the far side of the picture that is already in the image, carrying one wrapped gift, and goes straight to the tree.
4–6 s: he crouches by the Christmas tree and sets the gift down with the others.
6–7 s: still standing by the tree, he looks up at the camera from where he is, smiles and puts one finger to his lips: "shh".
7–8 s: he turns and walks back out the way he came, and the room is empty again.

Natural, unhurried movement, slight motion blur, a little low-frame-rate choppiness like a cheap camera.

Sound: quiet room tone, soft footsteps, paper rustling. No music, no voices, no "ho ho ho".

Do not add a fireplace, door, furniture or anything that is not in the image. No camera movement, no colour, no cartoon look. No text, numbers, timestamps or captions on screen.`
}

/** What the browser is told about one clip. */
export type SantaClip = {
  id: string
  status: "processing" | "completed" | "failed"
  /** The finished MP4 (streamed with range requests, so phones can play and seek it). */
  videoUrl: string | null
  /** False until the browser has burned the camera text into the video and saved that copy. */
  hasCameraText: boolean
  /** The customer's room photo, so the waiting screen can show it even after a reload. Gone after 30 days. */
  photoUrl: string | null
  roomLabel: string
  dateLabel: string
  createdAt: string
  isRedo: boolean
  canRedo: boolean
  error: string | null
}
