"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { bandProgress, stepFill, wordOpacity } from "@/lib/scrollMotion";

/** Desktop: the six steps sit in one row and light one after another. */
const ROW_QUERY = "(min-width: 1024px)";

/**
 * Scroll-linked effects (spec 2026-12-04 §5.4–5.6). Marked containers:
 *
 *   data-scrub="steps"  an <ol> whose [data-step] items light in order
 *                        as it rises through the viewport
 *   data-scrub="read"   a line whose .read-word spans brighten in order
 *
 * Each container it controls gets data-scrub-state="armed"; CSS dims
 * nothing that isn't armed, so the page reads fully without JavaScript
 * and under reduced motion. Containers already on screen at first load
 * are left alone. One frame loop runs only while an armed container is
 * near the screen.
 */
export function ScrollScrub() {
  const pathname = usePathname();
  const lastPath = useRef(pathname);
  const navigated = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // As in MotionRuntime: by path, so React's dev double effect isn't a navigation.
    if (lastPath.current !== pathname) navigated.current = true;
    lastPath.current = pathname;
    const initial = !navigated.current;
    const row = window.matchMedia(ROW_QUERY);

    const armed = Array.from(document.querySelectorAll<HTMLElement>("[data-scrub]")).filter(
      (el) => !(initial && el.getBoundingClientRect().top < window.innerHeight)
    );
    if (!armed.length) return;

    const near = new Set<HTMLElement>();
    let frame = 0;

    const paintSteps = (ol: HTMLElement, vh: number) => {
      const items = Array.from(ol.querySelectorAll<HTMLElement>("[data-step]"));
      const box = ol.getBoundingClientRect();
      const shared = bandProgress(box.top, box.height, vh);
      items.forEach((li, i) => {
        const fill = row.matches
          ? stepFill(shared, i, items.length)
          : bandProgress(li.getBoundingClientRect().top, li.offsetHeight, vh);
        li.style.setProperty("--fill", fill.toFixed(3));
        if (fill > 0) li.dataset.lit = "";
        else delete li.dataset.lit;
      });
    };

    const paintRead = (p: HTMLElement, vh: number) => {
      const words = p.querySelectorAll<HTMLElement>(".read-word");
      const box = p.getBoundingClientRect();
      const progress = bandProgress(box.top, box.height, vh, 0.88, 0.5);
      words.forEach((word, i) => {
        const next = wordOpacity(progress, i, words.length);
        // Only write a real change: most frames move a word by nothing.
        if (Math.abs((Number(word.style.opacity) || 1) - next) > 0.01) {
          word.style.opacity = next.toFixed(3);
        }
      });
    };

    const paint = () => {
      frame = 0;
      const vh = window.innerHeight;
      near.forEach((el) => {
        if (el.dataset.scrub === "steps") paintSteps(el, vh);
        else if (el.dataset.scrub === "read") paintRead(el, vh);
      });
      if (near.size) frame = requestAnimationFrame(paint);
    };

    const watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) near.add(el);
          else near.delete(el);
        }
        if (near.size && !frame) frame = requestAnimationFrame(paint);
      },
      { rootMargin: "25% 0px" }
    );

    armed.forEach((el) => {
      el.dataset.scrubState = "armed";
      if (el.dataset.scrub === "steps") paintSteps(el, window.innerHeight);
      else if (el.dataset.scrub === "read") paintRead(el, window.innerHeight);
      watch.observe(el);
    });

    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      armed.forEach((el) => {
        delete el.dataset.scrubState;
        el.querySelectorAll<HTMLElement>("[data-step]").forEach((li) => {
          li.style.removeProperty("--fill");
          delete li.dataset.lit;
        });
        el.querySelectorAll<HTMLElement>(".read-word").forEach((word) =>
          word.style.removeProperty("opacity")
        );
      });
    };
  }, [pathname]);

  return null;
}
