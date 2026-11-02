"use client";

import React from "react";
import { Film, FolderOpen, Palette, Users, Wand2 } from "lucide-react";
import { Compare } from "@/components/ui/compare";
import { PanelLabel, Status, Thumb, ToggleRow } from "./vignettes";

/*
 * The hero stage: BringBack's workspace drawn in HTML. The tab picked above it
 * changes the tool in the rail, the canvas and the settings panel together.
 */

export const WORKSPACE_TOOLS = [
  { id: "restore", label: "Restore", icon: Wand2 },
  { id: "colorize", label: "Colorize", icon: Palette },
  { id: "portrait", label: "Family portrait", icon: Users },
  { id: "animate", label: "Animate", icon: Film },
] as const;

const FILE: Record<string, string> = {
  restore: "Mum & Dad, garden, 1956",
  colorize: "Christmas at Elm Street, 1961",
  portrait: "Family portrait, 2026",
  animate: "Wedding day, 1958",
};

const FILMSTRIP = [
  { src: "/torn-restored.webp", pos: "60% 30%", tone: "done" as const },
  { src: "/vintage-family-portraits-colorized.webp", pos: "50% 40%", tone: "done" as const },
  { src: "/water-damage-restored.webp", pos: "50% 40%", tone: "done" as const },
  { src: "/yellowandfaded-restored.webp", pos: "50% 40%", tone: "busy" as const },
  { src: "/ripped.webp", pos: "50% 40%", tone: "queued" as const },
];
const ACTIVE_FRAME: Record<string, number> = { restore: 0, colorize: 1, portrait: 2, animate: 0 };

function Canvas({ id }: { id: string }) {
  if (id === "restore" || id === "colorize") {
    const restore = id === "restore";
    return (
      <Compare
        firstImage={restore ? "/torn.webp" : "/vintage-family-portraits.webp"}
        secondImage={restore ? "/torn-restored.webp" : "/vintage-family-portraits-colorized.webp"}
        firstImageAlt={restore ? "Creased 1950s portrait of a couple" : "Black-and-white family photo at Christmas"}
        secondImageAlt={restore ? "The same portrait restored" : "The same family photo colorized"}
        beforeLabel={restore ? "Original print" : "Black & white"}
        afterLabel={restore ? "Restored" : "Colorized"}
        introFrom={90}
        className="!aspect-auto size-full rounded-[14px] border-0"
      />
    );
  }
  if (id === "portrait") {
    return (
      <div className="relative size-full overflow-hidden rounded-[14px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/separate-family-portrait-combined.jpg"
          alt="Four separate photos joined into one family portrait"
          className="absolute inset-0 size-full object-cover"
        />
        <span className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
          Joined from 4 photos
        </span>
      </div>
    );
  }
  if (id === "animate") {
    return (
      <div className="relative size-full overflow-hidden rounded-[14px] bg-black">
        <video
          className="absolute inset-0 size-full object-cover"
          src="/videos/smile-and-look.mp4"
          poster="/videos/thumbs/smile-and-look.webp"
          autoPlay
          loop
          muted
          playsInline
          aria-label="Restored wedding portrait, animated with a smile and a glance"
        />
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-full bg-black/55 px-3 py-2 text-white backdrop-blur-md">
          <span className="text-[11px] tabular-nums">0:03</span>
          <span className="relative h-1 flex-1 rounded-full bg-white/25">
            <span className="bb-ws-play absolute inset-y-0 left-0 rounded-full bg-white" />
          </span>
          <span className="text-[11px] tabular-nums text-white/70">0:05</span>
        </div>
      </div>
    );
  }
  return null;
}

/** One photo in the restore batch, the way the upload list shows it. */
function BatchRow({ src, name, size, on }: { src: string; name: string; size: string; on?: boolean }) {
  return (
    <li className={`flex items-center gap-2.5 rounded-[10px] p-1.5 ${on ? "bg-surface-2" : ""}`}>
      <Thumb src={src} className="size-8" />
      <div className="min-w-0 flex-1">
        <div className={`truncate text-[12px] ${on ? "font-medium text-ink" : "text-ink-4"}`}>{name}</div>
        <div className="text-[11px] tabular-nums text-ink-7">{size}</div>
      </div>
    </li>
  );
}

/** Radio row, as the animation styles and portrait scenes are picked in the app. */
function PickRow({ label, note, on }: { label: string; note?: string; on?: boolean }) {
  return (
    <li className={`flex h-8 items-center gap-2.5 rounded-[10px] px-2 text-[12.5px] ${on ? "bg-surface-2 font-medium text-ink" : "text-ink-5"}`}>
      <span className={`grid size-3.5 shrink-0 place-items-center rounded-full ${on ? "bg-ink" : "ring-1 ring-ink-9"}`}>
        {on ? <span className="size-1.5 rounded-full bg-surface" /> : null}
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {note ? <span className="shrink-0 text-[11px] font-normal text-ink-7">{note}</span> : null}
    </li>
  );
}

function Helper({ children }: { children: React.ReactNode }) {
  return <div className="mt-1 text-[11.5px] leading-[1.45] text-ink-6">{children}</div>;
}

/* Only controls the real tools have: a batch of up to 5 photos with "Preserve original
   colors", the named animation styles and the portrait scenes. */
function Inspector({ id }: { id: string }) {
  if (id === "restore") {
    return (
      <>
        <div className="flex items-center justify-between">
          <PanelLabel>Photos</PanelLabel>
          <span className="text-[11px] tabular-nums text-ink-7">3 of 5</span>
        </div>
        <ul className="m-0 mt-2 list-none space-y-0.5 p-0">
          <BatchRow on src="/torn.webp" name="mum_dad_garden_1956.jpg" size="2.4 MB" />
          <BatchRow src="/vintage-family-portraits.webp" name="christmas_elm_street.jpg" size="3.1 MB" />
          <BatchRow src="/faded.webp" name="porch_ash_lane.jpg" size="1.8 MB" />
        </ul>
        <PanelLabel className="mt-5">This photo</PanelLabel>
        <div className="mt-1">
          <ToggleRow label="Preserve original colors" on={false} />
          <Helper>Off: the restore also adds natural colour. On: it stays black and white or sepia.</Helper>
        </div>
      </>
    );
  }
  if (id === "colorize") {
    return (
      <>
        <PanelLabel>Photo</PanelLabel>
        <ul className="m-0 mt-2 list-none p-0">
          <BatchRow on src="/vintage-family-portraits.webp" name="christmas_elm_street.jpg" size="3.1 MB" />
        </ul>
        <PanelLabel className="mt-5">Colour</PanelLabel>
        <div className="mt-1">
          <ToggleRow label="Preserve original colors" on={false} />
          <Helper>Left off, the restore gives a black-and-white print colour that suits the scene and the decade.</Helper>
        </div>
      </>
    );
  }
  if (id === "portrait") {
    const people = [
      { who: "Dad", src: "/separate-family-portrait-father.jpg" },
      { who: "Mum", src: "/separate-family-portrait-mother.jpg" },
      { who: "Ella", src: "/separate-family-portrait-daughter.jpg" },
      { who: "Sam", src: "/separate-family-portrait-son.jpg" },
    ];
    return (
      <>
        <PanelLabel>People · 4 photos</PanelLabel>
        <ul className="m-0 mt-2 flex list-none gap-2 p-0">
          {people.map((p) => (
            <li key={p.who} className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <Thumb src={p.src} pos="50% 25%" className="size-10 rounded-full" />
              <span className="text-[11px] text-ink-5">{p.who}</span>
            </li>
          ))}
        </ul>
        <PanelLabel className="mt-5">Scene</PanelLabel>
        <ul className="m-0 mt-2 list-none space-y-1 p-0">
          <PickRow on label="Dark Brown Vignette" note="Studio" />
          <PickRow label="Cozy Living Room" note="Cozy" />
          <PickRow label="Autumn Park Walk" note="Outdoor" />
        </ul>
        <Helper>24 scenes, from studio to holiday.</Helper>
      </>
    );
  }
  if (id === "animate") {
    const styles = ["Gentle Smile", "Smile + Wave", "Soft Nod", "Subtle Blink + Head Tilt", "Smile + Look Around"];
    return (
      <>
        <PanelLabel>Animation style</PanelLabel>
        <ul className="m-0 mt-2 list-none space-y-1 p-0">
          {styles.map((s) => (
            <PickRow key={s} label={s} on={s === "Smile + Look Around"} />
          ))}
        </ul>
        <Helper>4 more styles, including Warm Gaze and Soft Nod.</Helper>
      </>
    );
  }
  return null;
}

const CTA_LABEL: Record<string, string> = {
  restore: "Restore 3 photos",
  colorize: "Restore 1 photo",
  portrait: "Generate",
  animate: "Generate Video",
};
const COST: Record<string, string> = {
  restore: "3 credits",
  colorize: "1 credit",
  portrait: "2 credits",
  animate: "10 credits",
};

export function HeroWorkspace({ active }: { active: string }) {
  const tool = WORKSPACE_TOOLS.find((t) => t.id === active) ?? WORKSPACE_TOOLS[0];
  return (
    <div className="flex h-full flex-col bg-surface text-left">
      {/* Top bar */}
      <div className="flex h-11 shrink-0 items-center gap-3 px-3 shadow-[inset_0_-1px_0_rgb(var(--edge-rgb)/0.06)] sm:px-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/bringback-logo.webp" alt="" className="size-5 rounded-full" />
        <div className="flex min-w-0 items-center gap-1.5 text-[12.5px]">
          <span className="hidden text-ink-6 sm:inline">My Media</span>
          <span className="hidden text-ink-9 sm:inline">/</span>
          <span className="truncate font-medium text-ink">{FILE[tool.id]}</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-[11.5px] font-medium tabular-nums text-ink-4 sm:inline-flex">
            <span className="size-1.5 rounded-full bg-primary" />
            18 credits
          </span>
          <Thumb src="/grandma.png" pos="50% 20%" className="size-6 rounded-full" />
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Tool rail */}
        <div className="hidden w-14 shrink-0 flex-col items-center gap-1.5 py-3 shadow-[inset_-1px_0_0_rgb(var(--edge-rgb)/0.06)] md:flex">
          {WORKSPACE_TOOLS.map((t) => {
            const Icon = t.icon;
            const on = t.id === tool.id;
            return (
              <span key={t.id} className={`grid size-9 place-items-center rounded-[12px] ${on ? "bg-surface-2 text-ink shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.06)]" : "text-ink-7"}`}>
                <Icon className="size-[17px]" strokeWidth={1.75} />
              </span>
            );
          })}
          <span className="mt-auto grid size-9 place-items-center rounded-[12px] text-ink-7">
            <FolderOpen className="size-[17px]" strokeWidth={1.75} />
          </span>
        </div>

        {/* Canvas + filmstrip */}
        <div className="flex min-w-0 flex-1 flex-col bg-surface-2 p-2 sm:p-3">
          <div key={tool.id} className="relative min-h-0 flex-1 animate-oa-arrive">
            <Canvas id={tool.id} />
          </div>
          <div className="no-scrollbar mt-2 flex shrink-0 gap-2 overflow-x-auto sm:mt-3">
            {FILMSTRIP.map((f, i) => (
              <div key={f.src} className="relative shrink-0">
                <Thumb
                  src={f.src}
                  pos={f.pos}
                  className={`h-11 w-14 sm:h-12 sm:w-16 ${i === ACTIVE_FRAME[tool.id] ? "ring-2 ring-ink ring-offset-2 ring-offset-surface-2" : "opacity-80"}`}
                />
                <span
                  className={`absolute bottom-1 right-1 size-1.5 rounded-full ring-2 ring-white ${
                    f.tone === "done" ? "bg-[oklch(0.596_0.145_163.225)]" : f.tone === "busy" ? "animate-pulse bg-primary" : "bg-ink-9"
                  }`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Settings panel */}
        <div className="hidden w-[244px] shrink-0 flex-col p-4 shadow-[inset_1px_0_0_rgb(var(--edge-rgb)/0.06)] lg:flex">
          <div className="flex items-center justify-between">
            <span className="text-[13.5px] font-medium text-ink">{tool.label}</span>
            <Status tone="done">Ready</Status>
          </div>
          <div key={tool.id} className="mt-4 min-h-0 flex-1 animate-oa-arrive">
            <Inspector id={tool.id} />
          </div>
          <div className="mt-4 flex items-center justify-between gap-2">
            <span className="text-[12px] tabular-nums text-ink-6">{COST[tool.id]}</span>
            <span className="inline-flex h-8 items-center rounded-full bg-ink px-3.5 text-[12.5px] font-medium text-surface">
              {CTA_LABEL[tool.id]}
            </span>
          </div>
        </div>
      </div>

      <style>{`
        .bb-ws-play { animation: bb-ws-play 5s linear infinite; }
        @keyframes bb-ws-play { from { width: 0%; } to { width: 100%; } }
        @media (prefers-reduced-motion: reduce) { .bb-ws-play { animation: none; width: 60%; } }
      `}</style>
    </div>
  );
}
