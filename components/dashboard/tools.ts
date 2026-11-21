import { Cctv, Film, UserMinus, UserPlus, Users, Wand2, type LucideIcon } from "lucide-react"
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing"
import { SANTA_CAMERA_PATH, isSantaSeasonOpen } from "@/lib/santa-camera"

/** The dashboard's tools, in the order of the workspace tabs (the same order as the homepage hero). */
export type DashboardTool = {
  id: string
  href: string
  label: string
  /** Name on the workspace tab. */
  tab: string
  /** Shorter name for the current-tool button in the phone dock. */
  short: string
  /** One plain sentence for Home. */
  blurb: string
  credits: number
  icon: LucideIcon
  /** A real result, shown beside the tool in the phone tools panel. */
  thumb: string
  thumbPos?: string
  thumbScale?: number
}

export const DASHBOARD_TOOLS: DashboardTool[] = [
  {
    id: "restore",
    href: "/dashboard/restore",
    label: "Restore a photo",
    tab: "Restore",
    short: "Restore",
    blurb: "Fix tears, stains, fading and blur.",
    credits: FEATURE_CREDIT_COSTS.restore.credits,
    icon: Wand2,
    thumb: "/torn-restored.webp",
    thumbPos: "60% 35%",
  },
  {
    id: "family-portrait",
    href: "/dashboard/family-portrait",
    label: "Family portrait",
    tab: "Family portrait",
    short: "Portrait",
    blurb: "Everyone together in one portrait.",
    credits: FEATURE_CREDIT_COSTS.familyPortrait.credits,
    icon: Users,
    thumb: "/memorial-family-portrait-combined.jpg",
    thumbPos: "50% 35%",
  },
  {
    id: "add-person",
    href: "/dashboard/add-person",
    label: "Add a person",
    tab: "Add a person",
    short: "Add person",
    blurb: "Bring in someone who was missing.",
    credits: FEATURE_CREDIT_COSTS.addPerson.credits,
    icon: UserPlus,
    thumb: "/complete-family-photo-with-girl.webp",
    thumbPos: "50% 40%",
  },
  {
    id: "remove-person",
    href: "/dashboard/remove-person",
    label: "Remove a person",
    tab: "Remove a person",
    short: "Remove person",
    blurb: "Lift a stranger out of the frame.",
    credits: FEATURE_CREDIT_COSTS.removePerson.credits,
    icon: UserMinus,
    thumb: "/remove-person.webp",
    thumbPos: "88% 50%",
  },
  {
    id: "animate",
    href: "/dashboard/animate",
    label: "Animate a photo",
    tab: "Animate",
    short: "Animate",
    blurb: "A gentle smile, blink or nod.",
    credits: FEATURE_CREDIT_COSTS.animate.credits,
    icon: Film,
    thumb: "/videos/thumbs/warm-gaze.webp",
    thumbPos: "50% 40%",
  },
  // Seasonal: listed until Santa Camera closes on 25 December.
  ...(isSantaSeasonOpen()
    ? [
        {
          id: "santa-camera",
          href: SANTA_CAMERA_PATH,
          label: "Santa Camera",
          tab: "Santa Camera",
          short: "Santa",
          blurb: "Catch Santa on a night-vision camera in your room.",
          credits: FEATURE_CREDIT_COSTS.santaCamera.credits,
          icon: Cctv,
          thumb: "/santa-camera/living-room-santa-poster.webp",
          thumbPos: "60% 50%",
        },
      ]
    : []),
]

export const creditsLabel = (n: number) => `${n} credit${n === 1 ? "" : "s"}`

export function toolForPath(path: string): DashboardTool | undefined {
  return DASHBOARD_TOOLS.find((t) => path === t.href || path.startsWith(`${t.href}/`))
}
