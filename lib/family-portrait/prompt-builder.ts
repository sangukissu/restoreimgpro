import { getThemeById, type ClothingMode, type PortraitLook } from "./themes"
import { castTotals, type CastPhoto } from "./cast"

export interface PromptBuilderOptions {
  themeId: string
  personCount?: number
  petCount?: number
  aspectRatio?: string
  clothingMode?: ClothingMode
  imageCount?: number
  /** Who is in each reference photo, as confirmed in "Who's in it". Null or missing gives generic photo lines. */
  cast?: CastPhoto[] | null
}

/**
 * How the finished picture should read. Plain words on purpose: "professional", "portrait photographer",
 * "studio quality", "high detail" and "cinematic" push GPT Image toward a glossy editorial look.
 */
const LOOKS: Record<PortraitLook, string> = {
  phone:
    "a real, unedited photo a relative took on a phone: natural light, everyday colours, a little phone-camera noise and softness, framed casually with everyone fully in the picture. Honest and unposed, with no retouching, glamour or dramatic colour grading.",
  pro:
    "a real photo from a family's session with a local photographer: simple soft light, true colours, skin left natural. No magazine retouching, glamour or dramatic colour grading.",
  mono: "a real black-and-white photo from a family's session with a local photographer, on fine-grain film: rich tones, real grain, skin left natural.",
  "film-studio": "a real 1980s portrait-studio print on colour film: a soft glow, slightly faded warm colours and visible grain, with every face still clear.",
  "film-snapshot": "a real 1980s family snapshot on 35mm film: direct on-camera flash, slightly faded warm colours and visible grain, with every face still clear.",
  painting: "a hand-painted oil portrait on canvas, with visible brushwork and every face painted as a faithful likeness.",
}

const DEFAULT_ARRANGEMENT = "They stand and sit close together in a simple group, taller people behind, children and older people in front"

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/**
 * One line per reference photo, naming who is in it. GPT Image follows "Image 2: the man with the beard" far
 * better than a bare head count, which is what stops people being dropped or drawn twice. The descriptions are
 * only used when they agree with the counts the customer chose; otherwise the line stays generic.
 */
function referenceLines(cast: CastPhoto[] | null | undefined, imageCount: number, personCount: number, petCount: number) {
  const usable = cast && cast.length === imageCount ? cast : null
  const totals = usable ? castTotals(usable) : null
  const peopleAgree = totals?.people === personCount
  const petsAgree = totals?.pets === petCount

  const firstSeen = new Map<string, number>()
  const lines: string[] = []
  let sunglasses = false
  for (let i = 0; i < imageCount; i++) {
    const photo = usable?.[i]
    const parts: string[] = []
    if (photo && peopleAgree) {
      const override = photo.peopleOverride
      if (typeof override === "number" && override !== photo.people.length) {
        // The customer corrected the count for this photo, so the descriptions no longer line up with it.
        if (override > 0) parts.push(`${plural(override, "person", "people")} to include, the main people in the photo`)
      } else {
        for (const person of photo.people) {
          const key = photo.distinct ? `${i}:${person.id}` : person.id
          const earlier = firstSeen.get(key)
          parts.push(earlier ? `the same person as in Image ${earlier}` : person.who)
          if (!earlier) firstSeen.set(key, i + 1)
          if (person.sunglasses) sunglasses = true
        }
      }
    }
    if (photo && petsAgree) parts.push(...photo.pets.map((pet) => `the pet, ${pet}`))

    if (parts.length === 0) lines.push(`Image ${i + 1}: a family member or pet to include.`)
    else if (parts.length === 1) lines.push(`Image ${i + 1}: ${parts[0]}.`)
    else lines.push(`Image ${i + 1}, left to right: ${parts.join("; ")}.`)
  }

  return { lines, sunglasses }
}

/**
 * Builds the family portrait prompt in OpenAI's recommended order: what to make, the inputs by number and what
 * each is for, the new scene, then what must not change. Short on purpose: long prompts full of rules and
 * "avoid" lists gave us pasted faces and invented details.
 */
export function buildAdvancedFamilyPortraitPrompt(options: PromptBuilderOptions): string {
  const { themeId, clothingMode = "preserve" } = options
  const theme = getThemeById(themeId)

  const personCount =
    typeof options.personCount === "number" && Number.isFinite(options.personCount) && options.personCount > 0
      ? Math.floor(options.personCount)
      : 1
  const petCount =
    typeof options.petCount === "number" && Number.isFinite(options.petCount) && options.petCount > 0
      ? Math.floor(options.petCount)
      : 0
  const imageCount =
    typeof options.imageCount === "number" && options.imageCount > 0 ? Math.floor(options.imageCount) : personCount + petCount

  const { lines, sunglasses } = referenceLines(options.cast, imageCount, personCount, petCount)
  const who = `${plural(personCount, "person", "people")}${petCount ? ` and ${plural(petCount, "pet", "pets")}` : ""}`
  const clothes =
    clothingMode === "restyle" && theme.outfit ? theme.outfit : "Everyone wears the clothes from their own photo."

  return `Create one new picture of this family together, ${theme.environment}. It should look like ${LOOKS[theme.look]}

Reference photos, used only to know what each person looks like:
${lines.join("\n")}
Take nothing else from them: not their crop, camera angle, distance, head tilt, expression, lighting, background or pose. Many are close phone selfies; do not paste faces, heads or cut-outs from them.

The new picture shows exactly ${who}, each appearing once, even if they are in more than one reference photo. ${theme.compositionHint || DEFAULT_ARRANGEMENT}. One camera takes this picture from a few metres away at eye level, so everyone is seen from the same height and distance, sized right for their age, close together and fully in frame. Pose everyone fresh: upright and relaxed, heads straight and turned toward the camera, each with a calm, natural, friendly expression and a soft smile, whatever their face is doing in their photo. Pose them as a family, not as couples.${sunglasses ? " Anyone wearing sunglasses in their photo keeps them on." : ""}
Light: ${theme.lighting}
Clothes: ${clothes}

Keep each person's exact likeness: face shape, eyes, nose, mouth and teeth, skin tone and texture, age, hairstyle, facial hair, glasses and body shape. No beautifying, slimming, smoothing or retouching.
One single picture, not a collage. No text or watermark.`
}
