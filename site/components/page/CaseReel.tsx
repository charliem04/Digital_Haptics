import type { CaseStudy } from "@/content/types";
import { CaseCard } from "@/components/CaseCard";
import { caseCardProps } from "./CaseGrid";
import { ReelViewport } from "./ReelViewport";

/**
 * `inert` as an empty string: React 18 only writes it that way, though
 * its types (from a newer React) ask for a boolean.
 */
const INERT = { inert: "" } as unknown as { inert: boolean };

/** The cards three times over: a copy each side of the real set, so the row loops. */
export const REEL_COPIES = 3;

/**
 * ════════════════════════════════════════════════════════════════════
 *  CASE REEL: every published case in a still row that loops both ways
 *  (Home's Recent work).
 *
 *  It used to drift sideways on its own (2026-11-25); since 2026-12-06 it
 *  holds still (owner's call: a more professional look) and you move it:
 *  swipe, scroll, or the round buttons set into notches on the section's
 *  sides (ReelViewport). Cards keep case order (`order` in the MDX).
 *
 *  The middle set is the real one. The copies either side are hidden
 *  from screen readers and the keyboard, so each case is met once.
 * ════════════════════════════════════════════════════════════════════
 */
export function CaseReel({ cases }: { cases: CaseStudy[] }) {
  return (
    <ReelViewport label="Case studies" count={cases.length}>
      <ul className="case-reel-list">
        {Array.from({ length: REEL_COPIES }, (_, copy) =>
          cases.map((c, i) => {
            const real = copy === 1;
            return (
              <li
                key={`${copy}-${c.slug}`}
                aria-hidden={real ? undefined : true}
                {...(real ? {} : INERT)}
              >
                <CaseCard
                  {...caseCardProps(c, i)}
                  layout="reel"
                  widget={false}
                  className="h-full"
                />
              </li>
            );
          })
        )}
      </ul>
    </ReelViewport>
  );
}
