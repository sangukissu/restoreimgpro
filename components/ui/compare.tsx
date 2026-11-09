"use client";

import React, { useEffect, useRef } from "react";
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
  firstImageAlt?: string;
  secondImageAlt?: string;
  /** No longer used: the curve now comes from how fast the seam moves. */
  bend?: number;
  /** Dust that drifts off the seam while it moves. */
  showDots?: boolean;
  showLabels?: boolean;
  /** Start the seam here and ease it to initialSliderPercentage, to show it can move. */
  introFrom?: number;
  beforeLabel?: string;
  afterLabel?: string;
}

/** Pressing this close to the seam picks it up exactly where it is. */
const GRAB_PX = 32;
/** How quickly the seam reaches the finger after a press away from it. */
const GLIDE_SECONDS = 0.075;
const SETTLE_SPEED = 12;
const INTRO_SPEED = 3.2;
const COAST_SECONDS = 0.05;
const COAST_LIMIT = 0.05;

const BEND_SPEED = 15;
const BEND_DAMPING = 0.85;
const BEND_FULL_VELOCITY = 1300;
/** The curve is a slight lean, never a bow: at most this share of the height, and this many px. */
const BEND_HEIGHT_SHARE = 0.04;
const BEND_MAX_PX = 24;

const MOTE_LIMIT = 26;
const MOTE_SPACING_PX = 16;

type Mote = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; alpha: number; phase: number; warm: boolean };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const pathNumber = (value: number) => value.toFixed(2);

/* One soft dot drawn once and stamped many times, which costs far less than a live glow. */
let moteSprites: [HTMLCanvasElement, HTMLCanvasElement] | null = null;
function getMoteSprites() {
  if (moteSprites) return moteSprites;
  const make = (rgb: string) => {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const context = sprite.getContext("2d");
    if (context) {
      const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
      gradient.addColorStop(0, `rgba(${rgb},1)`);
      gradient.addColorStop(0.3, `rgba(${rgb},0.7)`);
      gradient.addColorStop(1, `rgba(${rgb},0)`);
      context.fillStyle = gradient;
      context.fillRect(0, 0, 32, 32);
    }
    return sprite;
  };
  moteSprites = [make("255,250,240"), make("255,190,125")];
  return moteSprites;
}

/**
 * The before/after slider. The seam stays under the finger with no lag, and bends like a ribbon
 * from how fast it's moving. Everything is written straight to the page inside one animation
 * frame that stops when nothing is moving, so a page full of sliders costs nothing at rest.
 */
export const Compare: React.FC<CompareProps> = ({
  firstImage = "",
  secondImage = "",
  className,
  firstImageClassName,
  secondImageClassname,
  initialSliderPercentage = 50,
  slideMode = "drag",
  showHandlebar = true,
  firstImageAlt = "Original photo",
  secondImageAlt = "Restored photo",
  showDots = true,
  showLabels = true,
  introFrom,
  beforeLabel = "Original",
  afterLabel = "Restored",
}) => {
  const startPercent = introFrom ?? initialSliderPercentage;

  const containerRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const shadowRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const motion = useRef({
    W: 0,
    H: 0,
    x: 0,
    target: 0,
    settleVelocity: 0,
    velocity: 0,
    bend: 0,
    bendVelocity: 0,
    active: false,
    tracking: false,
    pending: false,
    glide: false,
    offset: 0,
    pointer: 0,
    pressX: 0,
    rectLeft: 0,
    scale: 1,
    intro: introFrom !== undefined,
    reduced: false,
    travel: 0,
    frame: 0,
    last: 0,
    canvasWidth: 0,
    canvasHeight: 0,
    motes: [] as Mote[],
  });

  const paint = () => {
    const s = motion.current;
    if (!s.W) return;
    const x = s.x;
    const edge = x + s.bend;
    const curved = Math.abs(s.bend) >= 0.05;
    const seam = curved
      ? `M${pathNumber(edge)} 0Q${pathNumber(2 * x - edge)} ${pathNumber(s.H / 2)} ${pathNumber(edge)} ${pathNumber(s.H)}`
      : `M${pathNumber(x)} 0L${pathNumber(x)} ${pathNumber(s.H)}`;

    shadowRef.current?.setAttribute("d", seam);
    glowRef.current?.setAttribute("d", seam);
    lineRef.current?.setAttribute("d", seam);
    if (clipRef.current) {
      const side = curved ? `L${pathNumber(edge)} 0Q${pathNumber(2 * x - edge)} ${pathNumber(s.H / 2)} ${pathNumber(edge)} ${pathNumber(s.H)}` : `L${pathNumber(x)} 0L${pathNumber(x)} ${pathNumber(s.H)}`;
      clipRef.current.style.clipPath = `path("M0 0${side}L0 ${pathNumber(s.H)}Z")`;
    }
    if (handleRef.current) {
      handleRef.current.style.left = "0";
      handleRef.current.style.top = "0";
      handleRef.current.style.transform = `translate3d(${pathNumber(x)}px,${pathNumber(s.H / 2)}px,0) translate(-50%,-50%)`;
    }
  };

  const drawMotes = (dt: number) => {
    const s = motion.current;
    const canvas = canvasRef.current;
    if (!canvas || (!s.motes.length && !s.canvasWidth)) return;

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(s.W * ratio);
    const height = Math.round(s.H * ratio);
    if (s.canvasWidth !== width || s.canvasHeight !== height) {
      canvas.width = s.canvasWidth = width;
      canvas.height = s.canvasHeight = height;
    }
    const context = canvas.getContext("2d");
    if (!context) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, s.W, s.H);

    const [pale, warm] = getMoteSprites();
    s.motes = s.motes.filter((mote) => {
      mote.age += dt;
      if (mote.age >= mote.life) return false;
      const drag = Math.exp(-dt * 1.7);
      mote.vx *= drag;
      mote.vy *= Math.exp(-dt * 0.6);
      mote.x += (mote.vx + Math.sin(mote.age * 3.4 + mote.phase) * 7) * dt;
      mote.y += mote.vy * dt;
      const fade = Math.sin((Math.PI * mote.age) / mote.life);
      const twinkle = 0.82 + 0.18 * Math.sin(mote.age * 13 + mote.phase);
      const size = mote.size * 3.2;
      context.globalAlpha = mote.alpha * fade * twinkle;
      context.drawImage(mote.warm ? warm : pale, mote.x - size, mote.y - size, size * 2, size * 2);
      return true;
    });
    context.globalAlpha = 1;
  };

  const spawnMotes = (moved: number) => {
    const s = motion.current;
    if (!showDots || s.reduced) return;
    s.travel += Math.abs(moved);
    const direction = moved >= 0 ? 1 : -1;
    let budget = 3;
    while (s.travel >= MOTE_SPACING_PX && budget > 0) {
      s.travel -= MOTE_SPACING_PX;
      budget -= 1;
      if (s.motes.length >= MOTE_LIMIT) continue;
      const y = s.H * (0.05 + Math.random() * 0.9);
      const along = (2 * y) / s.H - 1;
      s.motes.push({
        x: s.x + s.bend * along * along + (Math.random() - 0.5) * 6,
        y,
        vx: -direction * (16 + Math.random() * 68),
        vy: -(8 + Math.random() * 26),
        age: 0,
        life: 0.7 + Math.random() * 0.85,
        size: 0.65 + Math.random() * 1.25,
        alpha: 0.4 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() < 0.22,
      });
    }
  };

  const step = (now: number) => {
    const s = motion.current;
    s.frame = 0;
    const dt = s.last ? Math.min((now - s.last) / 1000, 1 / 30) : 1 / 60;
    s.last = now;
    const previous = s.x;
    const moving = s.active || s.tracking;

    if (moving) {
      if (s.glide) {
        s.offset *= Math.exp(-dt / GLIDE_SECONDS);
        if (Math.abs(s.offset) < 0.2) {
          s.offset = 0;
          s.glide = false;
        }
      }
      s.x = clamp(s.pointer + s.offset, 0, s.W);
      s.target = s.x;
    } else if (s.reduced) {
      s.x = s.target;
      s.settleVelocity = 0;
    } else {
      const speed = s.intro ? INTRO_SPEED : SETTLE_SPEED;
      s.settleVelocity += (speed * speed * (s.target - s.x) - 2 * speed * s.settleVelocity) * dt;
      s.x = clamp(s.x + s.settleVelocity * dt, 0, s.W);
      if (s.intro && Math.abs(s.target - s.x) < s.W * 0.003) s.intro = false;
    }

    const moved = s.x - previous;
    s.velocity += (moved / dt - s.velocity) * (1 - Math.exp(-dt / 0.045));

    const maxBend = Math.min(s.H * BEND_HEIGHT_SHARE, BEND_MAX_PX);
    const bendTarget = s.reduced ? 0 : -maxBend * Math.tanh(s.velocity / BEND_FULL_VELOCITY);
    s.bendVelocity += (BEND_SPEED * BEND_SPEED * (bendTarget - s.bend) - 2 * BEND_DAMPING * BEND_SPEED * s.bendVelocity) * dt;
    s.bend += s.bendVelocity * dt;

    spawnMotes(moved);
    paint();
    drawMotes(dt);

    const stillBending = Math.abs(s.bend) >= 0.06 || Math.abs(s.bendVelocity) >= 0.6;
    const arrived = moving ? !s.glide && Math.abs(moved) < 0.01 && Math.abs(s.velocity) < 1 : Math.abs(s.target - s.x) < 0.08 && Math.abs(s.settleVelocity) < 1;

    if (arrived && !stillBending && !s.motes.length) {
      if (!moving) s.x = s.target;
      s.bend = s.bendVelocity = s.velocity = s.settleVelocity = 0;
      s.intro = false;
      s.last = 0;
      paint();
      if (s.canvasWidth) {
        canvasRef.current?.getContext("2d")?.clearRect(0, 0, s.W, s.H);
      }
      handleRef.current?.setAttribute("aria-valuenow", String(Math.round((s.x / s.W) * 100)));
      return;
    }
    s.frame = requestAnimationFrame(step);
  };

  const kick = () => {
    const s = motion.current;
    if (!s.frame && s.W) s.frame = requestAnimationFrame(step);
  };

  useEffect(() => {
    const s = motion.current;
    s.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (s.reduced) s.intro = false;

    const element = containerRef.current;
    if (!element) return;

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[entries.length - 1].contentRect;
      if (width <= 0 || height <= 0) return;
      const firstMeasure = s.W === 0;
      const ratio = firstMeasure ? 1 : width / s.W;
      s.W = width;
      s.H = height;
      svgRef.current?.setAttribute("viewBox", `0 0 ${width} ${height}`);
      if (firstMeasure) {
        s.x = ((s.intro ? startPercent : initialSliderPercentage) / 100) * width;
        s.target = (initialSliderPercentage / 100) * width;
        paint();
        if (s.intro) kick();
      } else {
        s.x *= ratio;
        s.target *= ratio;
        paint();
      }
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
      if (s.frame) cancelAnimationFrame(s.frame);
      s.frame = 0;
      s.last = 0;
    };
    // The seam's starting point is only read once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pointerX = (clientX: number) => {
    const s = motion.current;
    return clamp((clientX - s.rectLeft) * s.scale, 0, s.W);
  };

  const measure = () => {
    const s = motion.current;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return false;
    s.rectLeft = rect.left;
    s.scale = s.W / rect.width;
    return true;
  };

  const begin = (element: HTMLDivElement, pointerId: number, px: number, onSeam: boolean) => {
    const s = motion.current;
    s.active = true;
    s.tracking = false;
    s.intro = false;
    s.pending = false;
    s.pointer = px;
    s.offset = s.x - px;
    s.glide = !onSeam;
    s.settleVelocity = 0;
    element.dataset.active = "true";
    try {
      element.setPointerCapture(pointerId);
    } catch {}
    kick();
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const s = motion.current;
    if (!measure()) return;
    const px = pointerX(event.clientX);
    const onSeam = Math.abs(px - s.x) <= GRAB_PX;
    // A finger landing away from the seam might be scrolling the page, so wait to see.
    if (event.pointerType === "touch" && !onSeam) {
      s.pending = true;
      s.pressX = event.clientX;
      s.pointer = px;
      return;
    }
    begin(event.currentTarget, event.pointerId, px, onSeam);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const s = motion.current;
    if (s.pending) {
      if (Math.abs(event.clientX - s.pressX) < 6) return;
      begin(event.currentTarget, event.pointerId, pointerX(event.clientX), false);
      return;
    }
    if (s.active) {
      s.pointer = pointerX(event.clientX);
      kick();
      return;
    }
    if (slideMode === "hover" && event.pointerType === "mouse") {
      if (!s.tracking) {
        if (!measure()) return;
        s.tracking = true;
        s.intro = false;
        s.settleVelocity = 0;
        s.offset = s.x - pointerX(event.clientX);
        s.glide = true;
      }
      s.pointer = pointerX(event.clientX);
      kick();
    }
  };

  const release = () => {
    const s = motion.current;
    const stillGliding = s.glide;
    s.active = false;
    s.tracking = false;
    s.glide = false;
    s.offset = 0;
    if (stillGliding) {
      // A quick click away from the seam: carry on to where it landed.
      s.target = s.pointer;
    } else if (s.reduced) {
      s.target = s.x;
    } else {
      const coast = clamp(s.velocity * COAST_SECONDS, -s.W * COAST_LIMIT, s.W * COAST_LIMIT);
      s.target = clamp(s.x + coast, 0, s.W);
      s.settleVelocity = (s.target - s.x) * SETTLE_SPEED;
    }
    kick();
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const s = motion.current;
    if (s.pending) {
      // A tap with no drag: glide the seam to it.
      s.pending = false;
      if (event.type === "pointerup") {
        s.intro = false;
        s.target = s.pointer;
        kick();
      }
      return;
    }
    if (!s.active) return;
    delete event.currentTarget.dataset.active;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {}
    release();
  };

  const handlePointerLeave = () => {
    const s = motion.current;
    if (s.tracking) release();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const s = motion.current;
    if (!s.W) return;
    const step = s.W * 0.05;
    const next =
      event.key === "ArrowLeft" ? s.target - step : event.key === "ArrowRight" ? s.target + step : event.key === "Home" ? 0 : event.key === "End" ? s.W : null;
    if (next === null) return;
    event.preventDefault();
    s.intro = false;
    s.target = clamp(next, 0, s.W);
    kick();
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full aspect-[16/10] plate-corners-sm overflow-hidden cursor-ew-resize select-none border border-border/80 bg-black/5 dark:bg-black/40 touch-pan-y",
        className
      )}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
    >
      {secondImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={secondImage}
          alt={secondImageAlt}
          className={cn("absolute inset-0 w-full h-full object-cover pointer-events-none", secondImageClassname)}
          draggable={false}
          loading="lazy"
          decoding="async"
        />
      ) : null}

      {firstImage ? (
        <div
          ref={clipRef}
          className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - startPercent}% 0 0)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={firstImage}
            alt={firstImageAlt}
            className={cn("absolute inset-0 w-full h-full object-cover pointer-events-none", firstImageClassName)}
            draggable={false}
            loading="lazy"
            decoding="async"
          />
        </div>
      ) : null}

      {showDots ? <canvas ref={canvasRef} width={0} height={0} aria-hidden="true" className="absolute inset-0 z-10 size-full pointer-events-none" /> : null}

      <svg ref={svgRef} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 z-20 size-full overflow-visible pointer-events-none">
        <path ref={shadowRef} d={`M${startPercent} 0L${startPercent} 100`} fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth={3} vectorEffect="non-scaling-stroke" />
        <path
          ref={glowRef}
          d={`M${startPercent} 0L${startPercent} 100`}
          fill="none"
          stroke="#ffc48a"
          strokeWidth={7}
          vectorEffect="non-scaling-stroke"
          className="opacity-0 transition-opacity duration-300 [[data-active]_&]:opacity-35"
        />
        <path ref={lineRef} d={`M${startPercent} 0L${startPercent} 100`} fill="none" stroke="rgba(255,255,255,0.96)" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      </svg>

      {showHandlebar ? (
        <div
          ref={handleRef}
          role="slider"
          tabIndex={0}
          aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(initialSliderPercentage)}
          onKeyDown={handleKeyDown}
          className="group/handle absolute z-30 rounded-full outline-none will-change-transform focus-visible:ring-[3px] focus-visible:ring-white/70"
          style={{ left: `${startPercent}%`, top: "50%", transform: "translate(-50%, -50%)" }}
        >
          <div className="flex size-9 items-center justify-center rounded-full bg-white text-neutral-800 shadow-[0_2px_14px_rgba(0,0,0,0.28),0_0_0_1px_rgba(255,255,255,0.5)] transition-transform duration-200 ease-out [[data-active]_&]:scale-[1.1]">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
              <polyline points="8.5 8.5 5 12 8.5 15.5" />
              <polyline points="15.5 8.5 19 12 15.5 15.5" />
            </svg>
          </div>
        </div>
      ) : null}

      {showLabels ? (
        <>
          <div className="absolute top-4 left-4 z-20 px-3 py-1 rounded-full bg-black/55 text-[11px] font-medium tracking-wide text-white pointer-events-none">{beforeLabel}</div>
          <div className="absolute top-4 right-4 z-20 px-3 py-1 rounded-full bg-black/55 text-[11px] font-medium tracking-wide text-white pointer-events-none">{afterLabel}</div>
        </>
      ) : null}
    </div>
  );
};
