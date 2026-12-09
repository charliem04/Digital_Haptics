import ratingJson from "@/data/google-rating.json";

/**
 * Digital Haptics' Google rating, as last saved by `npm run rating`
 * (scripts/rating.mjs → data/google-rating.json). Shown in Home's
 * reviews section; it changes only when that script is run and the
 * result is committed and deployed.
 */

/**
 * Digital Haptics' own Google Business Profile. A pure service-area
 * business: Places Text Search only finds it with
 * `includePureServiceAreaBusinesses: true`. scripts/rating.mjs holds a
 * copy (it can't import this file); change both together.
 */
export const GOOGLE_PLACE_ID = "ChIJT5wNXGhxtwcRC-y2GSf4WB4";

export type GoogleRating = {
  /** Average stars, e.g. 4.9; null when there are no reviews. */
  rating: number | null;
  /** Total reviews on the profile. */
  count: number;
  /** YYYY-MM-DD the figure was fetched. */
  checked: string;
};

/** The saved figure, or null when there's nothing worth showing. */
export function googleRating(): (GoogleRating & { rating: number }) | null {
  const r = ratingJson as GoogleRating;
  return typeof r.rating === "number" && r.count > 0 ? { ...r, rating: r.rating } : null;
}
