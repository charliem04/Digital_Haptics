/**
 * DEV ONLY: checks what /lab/liquid/poster/ posts before anything is
 * written. Every bucket must be there, no others, and each must be a
 * WebP within the size budget.
 */
import { POSTER_NAMES, POSTER_MAX_BYTES } from "../../scripts/liquid-poster-buckets.mjs";

const isWebp = (bytes) =>
  bytes.length >= 12 &&
  bytes.subarray(0, 4).toString("latin1") === "RIFF" &&
  bytes.subarray(8, 12).toString("latin1") === "WEBP";

const isSide = (value) => Number.isInteger(value) && value > 0 && value <= 4096;

/**
 * @param {unknown} body `{ hash, buckets: { [bucket]: { width, height, webp: base64 } } }`
 * @param {string} [currentHash] the sources' hash now; when given, the
 *   bake must have started from the same sources, or the manifest would
 *   vouch for pictures of an older liquid.
 * @returns {Map<string, { width: number, height: number, bytes: Buffer }>}
 */
export function validatePosterUpload(body, currentHash) {
  const buckets = body && typeof body === "object" ? body.buckets : undefined;
  if (!buckets || typeof buckets !== "object") throw new Error("Expected { buckets }");
  if (currentHash !== undefined && body.hash !== currentHash) {
    throw new Error("The liquid changed while baking; bake again");
  }
  for (const name of Object.keys(buckets)) {
    if (!POSTER_NAMES.includes(name)) throw new Error(`Unknown bucket: ${name}`);
  }
  const out = new Map();
  for (const name of POSTER_NAMES) {
    const entry = buckets[name];
    if (!entry || typeof entry !== "object") throw new Error(`Missing bucket: ${name}`);
    const { width, height, webp } = entry;
    if (!isSide(width) || !isSide(height)) throw new Error(`Bad size for ${name}`);
    if (typeof webp !== "string") throw new Error(`No image for ${name}`);
    const bytes = Buffer.from(webp, "base64");
    if (!isWebp(bytes)) throw new Error(`${name} is not a WebP`);
    if (bytes.length > POSTER_MAX_BYTES) {
      throw new Error(`${name} is ${bytes.length} bytes, over ${POSTER_MAX_BYTES}`);
    }
    out.set(name, { width, height, bytes });
  }
  return out;
}
