/**
 * /restore-old-photo-christmas-gift: permanent seasonal page, never add a year.
 * Old Christmas photos live in a section here, not on a second URL. Never move
 * this under /restore/: that prefix redirects (see proxy.ts).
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

export const GIFT_ANSWER = `To give a restored photo at Christmas, scan or photograph the original, restore it with BringBack for ${restoreCredits} ${creditWord}, compare it with the original, then print and frame it or send the file. Packs start at ${STARTER_PLAN.priceDisplay} for ${STARTER_PLAN.credits} credits, paid once. AI restoration can change small details, so check every face before you wrap it. Nothing ships, so you are not waiting on a delivery.`

export const GIFT_LATE_NOTE =
  "The post may have closed, but this doesn't need it. Restore the photo today, then print it at a local photo counter or send it to their phone."

/** True from 17 December to the end of the month, every year. */
export function isGiftPostClosed(now: Date): boolean {
  return now.getUTCMonth() === 11 && now.getUTCDate() >= 17
}

export const GIFT_PHOTO_IDEAS = [
  {
    title: "Their own parents",
    text: "A picture of the people who raised them is often the one that means the most, and the one with the fewest copies.",
  },
  {
    title: "A wedding day",
    text: "A faded wedding portrait, restored in time for someone who still remembers the day.",
  },
  {
    title: "A tiny photo from a wallet",
    text: "Small, creased and carried for years. Very small faces are the hardest, so check this one closely.",
  },
  {
    title: "A childhood Christmas morning",
    text: "Pyjamas, wrapping paper and a tree they had forgotten about.",
  },
] as const

export const GIFT_OLD_CHRISTMAS = [
  {
    title: "A faded tree",
    text: "Old prints lose their reds and greens first, so a tree can turn orange or pale. Restoring can clean up the fading and damage.",
  },
  {
    title: "Polaroid colour",
    text: "Instant photos shift in colour and soften over time. If you like that look, keep it: leave the colours alone and only repair the damage.",
  },
] as const

export const GIFT_PHONE_STEPS = [
  {
    title: "Lay the print flat",
    text: "Take it out of the frame or album if you safely can, and put it on a plain table.",
  },
  {
    title: "Use even daylight",
    text: "Stand near a window with no direct sun, and turn the flash off so it doesn't leave a glare.",
  },
  {
    title: "Hold the phone straight above it",
    text: "Keep it level with the print, and tap the screen to focus on a face.",
  },
] as const

export const GIFT_FINISHING = [
  {
    title: "Check the faces",
    text: "Compare every face with the original, and keep the original safe. If someone doesn't look like themselves, try a clearer copy or give the original instead.",
  },
  {
    title: "Print and frame it",
    text: "Print it at home or at a photo counter, or send the file to their phone. Look at the printer's preview before you order.",
  },
] as const

export const GIFT_NOTE_TEXT = "I found this photo and had it restored for you. Merry Christmas, with love from [Name]."

export const GIFT_COLORIZE_LINE = `Colorizing is ${colorizeCredits} ${colorizeCredits === 1 ? "credit" : "credits"}, and the colours are the AI's best guess. If you only want the damage repaired, keep the photo as it is.`

export const GIFT_FAQS: FAQItem[] = [
  {
    question: "Is a phone photo of the print good enough?",
    answer: "Often, if the light is even and the photo is flat.",
  },
  {
    question: "Will it change their faces?",
    answer: "It can, especially on very damaged or tiny originals. Compare the result carefully, and keep your original.",
  },
  {
    question: "Can I add colour?",
    answer: `Yes. Colorizing is ${colorizeCredits} ${colorizeCredits === 1 ? "credit" : "credits"}, and the colours are the AI's best guess.`,
  },
  {
    question: "Do you print and ship?",
    answer: "No. You get a digital file and print it wherever you like.",
  },
  {
    question: "Do credits expire?",
    answer: "No, your credits stay on your account.",
  },
]
