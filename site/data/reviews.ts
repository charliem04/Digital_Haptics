/**
 * ════════════════════════════════════════════════════════════════════
 *  Hand-picked client reviews for the home page (components/home/
 *  Reviews.tsx). Empty = the section doesn't render.
 *
 *  Rules for adding one:
 *  - Quote it word for word. Trim only with "…", never reword.
 *  - Name the person as the review shows it (Google shows first name
 *    and initial, or whatever they chose). Ask before using a full name
 *    or their company.
 *  - Keep the real star rating.
 *  - `source: "google"` only for reviews actually on the Business
 *    Profile; anything sent to you directly is "direct".
 *  - `date` is when it was written (YYYY-MM), shown as "Month YYYY".
 *
 *  Hardcoded rather than pulled from the Places API on purpose: we pick
 *  which ones show, they're in the HTML for search engines, and the
 *  page makes no extra request (decided 2026-12-09).
 * ════════════════════════════════════════════════════════════════════
 */
export type ClientReview = {
  /** As the reviewer is named on Google, e.g. "Danielle R." */
  author: string;
  /** Their business, only with permission. */
  business?: string;
  /** Whole stars, 1–5. */
  rating: 1 | 2 | 3 | 4 | 5;
  /** Word for word. */
  text: string;
  /** YYYY-MM. */
  date: string;
  source: "google" | "direct";
};

export const reviews: ClientReview[] = [];
