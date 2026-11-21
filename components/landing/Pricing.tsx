"use client";

import React, { useEffect, useState } from "react";
import { Check, ArrowRight } from "lucide-react";
import Link from "next/link";
import { PRIMARY, SECONDARY, ArrowChip } from "@/components/site/plates";
import { usePathname } from "next/navigation";
import {
  CHRISTMAS_PACK_ENDS_AT,
  CHRISTMAS_PACK_ENDS_LABEL,
  FEATURE_CREDIT_COSTS,
  isChristmasPackOnSale,
  plansOnSale,
  pricePerAnimation,
  pricePerCredit,
  pricePerPortrait,
  type PlanTier,
  type PublicPlan,
} from "@/lib/pricing";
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
  "/app/back-to-life-photo-app": DASHBOARD_CTA.animate,
  "/features/animate-deceased-loved-one-photo": DASHBOARD_CTA.animate,
};

/** The real-run video each page's pricing offers, for the moment someone hesitates over the price. */
const PROOF_BY_PAGE: Record<string, ProofToolId> = {
  "/ai-christmas-family-photo": "family-portrait",
  "/ai-family-portrait": "family-portrait",
  "/add-person-to-photo": "add-person",
  "/features/add-deceased-loved-one-to-photo": "add-person",
  "/remove-person-from-photo": "remove-person",
  "/ai-photo-animation": "animate",
  "/app/back-to-life-photo-app": "animate",
  "/features/animate-deceased-loved-one-photo": "animate",
};

function buyHref(pathname: string | null, tier: PlanTier) {
  const tool = TOOL_BY_PAGE[pathname?.replace(/\/+$/, "") ?? ""] ?? DASHBOARD_CTA.restore;
  const destination = `${tool}${tool.includes("?") ? "&" : "?"}buyPlan=${tier}`;
  return `${DASHBOARD_CTA.login}?next=${encodeURIComponent(destination)}`;
}

/** Each card's extra lines and footnote, kept true for whichever packs are on sale. */
function cardExtras(plan: PublicPlan, christmasOnSale: boolean): { extra: string; note: string; bars: number } {
  switch (plan.tier) {
    case "starter":
      return { extra: "High-resolution master downloads", note: "Restores up to 4 photos. Credits never expire.", bars: 4 };
    case "pro":
      return { extra: "Full animation & reunion unlock", note: "Room for photo restoration plus an animation.", bars: 8 };
    case "family":
      return {
        extra: christmasOnSale ? "Full animation & reunion unlock" : "Lowest price per credit",
        note: "For whole albums and multi-person projects.",
        bars: 10,
      };
    case "christmas":
      return { extra: "Lowest price per credit", note: `On sale until ${CHRISTMAS_PACK_ENDS_LABEL}, then it's gone.`, bars: 12 };
  }
}

/** Time left until the Christmas Pack's real end date. Shown only after mount, so the server and browser agree. */
function ChristmasCountdown() {
  const [left, setLeft] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => {
      const ms = Date.parse(CHRISTMAS_PACK_ENDS_AT) - Date.now();
      if (ms <= 0) return setLeft(null);
      const minutes = Math.floor(ms / 60_000);
      const days = Math.floor(minutes / 1440);
      const hours = Math.floor((minutes % 1440) / 60);
      setLeft(days >= 2 ? `${days} days left` : `${days * 24 + hours} h ${minutes % 60} min left`);
    };
    tick();
    const timer = setInterval(tick, 30_000);
    return () => clearInterval(timer);
  }, []);
  if (!left) return null;
  return (
    <span className="mt-2 block text-[13px] font-medium tabular-nums text-primary" aria-live="off">
      {left}
    </span>
  );
}

function PlanCard({
  plan,
  featured,
  christmasOnSale,
  href,
  animationFocus,
}: {
  plan: PublicPlan;
  featured: boolean;
  christmasOnSale: boolean;
  href: string;
  animationFocus: boolean;
}) {
  const { extra, note, bars } = cardExtras(plan, christmasOnSale);
  const animationCount = Math.floor(plan.credits / FEATURE_CREDIT_COSTS.animate.credits);
  return (
    <article
      className={`relative isolate flex flex-col overflow-hidden plate-corners bg-surface-2 p-6 sm:p-7 ${
        featured ? "order-first border-2 border-[#cd6928] xl:order-none" : "border border-edge/[0.06]"
      }`}
    >
      <header className="flex items-baseline justify-between gap-3">
        <h3 className={`tracking-[-0.02em] ${featured ? "text-primary" : "text-ink"}`}>{plan.name}</h3>
        <span
          className={
            featured
              ? "shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-[12px] font-medium text-primary"
              : "shrink-0 rounded-full bg-surface px-2.5 py-0.5 text-[12px] font-medium text-ink-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]"
          }
        >
          {animationFocus && plan.includesAnimation && !featured && plan.tier === "pro"
            ? `Up to ${animationCount} animations`
            : plan.badge}
        </span>
      </header>

      <div className="mt-6">
        <p className="flex items-baseline gap-2">
          <span className="text-[44px] sm:text-[50px] font-medium leading-none tracking-[-0.045em] text-ink tabular-nums">
            {plan.priceDisplay}
          </span>
          <span className="text-[14px] text-ink-6">one-time</span>
        </p>
        <p className="mt-2.5 text-[13px] leading-5 text-ink-7">{plan.description}</p>
      </div>

      <div className="my-6 h-px bg-edge/[0.06]" />

      <ul className="m-0 flex list-none flex-col gap-3 p-0 flex-grow">
        {[...plan.equivalents, extra].map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] text-ink">
            <span className="mt-[1px] grid size-[18px] shrink-0 place-items-center rounded-full bg-primary text-white">
              <Check size={11} strokeWidth={3} />
            </span>
            <span>{item}</span>
          </li>
        ))}
        <li className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] text-ink-6">
          <span className="mt-[1px] grid size-[18px] shrink-0 place-items-center rounded-full bg-surface-3 text-ink-6">
            <Check size={11} strokeWidth={3} />
          </span>
          <span>30-day money-back guarantee</span>
        </li>
      </ul>

      <div className="mt-auto pt-8">
        <div className="plate-corners-sm bg-surface p-4 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] mb-3">
          <p className="flex items-baseline justify-between gap-3 text-[13.5px]">
            <span className="font-medium text-ink tabular-nums">{plan.credits} credits</span>
            <span className="tabular-nums text-ink-6">{pricePerCredit(plan.priceUsd, plan.credits)} each</span>
          </p>
          <div className="mt-3 flex gap-1" role="img" aria-label={`${plan.credits} credits in ${plan.name}`}>
            {Array.from({ length: bars }, (_, i) => (
              <span key={i} className="h-1.5 flex-1 rounded-full bg-primary" />
            ))}
          </div>
          {animationFocus ? (
            <p className="mt-3 text-[13px] leading-snug text-ink">
              {plan.includesAnimation ? (
                <>
                  <span className="font-medium tabular-nums">{pricePerAnimation(plan.priceUsd, plan.credits)}</span>
                  <span className="text-ink-5"> an animation · up to {animationCount} clips</span>
                </>
              ) : (
                <span className="text-ink-6">Restores &amp; portraits only · does not cover 10-credit animation</span>
              )}
            </p>
          ) : (
            <p className="mt-3 text-[13px] leading-snug text-ink">
              <span className="font-medium tabular-nums">{pricePerPortrait(plan.priceUsd, plan.credits)}</span>
              <span className="text-ink-5"> a family portrait</span>
            </p>
          )}
          <p className="mt-1 text-[13px] leading-snug text-ink-5">{note}</p>
          {plan.tier === "christmas" ? <ChristmasCountdown /> : null}
        </div>

        <Link href={href} className={featured ? `${PRIMARY} w-full justify-between` : `${SECONDARY} w-full justify-center`}>
          <span>{plan.ctaLabel}</span>
          {featured ? (
            <ArrowChip />
          ) : (
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} />
          )}
        </Link>
      </div>
    </article>
  );
}

export const Pricing: React.FC<{ focus?: "default" | "animation" }> = ({ focus = "default" }) => {
  const pathname = usePathname();
  const christmasOnSale = isChristmasPackOnSale();
  const plans = plansOnSale();
  const normalizedPath = pathname?.replace(/\/+$/, "") ?? "";
  const animationFocus =
    focus === "animation" ||
    normalizedPath === "/ai-photo-animation" ||
    normalizedPath === "/app/back-to-life-photo-app" ||
    normalizedPath === "/features/animate-deceased-loved-one-photo";
  // The Christmas Pack leads while it is on sale; otherwise the Value Pack, as before.
  const featuredTier: PlanTier = christmasOnSale ? "christmas" : "pro";
  const proof = PROOF_BY_PAGE[normalizedPath] ?? "restore";

  return (
    <section id="pricing" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          layout="center"
          eyebrow="Pricing"
          title={["Pay once.", "No monthly subscription."]}
          lead={
            animationFocus
              ? `Each five-second photo animation uses ${FEATURE_CREDIT_COSTS.animate.credits} credits (restoring a damaged print first is ${FEATURE_CREDIT_COSTS.restore.credits} credit). ${christmasOnSale ? "Value, Family, and Christmas packs" : "Value and Family packs"} cover animation—credits never expire.`
              : `Restoring a photo costs ${FEATURE_CREDIT_COSTS.restore.credits} credit, a family portrait ${FEATURE_CREDIT_COSTS.familyPortrait.credits}, an animation ${FEATURE_CREDIT_COSTS.animate.credits}. Credits never expire.`
          }
        />

        <div
          className={`${BODY_GAP} grid grid-cols-1 gap-3 sm:gap-4 items-stretch ${
            plans.length > 3 ? "md:grid-cols-2 xl:grid-cols-4" : "lg:grid-cols-3"
          }`}
        >
          {plans.map((plan) => (
            <PlanCard
              key={plan.tier}
              plan={plan}
              featured={plan.tier === featuredTier}
              christmasOnSale={christmasOnSale}
              href={buyHref(pathname, plan.tier)}
              animationFocus={animationFocus}
            />
          ))}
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
          {animationFocus ? (
            <>
              <span className="font-medium text-ink">Before you buy:</span> each animation uses{" "}
              <span className="tabular-nums">{FEATURE_CREDIT_COSTS.animate.credits}</span> credits, so the 4-credit
              Restoration Starter pack cannot fund an animation alone. Choose Value Pack ($9.99 / 2 animations) or
              higher.
            </>
          ) : (
            <>
              <span className="font-medium text-ink">Before you buy:</span> family portraits and Add Person work for up to {MAX_PEOPLE} people in total. In bigger groups AI distorts faces, so they aren&apos;t a good fit for large group photos.
            </>
          )}
        </p>

        <div className="mt-3 text-center text-[14.5px] leading-[1.55] text-ink-6">
          30-day money-back guarantee · Credits never expire · No subscription
        </div>
      </div>
    </section>
  );
};
