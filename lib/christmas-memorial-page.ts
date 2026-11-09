/**
 * /christmas-memorial-family-photo: permanent seasonal page, never add a year.
 *
 * Searches this page answers: add a deceased loved one to a Christmas photo, Christmas memorial
 * photo of a loved one, first Christmas without mum or dad, in loving memory Christmas picture.
 * /features/add-deceased-loved-one-to-photo explains the tool all year. This is the Christmas page.
 *
 * PAGE RULES: no countdown, sale banner, pop-up, hug or video promotion,
 * celebrities, or customer bereavement stories without written consent. So no
 * <Pricing /> or <ProductCrossSell />, which both promote video. Never write:
 * reunite, resurrect, "they're back", "one more hug", "as if they never left",
 * "bring them back", "don't let her be missing".
 *
 * Every photo on this page is an AI-made example, and the page says so.
 */
import { DASHBOARD_CTA } from "@/lib/site-copy"
import { FEATURE_CREDIT_COSTS, STARTER_PLAN } from "@/lib/pricing"
import type { FAQItem } from "@/lib/feature-faqs"

export const MEMORIAL_PAGE_URL = "https://bringback.pro/christmas-memorial-family-photo"
export const MEMORIAL_CTA_HREF = DASHBOARD_CTA.addPerson
export const MEMORIAL_PORTRAIT_HREF = DASHBOARD_CTA.familyPortrait
export const MEMORIAL_GUIDE_HREF = "/blog/add-deceased-loved-one-to-christmas-family-photo"
export const MEMORIAL_CARD_HREF = "/christmas-card-maker"

const attemptCredits = FEATURE_CREDIT_COSTS.addPerson.credits
const DIR = "/christmas-memorial"

export const MEMORIAL_EXAMPLE = {
  before: `${DIR}/family-before.webp`,
  after: `${DIR}/family-with-grandmother.webp`,
  beforeAlt: "A family on a sofa on Christmas Day, with an empty seat beside the grandfather",
  afterAlt: "The same Christmas family photo with the grandmother included beside her husband",
}

export const MEMORIAL_ANSWER = `To add a deceased loved one to a Christmas photo, upload a photo of your family and one clear photo of them on their own, then show where they should sit or stand. BringBack's add-a-person tool places them in the picture and matches the light of the room. Each attempt costs ${attemptCredits} credits, with packs from ${STARTER_PLAN.priceDisplay}, paid once. The result is a new AI-made image, so it's a keepsake and not a record of a real moment.`

export const MEMORIAL_STEPS = [
  {
    title: "Start with this year's photo",
    text: "Use the Christmas photo you took, or take one and leave a little room where they would be. A gap on the sofa or beside someone gives the most natural result.",
    image: `${DIR}/family-before.webp`,
    alt: "A family photo on Christmas Day with space on the sofa",
  },
  {
    title: "Add a clear photo of them",
    text: "Choose one photo of them alone, with their face well lit and looking towards the camera. It doesn't have to be recent, and it doesn't have to be a Christmas photo.",
    image: `${DIR}/grandmother.webp`,
    alt: "A clear photo of a grandmother on her own in a garden",
    position: "50% 20%",
  },
  {
    title: "Show where they belong, then compare",
    text: "Tap a spot or describe it in a few words, such as beside Grandad. Only that one person is added. Look closely at their face, and if it doesn't feel right, please don't use it.",
    image: `${DIR}/family-with-grandmother.webp`,
    alt: "The finished Christmas photo with the grandmother beside her husband",
  },
] as const

export const MEMORIAL_WAYS = [
  {
    title: "Beside the person who misses them most",
    text: "A husband beside his wife, or a daughter beside her dad. Placing them close to someone, touching shoulders, is what makes a picture look like it was always one photo.",
    image: `${DIR}/beside-him.webp`,
    alt: "A grandmother and grandfather sitting side by side on a sofa at Christmas",
  },
  {
    title: "In their place at the Christmas table",
    text: "Leave their chair empty when you take the photo, then add them to it. This one was made from a black-and-white picture of him, so he appears in colour alongside everyone else.",
    image: `${DIR}/table-with-grandfather.webp`,
    alt: "A family at Christmas dinner with a man in a shirt and tie seated at the table",
  },
  {
    title: "In a frame on the mantel",
    text: "Stand a real photo of them among the decorations and take your family picture around it. It's the gentlest option, it doesn't show them doing anything new, and it needs no AI at all.",
    image: `${DIR}/framed-on-mantel.webp`,
    alt: "A framed photo of a grandmother on a Christmas mantelpiece beside a candle",
  },
] as const

export const MEMORIAL_PHOTO_TIPS = [
  {
    title: "A clear photo of them alone",
    text: "One person, face forward, in good light, is what works best. Crop other people out first if you can. Sunglasses, hats and shadows across the face make it harder.",
    image: `${DIR}/grandmother-close.webp`,
    alt: "A clear, well-lit head and shoulders photo of an older woman",
    position: "50% 30%",
  },
  {
    title: "An old black-and-white photo is fine",
    text: "If the only good picture of them is from decades ago, use it. They're matched to the colour of your Christmas photo, though colours are the AI's best guess.",
    image: `${DIR}/old-portrait.webp`,
    alt: "A black-and-white portrait of a man in a shirt and tie from the 1960s",
    position: "50% 25%",
  },
] as const

export const MEMORIAL_RESTORE_TIP = {
  title: "Creased or faded? Restore it first",
  text: "Damage gets carried into the picture. Restoring their photo first gives the tool a cleaner face to work from, and costs one extra credit.",
  before: "/christmas-gift/couple-before.webp",
  after: "/christmas-gift/couple-after.webp",
  beforeAlt: "A torn sepia portrait of a young couple",
  afterAlt: "The same couple after restoration",
}

export const MEMORIAL_NO_GROUP = {
  title: "Start from separate photos instead",
  text: "If your family hasn't been in one room this year, Family Portrait makes one new Christmas picture from separate photos of each person, up to 8 in total, including someone who has died.",
  image: `${DIR}/family-portrait.webp`,
  alt: "A Christmas family portrait of three generations in front of a tree",
}

export const MEMORIAL_KEEPSAKES = [
  {
    title: "A framed print for the mantel",
    text: "Download the picture and print it at a photo counter. A framed copy makes a quiet Christmas gift for a parent or sibling on a first Christmas without someone.",
    image: `${DIR}/keepsake-frame.webp`,
    alt: "A framed family Christmas photo on a sideboard beside holly and Christmas cards",
  },
  {
    title: "A memorial ornament for the tree",
    text: "Most photo-gift shops can print an ornament from the file you download. It's something to hang up each year, and it doesn't have to be seen by anyone else.",
    image: `${DIR}/keepsake-ornament.webp`,
    alt: "A round Christmas ornament printed with a family photo, hanging on a tree",
  },
  {
    title: "A Christmas card in their memory",
    text: "One Candle is a quiet card for a first Christmas without someone. Add their photo or just the candle, and write their name in your own words. The card maker is free.",
    image: "/christmas-cards/one-candle.webp",
    alt: "The One Candle Christmas card, with a single lit candle and a family photo",
    href: MEMORIAL_CARD_HREF,
    linkLabel: "Make the card",
    isCard: true,
  },
] as const

export const MEMORIAL_BEFORE_YOU_START =
  "Would they have liked this? Would the family? Not everyone is ready for it, and some people will never want it. It's okay to wait, and okay to decide this isn't for you. If the picture is a gift, consider asking first."

export const MEMORIAL_CONSIDER = [
  {
    title: "A picture, not a moment",
    text: "BringBack works on photos. It can't bring anyone back, and it doesn't try to. This is a picture made by AI from the photos you provide. Your original stays exactly as it was.",
  },
  {
    title: "Your photos",
    text: "Pictures you make stay in your account until you delete them, and you can delete them at any time from My Media. We do not use your family photos to train general-purpose AI models.",
  },
  {
    title: "Sharing it",
    text: "People grieve differently, and a brother or sister may feel differently from you. You could show one person first, or keep it to yourself.",
  },
] as const

export const MEMORIAL_OTHER_WAYS = [
  {
    title: "Light a candle",
    text: "One candle on the table or in the window, lit before the meal or at a time that meant something to them.",
    image: `${DIR}/candle.webp`,
    alt: "A single lit candle on a window sill with snow outside",
  },
  {
    title: "Leave an empty chair",
    text: "Some families keep a place at the table. Others move the chairs on purpose. Either can be right.",
    image: `${DIR}/empty-chair.webp`,
    alt: "An empty chair at a table set for Christmas dinner",
  },
  {
    title: "Hang their ornament",
    text: "A favourite decoration, something they made, or a small photo on the tree, hung by someone who loved them.",
    image: `${DIR}/ornament.webp`,
    alt: "An older woman's hand hanging a small wooden angel on a Christmas tree",
  },
  {
    title: "Give in their name",
    text: "A donation to a charity they cared about, or a gift to someone they would have wanted to help.",
    image: `${DIR}/parcel.webp`,
    alt: "Hands tying string around a parcel wrapped in brown paper",
  },
] as const

export const MEMORIAL_PRICE = `Each attempt costs ${attemptCredits} credits. The smallest pack is ${STARTER_PLAN.priceDisplay} for ${STARTER_PLAN.credits} credits. It's one payment, nothing renews, and unused credits don't expire.`

export const MEMORIAL_CARD_WORDS = [
  "In loving memory of [Name].",
  "Remembering [Name] this Christmas.",
  "Thinking of [Name], today and always.",
  "Keeping a place for [Name].",
  "Watching over us.",
  "Forever in our hearts and prayers.",
] as const

export const MEMORIAL_FAQS: FAQItem[] = [
  {
    question: "How do I add a deceased loved one to a Christmas family photo?",
    answer: "Upload your family's Christmas photo and one clear photo of them on their own, then tap where they should be or describe it in a few words. BringBack adds that one person and matches the light of the room. You can compare the result with your original before you download it.",
  },
  {
    question: "Can I do this for free?",
    answer: `No. BringBack has no free tier. Each attempt costs ${attemptCredits} credits, and the smallest pack is ${STARTER_PLAN.priceDisplay} for ${STARTER_PLAN.credits} credits, so it covers two attempts. There's no subscription.`,
  },
  {
    question: "Is this disrespectful?",
    answer: "It depends on the person and the family. Some people find comfort in a picture like this, and others don't want one. Both are fine.",
  },
  {
    question: "Will it look like them?",
    answer: "It may not. A clear photo helps, and very small or damaged photos are harder. Restoring the photo first can help. Compare their face closely with your original, and if it doesn't feel right, please don't use it.",
  },
  {
    question: "Can I use an old black-and-white photo of them?",
    answer: "Yes. They'll appear in colour to match your Christmas photo, and those colours are the AI's best guess. If the old photo is damaged, restore it first.",
  },
  {
    question: "Can I add more than one person?",
    answer: "One at a time. Download the first result, upload it as your family photo, and add the next person. Each attempt costs credits, and the picture works best with 8 people or fewer in total.",
  },
  {
    question: "Can I do it on my phone?",
    answer: "Yes. It works in your phone's browser, with no app to install.",
  },
  {
    question: "What can I give someone for their first Christmas without their mum or dad?",
    answer: "A restored photo of their parent, a framed family picture, a memorial ornament or a card with a personal note are all gentle choices. If you're making a picture that includes the person who died, it's kind to ask first.",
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
