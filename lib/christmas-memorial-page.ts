/**
 * /christmas-memorial-family-photo: permanent seasonal page, never add a year.
 *
 * This page and /features/add-deceased-loved-one-to-photo divide the intent:
 * that one explains the tool all year, this one is the gentle Christmas page.
 *
 * PAGE RULES: no countdown, sale banner, pop-up, hug or video promotion,
 * celebrities, or customer bereavement stories without written consent. So no
 * <Pricing /> or <ProductCrossSell />, which both promote video. Never write:
 * reunite, resurrect, "they're back", "one more hug", "as if they never left",
 * "bring them back", "don't let her be missing".
 */
import { DASHBOARD_CTA } from "@/lib/site-copy"
import { FEATURE_CREDIT_COSTS, STARTER_PLAN } from "@/lib/pricing"
import type { FAQItem } from "@/lib/feature-faqs"

export const MEMORIAL_PAGE_URL = "https://bringback.pro/christmas-memorial-family-photo"
export const MEMORIAL_CTA_HREF = DASHBOARD_CTA.addPerson

/**
 * Set this to the advice article once one exists. The post at
 * /blog/add-deceased-loved-one-to-christmas-family-photo is a how-to that also
 * promotes animation, so it is not the "kind ways" guide this link promises.
 */
export const MEMORIAL_ADVICE_GUIDE: string | null = null

const attemptCredits = FEATURE_CREDIT_COSTS.addPerson.credits

export const MEMORIAL_EXAMPLE = {
  before: "/memorial-before-exact.jpg",
  after: "/memorial-composite.jpg",
  beforeAlt: "A family sitting together on a sofa in their living room",
  afterAlt: "The same family picture with a grandmother included beside her husband",
}

export const MEMORIAL_OPENING =
  "The first Christmas without someone can be very hard, and so can the tenth. You don't have to do anything about that, and you don't have to make this picture. If it would mean something to you, here is how it works and what it is."

export const MEMORIAL_ANSWER = `You can include someone who has died in a Christmas family picture by uploading a clear photo of them and a photo of your family, then using BringBack's add-a-person tool. The result is a new AI-made image, so it is a keepsake and not a record of a real moment. Each attempt costs ${attemptCredits} credits, with packs from ${STARTER_PLAN.priceDisplay}, paid once. No voice, movement or words are added.`

export const MEMORIAL_BEFORE_YOU_START =
  "Would they have liked this? Would the family? Not everyone is ready for it, and some people will never want it. It's okay to wait, and okay to decide this isn't for you. If the picture is a gift, consider asking first."

export const MEMORIAL_QUIET_WAYS = [
  {
    title: "In a framed photo",
    text: "Stand a real photo of them on the mantel and take your family picture around it. This is the gentlest option, it doesn't show them doing anything new, and it needs no AI at all.",
  },
  {
    title: "At the table",
    text: "Take a candlelit picture of your Christmas table with a place set for them. You can leave the place as it is, or add them to the seat with the tool below.",
  },
  {
    title: "Beside you",
    text: "Add them to your family picture from a photo you choose. You pick the spot, or describe it in your own words, such as beside Grandma.",
  },
] as const

export const MEMORIAL_OTHER_WAYS = [
  {
    title: "Light a candle",
    text: "One candle on the table or in the window, lit before the meal or at a time that meant something to them.",
  },
  {
    title: "Leave an empty chair",
    text: "Some families keep a place at the table. Others move the chairs on purpose. Either can be right.",
  },
  {
    title: "Hang their ornament",
    text: "A favorite decoration, something they made, or a small photo on the tree, hung by someone who loved them.",
  },
  {
    title: "Give in their name",
    text: "A donation to a charity they cared about, or a gift to someone they would have wanted to help.",
  },
] as const

export const MEMORIAL_STEPS = [
  {
    title: "Choose two photos",
    text: "Your family photo, and one clear photo of them on their own. If their photo is old or damaged, restoring it first can help.",
  },
  {
    title: "Show where they belong",
    text: "Tap a spot on your family photo, or describe it in a few words. Only that one person is added to the picture.",
  },
  {
    title: "Compare it, and take your time",
    text: "Look at their face closely against your original. If it doesn't feel right, please don't use it.",
  },
] as const

export const MEMORIAL_WHAT_IT_IS =
  "BringBack works on photos. It can't bring anyone back, and it doesn't try to. This is a picture made by AI from the photos you provide. Your original stays exactly as it was. If the face doesn't feel right, please don't use it."

/** Matches PRIVACY_COPY and /privacy. Do not promise more than those say. */
export const MEMORIAL_PRIVACY =
  "Pictures you make stay in your account until you delete them, and you can delete them at any time from My Media. We do not use your family photos to train general-purpose AI models."

export const MEMORIAL_SHARING =
  "People grieve differently, and a brother or sister may feel differently from you. You could show one person first, or keep it to yourself."

export const MEMORIAL_PRICE = `Each attempt costs ${attemptCredits} credits. The smallest pack is ${STARTER_PLAN.priceDisplay} for ${STARTER_PLAN.credits} credits. It's one payment, nothing renews, and unused credits don't expire.`

export const MEMORIAL_CARD_WORDS = [
  "In loving memory of [Name].",
  "Remembering [Name] this Christmas.",
  "Thinking of [Name], today and always.",
  "Keeping a place for [Name].",
] as const

export const MEMORIAL_FAITH_WORDS = ["Watching over us.", "Forever in our hearts and prayers."] as const

export const MEMORIAL_FAQS: FAQItem[] = [
  {
    question: "Is this disrespectful?",
    answer: "It depends on the person and the family. Some people find comfort in a picture like this, and others don't want one. Both are fine.",
  },
  {
    question: "Will it look like them?",
    answer: "It may not. A clear photo helps, and very small or damaged photos are harder. Restoring the photo first can help.",
  },
  {
    question: "Should I say it's AI-made?",
    answer: "We'd suggest it, especially for anyone who might take it for a real photograph.",
  },
  {
    question: "Can you make them speak or move?",
    answer: "This page makes still pictures only, and we won't add words they never said.",
  },
  {
    question: "Do I need a particular belief?",
    answer: "No. Choose words that fit your family, or use none.",
  },
]
