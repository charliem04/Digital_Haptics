import type {
  CaseStudy,
  PageSpeedScores,
  ProofCard,
  ProofEntry,
  ProofFile,
} from "../content/types";

/**
 * Client proof for Home (docs/superpowers/specs/2026-12-03-trust-sections-design.md §5.2).
 *
 * Pure on purpose, like lib/intake-rules.ts: type-only imports and no
 * path aliases, so `node --test` can load it (worker/test/proof.test.ts).
 *
 * - Only cases with a PageSpeed measurement get a card, in case order.
 * - Proof for a slug with no published case is ignored.
 * - Demo builds get no card (owner, 2026-12-04): a demo site blocks
 *   search engines, so its SEO score would read as weak work.
 * - Leads and search show only with the client's `shareNumbers` consent.
 * - proof.json is edited by hand, so a malformed block is dropped rather
 *   than shown as "NaN" (spec §2 anti-goal: no number we can't back up).
 */
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function validScores(p: PageSpeedScores | undefined): p is PageSpeedScores {
  return (
    !!p &&
    typeof p.measured === "string" &&
    [p.performance, p.accessibility, p.bestPractices, p.seo].every(num)
  );
}

const validLeads = (l: ProofEntry["leads"]) =>
  l && num(l.count) && typeof l.since === "string" && typeof l.asOf === "string" ? l : undefined;

const validSearch = (s: ProofEntry["search"]) =>
  s && num(s.clicks) && typeof s.from === "string" && typeof s.to === "string" ? s : undefined;

export function selectProofCards(cases: CaseStudy[], proof: ProofFile): ProofCard[] {
  return cases.flatMap((c): ProofCard[] => {
    const entry = proof[c.slug];
    if (!validScores(entry?.pagespeed)) return [];
    if (c.demo === true) return [];
    const share = entry.shareNumbers === true;
    return [
      {
        slug: c.slug,
        client: c.client,
        trade: c.trade,
        location: c.location,
        launched: entry.launched,
        pagespeed: entry.pagespeed,
        previous: validScores(entry.previous) ? entry.previous : undefined,
        leads: share ? validLeads(entry.leads) : undefined,
        search: share ? validSearch(entry.search) : undefined,
      },
    ];
  });
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-03" or "2026-03-01" → "Mar 2026"; anything else is returned as is. */
export function monthYear(iso: string): string {
  const [y, m] = iso.split("-").map(Number);
  return y && m && m >= 1 && m <= 12 ? `${MONTHS[m - 1]} ${y}` : iso;
}

/** The window a lead count covers, e.g. "Mar 2026 to Dec 2026". */
export function leadsPeriod(l: NonNullable<ProofEntry["leads"]>): string {
  return `${monthYear(l.since)} to ${monthYear(l.asOf)}`;
}

/** The window the Search Console figures cover. */
export function searchPeriod(s: NonNullable<ProofEntry["search"]>): string {
  return `${monthYear(s.from)} to ${monthYear(s.to)}`;
}
