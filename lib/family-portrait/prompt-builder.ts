import { getThemeById, ClothingMode } from "./themes"

export interface PromptBuilderOptions {
  themeId: string
  personCount?: number
  petCount?: number
  aspectRatio?: string
  clothingMode?: ClothingMode
  imageCount?: number
}

/**
 * Faces first. Every face must stay the person in their reference, so this block comes before the scene and
 * ends with the rule that settles every conflict in favour of the face.
 */
const IDENTITY_RULES = `Identity (most important): The input images are identity references. Each person in the final image must be instantly recognisable as the same person in their reference, ideally indistinguishable. Keep exactly: face shape and proportions; eye shape, colour and spacing; eyebrows; nose; lips, mouth and teeth; ears; jawline and chin; skin tone and complexion, including freckles, moles and scars; wrinkles and apparent age; hairline, hair colour and hairstyle; facial hair; glasses; body build. Do not beautify, slim, smooth, de-age, age, or change anyone's skin tone. Keep each person's own expression and kind of smile: do not invent a new smile, open a closed mouth, or show teeth the reference does not show.`

/**
 * The model tends to paste a reference face at its original angle when told to keep identity. This tells it to
 * rebuild each person and how far a head may turn: toward the camera, but only as far as the reference shows.
 */
const REPOSE_RULES = `Rebuild, never paste: Recreate every person naturally inside the new scene. Never paste a face, head or cut-out from a reference image. Each face takes on the new scene's lighting, shadows, colour and focus while keeping its identity and skin tone.
Head angle: Turn each head toward the camera only as far as the identity stays exact. Straighten tilted heads. A person photographed facing the camera or slightly turned should face the camera. A person photographed at a strong angle or in profile should be turned partway, to a gentle three-quarter view, rather than inventing a side of the face the reference does not show. Eyes look toward the camera unless the composition says otherwise. Bodies are fully re-posed to fit the group.
If any instruction conflicts with keeping a face recognisable, keeping the face recognisable wins.`

/**
 * The look of a real family photographer's photo instead of a glossy AI editorial. Themes with a deliberate
 * style (monochrome, film, painting) replace this with their own `finish`.
 */
const NATURAL_PHOTO_FINISH = `Make it look like a real, unretouched photograph taken by a professional family photographer on a full-frame camera with a portrait lens: natural perspective with no wide-angle distortion, every person in sharp focus while the background softens naturally, true-to-life colour with a light natural grade, gentle highlight roll-off and very fine natural grain. Keep each person's real skin texture as it appears in their reference, with pores, lines and marks as they are. Hair has natural loose strands; clothing has real fabric texture and natural creases. Posture is relaxed and natural rather than perfectly symmetrical.
Avoid: airbrushed, waxy or plastic skin; beauty-filter smoothing; a glossy CGI or retouched editorial look; over-sharpened eyes; HDR; oversaturated colour; glowing outlines or halos around people; cut-out edges.`

const ANATOMY_RULES = `Anatomy & Limb Ownership (Critical): When people overlap in a source photo, first determine which face, torso, clothing, arm, and hand belongs to each person. Use the source images to bind visible features and limbs to the correct person, not to reuse pose or limb placement. Re-pose every subject with anatomically connected limbs and unambiguous hand ownership. keep hands away from other subjects' faces and necks. Never create floating, detached, duplicated, fused, or transferred arms or hands.`

/**
 * Builds the BringBack family portrait prompt: identity first, then the scene from the selected theme, then
 * the finish. Subject counts are explicit so nobody is dropped or duplicated.
 */
export function buildAdvancedFamilyPortraitPrompt(options: PromptBuilderOptions): string {
  const { themeId, clothingMode = "preserve" } = options
  const theme = getThemeById(themeId)

  const personCount =
    typeof options.personCount === "number" && Number.isFinite(options.personCount) && options.personCount > 0
      ? Math.floor(options.personCount)
      : 0
  const petCount =
    typeof options.petCount === "number" && Number.isFinite(options.petCount) && options.petCount > 0
      ? Math.floor(options.petCount)
      : 0

  const background = theme.environment
  const lighting = theme.lighting || "unified, professional studio lighting (e.g., softbox) consistently across all subjects."

  let clothingLine = "Keep each person's own clothing from their reference accurately."
  if (clothingMode === "restyle" && theme.outfit) {
    clothingLine = `Dress all subjects in: ${theme.outfit}`
  }

  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
  const peopleIdentityTarget = personCount > 0
    ? `all ${plural(personCount, "unique human individual", "unique human individuals")}`
    : "every unique individual"
  const peopleCompositionTarget = personCount > 0
    ? `all ${plural(personCount, "identified human individual", "identified human individuals")}`
    : "all identified individuals"
  const petClause = petCount > 0
    ? ` Include exactly ${plural(petCount, "pet", "pets")} from the provided input images, keeping each pet's exact breed, size, colour and markings.`
    : ""
  const petCompositionClause = petCount > 0 ? ` and exactly ${plural(petCount, "pet", "pets")}` : ""
  const countCheck = personCount > 0
    ? `The final image shows exactly ${plural(personCount, "person", "people")}${petCompositionClause}, each appearing once; nobody is added, duplicated or left out.`
    : "Every identified individual appears exactly once; nobody is added, duplicated or left out."

  const compositionPose = theme.compositionHint || "Generate new, appropriate, three-quarter (half-body) or full-body poses for all subjects. Subjects should be posed naturally as a group, oriented toward the camera."

  return `You are an experienced family portrait photographer.
Create one new family portrait.

Subjects: Identify ${peopleIdentityTarget} from the provided input images.${petClause}
${IDENTITY_RULES}
${REPOSE_RULES}

Scene & Composition: Place ${peopleCompositionTarget}${petCompositionClause} together in a cohesive group portrait against ${background}
${compositionPose}
Lighting: ${lighting}
Clothing: ${clothingLine}

${ANATOMY_RULES}

Finish: ${theme.finish ?? NATURAL_PHOTO_FINISH}

Constraints: Ignore the original backgrounds, props, lighting and body poses from the input images. Do not create a collage, cut-and-paste or photoshopped composite, and avoid mismatched lighting, shadows, scale or perspective between people. ${countCheck}`
}
