/**
 * The liquid's baked posters (docs/VISUAL_GUIDE.md §10.2) are pictures of
 * its first frame. These are the sources that decide that picture: when
 * any of them changes, the posters must be baked again at
 * /lab/liquid/poster/ under `npm run dev`. scripts/test/liquid-poster.test.mjs
 * fails until they are.
 *
 * Carriage returns are dropped before hashing: a Windows checkout has
 * CRLF line endings and CI has LF, and both must agree.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const POSTER_SOURCES = [
  "components/home/liquid/tuning.json",
  "components/home/liquid/shaders.ts",
  "components/home/liquid/blobs.ts",
  "components/home/liquid/rng.ts",
  "components/home/liquid/engine.ts",
  "components/home/liquid/params.ts",
  // How each picture is cut and drawn.
  "scripts/liquid-poster-buckets.mjs",
  "lab/liquid-poster/Baker.tsx",
];

export { POSTER_NAMES, POSTER_MAX_BYTES } from "./liquid-poster-buckets.mjs";

/** sha256 of the texts, line endings ignored, files kept apart by a NUL. */
export function hashSources(texts) {
  return createHash("sha256")
    .update(texts.map((text) => text.replace(/\r/g, "")).join("\0"))
    .digest("hex");
}

/** The hash of POSTER_SOURCES under the site root. */
export function posterHash(root) {
  return hashSources(POSTER_SOURCES.map((file) => readFileSync(join(root, file), "utf8")));
}
