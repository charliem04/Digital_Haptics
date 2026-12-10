# Liquid poster: the baked first frame

Date: 2026-12-10 · Size: small change · Status: awaiting approval

## Intent

The still background shown before the live liquid starts (the CSS poster)
looks nothing like the liquid. It is a near-flat dark maroon with one soft
glow in a corner; the first live frame is bright cream rims over red masses
filling the screen. When the canvas fades in, it reads as a jump. The poster
should look like the liquid's opening frame, so the fade-in is barely
noticeable.

## Goals, non-goals, anti-goals

- **Goal:** the poster and the first live frame look the same on Home and
  under the inner pages' veil, on phones and desktops.
- **Non-goal:** changing the liquid itself, its timing, or when it loads.
- **Anti-goals:** a worse load score (the poster must not become the
  Largest Contentful Paint element or add meaningful weight), or a poster
  that quietly drifts out of date when the liquid is retuned.

## Approaches

1. **Baked first frame (chosen).** The liquid's opening frame is fixed: a
   set seed at time zero, so for a given screen shape it draws the same
   picture every time. Render it ahead of time and use it as the poster.
   Only this removes the mismatch.
2. Retuned CSS gradients and a longer fade. Keeps the no-image rule, but
   gradients can't draw the thin cream rims, so it stays visibly different.
3. Start the liquid dimmed to the poster and brighten it. Works with any
   poster, but changes the liquid's first impression.

The owner picked 1 (2026-12-10).

## Design

- **Rendering, dev only.** A lab page, `/lab/liquid/poster`, runs the real
  engine and shaders for frame 0 at each screen-shape bucket, encodes each
  as WebP in the browser (`canvas.toBlob`) and posts it to a dev save route.
  This reuses the tuner's pattern: `.lab.tsx` routes exist only under
  `next dev`, and the same-origin check guards the route. No new
  dependencies, so no headless browser.
- **Buckets (my call).** The opening frame depends on screen shape, so one
  image per bucket, picked with `aspect-ratio` media queries: portrait
  (phones), near-square (tablets and small laptop windows), wide
  (desktops). Each is rendered with that bucket's own settings (phone or
  desktop blob count and look) at a representative size, then shown with
  `background-size: cover`.
- **Files.** `public/liquid/poster-{portrait,square,wide}.webp`, small and
  slightly blurred, with a budget of about 12 KB each, and a manifest
  recording a hash of the tuning and the shader source they were made from.
- **Poster.** `LiquidBackdrop` shows the bucket image over today's ramp
  colour. The current gradient stays underneath as the fallback if the
  image doesn't load. The inner pages' CSS veil still lies over it.
- **Never stale.** The tuner's Save re-bakes the posters. A test fails when
  the manifest's hash no longer matches `tuning.json` and the shader, so a
  retune can't ship with an old poster.
- **Docs.** VISUAL_GUIDE §10.2 changes from "no image" to "a baked image
  of the first frame", with the reason.

## Checks before it ships

- Lighthouse on Home and one inner page: the poster isn't the LCP element,
  and the scores hold. If it does become LCP, shrink or soften the image
  until Chrome treats it as low-detail, or reconsider.
- Side-by-side screenshots of poster and first frame per bucket, and a look
  at the fade-in itself.

## Left to the builder

The exact bucket breakpoints and render sizes, the blur amount, the WebP
quality, and the manifest format.
