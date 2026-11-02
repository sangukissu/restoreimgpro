"use client";

import React, { useEffect, useRef } from "react";
import { SECTION, COLUMN, BODY_GAP, PlateCard, SectionFoot, SectionHead } from "./section-head";
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing";

/* Real clips from five of the nine animation styles, named as the app names them. */
const FEATURE = {
  name: "Warm Gaze",
  video: "/videos/warm-gaze.mp4",
  poster: "/videos/thumbs/warm-gaze.webp",
  alt: "The restored 1950s couple animated with Warm Gaze",
};
const CLIPS = [
  { name: "Smile + Look Around", video: "/videos/smile-and-look.mp4", poster: "/videos/thumbs/smile-and-look.webp", alt: "Wedding portrait animated with Smile + Look Around" },
  { name: "Gentle Smile", video: "/videos/gentle-smile.mp4", poster: "/videos/thumbs/gentle-smile.webp", alt: "Family portrait animated with Gentle Smile" },
  { name: "Subtle Blink + Head Tilt", video: "/videos/blink-tilt-animation.mp4", poster: "/videos/thumbs/blink-tilt-animation.webp", alt: "Photo of two children animated with Subtle Blink + Head Tilt" },
  { name: "Smile + Wave", video: "/videos/video-animation1.mp4", poster: "/videos/thumbs/video-animation1.webp", alt: "Family photo animated with Smile + Wave" },
];

function Clip({ name, video, poster, alt, className }: { name: string; video: string; poster: string; alt: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden plate-corners-sm bg-surface ${className ?? ""}`}>
      <video
        className="absolute inset-0 size-full object-cover"
        src={video}
        poster={poster}
        preload="none"
        loop
        muted
        playsInline
        aria-label={alt}
      />
      <span className="pointer-events-none absolute bottom-2.5 left-2.5 max-w-[calc(100%-1.25rem)] truncate rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
        {name}
      </span>
    </div>
  );
}

export const PhotoAnimation: React.FC = () => {
  const gridRef = useRef<HTMLDivElement>(null);

  // Clips play only while the grid is on screen, and never under reduced motion.
  useEffect(() => {
    const el = gridRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const videos = Array.from(el.querySelectorAll("video"));
    const io = new IntersectionObserver(
      ([e]) => videos.forEach((v) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause())),
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="photo-animation" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          layout="center"
          eyebrow="Gentle Motion for Family Photos"
          title={["Watch them blink, smile", "and look at you once more."]}
          lead="Nine gentle animation styles, from a slow blink to a small wave. Each clip lasts a few seconds and stays close to the photo, so it still feels like them."
        />

        <div ref={gridRef}>
          <PlateCard
            className={BODY_GAP}
            title="Restored first, then animated"
            body="The large clip is the couple from the top of this page, restored and then animated with Warm Gaze. Restore a damaged photo before you animate it and the faces come out clearest. Clips are silent and a few seconds long."
            visual={
              <div className="grid gap-2 sm:gap-2.5 lg:h-[540px] lg:grid-cols-12">
                <Clip {...FEATURE} className="aspect-[4/3] lg:col-span-7 lg:aspect-auto" />
                <div className="grid grid-cols-2 gap-2 sm:gap-2.5 lg:col-span-5 lg:grid-rows-2">
                  {CLIPS.map((c) => (
                    <Clip key={c.name} {...c} className="aspect-square lg:aspect-auto" />
                  ))}
                </div>
              </div>
            }
          />
        </div>

        <SectionFoot
          note={`${FEATURE_CREDIT_COSTS.animate.credits} credits per animation.`}
          href="/ai-photo-animation"
          label="Explore photo animation"
        />
      </div>
    </section>
  );
};
