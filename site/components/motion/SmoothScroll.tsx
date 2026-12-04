"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { lenisShouldRun } from "@/lib/scrollMotion";

declare global {
  interface Window {
    /** The running smooth scroller, if any. The Home intro stops and starts it. */
    __lenis?: Lenis;
  }
}

/** Where the last page was scrolled to, for the Home intro's reload rule. */
export const SCROLL_KEY = "dh:scrollY";

/**
 * Smooth, weighted wheel and trackpad scrolling, site-wide (spec
 * 2026-12-04 §5.1). Touch scrolling stays native. Off for reduced motion.
 *
 * Lenis moves the real document scroll, so the header shrink, sticky
 * bar and every observer keep working. In-page # links and the skip
 * link stay native (html's scroll-behavior), so focus moves as before.
 * While the page is scroll-locked (the mobile menu sets overflow:hidden
 * on <html>), Lenis stops; it starts again when the lock lifts.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    let lenis: Lenis | null = null;
    let frame = 0;
    let locked = false;

    const tick = (time: number) => {
      if (!lenis) return;
      // Only on a change, so the intro's own stop() isn't undone.
      const shouldRun = lenisShouldRun({ reducedMotion: false, rootOverflow: root.style.overflow });
      if (!shouldRun && !locked) {
        locked = true;
        lenis.stop();
      } else if (shouldRun && locked) {
        locked = false;
        lenis.start();
      }
      // At rest, Lenis must agree with the page. A jump it didn't see
      // (Next's scroll-to-top under the glide, a # jump) would otherwise
      // make the next wheel glide from the old spot.
      if (!lenis.isScrolling && Math.abs(lenis.scroll - window.scrollY) > 2) {
        lenis.scrollTo(window.scrollY, { immediate: true, force: true });
      }
      lenis.raf(time);
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (lenis || !lenisShouldRun({ reducedMotion: motion.matches, rootOverflow: "" })) return;
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        syncTouch: false,
        // A wheel something else already handled (the zoomed screenshot
        // holding the page still) isn't Lenis's to scroll.
        virtualScroll: ({ event }) => !event.defaultPrevented,
        // A link clicked mid-glide must open the next page at its top.
        stopInertiaOnNavigate: true,
      });
      window.__lenis = lenis;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      lenis?.destroy();
      lenis = null;
      locked = false;
      delete window.__lenis;
    };
    const onMotion = () => (motion.matches ? stop() : start());
    const save = () => {
      try {
        sessionStorage.setItem(SCROLL_KEY, String(Math.round(window.scrollY)));
      } catch {
        // Storage blocked: the intro then treats a reload as from the top.
      }
    };

    start();
    motion.addEventListener("change", onMotion);
    window.addEventListener("pagehide", save);
    return () => {
      motion.removeEventListener("change", onMotion);
      window.removeEventListener("pagehide", save);
      stop();
    };
  }, []);

  // After Next or the back button sets the scroll position, adopt it
  // instead of gliding back to where Lenis last was.
  useEffect(() => {
    const sync = () => {
      // Drop any glide now, before the next frame can write it back over
      // the position Next or the browser just set.
      const now = window.__lenis;
      if (now && !now.isStopped) {
        now.stop();
        now.start();
      }
      requestAnimationFrame(() => {
        const lenis = window.__lenis;
        if (!lenis) return;
        lenis.resize();
        lenis.scrollTo(window.scrollY, { immediate: true, force: true });
      });
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [pathname]);

  return null;
}
