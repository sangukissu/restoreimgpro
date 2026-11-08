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
 *     has died → /christmas-memorial-family-photo; an old photo as a gift →
 *     /restore-old-photo-christmas-gift. One line each.
 *
 * IMAGES: every image below is a temporary placeholder. Replace with real
 * Christmas Holiday / Winter Snow Day / Cozy Living Room outputs and their
 * input photos, then run `npm run sitemap:lastmod`.
 */
import { DASHBOARD_CTA } from "@/lib/site-copy"
import { FAMILY_PLAN, FEATURE_CREDIT_COSTS, PRO_PLAN, STARTER_PLAN } from "@/lib/pricing"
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
  answer: `To make a Christmas family photo from separate photos, upload one clear photo of each person or pet, up to 8 in total, and choose a Christmas scene. BringBack creates one group picture. Check every face against your originals before you use it. Each attempt costs ${portraitCredits} credits, and packs start at ${STARTER_PLAN.priceDisplay} for ${STARTER_PLAN.credits} credits, paid once with no subscription. You download the image, then print or send it yourself.`,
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
  "christmas-magic": "The classic Christmas card: tree, lights, presents and red and green knitwear. This is the one true Christmas scene.",
  "winter-snow-day": "Seasonal without being overtly Christmas, so it suits a \"Season's Greetings\" or New Year card.",
  "cozy-fireplace": "A quieter choice: a fireplace and soft neutral knitwear, with no tree or decorations.",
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
    text: "Upload up to 8 photos, set how many people and pets belong in the picture (up to 8 in total), and pick Christmas Holiday, Winter Snow Day or Cozy Living Room.",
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
  { ratio: "4:3", use: "Most family Christmas cards", detail: "Landscape, close to most card shapes, so expect a small trim at the edges. Good for 3–7 people." },
  { ratio: "16:9", use: "Big families, TV and online", detail: "Wide, gives 6–8 people room without squeezing anyone at the edges." },
  { ratio: "3:4", use: "Upright cards, couples", detail: "Portrait, suits a couple or small family on a folded card." },
  { ratio: "1:1", use: "Social media posts", detail: "Square, for Instagram and Facebook greetings." },
] as const

/** General paper sizes only. Never publish pixel counts or print-sharpness promises here. */
export const PRINT_SIZES = [
  { size: "4×6 in", use: "Flat photo cards and postcards" },
  { size: "5×7 in", use: "A usual size for Christmas cards in the US" },
  { size: "A6 or A5", use: "Common card sizes in the UK, Europe and Australia" },
  { size: "8×10 in", use: "A print for a frame on the wall" },
] as const

export const CARD_GREETINGS = [
  "Merry Christmas from all of us, near and far.",
  "All in one picture, wherever we are this year.",
  "Wishing you peace and joy this Christmas, from our family to yours.",
  "Season's greetings from the whole family, dog included.",
] as const

/**
 * Recommended last posting dates for cards sent within each country. Re-read
 * every carrier's own page each year before changing these or the checked date.
 */
export const POSTING_DATES_CHECKED = "8 November 2026"

export const POSTING_DATES = [
  {
    country: "United States",
    carrier: "USPS",
    href: "https://about.usps.com/newsroom/national-releases/2026/0922-usps-recommends-2026-holiday-mailing-shipping-dates.htm",
    services: [
      { name: "First-Class Mail", date: "17 Dec" },
      { name: "Priority Mail", date: "18 Dec" },
      { name: "Priority Mail Express", date: "19 Dec" },
    ],
  },
  {
    country: "United Kingdom",
    carrier: "Royal Mail",
    href: "https://www.royalmail.com/christmas/last-posting-dates",
    services: [
      { name: "2nd Class", date: "18 Dec" },
      { name: "1st Class", date: "21 Dec" },
      { name: "Special Delivery Guaranteed", date: "23 Dec" },
    ],
  },
  {
    country: "Australia",
    carrier: "Australia Post",
    href: "https://auspost.com.au/christmas",
    services: [
      { name: "Cards, interstate", date: "18 Dec" },
      { name: "Cards, same state", date: "21 Dec" },
    ],
  },
] as const

/**
 * Print partner slot on the card guide. Nothing renders while this is null.
 * The owner picks the partner; check its terms and Christmas cut-offs first.
 */
export const PRINT_PARTNER: { name: string; href: string; note: string } | null = null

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

export const CHRISTMAS_FREE_AI = [
  {
    title: "One person, one portrait",
    text: "ChatGPT and Gemini can make a good single portrait if you write a careful prompt.",
  },
  {
    title: "Several people from separate photos",
    text: "That gets harder, and faces can blend or change. BringBack is built for that job, with no prompt to write.",
  },
  {
    title: "Whichever tool you use",
    text: "If a free tool gets it right for your family, use it. Either way, compare every face before you print.",
  },
] as const

export const CHRISTMAS_FAQS: FAQItem[] = [
  {
    question: "How many people can be in the photo?",
    answer: "Up to 8 in total, including pets.",
  },
  {
    question: "Do we need to be in the same photo?",
    answer: "No. Upload a separate photo of each person.",
  },
  {
    question: "Can I include my dog?",
    answer: "Yes. A pet counts toward the 8.",
  },
  {
    question: "How much does it cost?",
    answer: `Each attempt costs ${portraitCredits} credits. ${STARTER_PLAN.name} is ${STARTER_PLAN.priceDisplay} for ${STARTER_PLAN.credits} credits, ${PRO_PLAN.name} is ${PRO_PLAN.priceDisplay} for ${PRO_PLAN.credits}, and ${FAMILY_PLAN.name} is ${FAMILY_PLAN.priceDisplay} for ${FAMILY_PLAN.credits}. It's one payment, and nothing renews.`,
  },
  {
    question: "Is it free?",
    answer: "No. BringBack is pay-once, with no free tier and no subscription. You can sign in and choose your scene before you pay.",
  },
  {
    question: "Will everyone look like themselves?",
    answer: "AI can change small details, especially from small or blurry photos. Compare each face with the original. Credits are only used after a successful result.",
  },
  {
    question: "Can I print it?",
    answer: "Yes. You download the file and print it at home or at a photo counter. Common paper sizes are in the card guide above. Look at your printer's preview before you order.",
  },
  {
    question: "Does anything get shipped?",
    answer: "No. You get a digital file.",
  },
  {
    question: "Can everyone wear matching Christmas sweaters?",
    answer: "Yes. The Christmas Holiday scene coordinates outfits in red and dark green knitwear and tartan by default. To keep everyone's own clothes, switch the clothing option to preserve them.",
  },
  {
    question: "We took a Christmas photo, but one person is missing. Should I use this?",
    answer: "Usually not. If most of the family is already in a real photo, add the missing person to it with Add Person. You keep the real moment, and only one person is placed into the scene.",
  },
  {
    question: "Can I include someone who has died?",
    answer: "Yes, and we've written a separate, gentler page about it, linked above. Please show the picture privately to the people closest to them before it goes on a card.",
  },
  {
    question: "Can I use it again next year?",
    answer: "Yes. Your pictures stay in My Media until you delete them, and unused credits don't expire.",
  },
]
