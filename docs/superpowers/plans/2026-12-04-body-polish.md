# Home Body Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Solid white cards with more body across four Home sections, live-counting PageSpeed rings with a guarantee card, and pricing split into one-time and monthly with Care required and Local SEO folded into it.

**Architecture:** A new `--card` colour token drives every "white" surface. Ring animation logic is pure functions in `lib/score.ts` (unit-tested with `node --test`), used by a small client `ScoreRing` that animates on scroll-in. Pricing grouping is data-driven: a `billing` field on `Service` and an `includedWith` field for Local SEO, read by `ValueServices` and `/pricing/`.

**Tech Stack:** Next.js (App Router, static export), Tailwind with `rgb(var(--token))` colours, TypeScript, `node --test` with `--experimental-strip-types`.

**Spec:** `docs/superpowers/specs/2026-12-04-body-polish-design.md`

## Global Constraints

- Palette stays Bone · contrast. "White" = `--card: 255 255 255` (`#FFFFFF`), exposed as Tailwind `card`. Maroon = existing `amber` token (`#6E1A20`), arrow on it = `on-amber`.
- PageSpeed bands: red `< 50`, yellow `50–89`, green `>= 90`. Colours: red `#FF4E42`, yellow `#FFA400`, green `#0CCE6B` (PageSpeed's own).
- No numbers invented: scores come from `data/proof.json` via `ProofCard`.
- Server HTML renders final scores (no-JS and reduced-motion users see final numbers and colours).
- No new runtime dependencies (no GSAP).
- Care: `$100` `per month`, required with every website. Local SEO: not priced; reads "Included with every website and Care".
- Guarantee copy is about PageSpeed scores only; no rankings or leads promised.
- Stop for owner review after each task (CLAUDE.md).

## Review Focus

1. A score of exactly 50 or 90 → must land in yellow / green respectively (band edges). Pinned in Task 2 tests.
2. A card already in view on load (tall screen) → still animates once, never stays at 0. Task 2 step checks it in the browser.
3. Reduced motion turned on → numbers and rings show final values immediately, no flash of 0. Task 2 browser step.
4. Automations flag off → Monthly card lists Care and Google Business Profile only, no empty row. Task 3 browser step.
5. Old `$50` Care / Local SEO prices left anywhere on the site → none remain. Task 3 grep step.

---

### Task 1: Card token and Recent work cards

**Files:**
- Modify: `site/app/globals.css` (Bone · contrast root block, near `--surface`)
- Modify: `site/tailwind.config.ts` (colours, next to `surface: rgb("surface")`)
- Modify: `site/components/CaseCard.tsx`

**Interfaces:**
- Produces: Tailwind colour `card` (`bg-card`), used by Tasks 2–4.

- [ ] **Step 1:** Add `--card: 255 255 255; /* #FFFFFF  solid cards */` to the light root block. In the dark (hero) block, set `--card` to the same value as its `--surface` so nothing in the dark liquid turns white. Add `card: rgb("card")` to the Tailwind colours.
- [ ] **Step 2:** In `CaseCard`, give the lower body `div` (`flex flex-1 flex-col gap-4 p-5`) `bg-card`. On the arrow circle, replace `group-hover/panel:border-text group-hover/panel:bg-room` with `group-hover/panel:border-amber group-hover/panel:bg-amber group-hover/panel:text-on-amber`.
- [ ] **Step 3:** Run `npm run typecheck && npm run lint && npm run check` in `site/`. Expected: all pass.
- [ ] **Step 4:** Start the preview, scroll to Recent work, screenshot a card at rest and hovered: white lower half, oxblood circle with cream arrow on hover.
- [ ] **Step 5:** Commit `feat(cards): solid white case card body, oxblood arrow on hover`. **Stop for review.**

### Task 2: Live scores, white proof cards, guarantee card

**Files:**
- Create: `site/lib/score.ts`
- Create: `site/lib/test/score.test.ts`
- Modify: `site/package.json` (`test` script: add `"lib/test/*.test.ts"` to the globs)
- Modify: `site/components/home/ScoreRing.tsx` (becomes a client component)
- Modify: `site/components/home/ProofSection.tsx`

**Interfaces:**
- Consumes: `bg-card` (Task 1).
- Produces:
  - `type Band = "red" | "yellow" | "green"`
  - `scoreBand(value: number): Band`
  - `BAND_COLOR: Record<Band, string>` (hex values from Global Constraints)
  - `countAt(target: number, t: number): number` — `t` in `[0,1]`, ease-out cubic, rounded integer, `countAt(x, 0) === 0`, `countAt(x, 1) === x`.

- [ ] **Step 1: Write the failing test** `lib/test/score.test.ts` with `node:test` + `node:assert/strict`:
  - `scoreBand(0) === "red"`, `scoreBand(49) === "red"`, `scoreBand(50) === "yellow"`, `scoreBand(89) === "yellow"`, `scoreBand(90) === "green"`, `scoreBand(100) === "green"`.
  - `countAt(84, 0) === 0`, `countAt(84, 1) === 84`, `countAt(84, 0.5)` is an integer strictly between 0 and 84 and greater than 42 (ease-out).
  - `countAt` is non-decreasing over `t = 0, 0.1, …, 1` for target 95.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL, cannot find `../score.ts`.
- [ ] **Step 3:** Implement `lib/score.ts` (exports above, relative-import friendly for `--experimental-strip-types`: import in test as `../score.ts`). Clamp input to `[0,100]`.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Make `ScoreRing` a `"use client"` component, same props `{ label: string; value: number }`, same `role="img"` label. Initial render = final value and final band colour (server HTML is correct). On mount, if `prefers-reduced-motion: reduce`, do nothing. Otherwise reset to 0 and, via one `IntersectionObserver` (threshold 0.4, disconnect after first hit), run a `requestAnimationFrame` loop for 1000ms: number = `countAt(v, t)`, ring `strokeDashoffset = C * (1 - n/100)`, stroke colour = `BAND_COLOR[scoreBand(n)]`. Ring keeps `-rotate-90` so it fills clockwise from 12 o'clock. Track stays `text-line`. Reset-to-0 happens only once the element is confirmed below the fold or on intersect start, so a card already in view animates and never sits at 0.
- [ ] **Step 6:** In `ProofSection`, cards get `bg-card`. Wrap `SectionHead` and a new `Guarantee` component in a grid: `lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-end gap-6`; on mobile the guarantee stacks under the header. `Guarantee` is a `bg-card rounded-panel border border-line p-5` box with label `text-room-small text-muted` "Our guarantee" and copy:
  - Title (`text-room-step font-medium`): "90+ on every score. 100 on SEO."
  - Body (`text-room-body text-muted`): "Every site I build scores 90 or above in each PageSpeed Insights category on mobile, and 100 for SEO. If a score slips below that, I fix it free."
- [ ] **Step 7:** Run `npm run typecheck && npm run lint && npm run check && npm test`. Expected: pass.
- [ ] **Step 8:** In the preview: scroll to the section and screenshot mid-animation and at rest (95 ends green, 84 ends yellow). Reload with the proof section already on screen: rings animate, none stuck at 0. Emulate reduced motion: final values immediately.
- [ ] **Step 9:** Commit `feat(proof): counting score rings in PageSpeed bands, white cards, guarantee`. **Stop for review.**

### Task 3: Pricing split, Care required, Local SEO included

**Files:**
- Modify: `site/content/types.ts` (`Service`)
- Modify: `site/data/services.ts`
- Modify: `site/lib/content.ts`
- Modify: `site/components/home/ValueServices.tsx`
- Modify: `site/app/pricing/page.tsx`
- Modify: `site/content/blog/what-a-trades-website-should-cost.mdx:50`
- Modify: any other page that prints `From {priceFrom}` for a service (find with `grep -rn "priceFrom" site/app site/components`)

**Interfaces:**
- Consumes: `bg-card` (Task 1).
- Produces:
  - `Service.billing?: "one-time" | "monthly"`
  - `Service.includedWith?: string` — when set, the service has no price; shown text is this string.
  - `getPricedServices(): { oneTime: Service[]; monthly: Service[] }` in `lib/content.ts` — live services with `billing` set and no `includedWith`, Care first in `monthly`.

- [ ] **Step 1: Data.** `web-design`, `integrations` → `billing: "one-time"`. `care`, `google-business-profile`, `automations` → `billing: "monthly"`. Care: `price: "Care $100/mo, with every website"`, `priceFrom: "$100"`, `priceUnit: "per month"`, `short` adds that it comes with every website; append to `included` and `careIncludes`: "Google Business Profile kept current", "Service-area pages for the towns you work in", "A monthly report on calls, leads and where you show up". Rewrite the FAQ "Do I need Care if you built my site?" → a: "Yes. Care comes with every website I build, because a site needs hosting, renewals and fixes to keep working, and local SEO is part of it now. You still own the site, the domain and everything on it." Local SEO: `includedWith: "Included with every website and Care"`, drop `billing`, keep its page; FAQ/lead stay. Update the comment lines that cite `$50`.
- [ ] **Step 2:** Add `getPricedServices()`; leave `getCoreServices()`/`getCare()` callers working or remove them if `ValueServices` was their only user (grep first).
- [ ] **Step 3: ValueServices.** Replace the row list + CareBand with two `bg-card rounded-panel border border-line p-6 lg:p-8` cards titled "One-time" and "Monthly". Inside each, the existing `Row` layout (name + arrow + price, problem / what you get / result). Care's row in Monthly shows a "Required with every website" note (`text-room-small text-amber`) and its include list as in the old band. Under the cards, one line: "Local SEO is included with every website and Care." linking to `/services/local-seo/`.
- [ ] **Step 4: Pricing page.** Group with `getPricedServices()` into the same two headings; Local SEO leaves the grid. Update the page `description` metadata to drop "local SEO … pricing starts". Any service page price line uses `includedWith` when set instead of `From {priceFrom} {priceUnit}`.
- [ ] **Step 5: Blog.** Line 50: "Websites start at $1,000, and Care, which includes local SEO, is $100 a month".
- [ ] **Step 6:** Run `grep -rn '\$50' site/app site/components site/content site/data site/lib`. Expected: no Care or Local SEO prices remain.
- [ ] **Step 7:** Run `npm run typecheck && npm run lint && npm run check && npm test && npm run build`. Expected: pass (build runs route and placeholder checks).
- [ ] **Step 8:** Preview Home "What you pay for" and `/pricing/` with the automations flag off; screenshot. Monthly shows Care then Google Business Profile, no empty slot.
- [ ] **Step 9:** Commit `feat(pricing): one-time and monthly cards, Care required with local SEO included`. **Stop for review.**

### Task 4: Tool logos and white check pills

**Files:**
- Create: `site/components/ui/ToolLogo.tsx`
- Modify: `site/data/toolchain.ts`
- Modify: `site/components/home/BuiltSection.tsx`

**Interfaces:**
- Consumes: `bg-card` (Task 1).
- Produces: `tools` entries gain `logo: ToolLogoName`; `type ToolLogoName = "claude" | "nextjs" | "github" | "cloudflare"`; `ToolLogo({ name, className }: { name: ToolLogoName; className?: string })` renders an inline `aria-hidden` SVG.

- [ ] **Step 1:** `ToolLogo` with official marks in brand colours: Claude (starburst, `#D97757`), Next.js (black circle mark `#000`), GitHub (Invertocat `#181717`), Cloudflare (cloud, `#F38020`/`#FBAE40`). Source path data from Simple Icons (CC0), with a comment naming the source.
- [ ] **Step 2:** `ToolCards`: `li` gets `bg-card`; the `h3` becomes `flex items-center gap-2` with `<ToolLogo name={t.logo} className="size-5 shrink-0" />` before the name. Check pills: add `bg-card`. These components are shared with `/how-its-built/`, which picks up the change too.
- [ ] **Step 3:** Run `npm run typecheck && npm run lint && npm run check`. Expected: pass.
- [ ] **Step 4:** Preview Home "How it's built" and `/how-its-built/`; screenshot.
- [ ] **Step 5:** Commit `feat(built): tool logos and white tool cards and check pills`. **Stop for review.**
