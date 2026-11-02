
"use client";

import React from 'react';
import { FAQ as HomeFAQ } from "@/components/landing/FAQ";
import { LIMITATIONS_COPY, PRIVACY_COPY } from '@/lib/site-copy';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: "Can AI restore photos with water damage or mold stains?",
    answer: "BringBack can reduce some water marks, ink stains, and mold spots when enough surrounding detail remains. Opaque damage may hide information that cannot be recovered, so the model may reconstruct a plausible replacement that should be compared with the original."
  },
  {
    question: "My old photos are very blurry. Can you sharpen faces?",
    answer: "The tool can add definition to a soft face, but strong blur or a very small face gives it less reliable information. Reconstructed eyes, teeth, skin texture, and other details may differ from the person you remember."
  },
  {
    question: "How do I repair a torn photo or one with scratches and creases?",
    answer: "Scan torn pieces flat and as close to their original alignment as possible. The model uses surrounding shapes and texture to reduce cracks and fill gaps, but large missing areas may need a manual restoration specialist."
  },
  {
    question: "Can I restore a photo and colorize it at the same time?",
    answer: "Yes. Choose restore and colorize when you want damage repair plus interpreted color, or choose restore-only to retain black-and-white, sepia, or the source photo's existing color treatment."
  },
  {
    question: "Is it safe to upload my private family photos?",
    answer: PRIVACY_COPY.faq
  },
  {
    question: "Can I restore without colorizing?",
    answer: "Yes. Use restore-only to keep the original black-and-white, sepia, or color character. Colorize only when you explicitly want color — AI color is an interpretation, not historical proof of original dyes."
  },
  {
    question: "Will AI change the face of someone I remember?",
    answer: LIMITATIONS_COPY.faces
  },
  {
    question: "How much does one restoration cost?",
    answer: "One restoration uses 1 credit. The Restoration Starter pack is $4.99 for 4 credits. Credits never expire. Failed generations that the system can detect may be refunded automatically."
  },
  {
    question: "What is the best way to scan old photos?",
    answer: "A flat scan or a well-lit phone scan on a dark surface works well. Avoid glare from glass frames when you can. Higher detail helps, but we do not require a specific DPI claim — upload the clearest file you have."
  },
  {
    question: "Will the restored photo be good enough to print?",
    answer: "Many restorations print well at common sizes (for example 4×6 or 5×7). Output quality depends on the input resolution and damage. Check the downloaded pixel dimensions before ordering large prints."
  },
  {
    question: "Can I animate my photo after restoring it?",
    answer: "Yes. Restoring first usually improves faces for animation. Animation costs 10 credits (not covered by the 4-credit Starter pack alone)."
  }
];

export const FAQ: React.FC = () => (
  <HomeFAQ
    items={FAQS}
    title={<>Questions about restoring <span className="text-ink-6">your family photos.</span></>}
    subtitle="Everything you need to know about AI photo restoration and how BringBack works."
  />
);
