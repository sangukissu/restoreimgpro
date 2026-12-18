import { BEST_LIKENESS_MAX, getThemeById, type ClothingMode, type FamilyPortraitTheme, type PortraitLook } from "./themes"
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
}

/**
 * How the finished picture should read. Plain words on purpose: "professional", "portrait photographer",
 * "studio quality", "high detail" and "cinematic" push GPT Image toward a glossy editorial look.
 */
const LOOKS: Record<Exclude<PortraitLook, "phone">, string> = {
  // "Matte" and "never sharper" took the waxy shine off studio skin (Tests E and C, 10 Dec 2026).
  pro: "a plain photo from a family's session with a local photographer: true colours and matte skin with no shine or glossy highlights, and the same everyday softness and detail as the family's own photos, never sharper.",
  mono: "a real black-and-white photo from a family's session with a local photographer, on fine-grain film: rich tones, real grain, skin left natural.",
  "film-studio": "a real 1980s portrait-studio print on colour film: a soft glow, slightly faded warm colours and visible grain, with every face still clear.",
  "film-snapshot": "a real 1980s family snapshot on 35mm film: direct on-camera flash, slightly faded warm colours and visible grain, with every face still clear.",
  painting: "a hand-painted oil portrait on canvas, with visible brushwork and every face painted as a faithful likeness.",
}

/**
 * A phone's main camera: wide, from a few steps back, with the deep focus of a small sensor, so a room stays sharp
 * and nothing gets the blurred-background portrait look that reads as AI (Tests A, D, F and G, 10 Dec 2026).
 * Outdoors the same words made a beach's sea sharper than the faces, so distance softens instead.
 */
function lookFor(theme: FamilyPortraitTheme): string {
  if (theme.look !== "phone") return LOOKS[theme.look]
  const focus = theme.outdoors
    ? "everything in reasonable focus, the distance softened by the air and the phone's own processing"
    : "small-sensor deep focus so the room stays mostly sharp, no blurred-background portrait effect"
  return `an ordinary, unedited photo a relative took on a phone's main camera from a few steps back: a 26mm-equivalent wide lens, ${focus}, and the same everyday softness and detail as the family's own photos, never sharper.`
}

/**
 * Whether the check saw a child or a baby. Its labels start "a child" or "a baby"; roles can't say it, since a
 * Daughter can be forty.
 */
const isChild = (person: CastPerson) => person.infant === true || person.role === "Baby" || /^an? (child|baby)\b/i.test(person.who)

/**
 * A child old enough to sit or stand on their own: the one the lines about children's heights, laps and "between
 * their parents" are for. A cradled newborn has their own lines. Without the check's label (it failed, and the
 * customer only picked roles), a Daughter or Son may be a child, so they count.
 */
const isKid = (person: CastPerson) =>
  !person.infant && (isChild(person) || (!person.who && (person.role === "Daughter" || person.role === "Son")))

/**
 * Where bodies really are. Framed close with everyone standing, GPT had one way to show a child's and a dog's face:
 * float them up to the adults' chests (28 Nov 2026: a girl and a dog hovering at shoulder height on a beach, a dog
 * at Dad's chest in the studio with nothing under it, "looks fake"). A real family brings its faces together by
 * coming down: adults kneel or sit, children lean in or sit on a lap, pets sit on the ground or a lap. A pet's pose
 * is left alone on purpose: like a baby's, its face is only known from one angle. Coming down wasn't enough for a
 * family with six children: GPT lined five of them, aged one to seven, up at one head height under the adults'
 * chins, with nothing visible to sit on (29 Nov 2026), so ages now sit at different heights. Rules about heights
 * still left GPT a close-up, and in a close-up there is no room for laps or a floor, so small children float beside
 * the adults' faces whatever the words say (the owner, 29 Nov 2026). So the group is staged the way a family
 * photographer sets it: a base to sit on, adults on it with the little ones on their laps, older children around
 * them, and the camera far enough back to show the base. The set comes from the scene (theme.seatedOn): seated scenes
 * sit on their own base, a bench in a studio or the sofa at home; standing scenes (beach, street, snow) have no
 * base, so the adults stand at their true height and carry the little ones.
 *
 * Only what the group needs: a family whose only child is a cradled newborn gets no lines about older children, and
 * adults on their own get none of it (nobody floated in an all-adult portrait). Hands stay on the person right next
 * to them: "arms go around each other" gave one person standing behind a bench arms long enough to reach both far
 * shoulders (10 Dec 2026).
 */
function groundLine(kids: boolean, kidAges: number[] | null, pets: boolean, staged: boolean, floatRisk: boolean, seatedOn: string | undefined): string {
  const facts = [kids ? childHeights(kidAges, !!seatedOn) : "", pets ? "a pet on the ground stays near an adult's knees" : ""].filter(Boolean)
  // Children sit on the bench itself, at the adults' distance from the camera: sat in front of the adults, their heads
  // came out too big (Tests C and 8, Dec 2026).
  // With every child's age known and none under 4, there is no toddler to put on a lap or carry.
  const toddlers = !kidAges || kidAges.some((age) => age <= 3)
  const older = !kidAges || kidAges.some((age) => age >= 4)
  const seatedKids = [toddlers ? "with any babies and toddlers sitting on their laps" : "", older ? "older children sit on it beside them or stand close behind, each at their own height, never all in one row" : ""].filter(Boolean).join("; ")
  const standingKids = [toddlers ? "carrying any babies and toddlers in their arms or on a hip" : "", older ? "older children stand in front of and beside them at their own height, close against them, never lifted to the adults' height" : ""].filter(Boolean).join("; ")
  const set = seatedOn
    ? `Set the group up the way a family photographer would, on ${seatedOn}: the adults sit on it${kids ? `, ${seatedKids}` : ""}${pets ? "; each pet sits on the floor in front or lies on a lap, with a hand on it" : ""}.`
    : `Set the group up the way a family photographer would on location: the adults stand at their true height${kids ? `, ${standingKids}` : ""}${pets ? "; each pet stands or sits on the ground in front, with a hand on it" : ""}.`
  const heights = facts.length ? ` Bodies keep their real heights: ${facts.join(", and ")}.` : ""
  const level = staged ? ` ${set}${heights} Hands rest on the shoulder or arm of the person right next to them.` : ""
  const ground = floatRisk ? " Nobody floats or is lifted into the picture: everyone rests on the ground, a seat, a lap or someone's arms." : ""
  return `${level}${ground}`
}

/**
 * How tall each child is next to an adult, by age, where the check gave every child one: "the 7-year-old's head
 * reaches about the adult's lower chest" kept two children and a dog at their true heights on a beach, and the same
 * on a bench (Tests B and C, Dec 2026). Toddlers sit on a lap or are carried, so they need no height. Without ages,
 * the general rule.
 */
function childHeights(ages: number[] | null, seated: boolean): string {
  if (!ages) return "standing beside a standing adult, a school-age child's head reaches only the adult's chest and a toddler's only the adult's hip"
  const shown = [...new Set(ages.filter((age) => age >= 4))].sort((a, b) => b - a).slice(0, 4)
  if (shown.length === 0) return ""
  const part = (age: number) =>
    seated
      ? age <= 6 ? "shoulder" : age <= 11 ? "chin" : "eyes"
      : age <= 5 ? "hip" : age <= 8 ? "lower chest" : age <= 11 ? "shoulder" : "chin"
  const each = shown.map((age, k) =>
    age >= 15
      ? `the ${age}-year-old is nearly as tall as the adult`
      : `the ${age}-year-old's ${k === 0 ? "head reaches " : ""}about the adult's ${part(age)}`,
  )
  const list = each.length === 1 ? each[0] : `${each.slice(0, -1).join(", ")} and ${each[each.length - 1]}`
  return `${seated ? "sitting beside a seated adult" : "standing beside a standing adult"}, ${list}`
}

/**
 * Faces keep the light of the photo they came from unless told otherwise: on a sunset beach, a family lit evenly from
 * the front in neutral studio white, like faces pasted on a postcard (28 Nov 2026). Shadows where people touch are
 * what make a group look like it stood together.
 */
const oneLight = (pets: boolean) =>
  ` The same light falls on everyone${pets ? ", people and pets alike," : ""} from the same direction and in the same colour, with soft shadows where they touch or overlap.`

/**
 * GPT Image pushes skin toward red and the whole picture warm, even when the look asks for true colours: a family's
 * phone photos came back with skin a tenth redder against green and a seventh redder against blue (29 Nov 2026,
 * "face changed"; the customer saw everyone turned red). Plain words for what a camera records: whites white, greys
 * grey, each skin the tone of its own photo. Only for the looks that promise real colour; film and painting looks
 * have their own colour on purpose.
 */
const TRUE_COLOUR =
  "Colour: neutral white balance, as an unedited phone or camera records it: whites stay white and greys stay grey. Every person's skin keeps the exact tone of their own photo, changed only as much as this light really changes it, with no warm, orange, red or pink cast and no rosy or flushed cheeks they don't have."

const DEFAULT_ARRANGEMENT = "They stand and sit close together in a simple group, taller people behind, children and older people in front"
const ADULTS_ARRANGEMENT = "They stand and sit close together in a simple group, taller people behind, older people in front"
const STANDING_ARRANGEMENT = "They all stand close together in two rows, taller people behind, shorter ones in front"

/**
 * Seven or eight seated people don't fit the frame: GPT put half of them on the floor in front and shrank their legs
 * to the size of their heads (Christmas Pajamas, Dec 2026). So a group past BEST_LIKENESS_MAX stands, in a setting
 * with no sofa or bed to stand awkwardly in front of; the standing set, camera and child heights follow from that.
 */
function sceneFor(theme: FamilyPortraitTheme, subjects: number): FamilyPortraitTheme {
  if (subjects <= BEST_LIKENESS_MAX || !theme.seatedOn) return theme
  return { ...theme, seatedOn: undefined, compositionHint: STANDING_ARRANGEMENT, environment: theme.standingEnvironment ?? theme.environment }
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** How the prompt names one person: the customer's role first, then the check's visible details. */
function personLabel(person: CastPerson): string {
  // "a child of about 7", so the heights below can say "the 7-year-old".
  const who = person.age
    ? person.who.replace(/^(an? (?:child|baby))\b,?/i, `$1 of about ${person.age},`).replace(/,\s*$/, "")
    : person.who
  if (person.role && who) return `${person.role}, ${who}`
  if (person.role) return person.role
  return who || "another family member"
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
  const infants: number[] = []
  const turned: { image: number; facing: "left" | "right" }[] = []
  // Unknown unless every photo's faces were counted: then only a photo with more faces than people has a stranger.
  let strangers = !(usable && peopleAgree)
  let repeats = !(usable && peopleAgree)
  const oldPrints: number[] = []
  for (let i = 0; i < imageCount; i++) {
    const photo = usable?.[i]
    const parts: string[] = []
    if (photo?.oldPrint && photo.people.length) oldPrints.push(i + 1)
    if (photo && peopleAgree) {
      if (photo.faces > photo.people.length) strangers = true
      for (const person of photo.people) {
        const key = photo.distinct || person.added ? `${i}:${person.id}` : person.id
        const earlier = firstSeen.get(key)
        if (earlier) repeats = true
        if (earlier) parts.push(person.role ? `${person.role} again, the same person as in Image ${earlier}` : `the same person as in Image ${earlier}`)
        else {
          // A selfie says nothing about height or build: say so, or GPT keeps the selfie's head size and guesses a body.
          // Not for a young baby, who is cradled, not given a height.
          if (person.infant) infants.push(i + 1)
          else if (person.facing) turned.push({ image: i + 1, facing: person.facing })
          const tight = person.head && !person.infant ? onlyHeadAndShoulders(person.head) : false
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

  return { lines, sunglasses, headOnly, strangers, repeats, oldPrints, named: peopleAgree, infants: peopleAgree ? infants : [], turned: peopleAgree ? turned : [] }
}

/**
 * An old print next to phone photos. Told only to match the others' sharpness, GPT sharpened a faded print's wrinkles
 * past what it shows, smoothed another, and read a print's dots as freckles and rosy cheeks (Tests D and G, 10 Dec 2026).
 */
function oldPrintLine(images: number[]): string {
  if (images.length === 0) return ""
  const one = images.length === 1
  return ` ${one ? `Image ${images[0]} is an old print` : `Images ${numberList(images)} are old prints`}: show ${one ? "this person" : "each person"} at the age they are in it, in the same colours and light as everyone, no sharper and no smoother than the print shows. Its grain and printed dots are not skin: no freckles, spots or blush.`
}

/**
 * Where people whose head is turned or tilted to one side go. GPT-2.6 keeps a photo's head angle whatever the prompt
 * says, and a selfie tilt pasted into a group reads as someone looking away. Placed on the side the tilt points away
 * from, the same tilt turns in toward the middle and reads as warm (Test F, 10 Dec 2026). Each side takes at most half
 * the group, so a family who all tilt the same way isn't squeezed onto one side.
 */
function sidesLine(turned: { image: number; facing: "left" | "right" }[], personCount: number): string {
  const half = Math.ceil(personCount / 2)
  const left = turned.filter((t) => t.facing === "right").map((t) => t.image).slice(0, half)
  const right = turned.filter((t) => t.facing === "left").map((t) => t.image).slice(0, half)
  if (left.length + right.length === 0) return ""
  const side = (images: number[], where: string) =>
    images.length === 1 ? `Image ${images[0]} is on the ${where} side of the group` : `Images ${numberList(images)} are on the ${where} side of the group`
  const parts = [left.length ? side(left, "left") : "", right.length ? side(right, "right") : ""].filter(Boolean)
  return ` ${parts.join(" and ")}, so ${left.length + right.length === 1 ? "their head turns" : "their heads turn"} in toward the middle.`
}

/**
 * Adults who may cradle a newborn, most likely first. Only the customer's roles say who is an adult: Daughter, Son,
 * Sister and Brother can be children themselves, and a Friend holding the baby reads oddly in a family portrait.
 */
const HOLDER_ORDER: PersonRole[] = ["Mom", "Dad", "Grandma", "Grandpa", "Aunt", "Uncle", "Partner"]

/**
 * Who cradles each young baby, in `infants` order: a different adult for each (twins go to Mom and Dad), then
 * "one of the adults" / "another adult" once the labelled adults run out or nobody is labelled.
 */
function infantHolders(cast: CastPhoto[] | null | undefined, count: number): string[] {
  const roles = new Set((cast ?? []).flatMap((photo) => photo.people.map((p) => p.role)).filter(Boolean) as PersonRole[])
  const adults = HOLDER_ORDER.filter((role) => roles.has(role))
  return Array.from({ length: count }, (_, k) => adults[k] ?? (k === 0 ? "one of the adults" : "another adult"))
}

/**
 * A baby too young to hold up their own head can't be posed: GPT props them upright facing the camera and, with only
 * a side view or closed eyes to go on, invents the rest of the face (28 Nov 2026: a sleeping newborn came back awake
 * and laughing, "looks fake"). So an adult cradles them the way they lie in their own photo, and their face keeps that
 * photo's angle and expression.
 */
function cradleLines(infants: number[], cast: CastPhoto[] | null | undefined): string {
  const holders = infantHolders(cast, infants.length)
  return infants
    .map(
      (image, k) =>
        ` The baby from Image ${image} is too young to sit up or hold up their own head, so ${holders[k]} cradles them in both arms, lying the way they lie in Image ${image}, head supported in the crook of an elbow, never sitting or standing on their own. The baby's face keeps the same side and angle toward the camera as in Image ${image}, with the same expression and eyes (closed if they are asleep there). Whoever holds the baby holds nothing else.`,
    )
    .join("")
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
 * sister is never posed as Dad's partner. Without labels nobody is posed as a couple. "Between their parents" only
 * when Mom and Dad are both there and a child can stand: with only Grandma and Grandpa, it had the grandchildren
 * placed between grandparents who aren't their parents.
 */
function familyPosing(cast: CastPhoto[] | null | undefined, kids: boolean): string {
  const couples = cast ? labelledCouples(cast) : []
  if (couples.length === 0) return "Pose them as a family, not as couples."
  const parents = couples.some(([a]) => a === "Mom")
  const pairs = couples.map(([a, b]) => `${a} and ${b}`).join(", and ")
  return `Pose them as the family they are: ${pairs} together as ${couples.length === 1 ? "a couple" : "couples"}${kids && parents ? ", with the children in front of or between their parents" : ""}. Nobody else is posed as a couple.`
}

/**
 * Builds the family portrait prompt in OpenAI's recommended order: what to make, the inputs by number and what
 * each is for, the new scene, then what must not change. Short on purpose: long prompts full of rules and
 * "avoid" lists gave us pasted faces and invented details.
 */
export function buildAdvancedFamilyPortraitPrompt(options: PromptBuilderOptions): string {
  const { themeId, clothingMode = "preserve" } = options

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
  const theme = sceneFor(getThemeById(themeId), personCount + petCount)

  const { lines, sunglasses, headOnly, strangers, repeats, oldPrints, named, infants, turned } = referenceLines(options.cast, imageCount, personCount, petCount)
  const cradled = cradleLines(infants, options.cast)
  const people = named ? (options.cast ?? []).flatMap((photo) => photo.people) : []
  const children = people.some(isChild)
  // Children who sit or stand on their own. Known only when the cast names everyone; otherwise the lines about
  // children stay, as before. The roles still say who is posed between their parents.
  const kids = people.some((person) => isChild(person) && !person.infant)
  // Every child's age, or null when the check didn't give one for each: then the general height rule.
  const kidList = people.filter((person) => isChild(person) && !person.infant)
  const kidAges = kidList.every((person) => person.age) ? kidList.map((person) => person.age!) : null
  const maybeKids = named ? people.some(isKid) : true
  const kidRoles = named
    ? maybeKids
    : (options.cast ?? []).some((photo) => photo.people.some((p) => !p.infant && (p.role === "Daughter" || p.role === "Son" || p.role === "Baby")))
  const adults = !named || people.some((person) => !isChild(person))
  // With children or pets the adults come down to them, so the frame follows the group instead of the adults' waists,
  // and shows what holds everyone up: cropped under the children's chins, nobody visibly sits on anything.
  const staged = adults && (children || petCount > 0)
  // Cropped near the adults' knees (the owner, 29 Nov 2026). Seated, the camera can stay close: the laps and the little
  // ones on them are in. Standing, a close camera cropped above the adults' waists and the children in front grew to
  // their necks to fit in (beach test, 29 Nov 2026), so the camera steps back and the children keep their true height.
  const framing = staged
      ? theme.seatedOn
        ? "One camera stands close at the height of their faces and frames the group from just above the heads to about the adults' knees: the laps, and the little ones sitting on them, are in the picture, while the feet and the floor fall below the frame. Faces stay large, sharp and clear."
        : "One camera stands a few steps back, at about the adults' chest height, and frames the group from just above the adults' heads to about their knees: the adults' hips and thighs are in the picture, and children standing in front are seen from the head to about the knee, at their true small height. Faces stay sharp and clear."
      : "One camera takes this picture at eye level, framed from about the waist up so the group fills the picture and every face is large and clear, never a full-length shot."
  const who = `${plural(personCount, "person", "people")}${petCount ? ` and ${plural(petCount, "pet", "pets")}` : ""}`
  // Said firmly: GPT Image 2.6 Flare kept every photo's own clothes when the outfit was only named (29 Nov 2026).
  const clothes =
    clothingMode === "restyle" && theme.outfit
      ? `Everyone has changed out of the clothes in their photos into new ones: ${theme.outfit} No top, colour or print from a photo stays${infants.length ? ", except on a young baby, who keeps what they wear in their own photo" : ""}.`
      : "Everyone wears the clothes from their own photo, prints and logos included."
  // A staged group gets its arrangement from the set; the generic "stand and sit, taller behind" would contradict it.
  const arrangement = theme.compositionHint || (staged ? "" : maybeKids ? DEFAULT_ARRANGEMENT : ADULTS_ARRANGEMENT)
  // Families look alike: with only "long brown hair" to tell four sisters apart, GPT blends their faces.
  const alike = named
    ? lookAlikeGroups(options.cast)
        .map(({ images, siblings }) => ` The people in Images ${numberList(images)} ${siblings ? "are siblings and look alike" : "look alike"}: keep each one's face from their own image.`)
        .join("")
    : ""
  const lookAlike =
    personCount >= 2
      ? ` These are relatives and some look alike: each face belongs to one image number.${alike} Never blend two people's features or give anyone another person's face.`
      : ""

  return `Create one new picture of this family together, ${theme.environment}. It should look like ${lookFor(theme)}

Reference photos, used only to know what each person looks like:
${lines.join("\n")}
${named ? `Include only the ${petCount ? "people and pets" : "people"} named above. ` : ""}${strangers ? "Leave out anyone else in the photos, such as strangers in the background or people cut off at the edge. " : ""}Take nothing else from the photos: not their crop, distance, lighting, background or pose${infants.length ? ", except how a young baby lies, described below" : ""}. Many are close phone selfies; do not paste faces, heads or cut-outs from them.${lookAlike}

The new picture shows exactly ${who}, each appearing once${repeats ? ", even if they are in more than one reference photo" : ""}. ${arrangement ? `${arrangement}. ` : ""}${familyPosing(options.cast, kidRoles)}${sidesLine(turned, personCount)} ${framing} Everyone is seen from the same height and distance at their real size: adults keep their real height and build${maybeKids ? " and are clearly taller than children" : ""}, and nobody is shrunk or given short legs. Heads are in natural proportion to bodies${maybeKids ? " and ages: a child's head is smaller than an adult's, a baby's smaller still," : infants.length ? ", a baby's smaller than an adult's," : ","} and no head is drawn at the size it fills in a selfie.${groundLine(kids, kidAges, petCount > 0, staged, !named || children || petCount > 0, theme.seatedOn)}${cradled} Nobody's body ends where their photo was cut off: it continues naturally, keeping any wheelchair, prosthetic or limb difference exactly as it is. Pose everyone${infants.length ? " else" : ""} relaxed, heads toward the camera (a slight tilt can stay) and at different heights, eyes looking into the lens. Each keeps their own expression, just softened: a closed mouth stays closed, a squint, pulled face or wide-open laugh relaxes, and their mouth, teeth and smile shape stay their own.${sunglasses ? " Anyone wearing sunglasses in their photo keeps them on." : ""}
Light: ${theme.lighting}${oneLight(petCount > 0)}${theme.look === "phone" || theme.look === "pro" ? `\n${TRUE_COLOUR}` : ""}
Clothes: ${clothes}

Each person's face identity must match their own reference image 100%: the same person, never a look-alike, whatever name the family uses for them. Keep each person's exact likeness: face shape, eyes, nose, mouth and teeth, skin tone and texture, age, hairstyle, facial hair, glasses and body shape. Height and build come from each person's photo${headOnly ? "; where a photo shows only the head and shoulders, give them the height and build their face, neck and shoulders suggest" : ""}. No beautifying, slimming, smoothing or retouching.${oldPrintLine(oldPrints)}
This is one real photograph taken in one moment, not a collage, cut-and-paste or composite: everyone shares the same scale and perspective, with nothing mismatched. Add no captions, text or watermark of your own.`
}
