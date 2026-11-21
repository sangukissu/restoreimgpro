import { DASHBOARD_CTA } from "@/lib/site-copy"
import { FEATURE_CREDIT_COSTS, STARTER_PLAN } from "@/lib/pricing"

export type BlogTool = {
  id: string
  title: string
  text: string
  href: string
  label: string
  /** A before/after pair, shown on the slider. */
  compare?: { before: string; after: string; beforeAlt: string; afterAlt: string; beforeLabel?: string; afterLabel?: string }
  image: string
  alt: string
}

const restoreCost = FEATURE_CREDIT_COSTS.restore.credits
const addCost = FEATURE_CREDIT_COSTS.addPerson.credits
const creditWord = restoreCost === 1 ? "credit" : "credits"

const ADD_PAIR = {
  before: "/christmas-memorial/family-before.webp",
  after: "/christmas-memorial/family-with-grandmother.webp",
  beforeAlt: "A family photo with an empty seat on the sofa",
  afterAlt: "The same family photo with a grandmother included",
  beforeLabel: "Your photo",
  afterLabel: "With her included",
}

const TOOLS = {
  restore: {
    id: "restore",
    title: "Restore your own old photo",
    text: `Tears, creases and fading are repaired in about a minute. It's ${restoreCost} ${creditWord} per photo, with packs from ${STARTER_PLAN.priceDisplay} and nothing to renew.`,
    href: DASHBOARD_CTA.restore,
    label: "Restore a photo",
    compare: {
      before: "/christmas-gift/hero-before.webp",
      after: "/christmas-gift/hero-after.webp",
      beforeAlt: "A cracked, yellowed family photo from the 1950s",
      afterAlt: "The same family photo restored",
    },
    image: "/christmas-gift/hero-after.webp",
    alt: "A restored family photo from the 1950s",
  },
  colorize: {
    id: "colorize",
    title: "Colorize a black-and-white photo",
    text: "See a family photo in natural colour in about a minute. The colours are the AI's best guess, and you compare the result with your original before you save it.",
    href: DASHBOARD_CTA.restore,
    label: "Colorize a photo",
    compare: {
      before: "/christmas-gift/baking-before.webp",
      after: "/christmas-gift/baking-after.webp",
      beforeAlt: "A black-and-white photo of a grandmother and child baking",
      afterAlt: "The same photo in natural colour",
      beforeLabel: "Original",
      afterLabel: "Colorized",
    },
    image: "/christmas-gift/baking-after.webp",
    alt: "A colorized photo of a grandmother and child baking",
  },
  addPerson: {
    id: "add-person",
    title: "Add someone to a family photo",
    text: `Upload your group photo and one photo of the person who's missing, then show where they belong. It's ${addCost} credits per attempt.`,
    href: DASHBOARD_CTA.addPerson,
    label: "Add a person",
    compare: ADD_PAIR,
    image: ADD_PAIR.after,
    alt: "A family photo with a grandmother added beside her husband",
  },
  memorial: {
    id: "memorial",
    title: "Include them in a family photo",
    text: "If it would mean something to you, you can include a deceased loved one in a photo you already have. It's a keepsake made by AI from your own pictures.",
    href: DASHBOARD_CTA.addPerson,
    label: "Add them to a photo",
    compare: ADD_PAIR,
    image: ADD_PAIR.after,
    alt: "A family photo with a grandmother included beside her husband",
  },
  christmasMemorial: {
    id: "christmas-memorial",
    title: "Include them in this year's Christmas photo",
    text: "If it would mean something to you, you can include a deceased loved one in a Christmas photo you already have. See how it works, with real examples, before you start.",
    href: "/christmas-memorial-family-photo",
    label: "See how it works",
    compare: ADD_PAIR,
    image: ADD_PAIR.after,
    alt: "A family photo with a grandmother included beside her husband",
  },
  familyPortrait: {
    id: "family-portrait",
    title: "Make one family portrait from separate photos",
    text: "Upload one photo of each person, up to 8 in total, and choose a setting. It's for families who are never all in the same place.",
    href: DASHBOARD_CTA.familyPortrait,
    label: "Make a portrait",
    image: "/christmas-memorial/family-portrait.webp",
    alt: "A family portrait of three generations in front of a Christmas tree",
  },
  animate: {
    id: "animate",
    title: "Bring an old photo to life with AI",
    text: "Choose from nine restrained movement styles—a soft smile, gentle blink, or subtle head tilt—to turn one portrait into a five-second video. Pay once, no subscription.",
    href: "/ai-photo-animation",
    label: "Explore photo animation",
    image: "/videos/thumbs/gentle-smile.webp",
    alt: "An old family portrait ready for gentle AI photo animation",
  },
  animateMemorial: {
    id: "animate-memorial",
    title: "Animate a memorial photo gently",
    text: "If it feels right for your family, you can add a quiet blink or soft smile to one clear portrait. Preview the full clip first—nothing is shared without you.",
    href: "/features/animate-deceased-loved-one-photo",
    label: "See how it works",
    image: "/videos/thumbs/warm-gaze.webp",
    alt: "A restored vintage portrait prepared for subtle memorial photo animation",
  },
  card: {
    id: "card",
    title: "Put your photo on a free Christmas card",
    text: "See your family on 17 designs, change the words, then print it or send it on WhatsApp. It's free, with no sign-up.",
    href: "/christmas-card-maker",
    label: "Make a card",
    image: "/christmas-cards/step-choose.webp",
    alt: "Three Christmas card designs showing the same family photo",
  },
} satisfies Record<string, BlogTool>

/**
 * Topic rules, most specific first.
 * General posts about someone who has died never promote video; only articles explicitly
 * about animating deceased relatives link to the opt-in memorial animation guide page.
 */
const RULES: { match: RegExp; tools: [BlogTool, BlogTool] }[] = [
  // Christmas memorial posts send readers to the Christmas memorial page, so the post feeds that page instead of competing with it.
  {
    match: /(deceased|passed.away|memorial|loved.one).*christmas|christmas.*(deceased|passed.away|memorial|loved.one)/,
    tools: [TOOLS.christmasMemorial, TOOLS.restore],
  },
  {
    match: /(animat|live.portrait|photos.move).*(deceased|passed.away|memorial|dead)|(deceased|passed.away|memorial|dead).*(animat|live.portrait|photos.move)/,
    tools: [TOOLS.animateMemorial, TOOLS.restore],
  },
  { match: /deceased|passed away|memorial|loved.one/, tools: [TOOLS.memorial, TOOLS.restore] },
  { match: /animat|live.portrait|photos.move|digital.picture.frame/, tools: [TOOLS.animate, TOOLS.restore] },
  { match: /combine|missing.person|composite|family.portrait|grandchildren/, tools: [TOOLS.addPerson, TOOLS.familyPortrait] },
  { match: /coloriz|black.(and.)?white/, tools: [TOOLS.colorize, TOOLS.restore] },
  { match: /christmas|calendar/, tools: [TOOLS.restore, TOOLS.card] },
  { match: /gift|anniversary|grandparents/, tools: [TOOLS.restore, TOOLS.familyPortrait] },
]

/** The two tools that suit this article: the main one, and a second for later in the post. */
export function toolsForPost(slug: string, title: string): [BlogTool, BlogTool] {
  const topic = `${slug} ${title}`.toLowerCase()
  return RULES.find((rule) => rule.match.test(topic))?.tools ?? [TOOLS.restore, TOOLS.colorize]
}

/** The three tools shown between posts on the blog index. */
export const BLOG_INDEX_TOOLS: BlogTool[] = [TOOLS.restore, TOOLS.familyPortrait, TOOLS.animate]

const BLOCK_TAG = /<(\/?)(div|section|article|figure|ul|ol|table|blockquote|details)\b/gi

function isTopLevel(html: string, position: number) {
  let depth = 0
  for (const tag of html.slice(0, position).matchAll(BLOCK_TAG)) depth += tag[1] ? -1 : 1
  return depth === 0
}

export type ArticlePart = { html: string; ctaAfter?: "main" | "second" }

/**
 * Cuts the article at top-level h2s, about a third and two-thirds of the way through, so the
 * calls to action sit between sections. Never right before the FAQ, and never inside a block.
 */
export function splitArticle(html: string): ArticlePart[] {
  const stops = Array.from(html.matchAll(/<h2[\s>]/gi), (heading) => heading.index)
    .slice(1)
    .filter((position) => isTopLevel(html, position) && !/frequently asked|faq|questions/i.test(html.slice(position, position + 240)))
  if (!stops.length) return [{ html }]

  const first = stops[Math.floor(stops.length * 0.3)]
  const second = stops.length >= 4 ? stops[Math.floor(stops.length * 0.72)] : undefined
  if (second === undefined || second === first) {
    return [{ html: html.slice(0, first), ctaAfter: "main" }, { html: html.slice(first) }]
  }
  return [
    { html: html.slice(0, first), ctaAfter: "main" },
    { html: html.slice(first, second), ctaAfter: "second" },
    { html: html.slice(second) },
  ]
}
