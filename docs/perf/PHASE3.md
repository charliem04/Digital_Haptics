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
