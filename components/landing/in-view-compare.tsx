"use client";

import React, { useEffect, useRef, useState } from "react";
import { Compare } from "@/components/ui/compare";
import { cn } from "@/lib/utils";

type InViewCompareProps = {
  before: string;
  after: string;
  beforeAlt: string;
  afterAlt: string;
  beforeLabel?: string;
  afterLabel?: string;
  /** Focal point for both images. */
  pos?: string;
  /** Sizes the frame (aspect or height); the slider fills it. */
  className?: string;
};

/**
 * The owner's animated Compare slider, mounted when it first scrolls into view so
 * its intro sweep is seen instead of playing off-screen. Until then the frame shows
 * the original print, which is where the sweep starts.
 */
export function InViewCompare({
  before,
  after,
  beforeAlt,
  afterAlt,
  beforeLabel = "Before",
  afterLabel = "After",
  pos = "50% 40%",
  className,
}: InViewCompareProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ ["--bb-pos" as string]: pos }}
      className={cn("relative overflow-hidden plate-corners-sm bg-surface-3", className)}
    >
      {seen ? (
        <Compare
          firstImage={before}
          secondImage={after}
          firstImageAlt={beforeAlt}
          secondImageAlt={afterAlt}
          beforeLabel={beforeLabel}
          afterLabel={afterLabel}
          introFrom={88}
          firstImageClassName="[object-position:var(--bb-pos)]"
          secondImageClassname="[object-position:var(--bb-pos)]"
          // touch-pan-y keeps the page scrollable on phones; sideways drags still move the line.
          className="!aspect-auto absolute inset-0 size-full touch-pan-y rounded-[inherit] border-0"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={before} alt={beforeAlt} loading="lazy" className="absolute inset-0 size-full object-cover [object-position:var(--bb-pos)]" />
      )}
    </div>
  );
}
