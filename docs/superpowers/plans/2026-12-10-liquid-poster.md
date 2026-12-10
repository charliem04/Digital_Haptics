# Liquid Poster: Baked First Frame Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The liquid's pre-render poster shows a baked image of the liquid's opening frame, so the canvas fade-in no longer jumps.

**Architecture:** A dev-only lab page runs the real `LiquidEngine` for frame 0 at three screen-shape buckets and posts the WebP results to a dev-only save route, which writes them to `public/liquid/` with a manifest holding a hash of the sources that decide the picture. `LiquidBackdrop` layers the bucket image (picked by an `aspect-ratio` media query) over today's gradient. A node test fails when the manifest hash is stale.

**Tech Stack:** Next.js 14 (static export), WebGL2 via the existing engine, `canvas.toBlob("image/webp")`, `node:test`, `node:crypto`.

**Spec:** `docs/superpowers/specs/2026-12-10-liquid-poster-design.md`

## Global Constraints

- Lab routes are `*.lab.tsx` only (exist under `next dev`, never in `next build`); every lab POST route uses the same-origin check from `app/lab/liquid/save/route.lab.tsx`.
- No new dependencies.
- Each poster file ≤ 12 KB (12 × 1024 bytes).
- Buckets: `portrait` (aspect < 4/5, phone settings), `square` (4/5 to 7/5, desktop settings), `wide` (> 7/5, desktop settings).
- The inner pages' veil still lies over the poster in CSS; the current gradient stays underneath as the fallback.
- The poster must not become the LCP element on Home or an inner page.
- Prettier, `npm run typecheck`, `npm run lint`, `npm run check`, `npm test` pass after every task.

## Review Focus

1. **Line endings:** the working copy is CRLF (`core.autocrlf=true`, no `.gitattributes`), CI checks out LF. The source hash must ignore `\r`, or the staleness test fails on one side. Pinned in Task 1.
2. **Dev palette preview (`recolor`):** a previewed palette must not show the baked image in the old colours. With `recolor` set, the image layer is omitted. Pinned in Task 3.
3. **Bad upload to the save route:** a wrong origin, an unknown bucket name, a non-WebP body or an oversized file must be refused without writing anything. Pinned in Task 2.
4. **Missing image (404 or blocked):** the poster must still look like today's gradient, not a flat colour. Covered by layer order in Task 3 (image above gradient, gradient kept).
5. **Exactly 4/5 or 7/5 aspect:** exactly one bucket must apply at each boundary. Pinned in Task 3 by the media query bounds (`max-aspect-ratio: 799/1000` for portrait, `min-aspect-ratio: 1401/1000` for wide; square is the default, with no query).

---

### Task 1: Source hash and staleness test

**Files:**
- Create: `site/scripts/liquid-poster-hash.mjs`
- Create: `site/scripts/test/liquid-poster.test.mjs`

**Interfaces:**
- Produces: `POSTER_SOURCES: string[]`, the site-relative paths `components/home/liquid/tuning.json`, `components/home/liquid/shaders.ts`, `components/home/liquid/blobs.ts` and `components/home/liquid/rng.ts`. `hashSources(texts: string[]): string` returns the sha256 hex of the texts with `\r` removed, joined by `\0`. `posterHash(root: string): string` reads `POSTER_SOURCES` under `root` and hashes them. `POSTER_BUCKETS = ["portrait", "square", "wide"]`. `POSTER_MAX_BYTES = 12288`. Manifest path: `components/home/liquid/poster.json`, shaped `{ hash: string, buckets: Record<bucket, { width: number, height: number, bytes: number }> }`.

- [ ] **Step 1: Write the failing tests** in `liquid-poster.test.mjs`:
  - `hashSources ignores CRLF`: `hashSources(["a\r\nb", "c"]) === hashSources(["a\nb", "c"])`.
  - `hashSources separates files`: `hashSources(["ab", "c"]) !== hashSources(["a", "bc"])`.
  - `posters match the current liquid` (skipped while `poster.json` is absent): the manifest's `hash === posterHash(siteRoot)`, failing with the message `Liquid posters are stale: open /lab/liquid/poster/ under npm run dev and bake.`
  - `poster files are small WebPs` (same skip): for every bucket, `public/liquid/poster-<bucket>.webp` exists, is at most `POSTER_MAX_BYTES`, bytes 0–3 are `RIFF` and bytes 8–11 are `WEBP`.
- [ ] **Step 2: Run** `npm test`. Expected: the two `hashSources` tests FAIL (module missing).
- [ ] **Step 3: Implement** `liquid-poster-hash.mjs` per the Interfaces block (`node:crypto` createHash, `node:fs` readFileSync).
- [ ] **Step 4: Run** `npm test`. Expected: PASS, with the two manifest tests skipped.
- [ ] **Step 5: Commit** `feat(liquid): source hash for the baked poster`.

### Task 2: Dev bake page and save route

**Files:**
- Create: `site/app/lab/liquid/poster/page.lab.tsx` (server, `robots: noindex`, renders `<PosterBaker />`)
- Create: `site/lab/liquid-poster/Baker.tsx` (client)
- Create: `site/app/lab/liquid/poster/save/route.lab.tsx`
- Create: `site/lab/liquid-poster/validate.ts`, plus a test `site/scripts/test/liquid-poster-save.test.mjs` if `validate.ts` stays plain enough to import under `--experimental-strip-types`; otherwise make it `.mjs`
- Output: `site/public/liquid/poster-{portrait,square,wide}.webp`, `site/components/home/liquid/poster.json`

**Interfaces:**
- Consumes: `LiquidEngine.create(canvas, settings)`, `engine.resize(w, h, 1)` and `engine.frame(0)` from `components/home/liquid/engine.ts`; `pickSettings(phone)` from `params.ts`; `posterHash`, `POSTER_BUCKETS` and `POSTER_MAX_BYTES` from Task 1.
- Produces: `POST /lab/liquid/poster/save/` with a JSON body `{ buckets: Record<bucket, { width, height, webp: base64 }> }` that returns `{ hash }`. `validatePosterUpload(body: unknown): Map<bucket, { width, height, bytes: Uint8Array }>` throws `Error` with a short reason. The page posts `window.parent.postMessage({ type: "liquid-poster", ok: boolean, error?: string })` when done, and bakes on load when the URL has `?auto`.

- [ ] **Step 1: Write failing tests** for `validatePosterUpload`: it accepts all three buckets with valid WebP bytes; it throws on a missing bucket, an unknown bucket name, bytes that aren't `RIFF…WEBP`, and bytes over `POSTER_MAX_BYTES`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `validatePosterUpload`. **Route:** same-origin check (copy `sameOrigin` from `app/lab/liquid/save/route.lab.tsx`), 403/415/400 like that route. Write all files only after every bucket validates, then write `poster.json` with `posterHash(process.cwd())`.
- [ ] **Step 4: Implement `PosterBaker`.** Per bucket render size and settings: `portrait` 390×844 with `pickSettings(true)`; `square` 1024×900 and `wide` 1536×864 with `pickSettings(false)`. For each bucket: a fresh canvas at the render size, `LiquidEngine.create`, `resize(w, h, 1)`, `frame(0)`. In the same task, `drawImage` it onto a 2D canvas scaled to 480 px on its long side with `ctx.filter = "blur(1.5px)"`, then `toBlob("image/webp", q)`. Start at q 0.72 and step down by 0.08 while it's over `POSTER_MAX_BYTES` (stop at 0.3 and report the failure). Then `engine.dispose()`. Show the three results and their byte sizes, with a Bake button.
- [ ] **Step 5: Run** `npm test`, then bake for real: `npm run dev`, open `/lab/liquid/poster/`, press Bake. Expected: three files written, each ≤ 12 KB; `npm test` now runs and passes the manifest tests.
- [ ] **Step 6: Commit** `feat(lab): bake the liquid's first frame into poster images`, including the three WebPs and `poster.json`.

### Task 3: Poster shows the baked frame

**Files:**
- Modify: `site/components/home/liquid/LiquidBackdrop.tsx` (root `style`, around lines 195–205)
- Modify: `site/app/globals.css` (a new `.liquid-poster` block)

**Interfaces:**
- Consumes: the files from Task 2.
- Produces: the root element gets class `liquid-poster` and `--liquid-poster` is set in CSS.

- [ ] **Step 1: CSS.** `.liquid-poster { --liquid-poster: url(/liquid/poster-square.webp); }`. Under `@media (max-aspect-ratio: 799/1000)` use the portrait image; under `@media (min-aspect-ratio: 1401/1000)` use the wide image.
- [ ] **Step 2: Backdrop.** Background layers, top to bottom: veil gradient (only when `veil`), `var(--liquid-poster)` (only when `!recolor`), then `posterBackground(...)`. Set `backgroundSize` and `backgroundPosition` per layer: `cover` and `center` for the image, `auto` for the rest.
- [ ] **Step 3: Verify** under `npm run dev` with `?perf&off=liquid` at 1024×768, 390×844 and 1536×864: the poster shows the matching image, and `/services/` shows it veiled. Delete `poster-square.webp` temporarily and confirm the gradient fallback shows, then restore it. With the dev palette preview active, no image shows.
- [ ] **Step 4: Verify the handoff.** At each size, screenshot the poster and the first live frame (Home, after the intro). Expected: the same shapes, brightness and placement, with only blur-level differences.
- [ ] **Step 5: Commit** `feat(liquid): poster shows the baked first frame`.

### Task 4: Tuner re-bakes on save

**Files:**
- Modify: `site/lab/liquid-tuner/Tuner.tsx` (the `save` function, around line 223)

**Interfaces:**
- Consumes: `/lab/liquid/poster/?auto` and its `liquid-poster` message (Task 2).

- [ ] **Step 1:** After a successful save, mount a hidden iframe at `/lab/liquid/poster/?auto`. Set the status to `Saved. Baking posters…`, then `Saved, posters baked.` or `Saved, posters failed: <error>` on the message, and remove the iframe. The tuner's existing reload-after-save behaviour (comment near line 117) must not drop the message: if the page reloads first, the status reads `Saved. Bake the posters at /lab/liquid/poster/`.
- [ ] **Step 2: Verify:** change one look value in `/lab/liquid/` and save. Expected: the posters and `poster.json` are rewritten and `npm test` passes. Revert the value and save again.
- [ ] **Step 3: Commit** `feat(lab): tuner re-bakes the liquid posters on save`.

### Task 5: Load score and docs

**Files:**
- Modify: `docs/VISUAL_GUIDE.md` §10.2, step 1 (around line 241)

- [ ] **Step 1:** `npm run build`, start the `site-static` preview (port 8799), then run `npx -y lighthouse http://localhost:8799/ --only-categories=performance --output=json --output-path=<scratchpad>/lh-home.json` and the same for `/services/`. Expected: performance 100, and `largest-contentful-paint-element` is not the liquid backdrop. If it is, lower the WebP quality floor and blur more in Task 2's baker, re-bake, and re-run. If that still fails, stop and report.
- [ ] **Step 2: Docs.** §10.2 step 1 becomes: first paint is HTML, the headline and a baked image of the liquid's opening frame (one of three screen shapes, ≤ 12 KB, made by `/lab/liquid/poster/` and checked by `npm test`) over the CSS gradient poster, with the reason: the gradient alone made the fade-in jump.
- [ ] **Step 3:** Run all checks (Global Constraints) and commit `docs: poster is the baked first frame`.
