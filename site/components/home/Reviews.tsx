import { site } from "@/site.config";
import { reviews, type ClientReview } from "@/data/reviews";
import { monthYear } from "@/lib/proof";
import { PagePane } from "@/components/page/PagePane";
import { SectionHead } from "@/components/page/SectionHead";
import { MoreLink } from "@/components/MoreLink";

/**
 * ════════════════════════════════════════════════════════════════════
 *  Home's client reviews: the hand-picked quotes in data/reviews.ts,
 *  plus the way to Google (read them all, or leave one).
 *
 *  Renders nothing while data/reviews.ts is empty, so the home page
 *  never shows an empty section.
 * ════════════════════════════════════════════════════════════════════
 */
function Stars({ rating }: { rating: number }) {
  return (
    <span
      role="img"
      aria-label={`${rating} out of 5 stars`}
      className="inline-flex gap-0.5 text-amber"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 20 20" className="size-4" aria-hidden>
          <path
            d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z"
            fill={n <= rating ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </svg>
      ))}
    </span>
  );
}

function Card({ review }: { review: ClientReview }) {
  return (
    <li>
      <figure className="flex h-full flex-col gap-4 rounded-panel border border-line bg-card p-5 lg:p-6">
        <Stars rating={review.rating} />
        <blockquote className="text-room-body text-text">
          <p className="whitespace-pre-line">{review.text}</p>
        </blockquote>
        <figcaption className="mt-auto text-room-small text-muted">
          <span className="text-text">{review.author}</span>
          {review.business && <>, {review.business}</>}
          {" · "}
          {monthYear(review.date)}
          {review.source === "google" && <> · on Google</>}
        </figcaption>
      </figure>
    </li>
  );
}

export function Reviews() {
  if (reviews.length === 0) return null;
  const { googleBusiness } = site.socials;
  const { writeUrl } = site.reviews;

  return (
    <PagePane labelledBy="reviews">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHead id="reviews" label="Reviews" title="What clients say" />
        <div className="flex flex-col gap-2 lg:items-end">
          {googleBusiness && <MoreLink href={googleBusiness}>All reviews on Google</MoreLink>}
          {writeUrl && <MoreLink href={writeUrl}>Worked with us? Leave a review</MoreLink>}
        </div>
      </div>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reviews.map((r) => (
          <Card key={`${r.author}-${r.date}`} review={r} />
        ))}
      </ul>
    </PagePane>
  );
}
