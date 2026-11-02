import React from 'react';
import { ArrowRight } from 'lucide-react';

/** The column pages share, so edges line up from section to section. */
export const COLUMN = 'mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8';

/** The theme's one surface: quiet warm parchment grey on the white page, no border. */
export const PLATE = 'plate-corners bg-surface-2';

/** A white card resting on a plate: where a photograph or running piece of product sits. */
export const RAISED = 'plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]';

/** Focus outline ring for all interactive elements (Warm Amber / Cognac) */
export const FOCUS = 'outline-none focus-visible:ring-[3px] focus-visible:ring-[#c67d3e]/40';

/* --- Typographic Primitives (Ceiling <= 500) --- */

/** Page titles (workspace, archive, dashboard…), smaller than the home page hero. */
export const H1 = 'text-balance text-[clamp(34px,5vw,54px)] font-medium leading-[1.06] tracking-[-0.04em] text-ink';

/** Section headings, one size everywhere below a page title. */
export const H2 = 'text-balance text-[clamp(31px,4.3vw,46px)] font-medium leading-[1.08] tracking-[-0.035em] text-ink';

/** Headings inside a page body (docs, articles, guides), where a section heading would shout. */
export const H2_SMALL = 'text-balance text-[24px] font-medium leading-[1.2] tracking-[-0.025em] text-ink sm:text-[26px]';

/** Explanatory sub-headings and intros */
export const LEAD = 'text-pretty text-[17px] leading-[1.6] text-ink-5 sm:text-[18px]';

/** Titles inside a section (a step, a restoration plan, a card) and the text under them. */
export const H3 = 'text-[17px] font-medium tracking-[-0.015em] text-ink';
export const BODY = 'text-pretty text-[15.5px] leading-[1.6] text-ink-5';

/** Small caps, only where a group genuinely needs naming. */
export const EYEBROW = 'text-[11.5px] font-medium uppercase tracking-[0.14em] text-ink-6';

/** Eyebrow chip / badge (preserved from initial export) */
export const EYEBROW_BADGE = 'inline-flex items-center gap-2 rounded-full border border-border/80 bg-surface px-3 py-1 text-xs font-medium text-ink-6 shadow-xs';

/** Tag / selector chip pill */
export const CHIP = 'inline-flex h-9 select-none items-center justify-center gap-2 rounded-full px-4 text-[14px] font-medium transition-colors';

/* --- TwoTone Heading Component --- */
export function TwoTone({
  title,
  className,
}: {
  title: readonly [string, string] | [string, string];
  className?: string;
}) {
  return (
    <span className={className}>
      {title[0]} <span className="text-ink-6">{title[1]}</span>
    </span>
  );
}

/* --- Action Pills (Heritage Archival Palette) --- */

/** The one accent: a pressed warm cognac pill, for the action a page exists for. */
export const PRIMARY = `group inline-flex h-11 select-none items-center justify-center gap-3 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#2a1408)] bg-[color-mix(in_srgb,var(--primary)_92%,#2a1408)] pl-5 pr-[5px] text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(42,20,8,0.35),0_1px_2px_rgba(42,20,8,0.14)] transition-[background-color,translate,scale] duration-150 hover:bg-primary active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none ${FOCUS}`;

export const PRIMARY_SM = `group inline-flex h-9 select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#2a1408)] bg-[color-mix(in_srgb,var(--primary)_92%,#2a1408)] pl-4 pr-1 text-[13px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(42,20,8,0.35),0_1px_2px_rgba(42,20,8,0.14)] transition-[background-color,translate,scale] duration-150 hover:bg-primary active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none ${FOCUS}`;

/** Flat warm grey secondary button for actions on the white page. */
export const SECONDARY = `inline-flex h-11 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full border border-transparent bg-surface-3 px-5 text-[15px] font-medium text-ink transition-[background-color,translate,scale] duration-150 hover:bg-surface-4 active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none ${FOCUS}`;

/** White card pill for secondary actions resting on a parchment grey plate. */
export const ON_PLATE = `inline-flex h-11 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full bg-surface px-5 text-[15px] font-medium text-ink shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.07)] transition-[background-color,translate,scale] duration-150 hover:bg-surface-3 active:translate-y-px active:scale-[0.98] motion-reduce:active:transform-none ${FOCUS}`;

/** Circular white chip housing the animated forward arrow in warm cognac. */
export function ArrowChip({
  small = false,
  icon: Icon = ArrowRight,
  className,
}: {
  small?: boolean;
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-white text-primary shadow-[0_1px_2px_rgba(42,20,8,0.18)] ${
        small ? 'size-7' : 'size-[33px]'
      } ${className || ''}`}
    >
      <Icon
        className={`transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none ${
          small ? 'size-3.5' : 'size-4'
        }`}
        strokeWidth={2}
      />
    </span>
  );
}

/** Form input capsule with warm heritage focus highlight */
export const FIELD = `h-10 w-full rounded-full bg-surface-2 px-4 text-[14.5px] text-ink placeholder:text-ink-7 hover:bg-surface-3 focus:bg-surface focus:shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.12),0_0_0_4px_color-mix(in_srgb,var(--primary)_18%,transparent)] transition-all ${FOCUS}`;

/** Inline body text links (ink with dashed hairline underline) */
export const INLINE_LINK = 'font-medium text-ink underline decoration-edge/25 decoration-dashed underline-offset-4 transition-colors hover:decoration-edge/60';
