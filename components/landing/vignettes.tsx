import React from "react";
import { cn } from "@/lib/utils";

/*
 * Small pieces of BringBack's own interface, drawn in HTML, that the homepage
 * composes into product scenes. They use the oa-design tokens so they read as
 * the real app, and only ever show real-shaped data (file names, dates, credits).
 */

/** Small grey label above a group of controls. */
export function PanelLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("text-[11px] font-medium text-ink-7", className)}>{children}</div>;
}

export function Toggle({ on = true }: { on?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-[18px] w-[30px] shrink-0 rounded-full transition-colors",
        on ? "bg-ink" : "bg-surface-4"
      )}
    >
      <span
        className={cn(
          "absolute top-[2px] size-[14px] rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.25)]",
          on ? "left-[14px]" : "left-[2px]"
        )}
      />
    </span>
  );
}

export function ToggleRow({ label, on = true }: { label: string; on?: boolean }) {
  return (
    <div className="flex h-8 items-center justify-between gap-3 text-[12.5px] text-ink-3">
      <span className="truncate">{label}</span>
      <Toggle on={on} />
    </div>
  );
}

/** A status dot + text, semantic colour only on the dot. */
export function Status({ tone = "done", children }: { tone?: "done" | "busy" | "queued"; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11.5px] text-ink-5">
      <span
        className={cn(
          "size-1.5 rounded-full",
          tone === "done" && "bg-[oklch(0.596_0.145_163.225)]",
          tone === "busy" && "animate-pulse bg-primary",
          tone === "queued" && "bg-ink-9"
        )}
      />
      {children}
    </span>
  );
}

/** Thumbnail with a rounded frame, used in lists and filmstrips. */
export function Thumb({ src, pos = "50% 40%", className }: { src: string; pos?: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      style={{ objectPosition: pos }}
      className={cn("shrink-0 rounded-[8px] object-cover shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.08)]", className)}
    />
  );
}
