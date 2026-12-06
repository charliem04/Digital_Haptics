# Scroll Motion and First-Load Intro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add smooth wheel scrolling site-wide, a wordmark-and-line intro on Home, a scroll-aware case reel, a scroll-lit "Built with AI" path and word-by-word service lines, without changing any layout.

**Architecture:** All scroll math lives in one pure, tested module (`lib/scrollMotion.ts`). Three thin client components use it: `SmoothScroll` (Lenis), `ScrollScrub` (writes progress onto marked elements once per frame while they are near the screen), and `Intro` (CSS-timed overlay plus a small script for the hand-off and skip). Existing components only gain data attributes and, for the reel, a scroll-velocity term.

**Tech Stack:** Next.js 14 static export, TypeScript, Tailwind, `app/motion.css`, Lenis (npm `lenis`, v1), `node --test` with `--experimental-strip-types`.

**Spec:** `docs/superpowers/specs/2026-12-04-scroll-motion-design.md`

## Global Constraints

- The current layout is kept exactly as it is; motion only. Nothing is resized, reordered or restyled.
- Reduced motion (`prefers-reduced-motion: reduce`): no smooth scrolling, no intro, no scroll-linked effects. The reel keeps its existing behaviour (no drift, still draggable).
- Text is visible in the HTML and hidden or dimmed only by JavaScript. Anything on screen at first load is left alone.
- The hero headline stays the LCP element and is never animated.
- Home's mobile PageSpeed Performance score stays at 90 or above (owner, 2026-12-04). If it doesn't, shorten the intro.
- Touch scrolling stays native (Lenis `syncTouch: false`).
- No new third-party origins (CSP, `scripts/csp.mjs`). Lenis is bundled from npm.
- One new easing for everything new: expo-out, `cubic-bezier(0.16, 1, 0.3, 1)`, added next to `ease.out` in `lib/motion.ts` and as `ease-expo` in `tailwind.config.ts`.
- CI stays green: `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run check` (all run from `site/`).
- No pinning and no parallax on content.
- Commit, push and merge only when the owner asks. Each task's commit step is a local commit on the feature branch.

## Review Focus

1. Mobile menu open while Lenis runs: the page must not scroll behind the menu. Pinned by `lenisShouldRun` tests (Task 1) and the manual check in Task 2.
2. Client-side navigation and back/forward with Lenis running: the new page starts at the top, and back restores the old position with no jump back. Manual check in Task 2.
3. A reload partway down Home, or `/#services`: no intro, and the page is usable at once. Pinned by `shouldPlayIntro` tests (Task 1).
4. A word-split service line read by a screen reader: one string, no per-word pauses. Pinned by the `ReadOut` markup check in Task 4.
5. The app bundle failing or arriving late on Home: the overlay still ends by itself on CSS timing. Manual check in Task 6.

---

## File structure

| File | Role |
|---|---|
| `site/lib/scrollMotion.ts` (new) | Pure math: band progress, step fill, word opacity, smoothed velocity, lean, intro decision, Lenis gate |
| `site/worker/test/scroll-motion.test.ts` (new) | Tests for the above (the worker test run already covers pure `lib/` files) |
| `site/lib/motion.ts`, `site/tailwind.config.ts` | Expo-out token |
| `site/components/motion/SmoothScroll.tsx` (new) | Lenis lifecycle |
| `site/components/motion/ScrollScrub.tsx` (new) | Drives `[data-scrub="steps"]` and `[data-scrub="read"]` |
| `site/components/motion/ReadOut.tsx` (new) | Splits a string into word spans, server-rendered |
| `site/components/home/Intro.tsx` (new) | Intro overlay, its pre-paint script and hand-off |
| `site/app/motion.css` | New sections: steps, read-out, intro |
| `site/app/layout.tsx` | Mounts `SmoothScroll` and `ScrollScrub` |
| `site/app/page.tsx` | Mounts `Intro` |
| `site/components/home/BuiltSection.tsx`, `ValueServices.tsx`, `site/components/page/ReelViewport.tsx`, `site/components/motion/MotionRuntime.tsx` | Data attributes, reel velocity, cascade exclusion |
| `docs/PLAN.md` §4.6, `docs/VISUAL_GUIDE.md` §7, comments in `lib/motion.ts` and `lib/useScrollMotion.ts` | Rules updated |

---

### Task 1: Pure scroll math and the easing token

**Files:**
- Create: `site/lib/scrollMotion.ts`
- Test: `site/worker/test/scroll-motion.test.ts`
- Modify: `site/lib/motion.ts` (add `ease.expo`), `site/tailwind.config.ts` (`transitionTimingFunction.expo`)

**Interfaces:**
- Produces:
  - `bandProgress(top: number, height: number, viewport: number, start = 0.85, end = 0.4): number`: 0 when the element's top is at `start × viewport`, 1 when its top is at `end × viewport`, clamped to 0–1. `height` is unused for now but kept for tall elements.
  - `stepFill(progress: number, index: number, count: number): number`: `clamp(progress × count − index, 0, 1)`.
  - `wordOpacity(progress: number, index: number, count: number, floor = 0.14): number`: `floor + (1 − floor) × clamp(progress × count − index, 0, 1)`.
  - `smoothVelocity(prev: number, sample: number, dt: number, rate = 8): number`: exponential approach, `prev + (sample − prev) × (1 − e^(−rate·dt))`.
  - `leanDeg(velocity: number, max = 4, perPx = 0.004): number`: `clamp(−velocity × perPx, −max, max)`; velocity is in px/s.
  - `shouldPlayIntro(o: { reducedMotion: boolean; hash: string; navType: string; savedScrollY: number | null }): boolean`
  - `lenisShouldRun(o: { reducedMotion: boolean; rootOverflow: string }): boolean`
  - `ease.expo = [0.16, 1, 0.3, 1] as const` in `lib/motion.ts`.

- [ ] **Step 1: Write the failing tests**

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { bandProgress, stepFill, wordOpacity, smoothVelocity, leanDeg,
  shouldPlayIntro, lenisShouldRun } from "../../lib/scrollMotion.ts";

test("bandProgress runs 0 to 1 across the band and clamps", () => {
  assert.equal(bandProgress(850, 100, 1000), 0);
  assert.equal(bandProgress(400, 100, 1000), 1);
  assert.equal(bandProgress(625, 100, 1000), 0.5);
  assert.equal(bandProgress(2000, 100, 1000), 0);
  assert.equal(bandProgress(-500, 100, 1000), 1);
});

test("stepFill lights six steps in order", () => {
  assert.equal(stepFill(0, 0, 6), 0);
  assert.equal(stepFill(0.5, 2, 6), 1);
  assert.equal(stepFill(0.5, 3, 6), 0);
  assert.ok(Math.abs(stepFill(0.25, 1, 6) - 0.5) < 1e-9);
  assert.equal(stepFill(1, 5, 6), 1);
});

test("wordOpacity starts faint and ends full", () => {
  assert.equal(wordOpacity(0, 0, 10), 0.14);
  assert.equal(wordOpacity(1, 9, 10), 1);
  assert.equal(wordOpacity(0.5, 4, 10), 1);
  assert.equal(wordOpacity(0.5, 6, 10), 0.14);
});

test("smoothVelocity eases toward the sample and never overshoots", () => {
  const v = smoothVelocity(0, 1000, 1 / 60);
  assert.ok(v > 0 && v < 1000);
  assert.ok(smoothVelocity(0, 1000, 10) <= 1000);
  assert.equal(smoothVelocity(500, 500, 1 / 60), 500);
});

test("leanDeg is capped and leans against travel", () => {
  assert.equal(leanDeg(0), 0);
  assert.equal(leanDeg(1e6), -4);
  assert.equal(leanDeg(-1e6), 4);
});

test("intro plays only on a clean load from the top", () => {
  const base = { reducedMotion: false, hash: "", navType: "navigate", savedScrollY: null };
  assert.equal(shouldPlayIntro(base), true);
  assert.equal(shouldPlayIntro({ ...base, reducedMotion: true }), false);
  assert.equal(shouldPlayIntro({ ...base, hash: "#services" }), false);
  assert.equal(shouldPlayIntro({ ...base, navType: "reload", savedScrollY: 900 }), false);
  assert.equal(shouldPlayIntro({ ...base, navType: "reload", savedScrollY: 0 }), true);
  assert.equal(shouldPlayIntro({ ...base, navType: "back_forward" }), false);
});

test("Lenis stops while the page is scroll-locked", () => {
  assert.equal(lenisShouldRun({ reducedMotion: false, rootOverflow: "" }), true);
  assert.equal(lenisShouldRun({ reducedMotion: false, rootOverflow: "hidden" }), false);
  assert.equal(lenisShouldRun({ reducedMotion: true, rootOverflow: "" }), false);
});
```

Note on `shouldPlayIntro`: a reload with `savedScrollY` at or below 24 (the header's `TOP_PX`) still plays; `back_forward` never plays, because the browser restores a mid-page position.

- [ ] **Step 2: Run the tests and watch them fail**

Run: `cd site && npm test`
Expected: FAIL, cannot find module `lib/scrollMotion.ts`.

- [ ] **Step 3: Implement the seven functions in `site/lib/scrollMotion.ts`, then add `ease.expo` to `lib/motion.ts` and `expo: "cubic-bezier(0.16, 1, 0.3, 1)"` to `transitionTimingFunction` in `tailwind.config.ts`, each with a one-line reason as the files' existing comments do.**

The module has no imports and no `"use client"`.

- [ ] **Step 4: Run the tests and watch them pass**

Run: `cd site && npm test`
Expected: PASS, including the existing proof and intake tests.

- [ ] **Step 5: Commit**

```bash
git add site/lib/scrollMotion.ts site/worker/test/scroll-motion.test.ts site/lib/motion.ts site/tailwind.config.ts
git commit -m "feat(motion): pure scroll math and expo easing token"
```

---

### Task 2: Smooth scrolling with Lenis

**Files:**
- Modify: `site/package.json` (dependency `lenis` ^1)
- Create: `site/components/motion/SmoothScroll.tsx`
- Modify: `site/app/layout.tsx` (mount `<SmoothScroll />` just before `<MotionRuntime />`), `site/app/globals.css` (Lenis's recommended `html.lenis` rules, if the build does not import `lenis/dist/lenis.css`)

**Interfaces:**
- Consumes: `lenisShouldRun` (Task 1).
- Produces: `window.__lenis?: Lenis`, set while running and cleared on teardown, so `Intro` (Task 6) can stop and start it. Typed through a `declare global` in `SmoothScroll.tsx`.

- [ ] **Step 1: Install**

Run: `cd site && npm install lenis@^1`
Expected: `lenis` appears under `dependencies`, and the lockfile updates.

- [ ] **Step 2: Implement `SmoothScroll(): null` in `site/components/motion/SmoothScroll.tsx`** (`"use client"`)
  - Create Lenis after mount only when `lenisShouldRun({ reducedMotion, rootOverflow: "" })` holds. Options: `duration: 1.15`, `easing: t => Math.min(1, 1.001 - 2 ** (-10 * t))`, `syncTouch: false`, `anchors: true`.
  - Drive it from one `requestAnimationFrame` loop. Each frame, if `document.documentElement.style.overflow === "hidden"`, call `lenis.stop()`, otherwise `lenis.start()`. That covers `MobileMenu`'s scroll lock without touching the menu.
  - On `usePathname()` change and on `popstate`, call `lenis.resize()` and then `lenis.scrollTo(window.scrollY, { immediate: true })`. Lenis then adopts the position Next or the browser just set instead of gliding back to the old one.
  - Tear it all down on unmount, and when `prefers-reduced-motion` changes to `reduce`.

- [ ] **Step 3: Verify in the browser pane** (`preview_start` "site-dev", desktop width, then 375px)

Each must hold:
- The wheel scroll glides.
- With the 375px touch emulation, scrolling is native.
- The header shrinks and grows as before.
- The skip link focuses `#main`.
- A `#` link lands on its section.
- Opening the mobile menu stops the page scrolling behind it.
- Clicking to a service page starts it at the top with the glide transition.
- Back restores the Home position with no glide back.
- The case reel still drags.

The console shows no errors.

- [ ] **Step 4: Run the gates**

Run: `cd site && npm run typecheck && npm run lint && npm test`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add site/package.json site/package-lock.json site/components/motion/SmoothScroll.tsx site/app/layout.tsx site/app/globals.css
git commit -m "feat(motion): smooth wheel scrolling with Lenis"
```

---

### Task 3: ScrollScrub runtime and the lit "Built with AI" path

**Files:**
- Create: `site/components/motion/ScrollScrub.tsx`
- Modify: `site/app/layout.tsx` (mount `<ScrollScrub />` after `<MotionRuntime />`), `site/components/home/BuiltSection.tsx` (`Pipeline`), `site/app/motion.css` (new section "SCROLL SCRUB: steps")

**Interfaces:**
- Consumes: `bandProgress`, `stepFill` (Task 1).
- Produces these attribute contracts, used again in Task 4:
  - Containers carry `data-scrub="steps"` or `data-scrub="read"`.
  - The runtime sets `data-scrub-state="armed"` on a container once it is controlling it. CSS only dims anything under `[data-scrub-state="armed"]`.
  - For steps, each `li` carries `data-step` and receives `--fill` (0–1) plus `data-lit` (present when `--fill` > 0).

- [ ] **Step 1: In `Pipeline`, add `data-scrub="steps"` to the `<ol>`.** No class or layout changes.

- [ ] **Step 2: Implement `ScrollScrub(): null`** (`"use client"`, re-runs on `usePathname()` like `MotionRuntime`)
  - **Arming:** under reduced motion, do nothing. Otherwise query `[data-scrub]` and skip any container whose top is already above the fold at first load (`initial` logic as in `MotionRuntime`). Arm the rest.
  - **Running:** an `IntersectionObserver` with `rootMargin: "25% 0px"` tracks which armed containers are near the screen. One rAF loop runs only while at least one is near.
  - **Steps:** at `min-width: 1024px`, the progress is the `ol`'s `bandProgress`, and each `li` gets `stepFill(progress, i, 6)`. Below that width, each `li` uses its own `bandProgress` as its fill.
  - **Teardown:** on teardown, remove every attribute and custom property the runtime set.

- [ ] **Step 3: Add the CSS** in `app/motion.css`
  - `[data-scrub-state="armed"] [data-step]:not([data-lit])` gets `opacity: .38`, with a 400ms `ease-expo` opacity transition.
  - Each `[data-step]` gets a `::before` on its top edge in `rgb(var(--amber))`, `transform: scaleX(var(--fill, 1))` with origin left. It sits over the existing `border-t`, so the box never changes size.
  - Under `prefers-reduced-motion: reduce`, none of this applies.

- [ ] **Step 4: Verify in the browser pane**
  - On Home at desktop width, the six steps light in order as the row moves from about 85% to 40% of the viewport, and each top line fills left to right.
  - Scrolling up reverses it.
  - At 375px each step lights as it reaches the band.
  - `/how-its-built/` behaves the same.
  - With reduced-motion emulation, every step is at full colour.
  - Loading with the row already on screen leaves it untouched.

- [ ] **Step 5: Run the gates and commit**

Run: `cd site && npm run typecheck && npm run lint && npm run check`
Expected: pass.

```bash
git add site/components/motion/ScrollScrub.tsx site/app/layout.tsx site/components/home/BuiltSection.tsx site/app/motion.css
git commit -m "feat(motion): Built with AI path lights step by step with scroll"
```

---

### Task 4: Service lines read out word by word

**Files:**
- Create: `site/components/motion/ReadOut.tsx`
- Modify: `site/components/home/ValueServices.tsx` (`Cell`), `site/components/motion/ScrollScrub.tsx` (read handling), `site/components/motion/MotionRuntime.tsx` (`ownText` exclusion), `site/app/motion.css` (section "SCROLL SCRUB: read")

**Interfaces:**
- Consumes: `bandProgress`, `wordOpacity` (Task 1), and the `data-scrub` contract (Task 3).
- Produces: `ReadOut({ text }: { text: string }): JSX.Element`. It renders the words as `<span class="read-word">word</span>` separated by plain-text spaces, inside a fragment.

- [ ] **Step 1: Implement `ReadOut`** (server component, no hooks).
  - Words and spaces must stay in one text flow, so that `textContent` equals the original string. Screen readers then read it as one line.
  - Check: render it with `renderToStaticMarkup` in a quick node one-off. Expected: the stripped markup equals the input, with no `aria-hidden`.

- [ ] **Step 2: In `Cell`, render `<p data-scrub="read" className="…unchanged…"><ReadOut text={children} /></p>`.** The label span is untouched.

- [ ] **Step 3: Extend `ScrollScrub` for `read`.**
  - Progress is the `p`'s `bandProgress(top, height, vh, 0.88, 0.5)`.
  - Each `.read-word` gets `style.opacity = wordOpacity(progress, i, n)`. Write it only when the value changed by more than 0.01.
  - On teardown, clear the opacities.

- [ ] **Step 4: In `MotionRuntime`, drop `[data-scrub]` elements from `ownText()`** so the widget cascade's text entrance never animates them.

- [ ] **Step 5: Verify in the browser pane.**
  - Each row's three lines fill in word by word as the row rises.
  - The name, price, labels and Care band are unchanged.
  - Reduced motion shows plain text.
  - With JavaScript blocked, the text is fully visible.

- [ ] **Step 6: Run the gates and commit**

Run: `cd site && npm run typecheck && npm run lint && npm run check && npm test`
Expected: pass.

```bash
git add site/components/motion/ReadOut.tsx site/components/home/ValueServices.tsx site/components/motion/ScrollScrub.tsx site/components/motion/MotionRuntime.tsx site/app/motion.css
git commit -m "feat(motion): service lines read out word by word"
```

---

### Task 5: Case reel answers scroll

**Files:**
- Modify: `site/components/page/ReelViewport.tsx`

**Interfaces:**
- Consumes: `smoothVelocity`, `leanDeg` (Task 1).

- [ ] **Step 1: In `tick`, sample scroll velocity.**
  - Compute `sample = (window.scrollY − lastScrollY) / dt` px/s and `scrollV = smoothVelocity(scrollV, sample, dt)`.
  - When not reduced, not pressed and not focused, add `− scrollV × 0.35 × dt` to `x`. Scrolling down pushes the cards left; scrolling up pushes them right.
  - Hover still stops the base drift but not the scroll push. *(Ruling for the executor: hover means "let me read the card", and scroll means the visitor is leaving.)*

- [ ] **Step 2: In `paint`, apply the lean.** Append `skewX(${leanDeg(scrollV)}deg)` to the track transform. It is 0 under reduced motion.

- [ ] **Step 3: Verify in the browser pane.**
  - A fast wheel flick speeds the reel and leans it by a few degrees, then it settles back to the drift.
  - Scrolling up runs it backwards.
  - Drag and fling, the hover pause, the keyboard-focus hold and the off-screen pause all still work.
  - Reduced motion: no drift and no lean, and it still drags.

- [ ] **Step 4: Run the gates and commit**

Run: `cd site && npm run typecheck && npm run lint && npm test`
Expected: pass.

```bash
git add site/components/page/ReelViewport.tsx
git commit -m "feat(motion): case reel answers scroll speed and direction"
```

---

### Task 6: First-load intro, wordmark and line

**Files:**
- Create: `site/components/home/Intro.tsx`
- Modify: `site/app/page.tsx` (render `<Intro />` first, before `<Hero />`), `site/app/motion.css` (section "INTRO"), `site/components/motion/SmoothScroll.tsx` (save scroll on `pagehide`)

**Interfaces:**
- Consumes:
  - `shouldPlayIntro` (Task 1).
  - `window.__lenis` (Task 2).
  - The header logo's `.logo-name` span (`components/ui/Logo.tsx`).
  - `site.name` for the wordmark text.
- Produces:
  - `sessionStorage["dh:scrollY"]`, written by `SmoothScroll` on `pagehide` (the scroll position as a string).
  - `html[data-intro="on" | "out"]` while the intro runs.

- [ ] **Step 1: Server markup**
  - `Intro` renders a fixed, full-screen Bone overlay with `aria-hidden="true"` and `inert`. Inside it:
    - the wordmark in `font-logo` (`#intro-mark`, inside a mask span);
    - the line (`#intro-line`);
    - the counter (`#intro-count`, text `000`).
  - The overlay is followed by an inline `<script>` through `dangerouslySetInnerHTML`, holding a literal with nothing interpolated (as `layout.tsx` already does).
  - The script runs before first paint. It sets `data-intro="on"` on `<html>` only when `shouldPlayIntro` holds. Its inputs:
    - `matchMedia` for reduced motion;
    - `location.hash`;
    - `performance.getEntriesByType("navigation")[0]?.type`;
    - `sessionStorage["dh:scrollY"]`.
  - The rule is inlined in the script as a mirror of the tested function, with a comment naming it.
  - Without `data-intro="on"`, CSS keeps the overlay `display: none`.

- [ ] **Step 2: CSS timing** in `app/motion.css`, active only under `html[data-intro="on"]` and never under reduced motion. Everything uses `ease-expo` unless stated.

| Time | What happens |
|---|---|
| 0.15–1.25 s | The wordmark rises from 110% to 0 inside its mask |
| 0.55–2.05 s | The line's `scaleX` runs 0 to 1 (ease in-out) |
| 2.15–2.5 s | The line and counter fade out |
| 2.4–3.0 s | The overlay fades and then gets `visibility: hidden` with `pointer-events: none`, `animation-fill-mode: forwards` |

  - Throughout, `.site-header .logo-name` is `opacity: 0` while `data-intro="on"`.
  - If the app bundle never runs, this still completes on its own.

- [ ] **Step 3: Client hand-off** (a `"use client"` child, `IntroHandoff`)
  - **Start:** when `data-intro="on"`, call `window.__lenis?.stop()`.
  - **Counter:** drive the counter text from 000 to 100 over the line's 1.5 s with rAF.
  - **Hand-off at 2.3 s:**
    1. Measure `#intro-mark` and the header `.logo-name`.
    2. Animate `#intro-mark` with WAAPI over 1050 ms, `ease-expo`, to the logo's left, top and height ratio, taking on the logo's computed `color`.
    3. Before the animation starts, set `data-intro="flight"`. The CSS auto-fade in Step 2 applies only under `"on"`. Under `"flight"`, only the overlay's background fades (900 ms, 350 ms delay) and the wordmark stays opaque until it lands.
  4. On finish, set `data-intro="out"` (which restores the header name), remove the overlay node, and call `window.__lenis?.start()`.
  - **Skip:** any `pointerdown`, `keydown`, `wheel` or `touchstart` during the intro jumps straight to the hand-off at 300 ms.
  - **Clean up** all listeners and timers.

- [ ] **Step 4: Verify in the browser pane.**
  - A fresh load of `/` plays the sequence and the wordmark lands exactly on the header name, with no visible jump when the real name appears.
  - A click mid-intro skips it.
  - Reload at the top plays it again.
  - Scroll down, reload: no intro.
  - `/#services`: no intro.
  - Client navigation back to Home: no intro.
  - Any other page loaded directly: no intro.
  - Reduced-motion emulation: no intro.
  - With `IntroHandoff` temporarily not rendered (the inline script runs but the app bundle doesn't), the overlay still clears by 3 s. Restore it afterwards.
  - With all JavaScript off, there is no overlay at all, because the inline script never sets `data-intro`.
  - Keyboard: Tab after the intro reaches the skip link first.

- [ ] **Step 5: Run the gates and commit**

Run: `cd site && npm run typecheck && npm run lint && npm run check && npm test && npm run build`
Expected: all pass. The CSP drift check is part of `build`.

```bash
git add site/components/home/Intro.tsx site/app/page.tsx site/app/motion.css site/components/motion/SmoothScroll.tsx
git commit -m "feat(motion): wordmark-and-line intro on Home first load"
```

---

### Task 7: Rules, docs and the PageSpeed floor

**Files:**
- Modify:
  - `docs/PLAN.md` §4.6
  - `docs/VISUAL_GUIDE.md` §7
  - `site/lib/motion.ts` (header comment)
  - `site/lib/useScrollMotion.ts` (header comment)

- [ ] **Step 1: Rewrite PLAN §4.6.**
  - Keep: "No parallax on content", no pinning, and the LCP line.
  - Replace "No scroll-jacking… nothing that delays reading" with what is now allowed:
    - smooth wheel scrolling with touch left native;
    - the Home first-load intro (top of page, no hash, skippable, Performance floor 90);
    - scroll-linked step lighting and word read-out.

- [ ] **Step 2: Add rows to the VISUAL_GUIDE §7 table.**
  - Smooth scroll; Home intro; reel scroll response and lean; Built path lighting; service line read-out.
  - Each row gives its timing and its reduced-motion behaviour, in the table's existing voice.
  - Update the closing sentence: no parallax and no pinning remain ruled out.

- [ ] **Step 3: Update the two code comments** that say §4.6 rules out scroll-linked motion, so they match the new §4.6.

- [ ] **Step 4: Run the gates and commit**

Run: `cd site && npm run format:check && npm run check`
Expected: pass.

```bash
git add docs/PLAN.md docs/VISUAL_GUIDE.md site/lib/motion.ts site/lib/useScrollMotion.ts
git commit -m "docs: PLAN 4.6 and VISUAL_GUIDE 7 allow the new scroll motion"
```

- [ ] **Step 5: PageSpeed floor (needs the owner's go-ahead to push the branch for a preview deploy).**
  - Run PageSpeed Insights (mobile) on the preview URL of `/`, three times. Then run it on the current production `/`.
  - Expected:
    - the median Performance of the preview is 90 or above;
    - the LCP element reported is the hero `h1`.
  - If either fails:
    - shorten the intro: scale every Task 6 timing by 0.8 and re-run, repeating until both hold;
    - if the wordmark is the LCP element, reduce its `font-size` step by step until the `h1` is.
  - Record the before and after medians in the PR description.
