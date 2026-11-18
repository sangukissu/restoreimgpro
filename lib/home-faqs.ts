import { FEATURE_CREDIT_COSTS, PUBLIC_PLANS } from "@/lib/pricing"

const [starter, value, family] = PUBLIC_PLANS;
const c = FEATURE_CREDIT_COSTS;

/**
 * Homepage questions, shown by components/landing/FAQ.tsx and published as FAQPage
 * data by app/page.tsx. A plain module (not "use client") so the server page can read it.
 */
export const HOME_FAQS: { question: string; answer: string }[] = [
  {
    question: "How does AI photo restoration work?",
    answer:
      "You upload a scan or a phone photo of the print. BringBack finds tears, cracks, stains, fading and blur, repairs them and sharpens faces while keeping the person's features. Natural colour is added unless you switch on Preserve original colors. The result opens beside the original so you can compare before you download.",
  },
  {
    question: "What types of photo damage can BringBack fix?",
    answer:
      "Tears and missing pieces, cracks, scratches, dust, water stains, mould spots, fading, yellowing, blur, and dark or washed-out exposures. The more of a face that survives in the print, the closer the result stays to the real person.",
  },
  {
    question: "Will the restored face still look like them?",
    answer:
      "Where a face is clearly visible, it is kept close to the original. Where it is torn away or badly blurred, detail has to be rebuilt and may not match exactly. Drag the comparison line across each face and download only when you are happy with it.",
  },
  {
    question: "Which animation styles are available?",
    answer:
      "Nine: Gentle Smile, Smile + Wave, Soft Nod, Subtle Blink + Head Tilt, Smile + Look Around, Warm Gaze, Peaceful Presence, Loving Recognition and Gentle Talking. Clips are silent and a few seconds long. Gentle Talking moves the mouth but does not create a voice.",
  },
  {
    question: "How much do restoration and animation cost?",
    answer: `${starter.name} is ${starter.priceDisplay} for ${starter.credits} credits, ${value.name} is ${value.priceDisplay} for ${value.credits} credits, and ${family.name} is ${family.priceDisplay} for ${family.credits} credits. Restoring or colorizing a photo costs ${c.restore.credits} credit, a family portrait or adding or removing a person ${c.familyPortrait.credits} and an animation ${c.animate.credits}. Credits never expire and there is no subscription.`,
  },
  {
    question: "What files can I upload?",
    answer:
      "JPG, PNG and WebP files up to 10 MB each, and up to five photos at once for restoration. A scan gives the best result; a flat, evenly lit phone photo of the print also works. Restored photos download as full-resolution PNG files.",
  },
  {
    question: "How long does it take?",
    answer:
      "Most restorations finish in about a minute. Animations take longer and keep rendering if you leave the page; finished results appear in My Media.",
  },
  {
    question: "Are my photos kept private?",
    answer:
      "Photos are processed only for the tool you choose. Results stay in My Media while you use your account, and the photos you upload are deleted after 30 days. Your family photos are not used to train general-purpose AI models.",
  },
  {
    question: "Can I get a refund?",
    answer:
      "Yes. Credit packs come with a 30-day money-back guarantee. If a restoration fails, the credit for that photo is returned to your account automatically.",
  },
];
