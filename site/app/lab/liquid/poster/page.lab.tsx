import type { Metadata } from "next";
import { PosterBaker } from "@/lab/liquid-poster/Baker";
import { posterHash } from "@/scripts/liquid-poster-hash.mjs";

/**
 * /lab/liquid/poster: bakes the liquid's first frame into the poster
 * images (docs/VISUAL_GUIDE.md §10.2). `?auto` bakes on load, for the
 * tuner's save.
 *
 * DEV ONLY. The `.lab.tsx` extension is not a route in `next build`.
 */
export const metadata: Metadata = {
  title: "Lab: liquid poster",
  robots: { index: false, follow: false },
};

export default function LiquidPosterPage() {
  // The sources this bake starts from; the save route refuses it if they
  // change before it finishes.
  return <PosterBaker hash={posterHash(process.cwd())} />;
}
