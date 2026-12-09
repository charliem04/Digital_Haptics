import { googleRating } from "@/lib/google-rating";
import { Stars } from "./Stars";

/**
 * The Google rating beside the hand-picked reviews, e.g.
 * "★★★★★ 4.9 · 12 Google reviews". The figure is the one last saved by
 * `npm run rating` (data/google-rating.json), so it's in the HTML and
 * changes only when you refresh it. Renders nothing with no reviews.
 */
export function GoogleRating() {
  const data = googleRating();
  if (!data) return null;

  return (
    <p className="flex items-center gap-2 text-room-small text-muted">
      {/* Decorative: the figure beside it says the same thing exactly. */}
      <span aria-hidden className="inline-flex">
        <Stars rating={Math.round(data.rating)} />
      </span>
      <span>
        <span className="sr-only">Rated </span>
        <span className="font-medium tabular-nums text-text">{data.rating.toFixed(1)}</span>
        <span className="sr-only"> out of 5 from</span>
        <span aria-hidden> · </span>
        {data.count} Google {data.count === 1 ? "review" : "reviews"}
      </span>
    </p>
  );
}
