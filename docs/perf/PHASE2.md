# Performance Phase 2: glass and grain

Branch `perf/phase-0`. 2026-11-28.

## Why: the real-screen sweep

Phase 1 fixed the liquid, but the owner's laptop still scrolled /services
at 14–21 fps. The browser pane had missed this: it scales large emulated
viewports down to fit, so the browser never did the full-size compositing
a real screen needs. Phase 0's "blur and grain are free" was wrong.

`?perf&sweep` (added for this) ran on the real screen. Edge 158, Intel
Iris Xe, viewport 1699×935 at DPR 2.25 (3823×2104 device pixels):

| Variant | Page fps | Late frames (>25 ms) |
|---|---|---|
| As shipped (Phase 1) | 28.1 | 85% |
| No glass blur | 42.8 | 38% |
| No grain overlay | 32.0 | 74% |
| No blur and no grain | 56.1 | 7% |
| Liquid only (no blur, grain, motion, trims, glow) | 44.0 | 36% |
| No liquid | 31.3 | 80% |
| Liquid at 1× | 29.3 | 84% |
| Everything off | 59.5 | 1% |

On this screen the liquid hardly matters any more (2.5–5 ms GPU at
30 fps). The glass blur is the largest cost and the grain overlay the
next, and the two add up. Runs vary by up to ~10 fps ("liquid only"
should beat "no blur + grain"), so small gaps are noise.

## Changes

1. **Glass panes have no live blur** (`components/ui/GlassPane.tsx`).
   They keep the 70% room tint, border and shadow. The owner compared
   `?perf&off=blur` with the normal page and saw no difference. The opt-in
   refracting rim is untouched and still used by no page. The small
   desktop nav pill and the open mobile menu keep their blur.
2. **The grain overlay is a background image, not a mask**
   (`app/globals.css`). It's the same fixed layer and the same tile. The
   tile's pixels are already mid grey with the grain in alpha, so it
   draws what the mask on a grey fill drew. A mask needs its own
   full-screen pass every frame; an image is one textured draw.
   Checked: LCP is still text (the home `h1`, the /services lead).

## Results

The owner's sweep after both changes, same laptop and browser:

| Variant | Page fps | Late frames | Before Phase 2 |
|---|---|---|---|
| **As shipped** | **49.6** | **20%** | 28.1 / 85% |
| No glass blur (header pill only now) | 44.1 | 34% | 42.8 / 38% |
| No grain overlay | 59.5 | 0% | 32.0 / 74% |
| No blur and no grain | 43.4 | 37% | 56.1 / 7% |
| Liquid only | 59.6 | 0% | 44.0 / 36% |
| No liquid | 57.4 | 4% | 31.3 / 80% |
| Liquid at 1× | 54.5 | 10% | 29.3 / 84% |
| Everything off | 59.5 | 1% | 59.5 / 1% |

- Scrolling /services as shipped went from 28 to about 50 fps, and late
  frames from 85% to 20%.
- The grain overlay is still the largest remaining cost: rows without it
  run at 57–60 fps.
- The two rows at ~44 fps should not be slower than "no grain overlay";
  with the blur gone, their only extra switch affects the small header
  pill. They alternate with fast rows through the run, which looks like
  the laptop throttling between runs rather than a real cost. Treat
  single rows with care; the pattern across rows is what holds.

## Change 3: no grain overlay (owner's pick)

The rows without the overlay ran at 57–60 fps, against ~50 with it. The
liquid already draws its own grain, and §5 of the visual guide measured
the overlay adding only ~0.5/255 over it. The owner compared `?perf&off=grain`
on `/start` and the footer and chose to remove it. Flat surfaces the
liquid doesn't reach are now clean. The `grain` perf switch and its sweep
rows are gone with it.

Results, same laptop and browser:

| Variant | Page fps | Late frames |
|---|---|---|
| **As shipped** | **55.6** | **8%** |
| No header blur | 43.5 | 37% (see below) |
| No motion extras (embers, trims, glow) | 59.4 | 1% |
| Liquid only | 59.6 | 1% |
| No liquid | 59.5 | 1% |
| Liquid at 1× | 57.4 | 4% |
| Everything off | 59.6 | 0% |

## Where Phase 2 ends

Scrolling /services on the owner's laptop, as shipped:

| | Page fps | Late frames |
|---|---|---|
| Before Phase 2 | 28.1 | 85% |
| After glass and grain-mask changes | 49.6 | 20% |
| After removing the overlay | **55.6** | **8%** |

The rest of the gap to 60 is spread thin: no single switch is worth more
than a few fps, and the motion extras (embers, card trims, glow) are the
largest of those.

**A sweep artifact, not a site cost:** in all three sweeps the second run
was the slowest (42.8, 44.1, 43.5 fps), whatever it switched off, and its
liquid GPU time was about double the others' (7–10.6 ms vs 3–6). Turning
the header blur *off* cannot make the page slower. The likely cause is
the first page's GPU work (its context and shaders) still being torn down
during the second run. A future sweep should discard a warm-up run.

## Final sweep: warm-up run, finer switches (2026-11-29)

The sweep now discards a warm-up load and switches the motion extras one
at a time, plus the home case reel's drift (`off=reel`).

A first attempt ran every row at 29.5 fps, "everything off" included: an
outside 30 fps cap (battery saver or Edge efficiency mode), not the site.
Rerun plugged in with efficiency mode off, same laptop (Edge 158, Iris Xe,
1699×935 at DPR 2.25):

| Variant | Home fps / late | /services fps / late |
|---|---|---|
| **As shipped** | **59.6 / 1%** | **59.1 / 1%** |
| No card trims | 60 / 0% | 59.4 / 1% |
| No embers/dividers | 55.9 / 6% | 60 / 0% |
| No drifting glow | 60 / 0% | 58.7 / 1% |
| No reel drift | 60 / 0% | 59.5 / 1% |
| No header blur | 60 / 0% | 52.5 / 13% |
| Liquid only | 60 / 0% | 60 / 0% |
| No liquid | 59.8 / 0% | 59.4 / 1% |
| Everything off | 59.8 / 0% | 59.1 / 1% |

Liquid GPU time 3–6 ms at 30 fps, canvas 2324×1291 (the 3M-pixel cap).

- Both pages scroll at the display's 60 fps as shipped. No switch buys
  anything measurable.
- The two slow rows (Home "no embers", /services "no header blur") each
  switch something *off*, appear on one page only, and the /services one
  doubled its liquid GPU time: one-off throttling, not a cost.

**Phase 2 is done on this laptop.** /services as shipped: 28.1 fps / 85%
late before Phase 2, 59.1 fps / 1% now.

## Change 4: no header blur (owner's pick, 2026-11-29)

On the preview the owner still saw stutter when the header animated,
scrolling up and down. The header resizes (compact on the way down, full
on the way up) and was blurring the moving page under it, with the blur
itself on a 400 ms transition. The sweep missed it: at 8 px a frame it
never reached the bottom of a long page in 8 s, so it only scrolled down
and the header never went back to full.

- The header bar and its links pill have no backdrop blur and no blur
  transition. Their tint goes up to keep text behind them out of view:
  links pill `room` 55% → 80%, scrolled bar 62% → 85%.
- The sweep now reverses direction while recording (1.2 s down, 0.6 s
  up), so each run exercises the header's state changes.
- Still blurred: the open mobile menu sheet and its backdrop, and the
  veil page transition. Each shows only briefly, over a still page.
