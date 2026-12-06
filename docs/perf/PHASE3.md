# Performance Phase 3: the Bone-palette site

Branch `feat/scroll-motion`. Started 2026-12-05.

## Why

The owner's laptop (Edge, Intel Iris Xe, 1699×935 at DPR 2.25) still
stutters across the site after Phases 1–2, while phones and PCs with a
graphics card run it well. The last sweeps (PHASE2.md, scrolling both
ways) showed the liquid is the whole remaining gap: about 45 fps with
it, 60 without. Within the liquid the cost is the ray-march, per frame,
not the frame rate: 24 fps didn't help, and a 190k scene took /services
from 45 to 57 fps.

An audit of the branch found four things, fixed one at a time:

1. Inner pages run the liquid at full cost behind a 75% cream veil.
2. Home's hero liquid draws the full 520k-pixel scene.
3. The proof guarantee's tracing border repaints every frame.
4. The 12 score rings re-render through React on every frame as they
   count up.

## Fix 1: the inner pages' veiled liquid

With the Bone palette, `PageLiquid` lays the page colour over the liquid
at 75% so text keeps its contrast. Underneath, the liquid still drew
exactly as on Home, and the veil was one more full-screen layer to
composite on every frame.

- **The veil moved into the shader.** The liquid's final pass mixes the
  page colour (`--room`, read at run time) over its output, after the
  grain, which is where the CSS layer sat. The poster fallback gets the
  same veil as a CSS background layer. One full-screen layer fewer.
- **A veiled liquid draws far fewer pixels** (`params.ts`, `VEILED_*`):
  the canvas at 1x and the ray-march capped at 130k pixels, a quarter
  of Home's 520k. The veil hides the fine detail.
- The scene cap is now a setting (`maxScenePixels`) instead of a
  constant in the engine, with a `?perf&scene=` override.

In the browser pane (1440×900 emulated at DPR 2.25) the liquid's GPU time
on /services went from 7.9 ms a frame to 3.0 ms. Side by side, the rim
highlights are a touch softer; under the veil the difference is slight.

**To confirm on the laptop**, plugged in: `/services/?perf&sweep`. The
"full-size liquid" row is the old cost; "as shipped" is the new one.

## The sweep can't see hand scrolling

On Home the sweep ran every row at 60 fps, 0% late, the full-size
liquid included, while scrolling by hand still stuttered. The sweep
scrolls from script, 8 px a frame, and times main-thread frames. A wheel
or trackpad scroll is run by the compositor, which has to paint newly
revealed content into tiles; at 3823×2104 device pixels a quick scroll
needs a lot of it, and when raster falls behind, frames drop where no
script timer can see them. Paint cost is the suspect, so `?perf&off=`
gained `squircle` (round corners) and `shadow` (no box shadows) for hand
tests with Edge's Frame Rendering Stats. `?perf&scrollpause` (the liquid
holds still while scrolling) is also there as a demo, not shipped.

## Fix 2: no shadows, a still guarantee border (owner's pick)

- Every decorative box shadow is gone: the header bar and its links
  pill, the mobile menu sheet, the glass button and glass panes, the
  device-phone mockups (the hover lift stays, without its shadow), the zoomed screenshot,
  the veil page transition. VISUAL_GUIDE already said "no drop shadows".
- The proof guarantee keeps a solid 2px oxblood border (`.claim-border`).
  The light that ran round it was a conic gradient turned through a
  registered custom property, which the browser can't hand to the GPU:
  it repainted the card and its two-layer glow on the main thread every
  frame, forever. The glow is gone too.
- Kept: `.liquid-cutout`'s 200vmax spread, which paints the section
  around a rounded window onto the liquid (structural, not decoration),
  and the hover style's 2px inset ring.
- Focus outlines are `outline`, not shadows, so they're untouched.

**Result (owner, laptop, by hand, 2026-12-05): Home scrolls smoothly.**
So on this laptop the visible stutter was paint cost, not the liquid:
the shadows and the guarantee's running light. The liquid's scene cap on
Home (520k) stays as it is, and `?perf&scrollpause` stays a probe only.

## Fix 3: score rings without a React render per frame

Each of Home's 12 rings called `setState` every frame for its 1.6 s
count, so a row of four meant four React renders a frame, exactly while
scrolling past them. Now (`components/home/ScoreRing.tsx`):

- The fill and the colour steps are Web Animations, set up once when the
  ring comes into view. The fill uses countAt's ease-out cubic as a CSS
  curve; the colour jumps from red to yellow to green at the moments the
  number reaches 50 and 90, and the stroke stays hidden until it reaches 1.
- A small loop writes the number straight into its element, only when it
  changes. React renders the final reading once and never again.
- Same look and timing; the server HTML still holds the final scores, and
  reduced motion still shows them as they are.

Checked in the pane: "Speed 84" counts 0 → 84 with the fill in step
(53 shows 53% of the ring), red turns yellow past 50, and it rests on 84.
