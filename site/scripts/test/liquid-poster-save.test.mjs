import { test } from "node:test";
import assert from "node:assert/strict";
import { validatePosterUpload } from "../../lab/liquid-poster/validate.mjs";
import { POSTER_MAX_BYTES } from "../liquid-poster-hash.mjs";

/** The smallest bytes that pass the RIFF…WEBP header check. */
const webp = (size = 32) => {
  const bytes = Buffer.alloc(size);
  bytes.write("RIFF", 0, "latin1");
  bytes.write("WEBP", 8, "latin1");
  return bytes.toString("base64");
};
const bucket = (data = webp()) => ({ width: 480, height: 270, webp: data });
const upload = (over = {}) => ({
  buckets: { portrait: bucket(), square: bucket(), wide: bucket(), ...over },
});

test("poster upload: three valid buckets pass", () => {
  const out = validatePosterUpload(upload());
  assert.deepEqual([...out.keys()], ["portrait", "square", "wide"]);
  assert.equal(out.get("wide").width, 480);
  assert.equal(out.get("wide").bytes.length, 32);
});

test("poster upload: a missing bucket is refused", () => {
  const body = upload();
  delete body.buckets.square;
  assert.throws(() => validatePosterUpload(body), /square/);
});

test("poster upload: an unknown bucket is refused", () => {
  assert.throws(() => validatePosterUpload(upload({ tall: bucket() })), /tall/);
});

test("poster upload: bytes that are not WebP are refused", () => {
  const png = Buffer.from("\x89PNG\r\n\x1a\n0000000000", "latin1").toString("base64");
  assert.throws(() => validatePosterUpload(upload({ wide: bucket(png) })), /WebP/);
});

test("poster upload: an oversized poster is refused", () => {
  const big = webp(POSTER_MAX_BYTES + 1);
  assert.throws(() => validatePosterUpload(upload({ wide: bucket(big) })), /bytes/);
});

test("poster upload: a body without buckets is refused", () => {
  assert.throws(() => validatePosterUpload(null));
  assert.throws(() => validatePosterUpload({ buckets: "x" }));
});
