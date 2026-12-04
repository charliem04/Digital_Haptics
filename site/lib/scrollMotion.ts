/**
 * ── SCROLL MOTION MATH ──────────────────────────────────────────────
 * The numbers behind the scroll effects (spec 2026-12-04, scroll
 * motion): how far an element is through its band of the viewport,
 * which "Built with AI" step is lit, how bright each word of a service
 * line is, how fast the page is scrolling, how far the case reel leans,
 * and whether the Home intro plays. Pure, so `npm test` covers it.
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * 0 when the element's top sits at `start` of the viewport height,
 * 1 when it has risen to `end`. Clamped. `height` is unused for now;
 * it is kept so tall elements can use it without changing callers.
 */
export function bandProgress(
  top: number,
  height: number,
  viewport: number,
  start = 0.85,
  end = 0.4
): number {
  void height;
  const from = start * viewport;
  const to = end * viewport;
  if (from === to) return top <= to ? 1 : 0;
  return clamp01((from - top) / (from - to));
}

/** How full step `index` of `count` is at `progress`: one after another. */
export function stepFill(progress: number, index: number, count: number): number {
  return clamp01(progress * count - index);
}

/** A word's opacity: faint until its turn, then full. */
export function wordOpacity(progress: number, index: number, count: number, floor = 0.14): number {
  return floor + (1 - floor) * clamp01(progress * count - index);
}

/** Eases a velocity toward a new sample; frame-rate independent. */
export function smoothVelocity(prev: number, sample: number, dt: number, rate = 8): number {
  return prev + (sample - prev) * (1 - Math.exp(-rate * dt));
}

/** The reel's lean in degrees for a scroll velocity in px/s: capped, against travel. */
export function leanDeg(velocity: number, max = 4, perPx = 0.004): number {
  const deg = -velocity * perPx;
  // Never -0: a skew of "-0deg" is harmless, but it reads as a bug.
  return Math.min(max, Math.max(-max, deg)) || 0;
}

/** At or above the header's full-bar threshold (HeaderShell TOP_PX). */
const TOP_PX = 24;

/**
 * Whether the Home intro plays: only for a clean load from the top.
 * Mirrored in the pre-paint script in components/home/Intro.tsx;
 * change both together.
 */
export function shouldPlayIntro(o: {
  reducedMotion: boolean;
  hash: string;
  navType: string;
  savedScrollY: number | null;
}): boolean {
  if (o.reducedMotion) return false;
  if (o.hash && o.hash !== "#") return false;
  // Back and forward restore a position mid-page.
  if (o.navType === "back_forward") return false;
  if (o.navType === "reload" && (o.savedScrollY ?? 0) > TOP_PX) return false;
  return true;
}

/** Smooth scrolling runs unless motion is reduced or the page is scroll-locked. */
export function lenisShouldRun(o: { reducedMotion: boolean; rootOverflow: string }): boolean {
  return !o.reducedMotion && o.rootOverflow !== "hidden";
}
