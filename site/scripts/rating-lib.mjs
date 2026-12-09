/**
 * Pure helpers for `npm run rating` (scripts/rating.mjs). Tested by
 * scripts/test/rating.test.mjs. Shape matches GoogleRating in
 * lib/google-rating.ts.
 */

/**
 * Places API (New) Place Details → { rating, count, checked }, or null
 * if Google sent nothing usable. Zero reviews is a real answer:
 * { rating: null, count: 0 }.
 */
export function ratingFrom(place, today) {
  if (!place || typeof place !== "object") return null;
  const count =
    typeof place.userRatingCount === "number" && place.userRatingCount > 0
      ? Math.floor(place.userRatingCount)
      : 0;
  if (count === 0) return { rating: null, count: 0, checked: today };
  if (typeof place.rating !== "number" || place.rating < 1 || place.rating > 5) return null;
  return { rating: Math.round(place.rating * 10) / 10, count, checked: today };
}
