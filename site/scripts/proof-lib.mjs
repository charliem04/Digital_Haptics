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

/**
 * The lower of two readings in each category: the floor a site has been
 * measured at. `measured` is the earlier of the two dates.
 */
export function floor(a, b) {
  if (!a) return b;
  if (!b) return a;
  const out = { ...a, measured: a.measured < b.measured ? a.measured : b.measured };
  for (const key of Object.keys(CATEGORIES)) out[key] = Math.min(a[key], b[key]);
  return out;
}

/**
 * Replace one entry's `pagespeed`; `null` leaves the file as it was.
 * The reading it replaces is folded into `previous`, which keeps the
 * lowest score each category has ever had, so a card's badge always
 * shows how far the site has come from its floor.
 */
export function merge(file, slug, scores) {
  if (!scores) return file;
  const entry = file[slug] ?? {};
  const previous = floor(entry.previous, entry.pagespeed);
  return {
    ...file,
    [slug]: { ...entry, ...(previous ? { previous } : {}), pagespeed: scores },
  };
}
