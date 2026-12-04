import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bandProgress,
  leanDeg,
  lenisShouldRun,
  shouldPlayIntro,
  smoothVelocity,
  stepFill,
  wordOpacity,
} from "../../lib/scrollMotion.ts";

/* lib/scrollMotion.ts is pure, so the worker's node --test run covers it
   (spec 2026-12-04 scroll motion). */

test("bandProgress runs 0 to 1 across the band and clamps", () => {
  assert.equal(bandProgress(850, 100, 1000), 0);
  assert.equal(bandProgress(400, 100, 1000), 1);
  assert.equal(bandProgress(625, 100, 1000), 0.5);
  assert.equal(bandProgress(2000, 100, 1000), 0);
  assert.equal(bandProgress(-500, 100, 1000), 1);
});

test("stepFill lights six steps in order", () => {
  assert.equal(stepFill(0, 0, 6), 0);
  assert.equal(stepFill(0.5, 2, 6), 1);
  assert.equal(stepFill(0.5, 3, 6), 0);
  assert.ok(Math.abs(stepFill(0.25, 1, 6) - 0.5) < 1e-9);
  assert.equal(stepFill(1, 5, 6), 1);
});

test("wordOpacity starts faint and ends full", () => {
  assert.equal(wordOpacity(0, 0, 10), 0.14);
  assert.equal(wordOpacity(1, 9, 10), 1);
  assert.equal(wordOpacity(0.5, 4, 10), 1);
  assert.equal(wordOpacity(0.5, 6, 10), 0.14);
});

test("smoothVelocity eases toward the sample and never overshoots", () => {
  const v = smoothVelocity(0, 1000, 1 / 60);
  assert.ok(v > 0 && v < 1000);
  assert.ok(smoothVelocity(0, 1000, 10) <= 1000);
  assert.equal(smoothVelocity(500, 500, 1 / 60), 500);
});

test("leanDeg is capped and leans against travel", () => {
  assert.equal(leanDeg(0), 0);
  assert.equal(leanDeg(1e6), -4);
  assert.equal(leanDeg(-1e6), 4);
});

test("intro plays only on a clean load from the top", () => {
  const base = { reducedMotion: false, hash: "", navType: "navigate", savedScrollY: null };
  assert.equal(shouldPlayIntro(base), true);
  assert.equal(shouldPlayIntro({ ...base, reducedMotion: true }), false);
  assert.equal(shouldPlayIntro({ ...base, hash: "#services" }), false);
  assert.equal(shouldPlayIntro({ ...base, navType: "reload", savedScrollY: 900 }), false);
  assert.equal(shouldPlayIntro({ ...base, navType: "reload", savedScrollY: 0 }), true);
  assert.equal(shouldPlayIntro({ ...base, navType: "back_forward" }), false);
});

test("Lenis stops while the page is scroll-locked", () => {
  assert.equal(lenisShouldRun({ reducedMotion: false, rootOverflow: "" }), true);
  assert.equal(lenisShouldRun({ reducedMotion: false, rootOverflow: "hidden" }), false);
  assert.equal(lenisShouldRun({ reducedMotion: true, rootOverflow: "" }), false);
});
