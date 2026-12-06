import { cn } from "@/lib/cn";

/**
 * The round badge (owner's pick, 2026-12-06): a spirit level's vial cut
 * through a circle, the bubble dead centre. This is the small cut from
 * docs/logo/final/masters/dh-symbol-small.svg (wider vial, bigger
 * bubble), the right drawing at 24px and below; keep the two in step.
 * The vial is a real hole, so whatever is behind the badge shows through.
 * Paints in currentColor; decorative (the name beside it is the label).
 */
export const BADGE_PATH =
  "M16 128A112 112 0 1 1 240 128A112 112 0 1 1 16 128ZM84 78H172A50 50 0 0 1 172 178H84A50 50 0 0 1 84 78Z";
export const BUBBLE_PATH = "M82 128A46 26 0 1 1 174 128A46 26 0 1 1 82 128Z";

/** How far the bubble can sit off centre and stay inside the vial, in drawing units. */
export const BUBBLE_TRAVEL = 36;

export function BrandMark({
  id,
  className,
  bubbleClassName,
}: {
  id?: string;
  className?: string;
  /** For motion: the bubble is its own path, so it can slide along the vial. */
  bubbleClassName?: string;
}) {
  return (
    <svg
      id={id}
      aria-hidden="true"
      focusable="false"
      viewBox="16 16 224 224"
      className={cn("block shrink-0", className)}
    >
      <path fill="currentColor" fillRule="evenodd" d={BADGE_PATH} />
      <path fill="currentColor" d={BUBBLE_PATH} className={bubbleClassName} />
    </svg>
  );
}
