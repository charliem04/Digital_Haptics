"use client";

import { Children, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Divot } from "@/components/page/ReelViewport";

/** React 18 types `inert` as a boolean, but React 18 itself only passes a string. */
const INERT = { inert: "" } as unknown as { inert: boolean };

/**
 * The proof cards' list (ProofSection). From `md` up it's the grid it
 * always was. On phones it's a row you swipe, one card at a time with
 * the next peeking in on the right, so the section takes one card's
 * height rather than three (owner's request, 2026-12-06).
 *
 * On phones it works like the case reel (ReelViewport):
 * - It loops both ways. The cards are there three times; the middle set
 *   is the real one, and when a scroll settles in an outer set the row
 *   jumps by one set to the same card in the middle.
 * - A round white button sits in a notch on each side of the section
 *   (the section needs the .reel-notch-pane class) and moves one card.
 * - Dots under the row show which card is in view and jump to one.
 *
 * Every card spans the row's `rows` tracks and lines its parts up on
 * them (subgrid), so the score rings sit at the same height in every
 * card however long the client's name is.
 *
 * Score rings count up only once their whole card is in the row, so the
 * peeking card waits at 0 until it's swiped or clicked over to. A card
 * and its copies share ring ids, so going round the loop never replays
 * one (ScoreRing).
 *
 * Styles: app/motion.css, "Proof cards".
 */
export function ProofCards({ rows, children }: { rows: number; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const count = Children.count(children);
  const loops = count > 1;
  const [active, setActive] = useState(0);
  // The notched section, once found, and whether the row is a carousel now.
  const [pane, setPane] = useState<HTMLElement | null>(null);
  const [carousel, setCarousel] = useState(false);

  // Every card in the row, copies included, in order.
  const items = (el: HTMLElement) => el.querySelectorAll<HTMLElement>(":scope > ul > li");

  // Distance from one card to the next (card width and gap).
  const stride = (el: HTMLElement) => {
    const all = items(el);
    const a = all[0];
    const b = all[1];
    return a && b ? b.offsetLeft - a.offsetLeft : el.clientWidth;
  };

  // One set's width. 0 from md up, where the copies are hidden.
  const setWidth = (el: HTMLElement) => {
    const all = items(el);
    const a = all[0];
    const b = all[count];
    return a?.offsetParent && b?.offsetParent ? b.offsetLeft - a.offsetLeft : 0;
  };

  useEffect(() => {
    const el = row.current;
    if (!el || !loops) return;

    const recenter = () => {
      const w = setWidth(el);
      if (!w) return;
      if (el.scrollLeft < w * 0.5) el.scrollLeft += w;
      else if (el.scrollLeft > w * 1.5) el.scrollLeft -= w;
    };

    let frame = 0;
    const measure = () => {
      frame = 0;
      const i = Math.round(el.scrollLeft / stride(el));
      setActive(((i % count) + count) % count);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    let timer = 0;
    const settle = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(recenter, 140);
    };
    const hasScrollEnd = "onscrollend" in window;
    el.addEventListener("scroll", onScroll, { passive: true });
    if (hasScrollEnd) el.addEventListener("scrollend", recenter);
    else el.addEventListener("scroll", settle, { passive: true });

    // The section the notches are cut from: cut them, at the row's middle,
    // only while the row is a carousel.
    const host = el.closest<HTMLElement>(".reel-notch-pane");
    setPane(host);
    const place = () => {
      const on = setWidth(el) > 0;
      setCarousel(on);
      if (!host) return;
      if (!on) {
        delete host.dataset.notch;
        return;
      }
      const box = host.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      host.style.setProperty("--notch-y", `${r.top - box.top + r.height / 2}px`);
      host.dataset.notch = "";
    };

    // Start on the real (middle) set.
    el.scrollLeft = setWidth(el);
    place();
    const sized = new ResizeObserver(() => {
      place();
      recenter();
    });
    sized.observe(el);
    if (host) sized.observe(host);

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("scrollend", recenter);
      el.removeEventListener("scroll", settle);
      sized.disconnect();
      if (host) delete host.dataset.notch;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, loops]);

  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const go = (i: number) => {
    const el = row.current;
    if (!el) return;
    el.scrollTo({ left: setWidth(el) + i * stride(el), behavior: reduce() ? "auto" : "smooth" });
  };

  const step = (dir: -1 | 1) => {
    const el = row.current;
    if (!el) return;
    el.scrollBy({ left: dir * stride(el), behavior: reduce() ? "auto" : "smooth" });
  };

  const copy = (
    <ul aria-hidden className="proof-copy" {...INERT}>
      {children}
    </ul>
  );

  const buttons = carousel ? (
    <>
      <Divot side="left" label="Previous client" onClick={() => step(-1)} />
      <Divot side="right" label="Next client" onClick={() => step(1)} />
    </>
  ) : null;

  return (
    <div className="flex flex-col gap-4">
      <div ref={row} className="proof-row" style={{ "--proof-rows": rows } as CSSProperties}>
        {loops && copy}
        <ul>{children}</ul>
        {loops && copy}
      </div>
      {pane ? createPortal(buttons, pane) : buttons}
      {loops && (
        <div className="flex justify-center gap-1 md:hidden">
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show client ${i + 1} of ${count}`}
              aria-current={i === active || undefined}
              className="group flex size-6 items-center justify-center"
            >
              <span
                className={
                  i === active
                    ? "block h-2 w-5 rounded-control bg-amber transition-all"
                    : "block size-2 rounded-control bg-line transition-all group-hover:bg-muted"
                }
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
