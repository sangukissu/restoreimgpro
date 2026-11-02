"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { SECTION, COLUMN, BODY_GAP } from "./section-head";
import { HOME_FAQS } from "@/lib/home-faqs";

export interface FAQItem {
  question: string;
  answer: string | string[] | React.ReactNode;
}

const AccordionItem: React.FC<{
  item: FAQItem;
  id: string;
  isOpen: boolean;
  toggle: () => void;
}> = ({ item, id, isOpen, toggle }) => {
  return (
    <div className="plate-corners bg-surface-2">
      <h3 className="m-0">
        <button
          type="button"
          id={`${id}-q`}
          aria-expanded={isOpen}
          aria-controls={`${id}-a`}
          onClick={toggle}
          className="flex w-full items-center justify-between gap-4 rounded-[inherit] px-5 py-5 text-left text-[16px] font-medium tracking-[-0.015em] text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35 sm:px-6 sm:text-[17px]"
        >
          {item.question}
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-ink-5 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]"
          >
            <Plus
              size={14}
              strokeWidth={2.25}
              className={`transition-transform duration-200 motion-reduce:transition-none ${isOpen ? "rotate-45" : ""}`}
            />
          </span>
        </button>
      </h3>

      <div
        id={`${id}-a`}
        role="region"
        aria-labelledby={`${id}-q`}
        className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          {Array.isArray(item.answer) ? (
            <ul className="m-0 max-w-3xl list-disc space-y-1.5 px-5 pb-6 pl-10 text-[15px] leading-[1.6] text-ink-5 sm:px-6 sm:pl-11">
              {item.answer.map((bullet, idx) => (
                <li key={idx}>{bullet}</li>
              ))}
            </ul>
          ) : (
            <div className="max-w-3xl px-5 pb-6 text-[15px] leading-[1.6] text-ink-5 sm:px-6">{item.answer}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export interface FAQProps {
  items?: FAQItem[];
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: string;
  id?: string;
}

/* Same head as every other section: a quiet eyebrow, a two-tone heading, a lead, centred. */
export const FAQ: React.FC<FAQProps> = ({
  items = HOME_FAQS,
  title = (
    <>
      Questions families ask <span className="text-ink-6">before they start.</span>
    </>
  ),
  subtitle = "Restoration, animation, privacy and pricing, answered plainly.",
  badge = "FAQ",
  id = "faqs",
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id={id} className={SECTION}>
      <div className={COLUMN}>
        <div className="text-center">
          <div className="mx-auto max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-3 px-3 py-1 text-xs font-medium text-ink-muted mb-6">
              <span className="text-primary">//</span> {badge} <span className="text-primary">//</span>
            </div>
            <h2 className="text-balance text-ink">{title}</h2>
          </div>
          {subtitle ? (
            <div className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">{subtitle}</div>
          ) : null}
        </div>

        <div className={`${BODY_GAP} mx-auto flex max-w-[860px] flex-col gap-2.5`}>
          {items.map((faq, index) => (
            <AccordionItem
              key={index}
              id={`${id}-${index}`}
              item={faq}
              isOpen={openIndex === index}
              toggle={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
