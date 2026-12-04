/**
 * One PageSpeed category score as a ring filled to `value` out of 100,
 * the number in the middle and the category underneath. Screen readers
 * get the whole reading as one image label.
 */
const R = 26;
const C = 2 * Math.PI * R;

export function ScoreRing({ label, value }: { label: string; value: number }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="img"
      aria-label={`${label} ${v} out of 100`}
      className="flex flex-col items-center gap-2"
    >
      <div className="relative size-16">
        <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden>
          <circle
            cx="32"
            cy="32"
            r={R}
            fill="none"
            strokeWidth="5"
            className="stroke-current text-line"
          />
          <circle
            cx="32"
            cy="32"
            r={R}
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - v / 100)}
            className="stroke-current text-amber"
          />
        </svg>
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center font-body text-room-step font-medium tabular-nums text-text"
        >
          {v}
        </span>
      </div>
      <span aria-hidden className="text-center text-room-small text-muted">
        {label}
      </span>
    </div>
  );
}
