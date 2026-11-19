"use client";

import React from "react";
import { FAQ } from "@/components/landing/FAQ";
import { PRIVACY_COPY } from "@/lib/site-copy";

const faqs = [
  {
    question: "Will it look weird or create the 'uncanny valley' effect?",
    answer:
      "AI motion can sometimes change eyes, teeth, face shape, or expression. Choosing a subtle preset and a clear source photo usually reduces those changes, but you should always preview the face closely before sharing the video.",
  },
  {
    question: "What file types and image quality work best for AI photo animation?",
    answer:
      "You can upload JPG, PNG, and WEBP photos. Clear portraits with visible facial details produce the most realistic animations. If your image is blurry, torn, or faded, run it through restoration first to improve facial landmarks before animation.",
  },
  {
    question: "Which animation styles can I choose from?",
    answer:
      "You can choose from Gentle Smile, Smile + Wave, Subtle Blink + Head Tilt, Smile + Look Around, Warm Gaze, Soft Nod, Peaceful Presence, Loving Recognition, and Gentle Talking. Each style is designed for subtle, respectful, natural movement.",
  },
  {
    question: "Can I animate a photo with multiple people in it?",
    answer:
      "You can upload a group photo, but the result is less predictable than a portrait with one clear primary face. People may move differently or facial details may change, so review every visible person in the generated clip.",
  },
  {
    question: "What happens to my photos after I upload them? Is my data used for AI training?",
    answer:
      PRIVACY_COPY.faq,
  },
  {
    question: "Can I animate low-quality, blurry, or very old photos?",
    answer:
      "The model needs visible facial features to guide movement. If scratches, blur, fading, or a very small face obscure those features, restore or crop the image first. Restoration can provide a clearer reference, but it cannot guarantee an exact animation.",
  },
  {
    question: "Can I choose which person in a group photo gets animated?",
    answer:
      "Currently, our AI automatically detects the most suitable face for animation in a photo. We recommend cropping the photo to focus on the individual you'd like to animate before uploading to ensure the best result.",
  },
  {
    question: "Can I use the animated videos for commercial purposes?",
    answer:
      "BringBack's standard Terms cover personal, non-commercial use unless otherwise agreed. Only upload photos you own or have permission to use, and contact support before using an animation commercially.",
  },
  {
    question: "How many credits does animation cost?",
    answer:
      "Each animation uses 10 credits. The Restoration Starter pack ($4.99 / 4 credits) is not enough for animation. Use the Value Pack ($9.99 / 20 credits) or Family Pack ($24.99 / 60 credits).",
  },
  {
    question: "What's the difference between your service and free animation apps?",
    answer:
      "BringBack offers nine selectable motion presets, pay-once credits, and a My Media account where generated videos remain available while you use your account. Compare output quality, pricing, and each provider's privacy policy before choosing a tool.",
  },
  {
    question: "Will the animation add sound to my photo?",
    answer:
      "No. Photo Animation creates a silent five-second video. The Gentle Talking preset adds speech-like facial movement but does not generate or recreate a voice.",
  },
];

export default function AIAnimationFAQ() {
  return (
    <FAQ
      items={faqs}
      title={<>Common questions about <span className="text-ink-6">photo animation.</span></>}
      subtitle="Here are the real questions people ask about bringing their photos to life."
    />
  );
}
