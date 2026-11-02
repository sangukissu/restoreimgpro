"use client";

import React, { useState, useEffect, useRef, useCallback, useId } from "react";
import { cn } from "@/lib/utils";

export interface CompareProps {
  firstImage?: string;
  secondImage?: string;
  className?: string;
  firstImageClassName?: string;
  secondImageClassname?: string;
  initialSliderPercentage?: number;
  slideMode?: "hover" | "drag";
  showHandlebar?: boolean;
  autoplay?: boolean;
  autoplayDuration?: number;
  firstImageAlt?: string;
  secondImageAlt?: string;
  bend?: number;
  showDots?: boolean;
  showLabels?: boolean;
  /** Start the seam here and ease it to initialSliderPercentage, to show it can move. */
  introFrom?: number;
  beforeLabel?: string;
  afterLabel?: string;
}

export const Compare: React.FC<CompareProps> = ({
  firstImage = "",
  secondImage = "",
  className,
  firstImageClassName,
  secondImageClassname,
  initialSliderPercentage = 50,
  slideMode = "drag",
  showHandlebar = true,
  autoplay = false,
  autoplayDuration = 5000,
  firstImageAlt = "Original photo",
  secondImageAlt = "Restored photo",
  showDots = true,
  showLabels = true,
  introFrom,
  beforeLabel = "Original",
  afterLabel = "Restored",
}) => {
  const uniqueId = useId().replace(/:/g, "");
  const clipId = `compare-clip-${uniqueId}`;
  const filterId = `compare-glow-${uniqueId}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 640, height: 420 });

  const startPercent = introFrom ?? initialSliderPercentage;
  const [currentPercent, setCurrentPercent] = useState(startPercent);
  const targetPercentRef = useRef(initialSliderPercentage);
  const currentPercentRef = useRef(startPercent);
  const introRef = useRef(introFrom !== undefined);

  // Under reduced motion the seam starts where it rests.
  useEffect(() => {
    if (introRef.current && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      introRef.current = false;
      currentPercentRef.current = targetPercentRef.current;
      setCurrentPercent(targetPercentRef.current);
    }
  }, []);

  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);

  // Dynamic Bend State: 0 when idle (straight line); bends left or right during drag
  const [bend, setBend] = useState(0);
  const currentBendRef = useRef(0);
  const lastPointerXRef = useRef<number | null>(null);
  const velocityXRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const MAX_BEND = 36;

  // Track container dimensions with ResizeObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setDimensions({ width, height });
        }
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Autoplay
  useEffect(() => {
    if (!autoplay || isDragging) return;

    const startTime = Date.now();
    let animId: number;

    const animateAutoplay = () => {
      const elapsed = Date.now() - startTime;
      const progress = (elapsed % (autoplayDuration * 2)) / autoplayDuration;
      const p = progress <= 1 ? progress * 100 : (2 - progress) * 100;
      targetPercentRef.current = p;
      animId = requestAnimationFrame(animateAutoplay);
    };

    animId = requestAnimationFrame(animateAutoplay);
    return () => cancelAnimationFrame(animId);
  }, [autoplay, autoplayDuration, isDragging]);

  // Physics animation loop: handle position spring + dynamic bend elasticity
  useEffect(() => {
    const loop = () => {
      const targetP = targetPercentRef.current;
      const currentP = currentPercentRef.current;

      // Position lerp (slower during the intro sweep, which ends on arrival or drag)
      if (introRef.current && (isDraggingRef.current || Math.abs(targetP - currentP) < 0.3)) {
        introRef.current = false;
      }
      const newP = currentP + (targetP - currentP) * (introRef.current ? 0.045 : 0.28);
      currentPercentRef.current = newP;
      if (Math.abs(newP - currentP) > 0.01) setCurrentPercent(newP);

      // BEND LOGIC:
      // When at rest: targetBend = 0 (perfect straight line).
      // Moving left (velocityX < 0) => corners lag right => targetBend > 0
      // Moving right (velocityX > 0) => corners lag left => targetBend < 0
      let targetBend = 0;
      if (isDraggingRef.current) {
        targetBend = -Math.min(Math.max(velocityXRef.current * 1.8, -MAX_BEND), MAX_BEND);
      }

      const springSpeed = isDraggingRef.current ? 0.25 : 0.18;
      let newBend = currentBendRef.current + (targetBend - currentBendRef.current) * springSpeed;

      // Clean snap to 0 when near rest so the resting line is 100% straight
      if (Math.abs(newBend) < 0.2 && !isDraggingRef.current) {
        newBend = 0;
      }

      if (newBend !== currentBendRef.current) setBend(newBend);
      currentBendRef.current = newBend;

      // Decay velocity
      velocityXRef.current *= 0.82;

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const updateFromClientX = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;

    if (lastPointerXRef.current !== null) {
      velocityXRef.current = clientX - lastPointerXRef.current;
    }
    lastPointerXRef.current = clientX;

    const relX = clientX - rect.left;
    const clampedP = Math.max(0, Math.min(100, (relX / rect.width) * 100));
    targetPercentRef.current = clampedP;
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    isDraggingRef.current = true;
    lastPointerXRef.current = e.clientX;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (slideMode === "hover" || isDragging) {
      updateFromClientX(e.clientX);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    isDraggingRef.current = false;
    lastPointerXRef.current = null;
    velocityXRef.current = 0;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  // SVG Geometry Calculation
  const W = dimensions.width;
  const H = dimensions.height;
  const handleX = (currentPercent / 100) * W;
  const handleY = H / 2;

  // Corner anchor positions:
  // When dragged left (bend > 0): topX and bottomX are handleX + bend (corners lag to the right)
  // When dragged right (bend < 0): topX and bottomX are handleX + bend (corners lag to the left)
  // When idle (bend = 0): topX = bottomX = handleX (completely straight!)
  const topX = handleX + bend;
  const bottomX = handleX + bend;

  let curveD: string;
  let clipD: string;

  if (Math.abs(bend) < 0.1) {
    // 100% straight line at rest
    curveD = `M ${handleX} 0 L ${handleX} ${H}`;
    clipD = `M 0 0 L ${handleX} 0 L ${handleX} ${H} L 0 ${H} Z`;
  } else {
    // Organic cubic bezier arc bowing dynamically
    const cp1x = topX - bend * 0.45;
    const cp1y = H * 0.18;
    const cp2x = handleX;
    const cp2y = H * 0.38;

    const cp3x = handleX;
    const cp3y = H * 0.62;
    const cp4x = bottomX - bend * 0.45;
    const cp4y = H * 0.82;

    curveD = `M ${topX} 0 C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${handleX} ${handleY} C ${cp3x} ${cp3y}, ${cp4x} ${cp4y}, ${bottomX} ${H}`;
    clipD = `M 0 0 L ${topX} 0 C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${handleX} ${handleY} C ${cp3x} ${cp3y}, ${cp4x} ${cp4y}, ${bottomX} ${H} L 0 ${H} Z`;
  }

  // Calculate 6 floating ambient sparkle dots along the curve when bending
  const dotCoords =
    Math.abs(bend) >= 1
      ? [0.12, 0.26, 0.42, 0.58, 0.74, 0.88].map((t, idx) => {
          let x = 0;
          let y = 0;
          const cp1x = topX - bend * 0.45;
          const cp1y = H * 0.18;
          const cp2x = handleX;
          const cp2y = H * 0.38;

          const cp3x = handleX;
          const cp3y = H * 0.62;
          const cp4x = bottomX - bend * 0.45;
          const cp4y = H * 0.82;

          if (t <= 0.5) {
            const nt = t / 0.5;
            const u = 1 - nt;
            x = u * u * u * topX + 3 * u * u * nt * cp1x + 3 * u * nt * nt * cp2x + nt * nt * nt * handleX;
            y = u * u * u * 0 + 3 * u * u * nt * cp1y + 3 * u * nt * nt * cp2y + nt * nt * nt * handleY;
          } else {
            const nt = (t - 0.5) / 0.5;
            const u = 1 - nt;
            x = u * u * u * handleX + 3 * u * u * nt * cp3x + 3 * u * nt * nt * cp4x + nt * nt * nt * bottomX;
            y = u * u * u * handleY + 3 * u * u * nt * cp3y + 3 * u * nt * nt * cp4y + nt * nt * nt * H;
          }
          const offset = (idx % 2 === 0 ? 10 : -8) * (bend > 0 ? 1 : -1);
          const color = idx % 3 === 0 ? "#cd6928" : idx % 3 === 1 ? "#ffffff" : "#f59e0b";
          const radius = idx % 2 === 0 ? 2.5 : 1.75;
          return { x: x + offset, y, color, radius };
        })
      : [];

  const dragBlur = Math.abs(bend) > 2 ? `blur(${Math.min(2.5, Math.abs(bend) * 0.08).toFixed(1)}px)` : undefined;

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full aspect-[16/10] plate-corners-sm overflow-hidden cursor-ew-resize select-none border border-border/80 bg-black/5 dark:bg-black/40 touch-none",
        className
      )}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Background Image (Second / Restored image) */}
      {secondImage ? (
        <img
          src={secondImage}
          alt={secondImageAlt}
          className={cn(
            "absolute inset-0 w-full h-full object-cover pointer-events-none transition-[filter] duration-75",
            secondImageClassname
          )}
          style={{ filter: dragBlur }}
          draggable={false}
          loading="lazy"
        />
      ) : null}

      {/* Foreground Image Clipped with SVG Bezier Path */}
      {firstImage ? (
        <div
          className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden"
          style={{ clipPath: `url(#${clipId})` }}
        >
          <img
            src={firstImage}
            alt={firstImageAlt}
            className={cn(
              "absolute inset-0 w-full h-full object-cover pointer-events-none transition-[filter] duration-75",
              firstImageClassName
            )}
            style={{ filter: dragBlur }}
            draggable={false}
            loading="lazy"
          />
        </div>
      ) : null}

      {/* SVG Overlay: Curved Divider Line, Glow & Sparkle Dots */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <path d={clipD} />
          </clipPath>
          <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Ambient Bloom Glow along divider line */}
        <path
          d={curveD}
          fill="none"
          stroke="rgba(255, 255, 255, 0.4)"
          strokeWidth={4.5}
          filter={`url(#${filterId})`}
        />

        {/* Razor-sharp White Hairline Divider */}
        <path
          d={curveD}
          fill="none"
          stroke="rgba(255, 255, 255, 0.95)"
          strokeWidth={1.75}
        />

        {/* Ambient Sparkling Particles along the bend (visible when bending) */}
        {showDots &&
          dotCoords.map((dot, i) => (
            <circle
              key={i}
              cx={dot.x}
              cy={dot.y}
              r={dot.radius}
              fill={dot.color}
              opacity={0.88}
              filter={`url(#${filterId})`}
            />
          ))}
      </svg>

      {/* Marquee-Grade Circular Floating Handle (< > arrows) */}
      {showHandlebar && (
        <div
          className="absolute z-30 size-9 rounded-full bg-white text-neutral-900 shadow-[0_4px_24px_rgba(0,0,0,0.3),0_0_0_1px_rgba(255,255,255,0.4)] flex items-center justify-center pointer-events-none transition-transform duration-75 active:scale-95"
          style={{
            left: `${handleX}px`,
            top: `${handleY}px`,
            transform: "translate(-50%, -50%)",
          }}
          aria-hidden="true"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4"
          >
            <polyline points="8 9 5 12 8 15" />
            <polyline points="16 9 19 12 16 15" />
          </svg>
        </div>
      )}

      {/* Floating Badges */}
      {showLabels && (
        <>
          <div className="absolute top-4 left-4 z-20 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[11px] font-medium tracking-wide text-white border border-white/10 shadow-xs pointer-events-none">
            {beforeLabel}
          </div>
          <div className="absolute top-4 right-4 z-20 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[11px] font-medium tracking-wide text-white border border-white/10 shadow-xs pointer-events-none">
            {afterLabel}
          </div>
        </>
      )}
    </div>
  );
};
