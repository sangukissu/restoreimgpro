/**
 * /ai-christmas-family-photo — seasonal landing page content.
 *
 * Permanent URL: refresh examples and copy each September, never add a year.
 *
 * Intent split (keep it this way to avoid cannibalization):
 *   - This page owns Christmas-modified queries: "ai christmas family photo
 *     generator", "christmas family photo from separate photos", "christmas
 *     family portrait generator", "christmas card from separate family photos".
 *   - /ai-family-portrait keeps every generic term ("ai family portrait
 *     generator", "family photo from individual photos"). Never use those here
 *     without the Christmas modifier, in metadata, headings or anchor text.
 *   - Adding one person to a real photo → /add-person-to-photo; a loved one who
 *     has passed → /features/add-deceased-loved-one-to-photo. One line each.
 *
 * IMAGES: every image below is a temporary placeholder. Replace with real
 * Christmas Holiday / Winter Snow Day / Cozy Living Room outputs and their
 * input photos, then run `npm run sitemap:lastmod`.
 */
import { DASHBOARD_CTA } from "@/lib/site-copy"
import { FEATURE_CREDIT_COSTS, STARTER_PLAN } from "@/lib/pricing"
import { getThemeById } from "@/lib/family-portrait/themes"
import type { FAQItem } from "@/lib/feature-faqs"

export const CHRISTMAS_PAGE_URL = "https://bringback.pro/ai-christmas-family-photo"
export const CHRISTMAS_THEME_ID = "christmas-magic"

/** Opens the family portrait wizard with the Christmas Holiday theme preselected. */
export const CHRISTMAS_CTA_HREF = `${DASHBOARD_CTA.familyPortrait}?theme=${CHRISTMAS_THEME_ID}`

const portraitCredits = FEATURE_CREDIT_COSTS.familyPortrait.credits
const starterPortraits = Math.floor(STARTER_PLAN.credits / portraitCredits)

export type PageImage = { src: string; alt: string }

/** Hero visual. PLACEHOLDER: replace with a Christmas Holiday result. */
export const CHRISTMAS_HERO_IMAGE: PageImage = {
  src: "/christmas-composite.jpg",
  alt: "Family of seven gathered by a decorated Christmas tree in one Christmas family photo",
}

/** Separate photos → one Christmas photo. PLACEHOLDER inputs/output. */
export const CHRISTMAS_EXAMPLE = {
  inputs: [
    { src: "/separate-family-portrait-father.jpg", alt: "Father photographed on his own", label: "Dad" },
    { src: "/separate-family-portrait-mother.jpg", alt: "Mother photographed on her own", label: "Mom" },
    { src: "/separate-family-portrait-daughter.jpg", alt: "Daughter photographed on her own", label: "Daughter" },
    { src: "/separate-family-portrait-son.jpg", alt: "Son photographed on his own", label: "Son" },
  ],
  output: {
    src: "/separate-family-portrait-combined.jpg",
    alt: "The same four people together in one family photo created from their separate photos",
  },
  note: "Four photos taken in four different places, on different days, in different light. One family photo with everyone in it.",
}

export const CHRISTMAS_ANSWER = {
  question: "How do you make a Christmas family photo from separate photos?",
  answer: `Ask each person for one recent, clear photo where their face is easy to see. Upload up to 8 photos, set how many people and pets belong in the picture, and choose the Christmas Holiday setting. BringBack creates one new Christmas family photo with everyone in the same scene and light. Check every face, then download it for your card. Each photo uses ${portraitCredits} credits.`,
}

export const CHRISTMAS_SITUATIONS = [
  {
    title: "Family in different cities or countries",
    text: "Grown-up children, siblings and cousins who won't be home this year can still be on the same card.",
  },
  {
    title: "Grandparents who can't travel",
    text: "Put Grandma and Grandpa beside the grandchildren without anyone making a long winter journey.",
  },
  {
    title: "Working, deployed or studying abroad",
    text: "Shifts, deployments and semesters abroad don't have to leave a gap in this year's photo.",
  },
  {
    title: "A new baby or a new partner",
    text: "Welcome the newest family member onto the card even if the whole family hasn't met them yet.",
  },
  {
    title: "Split Christmases",
    text: "When children spend the holidays between two homes, everyone can still share one picture.",
  },
  {
    title: "Nobody remembered to take one",
    text: "The day went by, the tree came down, and there's no group photo. Your phone already has everyone's.",
  },
] as const

const SETTING_IDS = ["christmas-magic", "winter-snow-day", "cozy-fireplace"] as const

/** PLACEHOLDER images per setting; descriptions come from the real theme data. */
const SETTING_IMAGES: Record<(typeof SETTING_IDS)[number], PageImage> = {
  "christmas-magic": {
    src: "/christmas-before-exact.jpg",
    alt: "Family in festive knitwear by a lit Christmas tree with wrapped presents",
  },
  "winter-snow-day": {
    src: "/family-portrait-styles/winter-snow-day.webp",
    alt: "Family in coordinated winter coats beside a snowman in a snowy park",
  },
  "cozy-fireplace": {
    src: "/family-portrait.png",
    alt: "Family in warm knitwear gathered in a cozy living room",
  },
}

const SETTING_USE: Record<(typeof SETTING_IDS)[number], string> = {
  "christmas-magic": "The classic Christmas card: tree, lights, presents and red and green knitwear.",
  "winter-snow-day": "Seasonal without being overtly Christmas, so it suits a \"Season's Greetings\" or New Year card.",
  "cozy-fireplace": "A quieter, warm living-room scene if you'd rather not go full tree and tinsel.",
}

export const CHRISTMAS_SETTINGS = SETTING_IDS.map((id) => {
  const theme = getThemeById(id)
  return {
    id,
    name: theme.name,
    description: theme.description,
    bestFor: SETTING_USE[id],
    image: SETTING_IMAGES[id],
  }
})

export const CHRISTMAS_STEPS = [
  {
    title: "Collect one photo from each person",
    text: "Recent, face clearly visible, looking toward the camera, no sunglasses or beauty filters. Waist-up works best. A couple can share one photo.",
  },
  {
    title: "Choose the Christmas setting and the people count",
    text: "Upload up to 8 photos, set how many people (up to 12) and pets (up to 5) belong in the picture, and pick Christmas Holiday, Winter Snow Day or Cozy Living Room.",
  },
  {
    title: "Match the clothes and the card shape",
    text: "Let the setting coordinate everyone's outfits, or keep their own clothes. Pick 4:3 for most cards, 16:9 for big groups, 3:4 for an upright card.",
  },
  {
    title: "Check every face, then download",
    text: "Look at each person at full size, count everyone, and share a preview with the family before you order cards.",
  },
] as const

/** Copy-paste request for relatives. Shown with a copy button. */
export const FAMILY_PHOTO_REQUEST_MESSAGE =
  "Hi all! I'm making a Christmas family photo with everyone in it. Could you each send me one photo of yourself by [date]? Please make it: recent, face clearly visible and looking at the camera, taken in daylight or a well-lit room, no sunglasses or hats, no filters or beauty mode, waist-up if you can. Please send the original file (HD or \"send as document\"), not a screenshot. Thank you!"

export const CARD_SHAPES = [
  { ratio: "4:3", use: "Most family Christmas cards", detail: "Landscape, fits 5×7 landscape cards with a small trim. Good for 3–7 people." },
  { ratio: "16:9", use: "Big families, TV and online", detail: "Wide, gives 6–8 people room without squeezing anyone at the edges." },
  { ratio: "3:4", use: "Upright cards, couples", detail: "Portrait, suits a couple or small family on a folded card." },
  { ratio: "1:1", use: "Social media posts", detail: "Square, for Instagram and Facebook greetings." },
] as const

export const PRINT_SIZES = [
  { size: "4×6 in photo card", pixels: "1200 × 1800 px" },
  { size: "5×7 in card", pixels: "1500 × 2100 px" },
  { size: "8×10 in print", pixels: "2400 × 3000 px" },
] as const

export const CHRISTMAS_TIMELINE = [
  { when: "Early November", what: "Send the photo request to the family group chat." },
  { when: "Mid November", what: "Chase the late photos, check each one, ask for retakes." },
  { when: "Late November", what: "Create the photo, share a preview, let everyone approve their face." },
  { when: "Early December", what: "Order cards before printers' Christmas cut-off dates." },
] as const

export const REVIEW_CHECKLIST = [
  "Count everyone: nobody missing, nobody duplicated.",
  "Compare each face with that person's original photo at full size.",
  "Children look child-sized next to adults, and teenagers don't look older than their parents.",
  "Hands, glasses and pets' markings look right.",
  "Nobody is cut off at the edge of the frame you'll print.",
] as const

export const METHOD_COMPARISON = [
  {
    situation: "Nobody can be photographed together",
    method: "Christmas family photo from separate photos (this page)",
    href: null,
    oneScene: "Yes, a new group scene",
    cost: `${portraitCredits} credits per photo`,
  },
  {
    situation: "Most of the family is in this year's photo, one person is missing",
    method: "Add the missing person to your real photo",
    href: "/add-person-to-photo",
    oneScene: "Yes, and you keep the real moment",
    cost: `${FEATURE_CREDIT_COSTS.addPerson.credits} credits per person`,
  },
  {
    situation: "You just want everyone on the card",
    method: "Multi-photo collage card template",
    href: null,
    oneScene: "No, separate boxes",
    cost: "Free in most card apps",
  },
  {
    situation: "You need exact control over every pixel",
    method: "Photographer or retoucher composite",
    href: null,
    oneScene: "Yes, if done well",
    cost: "Usually much more, takes days",
  },
] as const

export const CHRISTMAS_FAQS: FAQItem[] = [
  {
    question: "Can I make a Christmas family photo if we're never in the same place?",
    answer:
      "Yes. That's what this is for. Each person sends one photo of themselves, and BringBack creates one new Christmas scene with everyone in it, sharing the same light and setting. Nobody needs to travel or be photographed at the same time.",
  },
  {
    question: "How many people and pets can be in one Christmas photo?",
    answer:
      "Upload up to 8 photos and include up to 8 people and pets in total. One photo can contain more than one person, so a couple can send a single photo of the two of them. For large groups, choose the 4:3 or 16:9 shape.",
  },
  {
    question: "Is the AI Christmas family photo generator free?",
    answer: `No. BringBack is pay-once, with no free tier and no subscription. A Christmas family photo uses ${portraitCredits} credits. The ${STARTER_PLAN.priceDisplay} ${STARTER_PLAN.name} pack includes ${STARTER_PLAN.credits} credits, enough for ${starterPortraits} attempts, and credits never expire, so leftovers work next Christmas too.`,
  },
  {
    question: "Can everyone wear matching Christmas sweaters?",
    answer:
      "Yes. The Christmas Holiday setting coordinates outfits in red and dark green knitwear and tartan by default. If you'd rather keep everyone's own clothes, switch the clothing option to preserve them. Coordinated outfits also hide the fact that the photos were taken in different seasons.",
  },
  {
    question: "Will it look like a real photo or a collage?",
    answer:
      "It's generated as one new scene, with shared lighting, scale and perspective, not cutouts pasted onto a background. Quality still depends on the photos you upload, so check every face before printing. It's an AI-created image, and many families say so on the card.",
  },
  {
    question: "Will the AI change what my family looks like?",
    answer:
      "It can, especially from small, blurry or filtered photos. Faces may come out slightly smoother, younger or different. Use clear, unfiltered photos, compare each face with the original, and generate again with a better photo if someone doesn't look like themselves.",
  },
  {
    question: "What size should I download for printing Christmas cards?",
    answer:
      "Aim for about 300 pixels per inch: roughly 1500 × 2100 pixels for a 5×7 card and 1200 × 1800 for a 4×6. Check the downloaded file's dimensions before ordering, and leave a little space around the group because printers trim the edges.",
  },
  {
    question: "We took a Christmas photo, but one person is missing. Should I use this?",
    answer:
      "Usually not. If most of the family is already in a real photo, add the missing person to it instead with Add Person. You keep the real moment, and only one person is placed into the scene.",
  },
  {
    question: "Can I include someone who has passed away?",
    answer:
      "Yes. A clear photo of them can be used alongside everyone else's. Show the result privately to the people closest to them before it goes on a card. If you'd rather place them into a real family photo, use the add-a-deceased-loved-one tool instead.",
  },
  {
    question: "Can I use the same page next year?",
    answer:
      "Yes. Your results stay in My Media until you delete them, and unused credits never expire. Many families make a new photo each December as children grow.",
  },
]
