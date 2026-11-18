import { getThemeById, type ClothingMode, type PortraitLook } from "./themes"
import { castTotals, labelledCouples, type CastPerson, type CastPhoto } from "./cast"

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
    "a real, unedited photo a relative took on a phone: natural light, everyday colours, a little phone-camera noise and softness, framed casually. Honest and unposed, with no retouching, glamour or dramatic colour grading.",
  pro:
    "a real photo from a family's session with a local photographer: simple soft light, true colours, skin left natural. No magazine retouching, glamour or dramatic colour grading.",
  mono: "a real black-and-white photo from a family's session with a local photographer, on fine-grain film: rich tones, real grain, skin left natural.",
  "film-studio": "a real 1980s portrait-studio print on colour film: a soft glow, slightly faded warm colours and visible grain, with every face still clear.",
  "film-snapshot": "a real 1980s family snapshot on 35mm film: direct on-camera flash, slightly faded warm colours and visible grain, with every face still clear.",
  painting: "a hand-painted oil portrait on canvas, with visible brushwork and every face painted as a faithful likeness.",
}

const DEFAULT_ARRANGEMENT = "They stand and sit close together in a simple group, taller people behind, children and older people in front"

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** How the prompt names one person: the customer's role first, then the check's visible details. */
function personLabel(person: CastPerson): string {
  if (person.role && person.who) return `${person.role}, ${person.who}`
  if (person.role) return person.role
  return person.who || "another family member"
}

/**
 * One line per reference photo, naming who is in it. GPT Image follows "Image 2: Dad, a person with a beard" far
 * better than a bare head count, which is what stops people being dropped, drawn twice or invented. The list is
 * only used when it agrees with the counts sent; otherwise the line stays generic.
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
      for (const person of photo.people) {
        const key = photo.distinct || person.added ? `${i}:${person.id}` : person.id
        const earlier = firstSeen.get(key)
        if (earlier) parts.push(person.role ? `${person.role} again, the same person as in Image ${earlier}` : `the same person as in Image ${earlier}`)
        else {
          parts.push(personLabel(person))
          firstSeen.set(key, i + 1)
        }
        if (person.sunglasses) sunglasses = true
      }
    }
    // A pet added by hand has no description, only "a pet".
    if (photo && petsAgree) parts.push(...photo.pets.map((pet) => (/^an? pet$/i.test(pet) ? "a pet" : `the pet, ${pet}`)))

    // "Left to right" only holds when every name came from the check, in the order it saw them.
    const ordered = photo ? !photo.people.some((p) => p.added) : false
    if (parts.length === 0) lines.push(`Image ${i + 1}: a family member or pet to include.`)
    else if (parts.length === 1) lines.push(`Image ${i + 1}: ${parts[0]}.`)
    else lines.push(`Image ${i + 1}${ordered ? ", left to right" : " shows"}: ${parts.join("; ")}.`)
  }

  return { lines, sunglasses, named: peopleAgree }
}

/**
 * How to pose the group. Couples come only from the customer's labels (Mom and Dad, Grandma and Grandpa…), so a
 * sister is never posed as Dad's partner. Without labels nobody is posed as a couple.
 */
function familyPosing(cast: CastPhoto[] | null | undefined): string {
  const couples = cast ? labelledCouples(cast) : []
  if (couples.length === 0) return "Pose them as a family, not as couples."
  const roles = new Set(cast!.flatMap((photo) => photo.people.map((p) => p.role)))
  const children = ["Daughter", "Son", "Baby"].some((r) => roles.has(r as never))
  const pairs = couples.map(([a, b]) => `${a} and ${b}`).join(", and ")
  return `Pose them as the family they are: ${pairs} together as ${couples.length === 1 ? "a couple" : "couples"}${children ? ", with the children in front of or between their parents" : ""}. Nobody else is posed as a couple.`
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

  const { lines, sunglasses, named } = referenceLines(options.cast, imageCount, personCount, petCount)
  const who = `${plural(personCount, "person", "people")}${petCount ? ` and ${plural(petCount, "pet", "pets")}` : ""}`
  const clothes =
    clothingMode === "restyle" && theme.outfit ? theme.outfit : "Everyone wears the clothes from their own photo."

  return `Create one new picture of this family together, ${theme.environment}. It should look like ${LOOKS[theme.look]}

Reference photos, used only to know what each person looks like:
${lines.join("\n")}
${named ? "Include only the people and pets named above. " : ""}Leave out anyone else who appears in a reference photo, such as strangers in the background or people cut off at the edge. Take nothing else from the photos: not their crop, camera angle, distance, head tilt, lighting, background or pose. Many are close phone selfies; do not paste faces, heads or cut-outs from them.

The new picture shows exactly ${who}, each appearing once, even if they are in more than one reference photo. ${theme.compositionHint || DEFAULT_ARRANGEMENT}. ${familyPosing(options.cast)} One camera takes this picture at eye level, framed closely so the group fills the picture and every face is large and clear, never a distant full-length shot. Everyone is seen from the same height and distance at their real size: adults keep their real height and build and are clearly taller than children, and nobody is shrunk or given short legs. Pose everyone fresh: upright and relaxed, heads straight and turned toward the camera. Each keeps their own smile, just relaxed into a natural version of it: a squint, pulled face or wide-open laugh softens, but their mouth, teeth and smile shape stay their own.${sunglasses ? " Anyone wearing sunglasses in their photo keeps them on." : ""}
Light: ${theme.lighting}
Clothes: ${clothes}

Keep each person's exact likeness: face shape, eyes, nose, mouth and teeth, skin tone and texture, age, hairstyle, facial hair, glasses and body shape. They must look like the same people as in their photos, not similar-looking people. No beautifying, slimming, smoothing or retouching.
One single picture, not a collage. No text or watermark.`
}
