/**
 * The baked liquid posters: which picture each screen gets. No Node
 * imports, so the dev bake page and LiquidBackdrop can use it too
 * (scripts/liquid-poster-hash.mjs holds the Node side).
 *
 * How the first frame depends on the screen (components/home/liquid):
 *
 *   - The device tier: up to 640px wide draws the phone settings (fewer
 *     masses), wider the desktop ones (params.ts pickSettings).
 *   - The shape. From 0.8:1 up, the masses' room widens with the screen
 *     and the arrangement is the same in screen terms (blobs.ts reset),
 *     so a picture of a nearby shape, stretched to fit, matches. Buckets
 *     sit 10% apart, so no screen is more than about 5% off its picture.
 *   - Below 0.8:1 the room stops narrowing and the screen shows its
 *     middle: one picture at 0.8:1, fitted to the height and centred,
 *     is exact for every narrower screen.
 */

/** 12 KB a poster. */
export const POSTER_MAX_BYTES = 12 * 1024;

/** Where the room stops narrowing (blobs.ts halfWidth). */
const NARROWEST = 0.8;
/** Ratio between neighbouring buckets' lower edges. */
const STEP = 1.1;
/** The widest bucket's lower edge is below this. */
const WIDEST = 2.6;
/** Render height of each picture, before it is scaled down to save. */
const RENDER_HEIGHT = { phone: 844, desktop: 900 };

/**
 * @typedef {{
 *   name: string,
 *   phone: boolean,
 *   min: number,
 *   aspect: number,
 *   fit: "height" | "stretch",
 *   width: number,
 *   height: number,
 * }} PosterBucket
 */

function tier(phone) {
  const prefix = phone ? "phone" : "desktop";
  const height = RENDER_HEIGHT[prefix];
  const make = (min, aspect, fit) => ({
    name: `${prefix}-${String(Math.round(aspect * 100)).padStart(3, "0")}`,
    phone,
    min,
    aspect,
    fit,
    width: Math.round(height * aspect),
    height,
  });
  /** @type {PosterBucket[]} */
  const buckets = [make(0, NARROWEST, "height")];
  for (let min = NARROWEST; min < WIDEST; min *= STEP) {
    const lower = Math.round(min * 1000) / 1000;
    const upper = Math.round(min * STEP * 1000) / 1000;
    buckets.push(make(lower, Math.round(Math.sqrt(lower * upper) * 1000) / 1000, "stretch"));
  }
  return buckets;
}

/** Every bucket: phone tier first, each tier in rising order of `min`. */
export const POSTER_BUCKETS = [...tier(true), ...tier(false)];

export const POSTER_NAMES = POSTER_BUCKETS.map((bucket) => bucket.name);

/**
 * The bucket a screen of this size gets; the CSS below picks the same.
 * @returns {PosterBucket}
 */
export function posterBucketFor(width, height) {
  const phone = width <= 640;
  const aspect = width / height;
  let pick = POSTER_BUCKETS[phone ? 0 : POSTER_BUCKETS.findIndex((bucket) => !bucket.phone)];
  for (const bucket of POSTER_BUCKETS) {
    if (bucket.phone === phone && aspect >= bucket.min) pick = bucket;
  }
  return pick;
}

/**
 * The rules that give `.liquid-poster` its picture and how to fit it.
 * Later rules win, so each tier lists its buckets in rising order and
 * only says where each one starts. `version` busts the browser cache
 * after a re-bake.
 */
export function posterCss(version) {
  const rule = (bucket) =>
    `.liquid-poster{--liquid-poster:url(/liquid/poster-${bucket.name}.webp?v=${version});` +
    `--liquid-poster-size:${bucket.fit === "height" ? "auto 100%" : "100% 100%"}}`;
  return POSTER_BUCKETS.map((bucket) => {
    const tierQuery = bucket.phone ? "(max-width:640px)" : "(min-width:640.02px)";
    const shape =
      bucket.min > 0 ? ` and (min-aspect-ratio:${Math.round(bucket.min * 1000)}/1000)` : "";
    return `@media ${tierQuery}${shape}{${rule(bucket)}}`;
  }).join("\n");
}
