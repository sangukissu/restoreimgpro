/**
 * Santa Camera: a 6-second night-vision "security camera" GIF of the customer's own room, with Santa
 * leaving a gift by the tree. Seasonal. Shared by the server and the browser, so nothing secret here.
 * Server-side job handling lives in lib/santa-camera-jobs.ts.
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

/**
 * 16 frames is the model's limit. Each frame shows for 375 ms, so the clip runs 6 seconds at the same cost as 4.
 * (8 seconds at 500 ms a frame was tried and looked too choppy.)
 */
export const SANTA_GIF = { frameCount: 16, frameDurationMs: 375 } as const
const SANTA_CLIP_SECONDS = (SANTA_GIF.frameCount * SANTA_GIF.frameDurationMs) / 1000

/**
 * The camera clock, ticking with real time: each frame shows the second it starts in, so at 375 ms a frame it reads
 * frames 1–3 "02:14:31", frames 4–6 "02:14:32", frames 7–8 "02:14:33", … frames 15–16 "02:14:36".
 */
function santaClockSchedule() {
  const groups: { first: number; last: number; second: number }[] = []
  for (let frame = 1; frame <= SANTA_GIF.frameCount; frame++) {
    const second = Math.floor(((frame - 1) * SANTA_GIF.frameDurationMs) / 1000)
    const current = groups[groups.length - 1]
    if (current && current.second === second) current.last = frame
    else groups.push({ first: frame, last: frame, second })
  }
  return groups
    .map(({ first, last, second }) => {
      const frames = first === last ? `frame ${first}` : `frames ${first}–${last}`
      return `${frames} "02:14:${String(31 + second).padStart(2, "0")}"`
    })
    .join(", ")
}

/**
 * The clip is made at an exact size in the photo's own shape. "auto" (and leaving image_size out, as the restore
 * tool does) gives a 1024x1024 square for a GIF and crops the room. The server reads the photo's real width and
 * height from the JPEG itself; the upload name (room-<width>x<height>.jpg) is only a fallback.
 */
export type SantaImageSize = { width: number; height: number }

/** Longest side of each frame. 1024x1024 is known to fit the 16-frame budget, and no shape here has more pixels. */
export const SANTA_OUTPUT_LONG_EDGE = 1024

export function santaPhotoName(width: number, height: number) {
  return `room-${Math.round(width)}x${Math.round(height)}.jpg`
}

export function santaSizeFromKey(key: string | null | undefined): SantaImageSize | null {
  const match = key?.match(/room-(\d{2,5})x(\d{2,5})\.jpg$/)
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null
}

/** The photo's shape with the long side at 1024, in multiples of 16. Unknown photos get 4:3 landscape, never a square. */
export function santaOutputSize(photo: SantaImageSize | null): SantaImageSize {
  const { width, height } = photo && photo.width > 0 && photo.height > 0 ? photo : { width: 4, height: 3 }
  const scale = SANTA_OUTPUT_LONG_EDGE / Math.max(width, height)
  const fit = (n: number) => Math.max(256, Math.round((n * scale) / 16) * 16)
  return { width: fit(width), height: fit(height) }
}

/**
 * Based on the prompt that produced the first convincing test clip. The room is never changed: Santa walks in
 * through a doorway or frame edge that is already in the photo, never a new fireplace or door.
 */
export function buildSantaPrompt({ roomName, roomHud, dateLabel }: { roomName: string; roomHud: string; dateLabel: string }) {
  return `#image1 is a real photo of a family's ${roomName}. Keep this exact room: the same walls, doorways, windows, furniture, rugs, decorations, Christmas tree, wrapped gifts and camera angle as #image1. Do not add, remove, move or invent anything in the room: no new fireplace, chimney, door, window, furniture or decoration that is not already in #image1. The camera and every object in the room stay completely still across all ${SANTA_GIF.frameCount} frames.

LOOK (DAYTIME OR LAMP-LIT PHOTO TO NIGHT-VISION SECURITY CAMERA):
Turn the whole scene into real late-night indoor infrared (IR) security camera footage. Remove all daylight, window glare and lamp light; windows are pitch black outside. Light the room only from one dim infrared light on the camera: monochrome greyscale with a faint cool tint, mild wide-angle lens softness, fine digital sensor noise, slightly brighter IR reflections on nearby furniture edges, deep grainy shadows in the far corners, and a soft white glow around the Christmas tree lights. Under infrared, red fabric looks dark charcoal grey and white fur trim looks pale grey. Never cinematic, studio-lit or overly sharp.

SANTA:
Add one realistic older, slightly stout Santa Claus in a heavy, slightly worn winter suit, dark boots, a natural full white beard and a soft cloth gift sack. Keep him in the middle or far part of the room near the Christmas tree (if #image1 has no tree, near the middle of the room), never close to the camera. Natural three-quarter body angle, real floor contact shadows matching the dim infrared light, and slight low-frame-rate motion blur when he moves. He comes in through a doorway or from the edge of the frame that is actually visible in #image1.

${SANTA_GIF.frameCount}-FRAME SEQUENCE (${SANTA_CLIP_SECONDS}-SECOND CLIP):
- Frames 1–4: Santa steps quietly into view from a doorway or frame edge visible in #image1, his sack over one shoulder and one wrapped gift box in his hand.
- Frames 5–9: He bends at the knees and sets the wrapped gift box on the floor beside the tree.
- Frames 10–13: He straightens up, turns his head toward the camera high in the corner, and raises one finger to his lips in a quiet "shh", staying at the same distance from the camera.
- Frames 14–16: He turns away and walks quietly back the way he came.

ON-SCREEN CAMERA TEXT:
Thin white monospace security-camera text with a faint dark outline, in exactly the same position on every frame, written exactly as given:
- Top-left: "CAM 01  ${roomHud}"
- Bottom-right: "${dateLabel}"
- Top-right: a clock that ticks forward one real second at a time: ${santaClockSchedule()}.
No other text, logos, borders, red recording dots or watermarks.`
}

/** What the browser is told about one clip. */
export type SantaClip = {
  id: string
  status: "processing" | "completed" | "failed"
  gifUrl: string | null
  /** The customer's room photo, so the waiting screen can show it even after a reload. Gone after 30 days. */
  photoUrl: string | null
  roomLabel: string
  createdAt: string
  isRedo: boolean
  canRedo: boolean
  error: string | null
}
