"use client";

import React from "react";
import { Check, ArrowRight } from "lucide-react";
import Link from "next/link";
import { PRIMARY, SECONDARY, ArrowChip } from "@/components/site/plates";
import { usePathname } from "next/navigation";
import { PUBLIC_PLANS, FEATURE_CREDIT_COSTS, type PlanTier } from "@/lib/pricing";
import { CHRISTMAS_CTA_HREF } from "@/lib/christmas-family-photo";
import { DASHBOARD_CTA } from "@/lib/site-copy";
import { MAX_PORTRAIT_SUBJECTS as MAX_PEOPLE } from "@/lib/family-portrait/themes";
import { SECTION, COLUMN, BODY_GAP, SectionHead } from "./section-head";
import { ProofVideoLink } from "@/components/proof/proof-dialog";
import { PRIMARY_SM } from "@/components/site/plates";
import { PROOF_VIDEOS, type ProofToolId } from "@/lib/proof-videos";

/** The tool each marketing page sells, so a pack bought from that page lands buyers in it. */
const TOOL_BY_PAGE: Record<string, string> = {
  "/ai-christmas-family-photo": CHRISTMAS_CTA_HREF,
  "/ai-family-portrait": DASHBOARD_CTA.familyPortrait,
  "/add-person-to-photo": DASHBOARD_CTA.addPerson,
  "/features/add-deceased-loved-one-to-photo": DASHBOARD_CTA.addPerson,
  "/christmas-memorial-family-photo": DASHBOARD_CTA.addPerson,
  "/remove-person-from-photo": DASHBOARD_CTA.removePerson,
  "/ai-photo-animation": DASHBOARD_CTA.animate,
};

/** The real-run video each page's pricing offers, for the moment someone hesitates over the price. */
const PROOF_BY_PAGE: Record<string, ProofToolId> = {
  "/ai-christmas-family-photo": "family-portrait",
  "/ai-family-portrait": "family-portrait",
  "/add-person-to-photo": "add-person",
  "/features/add-deceased-loved-one-to-photo": "add-person",
  "/remove-person-from-photo": "remove-person",
  "/ai-photo-animation": "animate",
};

function buyHref(pathname: string | null, tier: PlanTier) {
  const tool = TOOL_BY_PAGE[pathname?.replace(/\/+$/, "") ?? ""] ?? DASHBOARD_CTA.restore;
  const destination = `${tool}${tool.includes("?") ? "&" : "?"}buyPlan=${tier}`;
  return `${DASHBOARD_CTA.login}?next=${encodeURIComponent(destination)}`;
}

export const Pricing: React.FC = () => {
  const pathname = usePathname();
  const starter = PUBLIC_PLANS[0];
  const pro = PUBLIC_PLANS[1];
  const family = PUBLIC_PLANS[2];
  const proof = PROOF_BY_PAGE[pathname?.replace(/\/+$/, "") ?? ""] ?? "restore";

  return (
    <section id="pricing" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          layout="center"
          eyebrow="Pricing"
          title={["Pay once.", "No monthly subscription."]}
          lead={`Restoring a photo costs ${FEATURE_CREDIT_COSTS.restore.credits} credit, a family portrait ${FEATURE_CREDIT_COSTS.familyPortrait.credits}, an animation ${FEATURE_CREDIT_COSTS.animate.credits}. Credits never expire.`}
        />

        {/* OA-Design 3-Column Pricing Grid (Example 4) */}
        <div className={`${BODY_GAP} grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 items-stretch`}>

          {/* 1. Starter Tier */}
          <article className="relative isolate flex flex-col overflow-hidden plate-corners border border-edge/[0.06] bg-surface-2 p-6 sm:p-7">
            <header className="flex items-baseline justify-between gap-3">
              <h3 className="tracking-[-0.02em] text-ink">{starter.name}</h3>
              <span className="rounded-full bg-surface px-2.5 py-0.5 text-[12px] font-medium text-ink-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                {starter.badge}
              </span>
            </header>

            <div className="mt-6">
              <p className="flex items-baseline gap-2">
                <span className="text-[44px] sm:text-[50px] font-medium leading-none tracking-[-0.045em] text-ink tabular-nums">
                  {starter.priceDisplay}
                </span>
                <span className="text-[14px] text-ink-6">one-time</span>
              </p>
              <p className="mt-2.5 text-[13px] leading-5 text-ink-7">
                {starter.description}
              </p>
            </div>

            <div className="my-6 h-px bg-edge/[0.06]" />

            <ul className="m-0 flex list-none flex-col gap-3 p-0 flex-grow">
              {starter.equivalents.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] text-ink">
                  <span className="mt-[1px] grid size-[18px] shrink-0 place-items-center rounded-full bg-primary text-white">
                    <Check size={11} strokeWidth={3} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
              <li className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] text-ink">
                <span className="mt-[1px] grid size-[18px] shrink-0 place-items-center rounded-full bg-primary text-white">
                  <Check size={11} strokeWidth={3} />
                </span>
                <span>High-resolution master downloads</span>
              </li>
              <li className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] text-ink-6">
                <span className="mt-[1px] grid size-[18px] shrink-0 place-items-center rounded-full bg-surface-3 text-ink-6">
                  <Check size={11} strokeWidth={3} />
                </span>
                <span>30-day money-back guarantee</span>
              </li>
            </ul>

            <div className="mt-auto pt-8">
              {/* White Raised Card Inset for Metric Details */}
              <div className="plate-corners-sm bg-surface p-4 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] mb-3">
                <p className="flex items-baseline justify-between gap-3 text-[13.5px]">
                  <span className="font-medium text-ink tabular-nums">{starter.credits} credits</span>
                  <span className="tabular-nums text-ink-6">${(4.99 / 4).toFixed(2)} each</span>
                </p>
                <div className="mt-3 flex gap-1" role="img" aria-label="4 credits in starter pack">
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                </div>
                <p className="mt-3 text-[13px] leading-snug text-ink-5">
                  Restores up to 4 photos. Credits never expire.
                </p>
              </div>

              <Link
                href={buyHref(pathname, "starter")}
                className={`${SECONDARY} w-full justify-center`}
              >
                <span>{starter.ctaLabel}</span>
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} />
              </Link>
            </div>
          </article>

          {/* 2. Value Pack (Featured / Most Popular Tier) */}
          <article className="relative isolate flex flex-col overflow-hidden plate-corners border-2 border-[#cd6928] bg-surface-2 p-6 sm:p-7 order-first lg:order-none">
            {/* Header */}
            <header className="flex items-baseline justify-between gap-3">
              <h3 className="tracking-[-0.02em] text-primary">{pro.name}</h3>
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[12px] font-medium text-primary">
                {pro.badge}
              </span>
            </header>

            <div className="mt-6">
              <p className="flex items-baseline gap-2">
                <span className="text-[44px] sm:text-[50px] font-medium leading-none tracking-[-0.045em] text-ink tabular-nums">
                  {pro.priceDisplay}
                </span>
                <span className="text-[14px] text-ink-6">one-time</span>
              </p>
              <p className="mt-2.5 text-[13px] leading-5 text-ink-7">
                {pro.description}
              </p>
            </div>

            <div className="my-6 h-px bg-edge/[0.06]" />

            <ul className="m-0 flex list-none flex-col gap-3 p-0 flex-grow">
              {pro.equivalents.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] text-ink">
                  <span className="mt-[1px] grid size-[18px] shrink-0 place-items-center rounded-full bg-primary text-white">
                    <Check size={11} strokeWidth={3} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
              <li className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] text-ink">
                <span className="mt-[1px] grid size-[18px] shrink-0 place-items-center rounded-full bg-primary text-white">
                  <Check size={11} strokeWidth={3} />
                </span>
                <span>Full animation &amp; reunion unlock</span>
              </li>
              <li className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] text-ink-6">
                <span className="mt-[1px] grid size-[18px] shrink-0 place-items-center rounded-full bg-surface-3 text-ink-6">
                  <Check size={11} strokeWidth={3} />
                </span>
                <span>30-day money-back guarantee</span>
              </li>
            </ul>

            <div className="mt-auto pt-8">
              {/* White Raised Card Inset */}
              <div className="plate-corners-sm bg-surface p-4 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] mb-3">
                <p className="flex items-baseline justify-between gap-3 text-[13.5px]">
                  <span className="font-medium text-ink tabular-nums">{pro.credits} credits</span>
                  <span className="tabular-nums text-ink-6">${(9.99 / 20).toFixed(2)} each</span>
                </p>
                <div className="mt-3 flex gap-1" role="img" aria-label="20 credits in value pack">
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                </div>
                <p className="mt-3 text-[13px] leading-snug text-ink-5">
                  Best value for photo restoration + realistic animation.
                </p>
              </div>

              {/* Standardized Primary Button */}
              <Link
                href={buyHref(pathname, "pro")}
                className={`${PRIMARY} w-full justify-between`}
              >
                <span>{pro.ctaLabel}</span>
                <ArrowChip />
              </Link>
            </div>
          </article>

          {/* 3. Family Pack Tier */}
          <article className="relative isolate flex flex-col overflow-hidden plate-corners border border-edge/[0.06] bg-surface-2 p-6 sm:p-7">
            <header className="flex items-baseline justify-between gap-3">
              <h3 className="tracking-[-0.02em] text-ink">{family.name}</h3>
              <span className="rounded-full bg-surface px-2.5 py-0.5 text-[12px] font-medium text-ink-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                {family.badge}
              </span>
            </header>

            <div className="mt-6">
              <p className="flex items-baseline gap-2">
                <span className="text-[44px] sm:text-[50px] font-medium leading-none tracking-[-0.045em] text-ink tabular-nums">
                  {family.priceDisplay}
                </span>
                <span className="text-[14px] text-ink-6">one-time</span>
              </p>
              <p className="mt-2.5 text-[13px] leading-5 text-ink-7">
                {family.description}
              </p>
            </div>

            <div className="my-6 h-px bg-edge/[0.06]" />

            <ul className="m-0 flex list-none flex-col gap-3 p-0 flex-grow">
              {family.equivalents.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] text-ink">
                  <span className="mt-[1px] grid size-[18px] shrink-0 place-items-center rounded-full bg-primary text-white">
                    <Check size={11} strokeWidth={3} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
              <li className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] text-ink">
                <span className="mt-[1px] grid size-[18px] shrink-0 place-items-center rounded-full bg-primary text-white">
                  <Check size={11} strokeWidth={3} />
                </span>
                <span>Lowest price per credit</span>
              </li>
              <li className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] text-ink-6">
                <span className="mt-[1px] grid size-[18px] shrink-0 place-items-center rounded-full bg-surface-3 text-ink-6">
                  <Check size={11} strokeWidth={3} />
                </span>
                <span>30-day money-back guarantee</span>
              </li>
            </ul>

            <div className="mt-auto pt-8">
              {/* White Raised Card Inset */}
              <div className="plate-corners-sm bg-surface p-4 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] mb-3">
                <p className="flex items-baseline justify-between gap-3 text-[13.5px]">
                  <span className="font-medium text-ink tabular-nums">{family.credits} credits</span>
                  <span className="tabular-nums text-ink-6">${(21.99 / 60).toFixed(2)} each</span>
                </p>
                <div className="mt-3 flex gap-1" role="img" aria-label="60 credits in family pack">
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                  <span className="h-1.5 flex-1 rounded-full bg-primary" />
                </div>
                <p className="mt-3 text-[13px] leading-snug text-ink-5">
                  Best value for whole albums and multi-person projects.
                </p>
              </div>

              <Link
                href={buyHref(pathname, "family")}
                className={`${SECONDARY} w-full justify-center`}
              >
                <span>{family.ctaLabel}</span>
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} />
              </Link>
            </div>
          </article>

        </div>

        <div className="mt-8 flex flex-col items-center gap-2 text-center sm:mt-10">
          <div className="text-[14.5px] text-ink-5">Not sure it will work on your photos? Watch it work first.</div>
          <ProofVideoLink
            tool={proof}
            placement="pricing"
            label={`See a real run: ${PROOF_VIDEOS[proof].title.toLowerCase()}`}
            action={
              <Link href={PROOF_VIDEOS[proof].href} className={PRIMARY_SM}>
                Try it on your photo
                <ArrowChip small />
              </Link>
            }
          />
        </div>

        <p className="mx-auto mt-6 max-w-2xl text-pretty text-center text-[14.5px] leading-[1.55] text-ink-5">
          <span className="font-medium text-ink">Before you buy:</span> family portraits and Add Person work for up to {MAX_PEOPLE} people in total. In bigger groups AI distorts faces, so they aren&apos;t a good fit for large group photos.
        </p>

        <div className="mt-3 text-center text-[14.5px] leading-[1.55] text-ink-6">
          30-day money-back guarantee · Credits never expire · No subscription
        </div>
      </div>
    </section>
  );
};
