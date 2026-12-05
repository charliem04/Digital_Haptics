"use client";

import { useEffect, useRef, useState } from "react";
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
 */
const R = 26;
const C = 2 * Math.PI * R;
const DURATION = 1600;

export function ScoreRing({ label, value }: { label: string; value: number }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const [n, setN] = useState(v);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    // Drop to 0 only once the ring is known to be off screen, so a ring
    // already in view never flashes its score, then 0, then counts.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          setN(0);
          return;
        }
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / DURATION);
          setN(countAt(v, t));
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
      setN(v);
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
            cx="32"
            cy="32"
            r={R}
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - n / 100)}
            style={{ stroke: BAND_COLOR[scoreBand(n)], opacity: n === 0 ? 0 : 1 }}
          />
        </svg>
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center font-body text-room-step font-medium tabular-nums text-text"
        >
          {n}
        </span>
      </div>
      <span aria-hidden className="text-center text-room-small text-muted">
        {label}
      </span>
    </div>
  );
}
