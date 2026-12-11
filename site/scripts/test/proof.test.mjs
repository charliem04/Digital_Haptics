import { test } from "node:test";
import assert from "node:assert/strict";
import { merge, scoresFrom, targets } from "../proof-lib.mjs";

const response = (perf, a11y, best, seo) => ({
  lighthouseResult: {
    categories: {
      performance: { score: perf },
      accessibility: { score: a11y },
      "best-practices": { score: best },
      seo: { score: seo },
    },
  },
});

const scores = {
  measured: "2026-12-03",
  strategy: "mobile",
  performance: 98,
  accessibility: 100,
  bestPractices: 100,
  seo: 100,
};

test("targets skips empty liveUrl, unpublished and demo builds", () => {
  const found = targets([
    { slug: "no-url", liveUrl: "", published: true, permission: true },
    { slug: "hidden", liveUrl: "https://hidden.example/", published: false, permission: true },
    { slug: "no-ok", liveUrl: "https://no-ok.example/", published: true, permission: false },
    {
      slug: "demo",
      liveUrl: "https://demo.example/",
      published: true,
      permission: true,
      demo: true,
    },
    { slug: "live", liveUrl: "https://live.example/", published: true, permission: true },
  ]);
  assert.deepEqual(found, [{ slug: "live", url: "https://live.example/" }]);
});

test("scoresFrom rounds and stamps", () => {
  assert.deepEqual(scoresFrom(response(0.976, 1, 0.995, 1), "2026-12-03"), scores);
});

test("scoresFrom returns null on a missing category", () => {
  assert.equal(scoresFrom(response(0.9, 1, 1, null), "2026-12-03"), null);
  assert.equal(scoresFrom({}, "2026-12-03"), null);
});

test("merge keeps hand-entered fields", () => {
  const before = {
    a: {
      launched: "2026-03",
      shareNumbers: true,
      leads: { count: 34, since: "2026-03-01", asOf: "2026-12-01" },
      pagespeed: { ...scores, performance: 50, measured: "2026-11-01" },
    },
  };
  const after = merge(before, "a", scores);
  assert.deepEqual(after.a.leads, before.a.leads);
  assert.equal(after.a.shareNumbers, true);
  assert.equal(after.a.launched, "2026-03");
  assert.deepEqual(after.a.pagespeed, scores);
  assert.equal(before.a.pagespeed.performance, 50, "input is not mutated");
});

test("merge keeps old scores on failure", () => {
  const before = { a: { pagespeed: scores, launched: "2026-03" } };
  assert.deepEqual(merge(before, "a", null), before);
});

test("merge moves the first replaced reading to previous", () => {
  const old = { ...scores, performance: 80, measured: "2026-11-01" };
  const after = merge({ a: { pagespeed: old } }, "a", scores);
  assert.deepEqual(after.a.pagespeed, scores);
  assert.deepEqual(after.a.previous, old);
});

test("merge keeps the lowest score per category in previous", () => {
  const floorBefore = { ...scores, measured: "2026-10-01", performance: 84, accessibility: 99 };
  const old = { ...scores, measured: "2026-11-01", performance: 91, accessibility: 92 };
  const after = merge({ a: { pagespeed: old, previous: floorBefore } }, "a", scores);
  assert.deepEqual(after.a.pagespeed, scores);
  assert.deepEqual(after.a.previous, {
    ...scores,
    measured: "2026-10-01",
    performance: 84,
    accessibility: 92,
  });
});

test("merge adds a new slug", () => {
  assert.deepEqual(merge({}, "b", scores), { b: { pagespeed: scores } });
});
