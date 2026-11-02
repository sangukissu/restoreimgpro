import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Vertical rhythm every homepage section shares, so the white gaps read as one page. */
export const SECTION = "w-full scroll-mt-24 py-16 sm:py-24";

/** The column every section lines up to. */
export const COLUMN = "mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8";

type SectionHeadProps = {
  eyebrow?: string;
  title: readonly [string, string];
  lead?: React.ReactNode;
  /** "split": heading left, lead right. "center": stacked and centred. "stack": stacked, left. */
  layout?: "split" | "center" | "stack";
  action?: React.ReactNode;
  className?: string;
  as?: "h1" | "h2";
};

/* Note: globals.css styles bare h1/h2/h3/p outside any layer, so those rules beat
   Tailwind utilities. Text that needs its own size or colour uses a div. */

/**
 * One heading voice for the homepage: a quiet sentence-case eyebrow, a two-tone
 * title, an optional lead. Layout varies per section so neighbours differ.
 */
export function SectionHead({
  eyebrow,
  title,
  lead,
  layout = "center",
  action,
  className,
  as: Heading = "h2",
}: SectionHeadProps) {
  const words = title[0].trim().split(/\s+/)
  const visibleTitle = !title[1] && words.length > 3
    ? ([words.slice(0, -2).join(" "), words.slice(-2).join(" ")] as const)
    : title
  const heading = (
    <div className={cn(layout === "center" && "mx-auto max-w-2xl")}>
      {eyebrow ? (
        <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-3 px-3 py-1 text-xs font-medium text-ink-muted mb-6">
          <span className="text-primary">//</span> {eyebrow} <span className="text-primary">//</span>
        </div>
      ) : null}
      <Heading className="text-balance text-ink">
        {visibleTitle[0]} <span className="text-ink-6">{visibleTitle[1]}</span>
      </Heading>
    </div>
  );

  if (layout === "split") {
    return (
      <div className={cn("grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-10", className)}>
        <div className="lg:col-span-7">{heading}</div>
        {lead || action ? (
          <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:pb-1">
            {lead ? <div className="max-w-md text-pretty text-[16px] leading-[1.6] text-ink-5">{lead}</div> : null}
            {action}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cn(layout === "center" ? "text-center" : "", className)}>
      {heading}
      {lead ? (
        <div
          className={cn(
            "mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5",
            layout === "center" && "mx-auto"
          )}
        >
          {lead}
        </div>
      ) : null}
      {action ? <div className={cn("mt-6", layout === "center" && "flex justify-center")}>{action}</div> : null}
    </div>
  );
}

/** Quiet text link with a sliding arrow, for "read the guide" style exits. */
export function QuietLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-1.5 rounded-full text-[15px] font-medium text-ink outline-none transition-colors hover:text-ink-3 focus-visible:ring-[3px] focus-visible:ring-primary/35",
        className
      )}
    >
      <span className="underline decoration-edge/25 decoration-dashed underline-offset-4 group-hover:decoration-edge/60">
        {children}
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
      >
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </svg>
    </Link>
  );
}

/** Space between a section head and its cards, the same in every section. */
export const BODY_GAP = "mt-12 sm:mt-16";

/** The inset frame every card visual sits in. */
export const CARD_VISUAL = "relative overflow-hidden plate-corners-sm bg-surface";

type PlateCardProps = {
  visual?: React.ReactNode;
  /** Step or item number shown above the heading. */
  n?: string;
  title: React.ReactNode;
  body?: React.ReactNode;
  /** A last line under the paragraph (a cost, a link). */
  footer?: React.ReactNode;
  as?: "article" | "li";
  className?: string;
};

/**
 * The one card on the homepage: an inset visual on top, then an optional number,
 * a heading and a real paragraph. Sections differ only in how many sit in a row.
 */
export function PlateCard({ visual, n, title, body, footer, as: Tag = "article", className }: PlateCardProps) {
  return (
    <Tag className={cn("flex flex-col overflow-hidden plate-corners bg-surface-2", className)}>
      {visual ? <div className="p-2 sm:p-2.5">{visual}</div> : null}
      <div className={cn("flex flex-1 flex-col px-5 pb-6 sm:px-6 sm:pb-7", visual ? "pt-3 sm:pt-4" : "pt-6 sm:pt-7")}>
        {n ? <div className="mb-1.5 text-[13px] font-medium tabular-nums text-ink-7">{n}</div> : null}
        <h3 className="text-ink">{title}</h3>
        {body ? <p className="bb-copy bb-copy-sm mt-2 max-w-[46rem]">{body}</p> : null}
        {footer ? <div className="mt-auto pt-4">{footer}</div> : null}
      </div>
    </Tag>
  );
}

/** The one way a section ends: a centred note and a quiet link. */
export function SectionFoot({ note, href, label }: { note?: React.ReactNode; href: string; label: string }) {
  return (
    <div className="mt-8 flex flex-col items-center gap-3 text-center sm:mt-10">
      {note ? <div className="max-w-2xl text-pretty text-[14.5px] leading-[1.55] text-ink-6">{note}</div> : null}
      <QuietLink href={href}>{label}</QuietLink>
    </div>
  );
}
