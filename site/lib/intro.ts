/**
 * When Home's first-load intro plays (spec 2026-12-04 §5.2). Pure, so
 * `npm test` covers it.
 */

/** Where Home was last scrolled to, for the reload rule below. */
export const SCROLL_KEY = "dh:scrollY";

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
