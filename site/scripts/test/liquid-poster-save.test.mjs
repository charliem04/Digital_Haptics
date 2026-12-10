import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePosterUpload } from "../../lab/liquid-poster/validate.mjs";
import { POSTER_MAX_BYTES, POSTER_NAMES } from "../liquid-poster-buckets.mjs";

/** The smallest bytes that pass the RIFF…WEBP header check. */
const webp = (size = 32) => {
  const bytes = Buffer.alloc(size);
  bytes.write("RIFF", 0, "latin1");
  bytes.write("WEBP", 8, "latin1");
  return bytes.toString("base64");
};
const bucket = (data = webp()) => ({ width: 480, height: 270, webp: data });
const upload = (over = {}) => ({
  buckets: { ...Object.fromEntries(POSTER_NAMES.map((name) => [name, bucket()])), ...over },
});
const [first, second] = POSTER_NAMES;

test("poster upload: every bucket, valid, passes", () => {
  const out = validatePosterUpload(upload());
  assert.deepEqual([...out.keys()], POSTER_NAMES);
  assert.equal(out.get(first).width, 480);
  assert.equal(out.get(first).bytes.length, 32);
});

test("poster upload: a missing bucket is refused", () => {
  const body = upload();
  delete body.buckets[second];
  assert.throws(() => validatePosterUpload(body), new RegExp(second));
});

test("poster upload: an unknown bucket is refused", () => {
  assert.throws(() => validatePosterUpload(upload({ tall: bucket() })), /tall/);
});

test("poster upload: bytes that are not WebP are refused", () => {
  const png = Buffer.from("\x89PNG\r\n\x1a\n0000000000", "latin1").toString("base64");
  assert.throws(() => validatePosterUpload(upload({ [first]: bucket(png) })), /WebP/);
});

test("poster upload: an oversized poster is refused", () => {
  const big = webp(POSTER_MAX_BYTES + 1);
  assert.throws(() => validatePosterUpload(upload({ [first]: bucket(big) })), /bytes/);
});

test("poster upload: a body without buckets is refused", () => {
  assert.throws(() => validatePosterUpload(null));
  assert.throws(() => validatePosterUpload({ buckets: "x" }));
});

test("poster upload: a bake of sources that changed since is refused", () => {
  const body = { ...upload(), hash: "old" };
  assert.throws(() => validatePosterUpload(body, "new"), /changed while baking/);
  assert.doesNotThrow(() => validatePosterUpload({ ...upload(), hash: "new" }, "new"));
});
