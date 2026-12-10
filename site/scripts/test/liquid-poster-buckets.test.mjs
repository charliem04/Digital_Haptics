import { test } from "node:test";
import assert from "node:assert/strict";
import {
  POSTER_BUCKETS,
  POSTER_NAMES,
  posterBucketFor,
  posterCss,
} from "../liquid-poster-buckets.mjs";

test("poster buckets: names are unique", () => {
  assert.equal(new Set(POSTER_NAMES).size, POSTER_NAMES.length);
});

test("poster buckets: tier follows the engine's 640px phone cut-off", () => {
  assert.equal(posterBucketFor(640, 900).phone, true);
  assert.equal(posterBucketFor(641, 900).phone, false);
});

test("poster buckets: narrower than 0.8:1 gets the height-fitted picture", () => {
  for (const [w, h] of [
    [390, 844],
    [360, 780],
    [430, 932],
  ]) {
    const bucket = posterBucketFor(w, h);
    assert.equal(bucket.fit, "height");
    assert.equal(bucket.phone, true);
  }
  assert.equal(posterBucketFor(768, 1024).fit, "height");
  assert.equal(posterBucketFor(768, 1024).phone, false);
});

test("poster buckets: every shape from 0.8:1 is within 6% of its picture", () => {
  for (const width of [600, 1200])
    for (let aspect = 0.8; aspect <= 2.6; aspect += 0.01) {
      const bucket = posterBucketFor(width, width / aspect);
      assert.equal(bucket.fit, "stretch", `aspect ${aspect}`);
      const off = Math.abs(Math.log(aspect / bucket.aspect));
      assert.ok(off < Math.log(1.06), `aspect ${aspect.toFixed(2)} → ${bucket.name}`);
    }
});

test("poster buckets: exactly the bucket's own lower edge picks it", () => {
  const desktop = POSTER_BUCKETS.filter((b) => !b.phone && b.min > 0);
  for (const bucket of desktop) {
    assert.equal(posterBucketFor(1000 * bucket.min, 1000).name, bucket.name);
  }
  const phone = POSTER_BUCKETS.filter((b) => b.phone && b.min > 0);
  for (const bucket of phone) {
    assert.equal(posterBucketFor(250 * bucket.min, 250).name, bucket.name);
  }
});

test("poster css: one rule per bucket, versioned, in the table's order", () => {
  const css = posterCss("abc12345");
  const names = [...css.matchAll(/poster-([a-z]+-\d{3})\.webp\?v=abc12345/g)].map((m) => m[1]);
  assert.deepEqual(names, POSTER_NAMES);
  assert.match(css, /@media \(max-width:640px\)\{/);
  assert.match(css, /--liquid-poster-size:auto 100%/);
  assert.match(css, /--liquid-poster-size:100% 100%/);
});
