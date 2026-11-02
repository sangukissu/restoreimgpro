"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { ChevronDown, ArrowRight, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

export type PremiumCardStatus =
  | "success"
  | "warning"
  | "info"
  | "neutral"
  | "ready"
  | "processing"
  | "queued";

export interface PremiumCardRowItem {
  id: string;
  label: string;
  detail?: string;
  value: string;
  statusDot?: PremiumCardStatus;
  onClick?: () => void;
}

export interface PremiumCardProps {
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  seeAllHref?: string;
  onSeeAll?: () => void;
  countBadge?: string | number;
  items: PremiumCardRowItem[];
  emptyMessage?: string;
  className?: string;
}

export function PremiumCard({
  icon: Icon = Layers,
  title,
  seeAllHref,
  onSeeAll,
  countBadge,
  items,
  emptyMessage = "No historical records",
  className,
}: PremiumCardProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const hasMore = el.scrollHeight - el.scrollTop - el.clientHeight > 6;
    setCanScrollDown(hasMore);
  };

  useEffect(() => {
    checkScroll();
  }, [items]);

  const renderStatusDot = (status: PremiumCardStatus) => {
    let dotClass = "bg-ink/30";
    if (status === "success" || status === "ready") {
      dotClass = "bg-emerald-600";
    } else if (status === "warning" || status === "processing") {
      dotClass = "bg-amber-600 animate-pulse";
    } else if (status === "info") {
      // Warm Archival Cognac, strictly no blue/purple
      dotClass = "bg-[var(--primary)]";
    }

    return <span className={cn("size-1.5 shrink-0 rounded-full", dotClass)} />;
  };

  return (
    <article
      className={cn(
        "plate-corners group flex flex-col bg-surface p-2 sm:p-2.5 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] relative select-none",
        className
      )}
    >
      {/* 1. Header Strip */}
      <header className="flex items-center justify-between pb-2 pl-3.5 pr-2 pt-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <Icon className="size-4 text-ink-6 shrink-0" strokeWidth={1.8} />
          <h3 className="text-[13.5px] font-medium tracking-[-0.01em] text-ink truncate">
            {title}
          </h3>
          {countBadge !== undefined && (
            <span className="rounded-full bg-edge/[0.06] px-2 py-0.5 text-[11px] font-medium text-ink-6 tabular-nums shrink-0">
              {countBadge}
            </span>
          )}
        </div>

        {seeAllHref ? (
          <Link
            href={seeAllHref}
            className="group/link inline-flex h-6 items-center gap-1 rounded-full px-2 text-[12px] font-medium text-ink-6 transition-colors hover:bg-edge/[0.05] hover:text-ink shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/35"
          >
            <span>See all</span>
            <ArrowRight className="size-3 transition-transform duration-200 group-hover/link:translate-x-0.5" />
          </Link>
        ) : onSeeAll ? (
          <button
            type="button"
            onClick={onSeeAll}
            className="group/link inline-flex h-6 items-center gap-1 rounded-full px-2 text-[12px] font-medium text-ink-6 transition-colors hover:bg-edge/[0.05] hover:text-ink shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/35"
          >
            <span>See all</span>
            <ArrowRight className="size-3 transition-transform duration-200 group-hover/link:translate-x-0.5" />
          </button>
        ) : null}
      </header>

      {/* 2. Recessed Inner Squircle with Strict Fixed Height h-44 (176px = five 32px rows + py-2) */}
      <div className="relative">
        <div className="plate-corners-sm relative h-44 overflow-hidden bg-surface-2 border border-edge/10 shadow-[inset_0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
          <div
            ref={scrollRef}
            onScroll={checkScroll}
            className="h-full overflow-y-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {items.length === 0 ? (
              <div className="flex h-full items-center justify-center p-4 text-[13px] text-ink-6">
                {emptyMessage}
              </div>
            ) : (
              <ul className="divide-y divide-edge/[0.04]">
                {items.map((item) => (
                  <li
                    key={item.id}
                    onClick={item.onClick}
                    className={cn(
                      "flex h-8 items-center justify-between px-3.5 text-[13px] text-ink transition-colors duration-150 hover:bg-edge/[0.04]",
                      item.onClick ? "cursor-pointer" : ""
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2 flex-1 mr-2">
                      {item.statusDot && renderStatusDot(item.statusDot)}
                      <span className="truncate font-medium text-ink">{item.label}</span>
                      {item.detail && (
                        <span className="truncate text-[12px] text-ink-6">
                          {item.detail}
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 font-mono text-[12px] tabular-nums text-ink-6">
                      {item.value}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 3. 24px Bobbing Chevron Overflow Indicator */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute bottom-2 right-2.5 size-6 rounded-full bg-surface text-ink-6 border border-edge/15 shadow-[0_1px_2px_rgba(38,36,34,0.12),0_0_0_1px_rgb(var(--edge-rgb)/0.08)] flex items-center justify-center transition-all duration-200",
              canScrollDown
                ? "opacity-100 scale-100"
                : "opacity-0 scale-75 pointer-events-none"
            )}
            style={
              canScrollDown
                ? { animation: "oa-card-bob 1.4s ease-in-out infinite" }
                : undefined
            }
          >
            <ChevronDown className="size-3.5" strokeWidth={2} />
          </div>
        </div>
      </div>
    </article>
  );
}

export default PremiumCard;
