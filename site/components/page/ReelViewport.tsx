"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Gap between cards, px (.case-reel-list). */
const GAP = 24;

/**
 * The scrolling part of the case reel (CaseReel): a still row of cards
 * that loops both ways (owner's request, 2026-12-06).
 *
 * - Swipe it with a thumb or scroll it with a trackpad; cards snap.
 * - The row holds the cards three times. It starts on the middle set, and
 *   whenever a scroll settles in an outer set it jumps by one set width to
 *   the same card in the middle set, so it never runs out either way. The
 *   jump lands on an identical card, so it can't be seen.
 * - A round white button sits in a shallow notch on each side of the
 *   section, centred on its edge, and moves one card (styles:
 *   app/motion.css, "Case reel"). Both always work: the row has no end.
 * - Without JavaScript it's a plain scrolling row with no buttons.
 */
export function ReelViewport({
  label,
  count,
  children,
}: {
  label: string;
  /** Cards in one set. */
  count: number;
  children: ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  // The notched section, once found: the buttons render onto it.
  const [pane, setPane] = useState<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = scroller.current;
    const list = el?.querySelector("ul");
    if (!el || !list || count === 0) return;

    // One set's width: from the first card to the first card of the next set.
    const setWidth = () => {
      const items = list.children;
      const a = items[0] as HTMLElement | undefined;
      const b = items[count] as HTMLElement | undefined;
      return a && b ? b.offsetLeft - a.offsetLeft : 0;
    };

    // Keep the view inside the middle set.
    const recenter = () => {
      const w = setWidth();
      if (!w) return;
      if (el.scrollLeft < w * 0.5) el.scrollLeft += w;
      else if (el.scrollLeft > w * 1.5) el.scrollLeft -= w;
    };

    // Start on the real (middle) set. Same cards as the first set, so the
    // jump from the server's starting point doesn't show.
    el.scrollLeft = setWidth();
    setReady(true);

    // Recentre once a scroll settles; browsers without scrollend get a
    // short pause instead.
    let timer = 0;
    const settle = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(recenter, 140);
    };
    const hasScrollEnd = "onscrollend" in window;
    if (hasScrollEnd) el.addEventListener("scrollend", recenter);
    else el.addEventListener("scroll", settle, { passive: true });

    // The section the notches are cut from (app/motion.css,
    // .reel-notch-pane): tell it where the row's middle is.
    const host = el.closest<HTMLElement>(".reel-notch-pane");
    setPane(host);
    const place = () => {
      if (!host) return;
      const row = el.getBoundingClientRect();
      const box = host.getBoundingClientRect();
      host.style.setProperty("--notch-y", `${row.top - box.top + row.height / 2}px`);
      host.dataset.notch = "";
    };
    place();
    const sized = new ResizeObserver(() => {
      place();
      recenter();
    });
    sized.observe(el);
    if (host) sized.observe(host);

    return () => {
      window.clearTimeout(timer);
      el.removeEventListener("scrollend", recenter);
      el.removeEventListener("scroll", settle);
      sized.disconnect();
      if (host) delete host.dataset.notch;
    };
  }, [count]);

  const step = (dir: -1 | 1) => {
    const el = scroller.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: dir * (card.getBoundingClientRect().width + GAP),
      behavior: reduce ? "auto" : "smooth",
    });
  };

  // On the section when there is one (outside the notch cut, so they stay
  // whole), otherwise beside the row. Only once the script is running.
  const buttons = ready ? (
    <>
      <Divot side="left" label="Previous case study" onClick={() => step(-1)} />
      <Divot side="right" label="Next case study" onClick={() => step(1)} />
    </>
  ) : null;

  return (
    <div className="case-reel">
      <div
        ref={scroller}
        className="case-reel-scroller"
        role="region"
        aria-label={label}
        tabIndex={-1}
      >
        {children}
      </div>
      {pane ? createPortal(buttons, pane) : buttons}
    </div>
  );
}

/** A round white arrow button in a side notch (shared with ProofCards). */
export function Divot({
  side,
  label,
  onClick,
}: {
  side: "left" | "right";
  label: string;
  onClick: () => void;
}) {
  return (
    <div className={`case-reel-divot case-reel-divot-${side}`}>
      <button type="button" onClick={onClick} aria-label={label} className="case-reel-button">
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-3.5"
        >
          <path d={side === "left" ? "M15 5 L8 12 L15 19" : "M9 5 L16 12 L9 19"} />
        </svg>
      </button>
    </div>
  );
}
