/**
 * ════════════════════════════════════════════════════════════════════
 *  CONTENT TYPES — the contract between content and components.
 *
 *  Everything lib/content.ts returns has one of these shapes. Service,
 *  City, case study and post types are added with their pages.
 * ════════════════════════════════════════════════════════════════════
 */

export type Photo = {
  src: string;
  alt: string;
  /** Intrinsic pixels, so the box is reserved before the image lands. */
  width: number;
  height: number;
  caption?: string;
};

export type Faq = {
  q: string;
  a: string;
};

/** The CTA band that closes a page, in that page's own words. */
export type CtaCopy = {
  heading: string;
  body: string;
};

/** Per-page <head> content. */
export type PageMeta = {
  title: string;
  description: string;
  /** Path with leading and trailing slash, e.g. "/services/web-design/". */
  path: string;
};

/**
 * A service item in the hero sidebar / mobile band (PLAN §4.5),
 * e.g. ACT.01 — DESIGN.
 */
export type Act = {
  code: string;
  name: string;
  blurb: string;
  /** The signal-filled one. */
  highlight?: boolean;
};

/** One step of the lead-flow panel (🚩 FEATURE_AUTOMATIONS). */
export type LeadFlowStep = {
  key: string;
  value: string;
};

/** A service (PLAN §5, §6): card, sub-page and pricing line. */
export type Service = {
  slug: string;
  /** Boxed label code, e.g. ACT.01. */
  code: string;
  name: string;
  /** One line for cards and the hero sidebar. */
  short: string;
  /** Sub-page opening paragraph. */
  lead: string;
  included: string[];
  forWho: string[];
  faq: Faq[];
  /** Pricing page line, e.g. "Websites from [PRICE]". */
  price: string;
  /** The figure alone, for the pricing page: "$1,000". */
  priceFrom: string;
  /** What the figure is per: "per project", "per month". */
  priceUnit: string;
  /** Case-study `systems` value that marks a case as relevant here. */
  system: string;
  /**
   * Extras sold on top of what's included (Integrations): `included` is
   * then what every client gets, and the price applies to these.
   */
  addOns?: string[];
  /** One line under the price on /pricing, e.g. what comes free. */
  pricingNote?: string;
  /** Home's value rows (spec 2026-12-03 §5.3): one sentence each. */
  problem: string;
  outcome: string;
  result: string;
  /** Not offered yet: shown only in preview builds. */
  draft?: boolean;
  /** Care's inclusions, listed in its row on Home. */
  careIncludes?: string[];
  /** Which price group it sits in on Home and /pricing (spec 2026-12-04 body polish §3). */
  billing?: "one-time" | "monthly";
  /** Not sold on its own: shown instead of a price, e.g. "Included with every website and Care". */
  includedWith?: string;
  /** The price is the price, not a starting point (Care): no "From". */
  fixedPrice?: boolean;
  /** A note shown with the price, e.g. "Required with every website". */
  requiredNote?: string;
  /** A blog post that goes deeper, linked from the service page. */
  guide?: { slug: string; label: string };
};

/** One step of a process strip (PLAN §5). */
export type ProcessStep = {
  name: string;
  body: string;
};

/** A key/value result on a case study. Placeholders until confirmed. */
export type CaseResult = {
  label: string;
  value: string;
};

/**
 * A case study (PLAN §5 Work, §6): frontmatter of content/work/*.mdx.
 *
 * Shown in production only when BOTH `published` and `permission` are
 * true (PLAN §10: unpublished until the client confirms). Preview
 * builds also show drafts, labelled, with the client name held back
 * until `permission` is true.
 */
export type CaseStudy = {
  slug: string;
  client: string;
  trade: string;
  location: string;
  systems: string[];
  liveUrl?: string;
  heroImage?: Photo;
  /** Smaller copy of the desktop screenshot, for case cards. */
  cardImage?: Photo;
  /** Phone screenshot, shown beside the desktop one. */
  mobileImage?: Photo;
  /** A proposed build that isn't the business's live website. */
  demo?: boolean;
  results: CaseResult[];
  featured: boolean;
  order: number;
  published: boolean;
  permission: boolean;
  summary: string;
  /** Computed: visible in this build but not publishable yet. */
  draft: boolean;
};

/** A select or checkbox option (PLAN §5, /start). */
export type Option = { value: string; label: string };

/* ── Client proof (data/proof.json, docs/superpowers/specs/2026-12-03) ── */

/** Mobile PageSpeed Insights scores, 0–100, from `npm run proof`. */
export type PageSpeedScores = {
  measured: string;
  strategy: "mobile";
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
};

/**
 * One client's measurements. `pagespeed` comes from `npm run proof`;
 * everything else is entered by hand. Leads and search show only with
 * `shareNumbers: true`, set once the client agrees.
 */
export type ProofEntry = {
  launched?: string;
  shareNumbers?: boolean;
  pagespeed?: PageSpeedScores;
  /**
   * The floor: the lowest score each category has had in any earlier
   * reading, kept by `npm run proof`. A ring shows it as a small badge
   * only where the current score is higher.
   */
  previous?: PageSpeedScores;
  leads?: { count: number; since: string; asOf: string };
  search?: { clicks: number; impressions?: number; from: string; to: string };
};

/** data/proof.json, keyed by case slug. */
export type ProofFile = Record<string, ProofEntry>;

/** A measured case, ready for Home's proof section. */
export type ProofCard = {
  slug: string;
  client: string;
  trade: string;
  location: string;
  launched?: string;
  pagespeed: PageSpeedScores;
  previous?: PageSpeedScores;
  leads?: ProofEntry["leads"];
  search?: ProofEntry["search"];
};
