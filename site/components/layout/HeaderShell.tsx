"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Below this, the header always shows the full bar. */
const TOP_PX = 24;
/** Scroll this far in one direction before the header changes. */
const TURN_PX = 8;

/**
 * The sticky header's scroll states (app/globals.css, "HEADER"):
 *
 *   full     at the top, and scrolling back up: one full-size glass bar
 *   compact  scrolling down: shrinks into a small glass capsule
 *
 * There is no open, transparent state any more (owner's call,
 * 2026-12-03): the logo and CTA never float apart from the links.
 *
 * The state is written straight onto the element, so scrolling never
 * re-renders React. Without JavaScript the header simply stays "full".
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let anchor = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (y <= TOP_PX) {
        el.dataset.navState = "full";
        anchor = y;
        return;
      }
      const moved = y - anchor;
      if (moved > TURN_PX) {
        el.dataset.navState = "compact";
        anchor = y;
      } else if (moved < -TURN_PX) {
        el.dataset.navState = "full";
        anchor = y;
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header ref={ref} data-nav-state="full" className="site-header">
      {children}
    </header>
  );
}
