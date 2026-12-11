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
 * A `previous` reading lower than `value` sits as a small ring on the
 * lower right, overlapping the main one: the lowest score the site has
 * been measured at. It pops in once the count has finished.
 *
 * Inside a card (`.proof-card`) the ring also waits for the whole card
 * to be in its row: on phones and mid-size screens the row is a swipe
 * carousel with the next card peeking in, and a peeking card's rings
 * wait at 0 until it's swiped or clicked over to. Rings that share an
 * `id` (a card and its looping copies in ProofCards) play once between
 * them: when one starts, the others run the same count in step, so the
 * carousel's jump from a card to its copy lands mid-count, never on a
 * replay or a snap to the end.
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

/** The badge's own ring, smaller and thinner. */
const BR = 13;
const BC = 2 * Math.PI * BR;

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

const clampScore = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/**
 * When each ring id started its count, and how to start the other copies
 * with that id at the same moment.
 */
const started = new Map<string, number>();
const followers = new Map<string, Set<(start: number) => void>>();
/** The whole run, badge pop included. */
const RUN_MS = DURATION - 200 + 420;

export function ScoreRing({
  label,
  value,
  previous,
  id,
}: {
  label: string;
  /** Shared by copies of the same ring; they play once between them. */
  id?: string;
  value: number;
  /** The earlier reading; shown only when the score has gone up. */
  previous?: number;
}) {
  const v = clampScore(value);
  const was = previous == null ? undefined : clampScore(previous);
  const rose = was != null && was < v;
  const badgeRef = useRef<HTMLSpanElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const arcRef = useRef<SVGCircleElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const arc = arcRef.current;
    const num = numRef.current;
    const badge = badgeRef.current;
    if (!el || !arc || !num || v === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Written straight to the elements; React rendered the final reading
    // and never renders this ring again.
    const show = (n: number) => {
      num.textContent = String(n);
      arc.style.strokeDashoffset = String(offsetFor(n));
      arc.style.stroke = BAND_COLOR[scoreBand(n)];
      arc.style.opacity = n === 0 ? "0" : "1";
      if (badge) badge.style.opacity = n === v ? "1" : "0";
    };

    let frame = 0;
    let animations: Animation[] = [];
    let seen = false; // the ring is on screen
    let whole = true; // its card is all the way into its row
    const done = () => {
      io.disconnect();
      cardIo?.disconnect();
    };
    // Count up as from `start` (a performance.now() time): now for the
    // ring that starts it, earlier for a copy joining part way through.
    const run = (start: number) => {
      done();
      if (id) followers.get(id)?.delete(follow);
      // The resting state is the final reading; the animations play
      // over it from 0 and leave it showing when they end.
      show(v);
      num.textContent = "0";
      const timing = { duration: DURATION };
      animations = [
        arc.animate(
          [{ strokeDashoffset: String(offsetFor(0)) }, { strokeDashoffset: String(offsetFor(v)) }],
          { ...timing, easing: EASE_OUT_CUBIC }
        ),
        arc.animate(bandKeyframes(v), { ...timing, easing: "linear" }),
      ];
      if (badge)
        animations.push(
          badge.animate(
            [
              { opacity: 0, transform: "scale(0.4)" },
              { opacity: 1, transform: "scale(1.12)", offset: 0.7 },
              { opacity: 1, transform: "scale(1)" },
            ],
            {
              duration: 420,
              delay: DURATION - 200,
              easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
              fill: "backwards",
            }
          )
        );
      const elapsed = performance.now() - start;
      animations.forEach((a) => (a.currentTime = elapsed));
      let shown = -1;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION);
        const n = countAt(v, t);
        if (n !== shown) {
          shown = n;
          num.textContent = String(n);
        }
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      tick(performance.now());
    };

    // Another copy of this ring started: run in step with it, so when the
    // carousel jumps from one copy to the other the count carries on.
    const follow = (start: number) => run(start);

    const play = () => {
      if (!seen || !whole || (id && started.has(id))) return;
      const start = performance.now();
      if (id) {
        started.set(id, start);
        followers.get(id)?.forEach((f) => f !== follow && f(start));
      }
      run(start);
    };

    // Drop to 0 only once the ring is known to be off screen or its card
    // to be peeking, so a ring already in view never flashes its score,
    // then 0, then counts.
    const io = new IntersectionObserver(
      ([entry]) => {
        seen = !!entry?.isIntersecting;
        if (!seen) show(0);
        play();
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    const card = el.closest<HTMLElement>(".proof-card");
    const row = card?.closest<HTMLElement>(".proof-row");
    const cardIo =
      card && row
        ? new IntersectionObserver(
            ([entry]) => {
              whole = (entry?.intersectionRatio ?? 0) >= 0.9;
              if (!whole) show(0);
              play();
            },
            { root: row, threshold: [0, 0.9] }
          )
        : null;
    if (card) {
      whole = false;
      cardIo?.observe(card);
    }
    if (id) {
      const at = started.get(id);
      if (at != null) {
        // A copy mounting after its twin started: join in, or rest at
        // the final reading if the run is already over.
        if (performance.now() - at >= RUN_MS) {
          done();
          return;
        }
        run(at);
      } else {
        if (!followers.has(id)) followers.set(id, new Set());
        followers.get(id)!.add(follow);
      }
    }
    return () => {
      done();
      if (id) followers.get(id)?.delete(follow);
      cancelAnimationFrame(frame);
      animations.forEach((a) => a.cancel());
      show(v);
    };
  }, [v, id]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={`${label} ${v} out of 100${rose ? `, up from ${was}` : ""}`}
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
        {rose && (
          <span
            ref={badgeRef}
            aria-hidden
            className="absolute -bottom-1.5 -right-2.5 flex size-8 items-center justify-center rounded-control bg-card"
          >
            <svg viewBox="0 0 32 32" className="absolute inset-0 size-full -rotate-90">
              <circle
                cx="16"
                cy="16"
                r={BR}
                fill="none"
                strokeWidth="2.5"
                className="stroke-current text-line/40"
              />
              <circle
                cx="16"
                cy="16"
                r={BR}
                fill="none"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={BC}
                strokeDashoffset={BC * (1 - was / 100)}
                stroke={BAND_COLOR[scoreBand(was)]}
              />
            </svg>
            <span className="relative font-body text-room-caption font-medium tabular-nums leading-none text-muted">
              {was}
            </span>
          </span>
        )}
      </div>
      <span aria-hidden className="text-center text-room-small text-muted">
        {label}
      </span>
    </div>
  );
}
