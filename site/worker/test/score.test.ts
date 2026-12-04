import { test } from "node:test";
import assert from "node:assert/strict";
import { BAND_COLOR, countAt, scoreBand } from "../../lib/score.ts";

/* lib/score.ts lives with the site, but like lib/proof.ts it is pure,
   so the worker's node --test run covers it. */

test("scoreBand follows PageSpeed's bands, edges included", () => {
  assert.equal(scoreBand(0), "red");
  assert.equal(scoreBand(49), "red");
  assert.equal(scoreBand(50), "yellow");
  assert.equal(scoreBand(89), "yellow");
  assert.equal(scoreBand(90), "green");
  assert.equal(scoreBand(100), "green");
});

test("BAND_COLOR uses PageSpeed's own colours", () => {
  assert.deepEqual(BAND_COLOR, { red: "#FF4E42", yellow: "#FFA400", green: "#0CCE6B" });
});

test("countAt starts at 0, ends at the target, eases out", () => {
  assert.equal(countAt(84, 0), 0);
  assert.equal(countAt(84, 1), 84);
  const mid = countAt(84, 0.5);
  assert.ok(Number.isInteger(mid));
  assert.ok(mid > 42 && mid < 84, `mid was ${mid}`);
});

test("countAt never goes backwards", () => {
  let last = -1;
  for (let i = 0; i <= 10; i++) {
    const n = countAt(95, i / 10);
    assert.ok(n >= last, `step ${i}: ${n} < ${last}`);
    last = n;
  }
});
