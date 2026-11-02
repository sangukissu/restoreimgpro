"use client";

import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ANIMATION_STYLE_VIDEOS } from "@/lib/animation-videos";
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head";

const styles = ANIMATION_STYLE_VIDEOS;

function ArrowChip() {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-ink transition-transform duration-200 group-hover:translate-x-0.5">
      <ArrowRight className="h-4 w-4" />
    </span>
  );
}

function AutoVideo({ src, poster, alt }: { src: string; poster: string; alt: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeSrc, setActiveSrc] = useState<string | null>(null);
  const [inView, setInView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setInView(entry.isIntersecting);
      },
      { rootMargin: "200px 0px", threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (inView && !activeSrc) {
      setActiveSrc(src);
    }
  }, [inView, activeSrc, src]);

  const togglePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    const v = videoRef.current;
    if (!v) return;

    if (v.paused) {
      v.play().then(() => setIsPlaying(true)).catch((err) => console.error("Play failed:", err));
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative h-[240px] w-full overflow-hidden plate-corners-sm bg-surface-2 border border-edge/40 cursor-pointer"
      onClick={togglePlay}
    >
      <video
        ref={videoRef}
        src={activeSrc ?? undefined}
        poster={poster}
        loop
        muted
        playsInline
        preload="none"
        className="w-full h-full object-cover"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      {/* Play Icon Overlay */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/35 transition-colors duration-200">
          <div className="w-14 h-14 rounded-full bg-surface/90 backdrop-blur-md flex items-center justify-center text-ink shadow-lg transition-transform duration-200 hover:scale-105">
            <Play size={24} fill="currentColor" className="ml-1" />
          </div>
        </div>
      )}
    </div>
  );
}

export default function AnimationStylesGrid() {
  return (
    <section id="styles" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead layout="center" eyebrow="Styles" title={["Choose your respectful", "animation style."]} lead={<>Each preset guides a different kind of movement. Start with the smallest motion that fits the portrait and compare the face with the original.<br /><br />Clear, restored portraits usually animate more consistently than tiny, blurred, scratched, or heavily compressed faces.</>} />
        <div className={`${BODY_GAP} grid gap-4 md:grid-cols-2 lg:grid-cols-3`}>
          {styles.map((style) => (
            <article key={style.name} className="flex flex-col overflow-hidden plate-corners bg-surface-2">
              <div className="p-2 sm:p-2.5"><AutoVideo src={style.src} poster={style.photoSrc} alt={style.name} /></div>
              <div className="px-5 pb-6 pt-3 sm:px-6 sm:pb-7"><h3 className="text-ink">{style.name}</h3><p className="bb-copy bb-copy-sm mt-2">{style.description}</p></div>
            </article>
          ))}
        </div>
        <div className="mt-12 flex justify-center"><Link href="/dashboard/animate" className="group inline-flex h-12 items-center justify-between gap-4 rounded-full bg-primary px-5 text-[15px] font-medium text-primary-foreground shadow-[var(--primary-shadow)] transition-all duration-200 hover:brightness-105 active:scale-[0.99]"><span>Start Animating</span><ArrowChip /></Link></div>
      </div>
    </section>
  );
}
