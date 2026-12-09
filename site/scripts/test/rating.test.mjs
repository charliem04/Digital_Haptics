import { test } from "node:test";
import assert from "node:assert/strict";
import { ratingFrom } from "../rating-lib.mjs";

const today = "2026-12-09";

test("rating: rounds to one decimal, keeps the count and the date", () => {
  assert.deepEqual(ratingFrom({ rating: 4.86, userRatingCount: 12 }, today), {
    rating: 4.9,
    count: 12,
    checked: today,
  });
});

test("rating: no reviews is a real answer, not a failure", () => {
  const none = { rating: null, count: 0, checked: today };
  assert.deepEqual(ratingFrom({}, today), none);
  assert.deepEqual(ratingFrom({ rating: 5, userRatingCount: 0 }, today), none);
});

test("rating: a count with no usable rating is a failure", () => {
  assert.equal(ratingFrom({ userRatingCount: 3 }, today), null);
  assert.equal(ratingFrom({ rating: 9, userRatingCount: 3 }, today), null);
  assert.equal(ratingFrom({ rating: "5", userRatingCount: 3 }, today), null);
  assert.equal(ratingFrom(null, today), null);
});
