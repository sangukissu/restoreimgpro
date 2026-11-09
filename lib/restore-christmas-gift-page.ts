/**
 * /restore-old-photo-christmas-gift: permanent seasonal page, never add a year.
 * Old Christmas photos live in a section here, not on a second URL. Never move
 * this under /restore/: that prefix redirects (see proxy.ts).
 *
 * Searches this page answers: restore an old photo for a Christmas gift, restored photo gift for
 * parents or grandparents, old photo gift ideas, last-minute Christmas gift from a photo.
 * Every photo on this page is an AI-made example, and the page says so.
 */
import { DASHBOARD_CTA } from "@/lib/site-copy"
import { FEATURE_CREDIT_COSTS, STARTER_PLAN } from "@/lib/pricing"
import type { FAQItem } from "@/lib/feature-faqs"

export const GIFT_PAGE_URL = "https://bringback.pro/restore-old-photo-christmas-gift"
export const GIFT_CTA_HREF = DASHBOARD_CTA.restore
export const GIFT_NOTE_PDF = "/christmas-gift-note.pdf"

const restoreCredits = FEATURE_CREDIT_COSTS.restore.credits
const colorizeCredits = FEATURE_CREDIT_COSTS.colorize.credits
const creditWord = restoreCredits === 1 ? "credit" : "credits"
const DIR = "/christmas-gift"

export const GIFT_HERO = {
  before: `${DIR}/hero-before.webp`,
  after: `${DIR}/hero-after.webp`,
  beforeAlt: "A cracked and yellowed 1950s photo of grandparents with their grown-up children",
  afterAlt: "The same family photo restored, with clean natural colour",
}

export const GIFT_ANSWER = `To give a restored photo at Christmas, photograph or scan the original, restore it with BringBack for ${restoreCredits} ${creditWord}, compare it with the original, then print and frame it or send the file. Packs start at ${STARTER_PLAN.priceDisplay} for ${STARTER_PLAN.credits} credits, paid once. AI restoration can change small details, so check every face before you wrap it. Nothing ships, so you aren't waiting on a delivery.`

export const GIFT_LATE_NOTE =
  "The post may have closed, but this doesn't need it. Restore the photo today, then print it at a local photo counter or send it to their phone."

/** True from 17 December to the end of the month, every year. */
export function isGiftPostClosed(now: Date): boolean {
  return now.getUTCMonth() === 11 && now.getUTCDate() >= 17
}

export const GIFT_STEPS = {
  find: {
    title: "Find the photo",
    text: "Look in albums, drawers and shoeboxes, or ask a relative to lend you one. Choose the picture with the fewest copies and the most feeling, even if it's in poor shape.",
    image: `${DIR}/couple-before.webp`,
    alt: "A torn sepia photograph of a young couple from the 1940s",
  },
  restore: {
    title: "Restore it and check every face",
    text: "Upload a scan or a phone photo. Tears, creases and fading are repaired in about a minute. Drag the line across each face to compare it with the original before you save it.",
    before: `${DIR}/couple-before.webp`,
    after: `${DIR}/couple-after.webp`,
    beforeAlt: "The torn photograph before restoration",
    afterAlt: "The same couple restored in natural colour",
  },
  give: {
    title: "Frame it and give it",
    text: "Print it at a photo counter and put it in a simple frame, or send the file to their phone. Add a line about where you found it.",
    image: `${DIR}/opening.webp`,
    alt: "An older woman on Christmas morning looking at a framed photo she has just unwrapped",
  },
}

export const GIFT_IDEAS = [
  {
    title: "For Mum and Dad: their wedding day",
    text: "A faded wedding portrait, restored for someone who still remembers the day. It's the gift most people think of first, and for good reason.",
    before: `${DIR}/wedding-before.webp`,
    after: `${DIR}/wedding-after.webp`,
    beforeAlt: "A creased black-and-white wedding photograph from the 1940s",
    afterAlt: "The same wedding photograph restored in colour",
  },
  {
    title: "For a grandparent: their own parents",
    text: "A picture of the people who raised them is often the one that means the most, and the one with the fewest copies. Ask what they remember about the day.",
    before: `${DIR}/porch-before.webp`,
    after: `${DIR}/porch-after.webp`,
    beforeAlt: "A badly faded and stained 1930s photo of a family on a porch",
    afterAlt: "The same family on the porch, restored in colour",
  },
  {
    title: "For a brother or sister: the photo you grew up with",
    text: "One restored picture from your childhood, and a copy for each of you. You can keep it black and white by switching on Preserve original colors.",
    before: `${DIR}/siblings-before.webp`,
    after: `${DIR}/siblings-after.webp`,
    beforeAlt: "A cracked black-and-white photo of a sister and brother on a garden step",
    afterAlt: "The same photo repaired and kept in black and white",
  },
  {
    title: "For someone who served",
    text: "A photo from their service years or of the person who waited at home. Old prints from that time have often been through damp attics and several house moves.",
    before: `${DIR}/service-before.webp`,
    after: `${DIR}/service-after.webp`,
    beforeAlt: "A water-stained 1950s photo of a young soldier and a woman at a railway station",
    afterAlt: "The same couple at the station, restored in colour",
  },
] as const

export const GIFT_OLD_CHRISTMAS = {
  before: `${DIR}/xmas-before.webp`,
  after: `${DIR}/xmas-after.webp`,
  beforeAlt: "A faded 1970s Christmas morning photo with a strong pink colour cast",
  afterAlt: "The same Christmas morning with the reds and greens of the tree restored",
  points: [
    {
      title: "Faded trees and pink prints",
      text: "Colour prints from the 1960s and 70s lose their cyan and yellow dyes first, so a green tree can turn orange or pink. Restoring brings back believable colour and clears the marks.",
    },
    {
      title: "Instant-camera colour",
      text: "Instant photos shift in colour and soften over time. If you like that look, keep it: switch on Preserve original colors and only the damage is repaired.",
    },
  ],
}

export const GIFT_PHONE_STEPS = [
  {
    title: "Lay the print flat",
    text: "Take it out of the frame or album if you safely can, and put it on a plain table. Don't press on a print that's already cracking.",
    image: `${DIR}/flat.webp`,
    alt: "Hands smoothing an old family photo flat on a wooden table beside a shoebox",
  },
  {
    title: "Use even daylight",
    text: "Stand near a window with no direct sun, and turn the flash off so it doesn't leave a glare on the surface.",
    image: `${DIR}/window.webp`,
    alt: "An old photograph on a table next to a bright window",
  },
  {
    title: "Hold the phone straight above it",
    text: "Keep it level with the print so the edges look straight on your screen, then tap to focus on a face.",
    image: `${DIR}/phone.webp`,
    alt: "Hands holding a phone level above an old print to photograph it",
  },
] as const

export const GIFT_COLORIZE = {
  before: `${DIR}/baking-before.webp`,
  after: `${DIR}/baking-after.webp`,
  beforeAlt: "A black-and-white 1950s photo of a grandmother and little girl baking",
  afterAlt: "The same photo in natural colour",
  line: `Colorizing is ${colorizeCredits} ${colorizeCredits === 1 ? "credit" : "credits"}, and the colours are the AI's best guess. If someone remembers the real colour of a dress or a room, ask them, and if you only want the damage repaired, keep the photo as it is.`,
}

export const GIFT_FRAME = {
  title: "Print it and frame it",
  text: "Print at home or at a photo counter, and look at the printer's preview before you order. Black frames suit black and white, and wood suits warm old colour. Keep the original somewhere dry and give them the copy.",
  image: `${DIR}/wrap.webp`,
  alt: "A framed restored portrait on brown wrapping paper with string and a blank note card",
}

export const GIFT_NOTE_TEXT = "I found this photo and had it restored for you. Merry Christmas, with love from [Name]."

export const GIFT_LATE = {
  title: ["Left it late?", "This gift doesn't need the post."] as const,
  text: "A restored photo takes about a minute to make and arrives as a file, so it works on Christmas Eve. Print it at a same-day photo counter, or send it straight to their phone with a message.",
}

export const GIFT_COST = `Restoring one photo costs ${restoreCredits} ${creditWord}, so the ${STARTER_PLAN.priceDisplay} pack restores ${STARTER_PLAN.credits} photos. One payment, nothing renews, and credits don't expire.`

export const GIFT_FAQS: FAQItem[] = [
  {
    question: "What's a good Christmas gift from an old family photo?",
    answer: "A restored print in a simple frame is the classic choice, especially a wedding day, a childhood picture or a photo of their own parents. You can also make copies for each sibling, or put the restored picture on a card.",
  },
  {
    question: "How much does it cost to restore a photo as a gift?",
    answer: `${restoreCredits === 1 ? "One credit" : `${restoreCredits} credits`} per photo. The smallest pack is ${STARTER_PLAN.priceDisplay} for ${STARTER_PLAN.credits} credits, paid once with no subscription. Printing and framing are separate, wherever you choose to have them done.`,
  },
  {
    question: "Is a phone photo of the print good enough?",
    answer: "Often, if the light is even and the photo is flat. A scan is better for very small prints.",
  },
  {
    question: "Will it change their faces?",
    answer: "It can, especially on very damaged or tiny originals. Compare the result carefully, and keep your original. If someone doesn't look like themselves, try a clearer copy or give the original instead.",
  },
  {
    question: "Can I add colour?",
    answer: `Yes. Colorizing is ${colorizeCredits} ${colorizeCredits === 1 ? "credit" : "credits"}, and the colours are the AI's best guess.`,
  },
  {
    question: "Can I keep it black and white?",
    answer: "Yes. Switch on Preserve original colors before you restore it, and only the damage is repaired.",
  },
  {
    question: "Do you print and ship?",
    answer: "No. You get a digital file and print it wherever you like.",
  },
  {
    question: "Is it too late to do this for Christmas?",
    answer: "No. Nothing ships from us, so you can restore a photo on Christmas Eve and print it at a local photo counter or send it to their phone.",
  },
  {
    question: "Can I restore several photos at once?",
    answer: "Yes. You can add up to five photos at a time, and each one uses its own credit.",
  },
  {
    question: "Do credits expire?",
    answer: "No, your credits stay on your account.",
  },
]
