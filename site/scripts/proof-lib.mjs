/**
 * Pure helpers for `npm run proof` (scripts/proof.mjs). Tested by
 * scripts/test/proof.test.mjs. Shapes match ProofFile in content/types.ts.
 */

/** Cases worth measuring: published with permission, and a live link. */
export function targets(cases) {
  return cases
    .filter((c) => c.published === true && c.permission === true && c.demo !== true && c.liveUrl)
    .map((c) => ({ slug: c.slug, url: c.liveUrl }));
}

const CATEGORIES = {
  performance: "performance",
  accessibility: "accessibility",
  bestPractices: "best-practices",
  seo: "seo",
};

/** PageSpeed API response → scores, or null if any category is missing. */
export function scoresFrom(response, today) {
  const categories = response?.lighthouseResult?.categories ?? {};
  const out = { measured: today, strategy: "mobile" };
  for (const [key, id] of Object.entries(CATEGORIES)) {
    const score = categories[id]?.score;
    if (typeof score !== "number" || Number.isNaN(score)) return null;
    out[key] = Math.round(score * 100);
  }
  return out;
}

/** Replace one entry's `pagespeed` only; `null` leaves the file as it was. */
export function merge(file, slug, scores) {
  if (!scores) return file;
  return { ...file, [slug]: { ...file[slug], pagespeed: scores } };
}
