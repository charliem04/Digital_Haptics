"use client";

import { useEffect } from "react";
import { ease } from "@/lib/motion";
import { SCROLL_KEY } from "@/lib/intro";

/** Matches app/motion.css (INTRO): when the line starts and how long it fills. */
const LINE_START_MS = 550;
const LINE_MS = 1500;
/** When the wordmark leaves for the header logo, and how long it takes. */
const FLIGHT_AT_MS = 2300;
const FLIGHT_MS = 1050;
/** A skip still lands the wordmark, just quickly. */
const SKIP_FLIGHT_MS = 300;
/** All of the above are as designed, at --intro-time: 1. */

const expo = `cubic-bezier(${ease.expo.join(", ")})`;
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * The scripted half of the Home intro (components/home/Intro.tsx):
 * runs the counter, flies the badge and wordmark onto the header logo, and skips
 * to that flight on any click, key, wheel or touch. If this never runs,
 * the CSS timing clears the overlay anyway.
 */
export function IntroHandoff() {
  // Remember where Home was left, for the intro's reload rule.
  useEffect(() => {
    const save = () => {
      try {
        sessionStorage.setItem(SCROLL_KEY, String(Math.round(window.scrollY)));
      } catch {
        // Storage blocked: a reload then counts as from the top.
      }
    };
    window.addEventListener("pagehide", save);
    return () => window.removeEventListener("pagehide", save);
  }, []);

  useEffect(() => {
    const overlay = document.getElementById("intro");
    const mark = document.getElementById("intro-mark");
    const badge = document.getElementById("intro-badge");
    const line = document.getElementById("intro-line");
    const count = document.getElementById("intro-count");
    const name = document.querySelector<HTMLElement>(".site-header .logo-name");
    const logoBadge = document.querySelector<SVGElement>(".site-header .logo-badge");
    const root = document.documentElement;
    // Only on a load where the pre-paint script chose to play it.
    if (root.dataset.intro !== "on" || !overlay || !mark || !line || !count || !name) return;

    // Every timing scales with --intro-time (app/motion.css, INTRO).
    const k = parseFloat(getComputedStyle(root).getPropertyValue("--intro-time")) || 1;
    const lineStart = LINE_START_MS * k;
    const lineMs = LINE_MS * k;
    const flightAt = FLIGHT_AT_MS * k;
    const flightMs = FLIGHT_MS * k;

    // The CSS clock started when the overlay was parsed; join it there.
    const elapsed = Number(line.getAnimations()[0]?.currentTime ?? 0);
    const t0 = performance.now() - elapsed;
    let frame = 0;
    let timer = 0;
    let flying = false;

    // Hidden by CSS, not removed: React owns the node and unmounts it on
    // the way to another page.
    // Hold the page still until the wordmark lands: a scroll that skips
    // the intro would otherwise fold the header name it's flying to.
    const SCROLL_KEYS = new Set([" ", "PageUp", "PageDown", "ArrowUp", "ArrowDown", "Home", "End"]);
    const block = (e: Event) => {
      if (e instanceof KeyboardEvent && !SCROLL_KEYS.has(e.key)) return;
      e.preventDefault();
    };
    const guards = ["wheel", "touchmove", "keydown"] as const;
    guards.forEach((e) => window.addEventListener(e, block, { passive: false }));
    const release = () => guards.forEach((e) => window.removeEventListener(e, block));

    const done = () => {
      // The wordmark vanishes with the overlay, so the header's name must
      // be there in the same frame. Its own opacity transition (the
      // compact header's fold, globals.css) would fade it in from 0 and
      // dip the name; skip it for this one switch, then hand it back.
      name.style.transition = "none";
      root.dataset.intro = "out";
      void name.offsetWidth;
      name.style.transition = "";
      release();
    };

    const fly = (duration: number) => {
      if (flying) return;
      flying = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      count.textContent = "100";
      root.dataset.intro = "flight";
      // The badge lands on the header's badge, corner to corner.
      if (badge && logoBadge) {
        const b = badge.getBoundingClientRect();
        const t = logoBadge.getBoundingClientRect();
        badge.animate(
          [
            { transform: "none", color: getComputedStyle(badge).color },
            {
              transform: `translate(${t.left - b.left}px, ${t.top - b.top}px) scale(${t.width / b.width})`,
              color: getComputedStyle(logoBadge).color,
            },
          ],
          { duration, easing: expo, fill: "forwards" }
        );
      }
      const from = mark.getBoundingClientRect();
      const to = name.getBoundingClientRect();
      const scale =
        parseFloat(getComputedStyle(name).fontSize) / parseFloat(getComputedStyle(mark).fontSize);
      // Left edges meet; vertical centres meet (the two have different line boxes).
      const dx = to.left - from.left;
      const dy = to.top + to.height / 2 - (from.top + (from.height * scale) / 2);
      mark
        .animate(
          [
            { transform: "none", color: getComputedStyle(mark).color },
            {
              transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
              color: getComputedStyle(name).color,
            },
          ],
          { duration, easing: expo, fill: "forwards" }
        )
        .finished.then(done, done);
    };

    // Past the point of no return (a slow load): CSS is already clearing it.
    if (elapsed >= flightAt) {
      timer = window.setTimeout(done, 700);
      return () => {
        window.clearTimeout(timer);
        release();
      };
    }

    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0 - lineStart) / lineMs));
      count.textContent = String(Math.round(inOut(p) * 100)).padStart(3, "0");
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    timer = window.setTimeout(() => fly(flightMs), flightAt - elapsed);

    const skip = () => fly(SKIP_FLIGHT_MS);
    const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, skip, { passive: true, once: true }));

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, skip));
      release();
    };
  }, []);

  return null;
}
