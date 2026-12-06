"use client";

import { useEffect, useRef } from "react";
import { BAND_COLOR, countAt, scoreBand } from "@/lib/score";

/**
 * One PageSpeed category score as a ring filled to `value` out of 100,
 * the number in the middle and the category underneath. Screen readers
 * get the whole reading as one image label.
 *
 * When the ring scrolls into view the number counts up from 0 and the
 * ring fills clockwise over 1.6s, stepping through PageSpeed's red, yellow and
 * green bands as it goes (spec 2026-12-04 body polish §2). The server
 * HTML holds the final reading, so without JS, or with reduced motion,
 * the score shows as it is.
 *
 * No React render per frame (perf Phase 3, docs/perf/PHASE3.md): the
 * browser runs the fill and the colour steps as Web Animations, set up
 * once, and a small loop writes the number straight into its element.
 */
const R = 26;
const C = 2 * Math.PI * R;
const DURATION = 1600;
/** countAt's ease-out cubic, as a CSS curve, so the fill keeps pace with the number. */
const EASE_OUT_CUBIC = "cubic-bezier(0.33, 1, 0.68, 1)";

const offsetFor = (n: number) => C * (1 - n / 100);

/**
 * When, as a fraction of the run, the count first shows `shown` on its
 * way to `target` (countAt rounds, so `shown` appears from shown - 0.5).
 */
function timeAt(target: number, shown: number): number {
  const eased = Math.min(1, Math.max(0, (shown - 0.5) / target));
  return 1 - Math.cbrt(1 - eased);
}

/**
 * The stroke's colour and visibility over the run, as keyframes that
 * jump at the moments the number enters a new band. Hidden at 0: a
 * round cap on a zero-length dash would show as a dot.
 */
function bandKeyframes(target: number): Keyframe[] {
  const at1 = timeAt(target, 1);
  const frames: Keyframe[] = [
    { offset: 0, opacity: 0, stroke: BAND_COLOR.red },
    { offset: at1, opacity: 0, stroke: BAND_COLOR.red },
    { offset: at1, opacity: 1, stroke: BAND_COLOR.red },
  ];
  for (const edge of [50, 90] as const) {
    if (target < edge) break;
    const t = timeAt(target, edge);
    const before = frames[frames.length - 1].stroke;
    frames.push({ offset: t, opacity: 1, stroke: before });
    frames.push({ offset: t, opacity: 1, stroke: BAND_COLOR[scoreBand(edge)] });
  }
  frames.push({ offset: 1, opacity: 1, stroke: BAND_COLOR[scoreBand(target)] });
  return frames;
}

export function ScoreRing({ label, value }: { label: string; value: number }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const ref = useRef<HTMLDivElement>(null);
  const arcRef = useRef<SVGCircleElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const arc = arcRef.current;
    const num = numRef.current;
    if (!el || !arc || !num || v === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Written straight to the elements; React rendered the final reading
    // and never renders this ring again.
    const show = (n: number) => {
      num.textContent = String(n);
      arc.style.strokeDashoffset = String(offsetFor(n));
      arc.style.stroke = BAND_COLOR[scoreBand(n)];
      arc.style.opacity = n === 0 ? "0" : "1";
    };

    let frame = 0;
    let animations: Animation[] = [];
    // Drop to 0 only once the ring is known to be off screen, so a ring
    // already in view never flashes its score, then 0, then counts.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          show(0);
          return;
        }
        io.disconnect();
        // The resting state is the final reading; the animations play
        // over it from 0 and leave it showing when they end.
        show(v);
        num.textContent = "0";
        const timing = { duration: DURATION };
        animations = [
          arc.animate(
            [
              { strokeDashoffset: String(offsetFor(0)) },
              { strokeDashoffset: String(offsetFor(v)) },
            ],
            { ...timing, easing: EASE_OUT_CUBIC }
          ),
          arc.animate(bandKeyframes(v), { ...timing, easing: "linear" }),
        ];
        const start = performance.now();
        let shown = 0;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / DURATION);
          const n = countAt(v, t);
          if (n !== shown) {
            shown = n;
            num.textContent = String(n);
          }
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      animations.forEach((a) => a.cancel());
      show(v);
    };
  }, [v]);

  return (
    <div
      ref={ref}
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
            className="stroke-current text-line/40"
          />
          <circle
            ref={arcRef}
            cx="32"
            cy="32"
            r={R}
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={C}
            style={{
              strokeDashoffset: offsetFor(v),
              stroke: BAND_COLOR[scoreBand(v)],
              opacity: v === 0 ? 0 : 1,
            }}
          />
        </svg>
        <span
          ref={numRef}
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
