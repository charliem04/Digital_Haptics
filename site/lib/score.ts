/**
 * PageSpeed score bands and the count-up curve for Home's score rings
 * (spec 2026-12-04 body polish §2). Pure, so worker/test covers it.
 */
export type Band = "red" | "yellow" | "green";

/** PageSpeed Insights' own colours for each band. */
export const BAND_COLOR: Record<Band, string> = {
  red: "#FF4E42",
  yellow: "#FFA400",
  green: "#0CCE6B",
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Red under 50, yellow 50–89, green 90 and up, as PageSpeed shows them. */
export function scoreBand(value: number): Band {
  const v = clamp(Math.round(value), 0, 100);
  if (v >= 90) return "green";
  if (v >= 50) return "yellow";
  return "red";
}

/** The number shown at progress `t` (0–1) of the count to `target`: ease-out cubic, whole numbers. */
export function countAt(target: number, t: number): number {
  const p = clamp(t, 0, 1);
  const eased = 1 - (1 - p) ** 3;
  return Math.round(clamp(target, 0, 100) * eased);
}
