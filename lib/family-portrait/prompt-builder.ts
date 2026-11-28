import { getThemeById, type ClothingMode, type PortraitLook } from "./themes"
import { castTotals, labelledCouples, type CastPerson, type CastPhoto, type PersonRole } from "./cast"
import { onlyHeadAndShoulders } from "./close-up"

export interface PromptBuilderOptions {
  themeId: string
  personCount?: number
  petCount?: number
  aspectRatio?: string
  clothingMode?: ClothingMode
  imageCount?: number
  /** Who is in each reference photo, as confirmed in "Who's in it". Null or missing gives generic photo lines. */
  cast?: CastPhoto[] | null
  /**
   * One flag per reference photo: true when a closer view (head to waist) of that photo's person is sent too. They
   * follow the photos in the image list, in photo order (photos 1..N, then closer views as Image N+1, N+2…).
   */
  closeUps?: boolean[]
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
  let headOnly = false
  for (let i = 0; i < imageCount; i++) {
    const photo = usable?.[i]
    const parts: string[] = []
    if (photo && peopleAgree) {
      for (const person of photo.people) {
        const key = photo.distinct || person.added ? `${i}:${person.id}` : person.id
        const earlier = firstSeen.get(key)
        if (earlier) parts.push(person.role ? `${person.role} again, the same person as in Image ${earlier}` : `the same person as in Image ${earlier}`)
        else {
          // A selfie says nothing about height or build: say so, or GPT keeps the selfie's head size and guesses a body.
          const tight = person.head ? onlyHeadAndShoulders(person.head) : false
          if (tight) headOnly = true
          parts.push(tight ? `${personLabel(person)} (photo shows only the head and shoulders)` : personLabel(person))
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

  return { lines, sunglasses, headOnly, named: peopleAgree }
}

/**
 * One line per closer view, numbered after the photos: "Image 9: a closer view of the person in Image 2, head to
 * waist." Named by image number only, since two cards can share a role ("Daughter").
 */
function closeUpLines(closeUps: boolean[] | undefined, imageCount: number): string[] {
  const lines: string[] = []
  closeUps?.slice(0, imageCount).forEach((has, i) => {
    if (has) lines.push(`Image ${imageCount + lines.length + 1}: a closer view of the person in Image ${i + 1}, head to waist.`)
  })
  return lines
}

/**
 * Roles that make people siblings of each other: a family's children, or the customer's sisters and brothers. Not
 * Baby: a baby can be a grandchild, and nobody mixes up a baby's face with a grown sibling's.
 */
const SIBLING_ROLES: PersonRole[][] = [
  ["Daughter", "Son"],
  ["Sister", "Brother"],
]

const numberList = (numbers: number[]) =>
  numbers.length === 2 ? `${numbers[0]} and ${numbers[1]}` : `${numbers.slice(0, -1).join(", ")} and ${numbers[numbers.length - 1]}`

/**
 * "Images 3, 4, 5 and 6 are siblings" for each set of two or more siblings, from the customer's roles. Siblings are
 * the faces GPT blends most (27 Nov 2026: a family with four sisters made five portraits and reported three as "face changed"), and naming exactly
 * which images look alike works better than a general "some look alike". Each person counts once, at the first
 * image they appear in.
 */
function siblingSets(cast: CastPhoto[] | null | undefined): number[][] {
  if (!cast) return []
  return SIBLING_ROLES.map((roles) => {
    const images = new Set<number>()
    const seen = new Set<string>()
    cast.forEach((photo, i) => {
      for (const person of photo.people) {
        const key = photo.distinct || person.added ? `${i}:${person.id}` : person.id
        if (seen.has(key)) continue
        seen.add(key)
        if (person.role && roles.includes(person.role)) images.add(i + 1)
      }
    })
    return [...images]
  }).filter((images) => images.length >= 2)
}

/**
 * Groups of people GPT could mix up, named together in the prompt: siblings from the customer's roles, joined with
 * any pairs the photo check saw as look-alikes (an aunt and a grandmother with the same glasses and short dark hair,
 * 28 Nov 2026). A pair that shares someone joins one group. Only people the cast names count.
 */
function lookAlikeGroups(cast: CastPhoto[] | null | undefined): { images: number[]; siblings: boolean }[] {
  if (!cast) return []
  const parent = new Map<number, number>()
  const find = (n: number): number => {
    while (parent.get(n) !== n) n = parent.get(n)!
    return n
  }
  const join = (a: number, b: number) => {
    for (const n of [a, b]) if (!parent.has(n)) parent.set(n, n)
    parent.set(find(a), find(b))
  }
  const siblings = siblingSets(cast)
  for (const set of siblings) set.slice(1).forEach((n) => join(set[0], n))
  cast.forEach((photo, i) => {
    for (const person of photo.people) {
      for (const n of person.looksLike ?? []) if (n !== i + 1 && cast[n - 1]?.people.length) join(i + 1, n)
    }
  })
  const groups = new Map<number, number[]>()
  for (const n of parent.keys()) groups.set(find(n), [...(groups.get(find(n)) ?? []), n])
  return [...groups.values()]
    .filter((images) => images.length >= 2)
    .map((images) => images.sort((a, b) => a - b))
    .sort((a, b) => a[0] - b[0])
    .map((images) => ({ images, siblings: siblings.some((set) => images.every((n) => set.includes(n))) }))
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

  const { lines, sunglasses, headOnly, named } = referenceLines(options.cast, imageCount, personCount, petCount)
  const faces = closeUpLines(options.closeUps, imageCount)
  const who = `${plural(personCount, "person", "people")}${petCount ? ` and ${plural(petCount, "pet", "pets")}` : ""}`
  const clothes =
    clothingMode === "restyle" && theme.outfit ? theme.outfit : "Everyone wears the clothes from their own photo."
  // Families look alike: with only "long brown hair" to tell four sisters apart, GPT blends their faces.
  const alike = named
    ? lookAlikeGroups(options.cast)
        .map(({ images, siblings }) => ` The people in Images ${numberList(images)} ${siblings ? "are siblings and look alike" : "look alike"}: keep each one's face from their own image.`)
        .join("")
    : ""
  const lookAlike =
    personCount >= 2
      ? ` These are relatives and some look alike: each face belongs to one image number${faces.length ? " and its closer view" : ""}.${alike} Never blend two people's features or give anyone another person's face.`
      : ""

  return `Create one new picture of this family together, ${theme.environment}. It should look like ${LOOKS[theme.look]}

Reference photos, used only to know what each person looks like:
${[...lines, ...faces].join("\n")}
${named ? `Include only the people and pets named above${faces.length ? ", each once: a closer view is the same person as its photo, not someone extra" : ""}. ` : ""}Leave out anyone else who appears in a reference photo, such as strangers in the background or people cut off at the edge. Take nothing else from the photos: not their crop, camera angle, distance, head tilt, lighting, background or pose. Many are close phone selfies${faces.length ? " or closer views" : ""}; do not paste faces, heads or cut-outs from them.${lookAlike}

The new picture shows exactly ${who}, each appearing once, even if they are in more than one reference photo. ${theme.compositionHint || DEFAULT_ARRANGEMENT}. ${familyPosing(options.cast)} One camera takes this picture at eye level, framed from about the waist up so the group fills the picture and every face is large and clear, never a full-length shot. Everyone is seen from the same height and distance at their real size: adults keep their real height and build and are clearly taller than children, and nobody is shrunk or given short legs. Heads are in natural proportion to bodies: a child's head is smaller than an adult's, and no head is drawn at the size it fills in a selfie or closer view. Pose everyone fresh: upright and relaxed, heads straight and turned toward the camera. Each keeps their own smile, just relaxed into a natural version of it: a squint, pulled face or wide-open laugh softens, but their mouth, teeth and smile shape stay their own.${sunglasses ? " Anyone wearing sunglasses in their photo keeps them on." : ""}
Light: ${theme.lighting}
Clothes: ${clothes}

Keep each person's exact likeness${faces.length ? ", taking the face from their closer view where there is one" : ""}: face shape, eyes, nose, mouth and teeth, skin tone and texture, age, hairstyle, facial hair, glasses and body shape. Height and build come from each person's photo${headOnly ? "; where a photo shows only the head and shoulders, give them the height and build their face, neck and shoulders suggest" : ""}. They must look like the same people as in their photos, not similar-looking people. No beautifying, slimming, smoothing or retouching.
One single picture, not a collage. No text or watermark.`
}
