import type { Palette } from "@/app/lab/looks/palettes";

/**
 * DEV ONLY: preview a /lab/looks palette on the real site.
 *
 * Open any page with `?palette=<id>` (ids in app/lab/looks/palettes.ts).
 * The pick is kept for the tab's session so it survives navigation;
 * `?palette=off` clears it. Under `next build` this always returns null
 * and the palettes are never bundled.
 */

const KEY = "dh-palette-preview";

export function previewPalette(): Palette | null {
  if (process.env.NODE_ENV !== "development" || typeof window === "undefined") return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { PALETTES } =
    require("@/app/lab/looks/palettes") as typeof import("@/app/lab/looks/palettes");
  const asked = new URLSearchParams(window.location.search).get("palette");
  if (asked === "off") sessionStorage.removeItem(KEY);
  else if (asked && PALETTES.some((p) => p.id === asked)) sessionStorage.setItem(KEY, asked);
  const id = sessionStorage.getItem(KEY);
  return PALETTES.find((p) => p.id === id) ?? null;
}
