import { test } from "node:test";
import assert from "node:assert/strict";
import { selectProofCards } from "../../lib/proof.ts";
import type { CaseStudy, ProofFile } from "../../content/types.ts";

/* lib/proof.ts lives with the site, but like lib/intake-rules.ts it is
   pure, so the worker's node --test run covers it. */

const kase = (slug: string, extra: Partial<CaseStudy> = {}): CaseStudy => ({
  slug,
  client: `Client ${slug}`,
  trade: "Plumbing",
  location: "Scott, LA",
  systems: [],
  liveUrl: `https://${slug}.example/`,
  results: [],
  featured: false,
  order: 1,
  published: true,
  permission: true,
  summary: "",
  draft: false,
  ...extra,
});

const scores = {
  measured: "2026-12-03",
  strategy: "mobile" as const,
  performance: 98,
  accessibility: 100,
  bestPractices: 100,
  seo: 100,
};

const numbers = {
  leads: { count: 34, since: "2026-03-01", asOf: "2026-12-01" },
  search: { clicks: 1240, from: "2026-03-01", to: "2026-11-30" },
};

test("keeps only cases with a pagespeed block, in case order", () => {
  const cards = selectProofCards([kase("a"), kase("b")], { b: { pagespeed: scores } });
  assert.deepEqual(
    cards.map((c) => c.slug),
    ["b"]
  );
});

test("ignores proof for unknown slugs", () => {
  const proof: ProofFile = { gone: { pagespeed: scores } };
  assert.deepEqual(selectProofCards([kase("a")], proof), []);
});

test("hides numbers without consent", () => {
  const [card] = selectProofCards([kase("a")], { a: { pagespeed: scores, ...numbers } });
  assert.equal(card.leads, undefined);
  assert.equal(card.search, undefined);
});

test("shows numbers with consent", () => {
  const [card] = selectProofCards([kase("a")], {
    a: { pagespeed: scores, shareNumbers: true, ...numbers },
  });
  assert.equal(card.leads?.count, 34);
  assert.equal(card.search?.clicks, 1240);
});

test("demo cases never carry numbers", () => {
  const [card] = selectProofCards([kase("a", { demo: true })], {
    a: { pagespeed: scores, shareNumbers: true, ...numbers },
  });
  assert.equal(card.demo, true);
  assert.equal(card.leads, undefined);
  assert.equal(card.search, undefined);
});
