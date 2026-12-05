import { test } from "node:test";
import assert from "node:assert/strict";
import { shouldPlayIntro } from "../../lib/intro.ts";

/* lib/intro.ts is pure, so the worker's node --test run covers it. */

test("intro plays only on a clean load from the top", () => {
  const base = { reducedMotion: false, hash: "", navType: "navigate", savedScrollY: null };
  assert.equal(shouldPlayIntro(base), true);
  assert.equal(shouldPlayIntro({ ...base, reducedMotion: true }), false);
  assert.equal(shouldPlayIntro({ ...base, hash: "#services" }), false);
  assert.equal(shouldPlayIntro({ ...base, navType: "reload", savedScrollY: 900 }), false);
  assert.equal(shouldPlayIntro({ ...base, navType: "reload", savedScrollY: 0 }), true);
  assert.equal(shouldPlayIntro({ ...base, navType: "back_forward" }), false);
});
