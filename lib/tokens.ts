/**
 * @file lib/tokens.ts
 * Master Design System Motion Tokens (Archival Heritage Edition)
 *
 * Provides the 7 authoritative named springs defined in design.md (§ 2.7)
 * for both Framer Motion spring physics and CSS cubic-bezier timing functions.
 */

export interface MotionSpringConfig {
  type: "spring";
  stiffness: number;
  damping: number;
  mass: number;
}

/**
 * 1. PANEL (550 / 38, ζ = 0.8102)
 * Underdamped (1.30% overshoot, settle 163.5ms).
 * Designated for dropdowns, context menus, select switchers, toggles, sheets.
 */
export const PANEL: MotionSpringConfig = {
  type: "spring",
  stiffness: 550,
  damping: 38,
  mass: 1.0,
};
export const CSS_PANEL = "cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * 2. LAYOUT (550 / 40, ζ = 0.8528)
 * Quasi-critically damped (0.59% overshoot, settle 179.6ms).
 * Designated for measured height/width transitions, traveling active pill highlights, tab sliding markers.
 * Delivers instantaneous settling with zero perceptible bounce.
 */
export const LAYOUT: MotionSpringConfig = {
  type: "spring",
  stiffness: 550,
  damping: 40,
  mass: 1.0,
};
export const CSS_LAYOUT = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * 3. POP (400 / 26, ζ = 0.6500)
 * Underdamped (6.81% overshoot, settle 300.2ms).
 * Designated for modal and dialog entrances.
 */
export const POP: MotionSpringConfig = {
  type: "spring",
  stiffness: 400,
  damping: 26,
  mass: 1.0,
};
export const CSS_POP = "cubic-bezier(0.34, 1.3, 0.64, 1)";

/**
 * 4. POP_EXIT (380 / 28, ζ = 0.7182)
 * Moderately underdamped (3.91% overshoot, settle 152.6ms).
 * Designated for modal and dialog dismissals. 39% faster than POP entrance.
 */
export const POP_EXIT: MotionSpringConfig = {
  type: "spring",
  stiffness: 380,
  damping: 28,
  mass: 1.0,
};
export const CSS_POP_EXIT = "cubic-bezier(0.4, 0, 0.2, 1)";

/**
 * 5. BANNER (400 / 30, ζ = 0.7500)
 * Underdamped (2.84% overshoot, settle 287.0ms).
 * Designated for floating top pills, global archival status banners.
 */
export const BANNER: MotionSpringConfig = {
  type: "spring",
  stiffness: 400,
  damping: 30,
  mass: 1.0,
};
export const CSS_BANNER = "cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * 6. FLICK (900 / 50, ζ = 0.8333)
 * High-velocity quasi-critical (0.88% overshoot, settle 134.4ms).
 * Designated for micro-interactions: 16px chevron flip, disclosure icon rotation, glyph swaps.
 */
export const FLICK: MotionSpringConfig = {
  type: "spring",
  stiffness: 900,
  damping: 50,
  mass: 1.0,
};
export const CSS_FLICK = "cubic-bezier(0.1, 1, 0.2, 1)";

/**
 * 7. CHART (300 / 28, ζ = 0.8083)
 * Underdamped (1.34% overshoot, settle 220.5ms).
 * Designated for chart tooltips, comparison slider pins, live odometer counters.
 */
export const CHART: MotionSpringConfig = {
  type: "spring",
  stiffness: 300,
  damping: 28,
  mass: 1.0,
};
export const CSS_CHART = "cubic-bezier(0.25, 1, 0.5, 1)";

/**
 * Consolidated Dictionary of the 7 Named Springs for Framer Motion
 */
export const SPRINGS = {
  PANEL,
  LAYOUT,
  POP,
  POP_EXIT,
  BANNER,
  FLICK,
  CHART,
} as const;

/**
 * Consolidated Dictionary of the 7 Named Springs as CSS cubic-bezier timing strings
 */
export const CSS_SPRINGS = {
  PANEL: CSS_PANEL,
  LAYOUT: CSS_LAYOUT,
  POP: CSS_POP,
  POP_EXIT: CSS_POP_EXIT,
  BANNER: CSS_BANNER,
  FLICK: CSS_FLICK,
  CHART: CSS_CHART,
} as const;

export default SPRINGS;
