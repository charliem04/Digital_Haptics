import type { CaseStudy, ProofCard, ProofFile } from "../content/types";

/**
 * Client proof for Home (docs/superpowers/specs/2026-12-03-trust-sections-design.md §5.2).
 *
 * Pure on purpose, like lib/intake-rules.ts: type-only imports and no
 * path aliases, so `node --test` can load it (worker/test/proof.test.ts).
 *
 * - Only cases with a PageSpeed measurement get a card, in case order.
 * - Proof for a slug with no published case is ignored.
 * - Leads and search show only with the client's `shareNumbers` consent,
 *   and never on a demo build.
 */
export function selectProofCards(cases: CaseStudy[], proof: ProofFile): ProofCard[] {
  return cases.flatMap((c): ProofCard[] => {
    const entry = proof[c.slug];
    if (!entry?.pagespeed) return [];
    const demo = c.demo === true;
    const share = entry.shareNumbers === true && !demo;
    return [
      {
        slug: c.slug,
        client: c.client,
        trade: c.trade,
        location: c.location,
        launched: entry.launched,
        demo,
        pagespeed: entry.pagespeed,
        leads: share ? entry.leads : undefined,
        search: share ? entry.search : undefined,
      },
    ];
  });
}
