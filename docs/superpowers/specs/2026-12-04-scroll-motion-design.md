# Scroll motion and first-load intro

Status: approved by the owner, 2026-12-04. **Amended the same day:** after trying it, the owner found the smooth scrolling and scroll effects stuttery and had them removed. Only the first-load intro (§5.2) ships; everything else here is historical.
Demo (throwaway, not site code): `.superpowers/brainstorm/motion-demo/scroll-demo.html`, served by the `motion-demo` entry in `.claude/launch.json`.

## 1. Intent

The owner finds the site's section motion flat. Today the only motion that reads as crafted is the liquid hero and the glide page transition. The Digital Haptics site is the owner's own, more elevated showcase, so it should move like the studio sites he admires (cominvi.com.mx, betteroff.studio, telhaclarke.com.au): smooth scrolling under everything, a short intro on first load, and a few distinct scroll effects that each feel different but share one easing. The result should look elegant and professional, not flashy.

Client trades sites are not part of this. They get these effects only when a project calls for it, because trades sites should get to the point.

## 2. Goals, non-goals, anti-goals

**Goals**
1. Smooth, weighted scrolling site-wide on mouse and trackpad. Touch scrolling stays native.
2. A first-load intro on Home: wordmark and line (§5.2).
3. The Home case reel answers scroll speed and direction (§5.3).
4. The Home "Built with AI" path lights up step by step as you scroll (§5.4).
5. Each Home service row's three lines read out word by word as the row scrolls up (§5.5).

**Non-goals**
- Any layout change. The owner wants the current layout kept exactly as it is. Nothing is resized, reordered or restyled; motion only.
- Effects the owner saw in the demo and did not pick: the hero staying pinned while the next section slides over it, the rings and numbers counting up, rules drawing across the service rows, and the giant sliding type in the final CTA.
- The Care band, the Built lede and other text getting the readout.
- Client sites, and the dev motion lab's other options.
- A logo. The intro uses the existing "Digital Haptics" wordmark; a future logo replaces it in the same slot.

**Anti-goals** (failure even if it works)
- Home's mobile PageSpeed Performance score falling below 90 (owner, 2026-12-04). The intro costs some score, because PageSpeed always tests a fresh load from the top and sees the overlay for its full length. If a before-and-after run on a preview lands below 90, shorten the intro until it is back at 90 or above. The proof section is unaffected; it measures client sites.
- The hero headline no longer being what PageSpeed reports as the LCP element. If the intro's wordmark takes that role, change how the wordmark is drawn (for example, keep it below the headline's painted area or reveal it so it isn't the largest paint) rather than animating the headline.
- Anything that hides content when JavaScript fails or is slow.
- Any movement for a visitor with `prefers-reduced-motion: reduce`.
- Scrolling that feels floaty or fights the visitor on a phone.
- The intro getting in the way of someone who came to act: it must be skippable and must never block clicks or keyboard focus after it ends.

## 3. Constraints

- `docs/PLAN.md` is the source of truth. **PLAN §4.6 says "No scroll-jacking, no parallax on content, nothing that delays reading."** Smooth scrolling and an intro go against the letter of that line, and the comment in `lib/useScrollMotion.ts` says pinning was dropped because of it. Approving this design means the owner is changing §4.6; the build updates §4.6 and VISUAL_GUIDE §7 in the same change to say what is now allowed: smooth wheel scrolling (touch native), the Home intro, and the scroll-linked effects in §5. No parallax on content and no pinning remain ruled out.
- The hero headline stays the LCP element and is never animated (PLAN §4.6, `Hero.tsx`).
- Text is visible in the HTML and hidden only by JavaScript (VISUAL_GUIDE §7). Anything on screen at first load is left alone, as `MotionRuntime` does today.
- Reduced motion: no smooth scrolling, no intro, no scroll-linked effects. The reel keeps its existing reduced-motion behaviour (no drift, still draggable).
- CSP (`scripts/csp.mjs`): no new third-party origins. Lenis is bundled from npm, not loaded from a CDN.
- CI stays green: format, lint, typecheck, tests, build, `npm run check`.
- The glide page transition (View Transitions, `PageTransition.tsx`), the header shrink (`HeaderShell.tsx`), the sticky CTA and the skip link must keep working with smooth scrolling on.

## 4. Approaches considered

- **A. Lenis plus the existing motion system. Chosen by the owner.** Lenis (about 4 KB) smooths wheel scrolling. Everything else extends `components/motion/MotionRuntime.tsx` and `app/motion.css`: the intro as a CSS sequence with a little script, the stepper and readouts driven by a small shared scroll-progress helper, and the reel fed the scroll speed. Smallest download, one motion system with one reduced-motion rule. Costs about 150 lines of hand-written scroll code, which gets tests.
- **B. GSAP with ScrollTrigger, plus Lenis.** What the demo used. Fastest to write and tune, but about 40 KB more on Home and a second motion system next to the current one.
- **C. framer-motion, plus Lenis.** Already installed but barely used; the heaviest, and awkward for scroll-driven sequences.
- Pure CSS scroll-driven animations were ruled out: older iPhones don't support them, and the audience is mostly on phones.

## 5. What gets built

### 5.1 Smooth scrolling
- Lenis, site-wide, started from the client motion code after hydration. Mouse wheel and trackpad only; touch stays native (`syncTouch` off).
- Feel: the demo's, roughly a 1.1–1.2 s settle with an exponential ease-out. Final tuning is the builder's, checked with the owner.
- Off for reduced motion.
- Must stop while the mobile menu or any modal is open, and must not break: in-page `#` links and the skip link (they jump or scroll smoothly to the target and focus it), the glide transition, scroll position on back and forward, the case reel's horizontal drag, and anything that scrolls on its own inside the page.

### 5.2 First-load intro: wordmark and line
- **When:** on a full page load of Home (`/`), including a reload. Never on client-side navigation between pages; those keep the glide. *(Claude's call: Home only. Someone arriving from Google on a service or area page came to act, so they get no intro.)*
- **Only from the top:** it plays only when the page opens scrolled to the top with no `#` in the URL. A reload partway down, or a link to a section such as `/#services`, skips it: the header may be in its shrunk capsule with no full wordmark to land on, and the visitor came for that spot. *(Claude's call.)*
- **Sequence (about 2.5 s in all, from the demo):**
  1. Bone screen. "Digital Haptics" in the logo face rises into view from behind a mask.
  2. A thin oxblood line fills beneath it, left to right, while a three-digit counter at its right end runs 000 to 100.
  3. The line and counter fade. The wordmark moves and shrinks onto the header logo's exact position and size, taking on the header logo's colour. The overlay fades, the header logo takes over and the overlay is removed.
- **The page loads underneath.** The overlay covers a page that has already rendered. It must not delay or hold back the hero headline, the liquid, fonts or hydration. The counter is decoration and does not measure loading.
- **Skippable:** any click, key, wheel or touch ends it at once (a fast finish to step 3 or an immediate fade).
- **Works without JavaScript:** the overlay's timing is CSS, so it finishes and gets out of the way even if scripts never run. JavaScript only adds the move onto the header logo and the skip.
- **Accessibility:** the overlay is hidden from screen readers and never takes focus. The skip link and the page underneath are usable as soon as it ends.
- **Reduced motion:** no overlay at all.
- The intro is one component so a future logo can replace the wordmark without touching the rest.

### 5.3 Recent work reel answers scroll
- The existing drift (`ReelViewport`, about 37 px/s) stays the base. Scroll speed adds to it: scrolling down pushes the cards further left and faster, scrolling up pushes them right. Speed is smoothed so it eases in and out.
- While moving fast the cards lean slightly in the direction of travel (a skew of a few degrees at most), and straighten as scrolling stops.
- Scroll speed is measured from the page's scroll position, so it also works with native touch scrolling. It does not depend on Lenis.
- All existing reel behaviour stays: drag and fling, hold under the mouse and on keyboard focus, pause off screen, the looped copy hidden from screen readers.
- Reduced motion: no drift and no scroll response; dragging still works.

### 5.4 "Built with AI" path lights up step by step
- Layout unchanged: the six steps of `Pipeline` in `BuiltSection.tsx` stay in their current grid.
- As the path scrolls up through the viewport, the steps light up in order. The current step is at full colour, steps not yet reached are dimmed, and steps already passed stay lit. The thin top border of each step fills left to right in turn, so the row of borders reads as one progress line.
- **Desktop (6 columns):** the progress is tied to scroll position across a band of the viewport. *(Claude's call, see §7: no pinning. Holding the section in place, as the demo did, would need extra empty scroll space and would change the layout, and the section is taller than most screens.)*
- **Phones and tablets (1–2 columns):** each step lights up as it reaches the same band of the viewport.
- The same `Pipeline` is used on `/how-its-built/`. It gets the effect there too. *(Claude's call: it's the same component and the same story.)*
- Before JavaScript runs, and for reduced motion, every step shows at full colour, as now.

### 5.5 Service lines read out word by word
- In `ValueServices.tsx`, each row's three lines ("The problem", "What you get", "Result") read out: every word starts faint and comes to full colour in order as the row moves up the viewport, tied to scroll position. Scrolling back up fades them again.
- Not affected: the row's name, price, the small labels above each line, and the Care band.
- The words are split into spans in the HTML. The text stays one readable string for screen readers and stays fully visible until JavaScript arms it. Rows already on screen at first load are left alone.
- Where this readout runs, it replaces the widget cascade's text entrance for those lines, so the two never fight.
- Reduced motion: plain text, no change.

### 5.6 Shared pieces
- One scroll-progress helper for §5.4 and §5.5: given an element and a viewport band, it returns 0–1 progress, updated once per animation frame while the element is near the screen, and does nothing off screen.
- One easing for everything new, the expo-out from the demo, added as a token next to the existing `ease-brand`.

## 6. Decided by the owner

- Keep the current layout exactly; add motion only.
- Keep: the wordmark-and-line intro, the case reel answering scroll, the "Built with AI" stepper, and the word-by-word readout.
- Drop: the hero slide-over, the counting rings, the row rules drawing, and the sliding CTA type.
- The readout goes on each service's own lines, not on a new intro sentence.
- Approach A: Lenis plus the existing motion system.
- The full intro stays; Home's own mobile Performance score must stay at 90 or above, and the intro is shortened only if it doesn't.
- These effects are for the Digital Haptics site. Client sites get them only when a project calls for it.

## 7. Calls made by Claude (owner to confirm while reading)

- The intro plays on Home only, not on other pages loaded directly, and only when the page opens at the top with no `#` link.
- The stepper scrubs with scroll and is not pinned, so the layout doesn't change. This is the biggest difference from the demo.
- `/how-its-built/` gets the same stepper, because it shares `Pipeline`.
- The reel's lean is capped at a few degrees.
- PLAN §4.6 and VISUAL_GUIDE §7 are updated to allow these effects; pinning and parallax on content stay ruled out.

## 8. Left to the builder

- File layout and names, following `components/motion/` patterns.
- Exact timings and the Lenis settings, within the feel described, tuned with the owner on a preview.
- How the intro hands off to the header logo, provided it ends on the logo's exact position.
- Tests: the pure parts go in the existing `node --test` setup: progress from position, which step is lit at a given progress, word opacity from progress and index, the smoothed velocity and lean clamp, and when the intro plays (Home, full load, motion allowed). Behaviour in the browser is checked by hand on a preview at desktop and 375 px.
- A before-and-after PageSpeed run on Home (mobile) on a preview deploy, to check the 90 floor and the LCP element in §2.
