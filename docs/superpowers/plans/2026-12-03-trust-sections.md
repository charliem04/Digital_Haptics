# Trust Sections Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Home's hollow Services, Process, Guides and Area sections with live client numbers, services framed as value (plus a Care plan), and a named toolchain section, each backed by real data or real process.

**Architecture:**
- **Numbers:** client measurements live in a committed `site/data/proof.json`. A standalone script (`npm run proof`) refreshes the PageSpeed part from Google's API; the owner hand-enters leads and Search Console figures. Pure selection logic in `lib/proof.ts` turns cases plus proof into cards.
- **Services:** gain three copy fields. Care is a new service marked `draft`, so it shows only on preview builds until its price is filled.
- **Toolchain:** a short Home section plus a full `/how-its-built/` page.

**Tech Stack:** Next.js 14 (static export), TypeScript, Tailwind tokens, gray-matter, `node --test` with `--experimental-strip-types`.

**Spec:** `docs/superpowers/specs/2026-12-03-trust-sections-design.md`

## Global Constraints

- `docs/PLAN.md` is the source of truth. Its §5 Home list and §5 Services change in this work (Task 6).
- Components never read `process.env` (lint rule). Flags come from `lib/flags.ts`; preview state comes from `IS_PREVIEW` in `lib/preview.ts`.
- No bracketed placeholder (`[PRICE]`, `[PLACEHOLDER…]`) may reach a production page; `scripts/placeholders.mjs` fails the build. List every new placeholder in `CONTENT_TODO.md`.
- New routes go in `lib/routes.ts` (`nav` or `auxRoutes`) so `scripts/routes.mjs --check` and the sitemap pick them up.
- Text never sits on liquid. New sections are `PagePane`/`GlassPane` blocks using tokens only (`bg-room`, `text-muted`, `text-amber`…), so they follow the palette.
- No client-side fetching and no new third-party scripts on Home.
- Lead and search numbers show only when the entry has `shareNumbers: true`. PageSpeed is not gated.
- Demo cases (`demo: true`) never show leads or clicks; they show "Demo build, not live".
- The checks named on the site must match `.github/workflows` exactly: format check, lint, typecheck, tests, production build, design check (`npm run check`).
- The automations demo stays behind `FEATURE_AUTOMATIONS_DEMO`; nothing here changes flags.
- CI must stay green: `npm run format:check && npm run lint && npm run typecheck && npm test && npm run build && npm run check`, run in `site/`.

## Review Focus

1. **Orphan proof entries:** an entry in `proof.json` whose slug has no published case (renamed, unpublished, draft in production) is ignored, not rendered and not a crash. Test in Task 1.
2. **Missing consent:** an entry with `leads`/`search` but `shareNumbers` absent or false shows neither. Test in Task 1.
3. **A PageSpeed response with a missing or null category score** (Lighthouse errored for that category) keeps that site's previous `pagespeed` block intact rather than writing `null`/`NaN`. Test in Task 2.
4. **Empty `liveUrl`** (Douet A/C, Stan's) and unpublished cases are never sent to PageSpeed. Test in Task 2.
5. **Care in a production build:** its `[PRICE]` never reaches `out/`. Care is absent from `/services/`, `/pricing/`, the Home band, the nav and the sitemap unless `IS_PREVIEW`. Verified in Task 4 by a production build passing `placeholders.mjs`.

---

### Task 1: Proof data model and card selection

**Files:**
- Create: `site/data/proof.json` (seed: `{}`)
- Create: `site/lib/proof.ts`
- Modify: `site/content/types.ts` (add types below)
- Modify: `site/lib/content.ts` (add `getProofCards()`)
- Modify: `site/package.json` (`test` script also runs `lib/test/*.test.ts` and `scripts/test/*.test.mjs`)
- Test: `site/lib/test/proof.test.ts`

**Interfaces:**
- Produces, in `content/types.ts`:
  - `PageSpeedScores = { measured: string; strategy: "mobile"; performance: number; accessibility: number; bestPractices: number; seo: number }`
  - `ProofEntry = { launched?: string; shareNumbers?: boolean; pagespeed?: PageSpeedScores; leads?: { count: number; since: string; asOf: string }; search?: { clicks: number; impressions?: number; from: string; to: string } }`
  - `ProofFile = Record<string, ProofEntry>`
  - `ProofCard = { slug: string; client: string; trade: string; location: string; launched?: string; demo: boolean; pagespeed: PageSpeedScores; leads?: ProofEntry["leads"]; search?: ProofEntry["search"] }`
- Produces `selectProofCards(cases: CaseStudy[], proof: ProofFile): ProofCard[]` in `lib/proof.ts`. Pure, relative imports only, so `node --test` can load it.
- Produces `getProofCards(): ProofCard[]` in `lib/content.ts`, calling `selectProofCards(getCases(), proofJson)`.

- [ ] **Step 1: Write the failing tests** in `lib/test/proof.test.ts`, using in-file `CaseStudy` fixtures:
  - `keeps only cases with a pagespeed block, in case order`: two cases, proof only for the second → one card, slug of the second.
  - `ignores proof for unknown slugs`: proof key `"gone"` with no case → `[]`.
  - `hides numbers without consent`: entry with leads and search, no `shareNumbers` → card `leads` and `search` are `undefined`.
  - `shows numbers with consent`: `shareNumbers: true` → `leads.count === 34`, `search.clicks === 1240`.
  - `demo cases never carry numbers`: `demo: true`, `shareNumbers: true` → `demo === true`, `leads === undefined`.
- [ ] **Step 2: Run** `npm test` in `site/`. Expected: the new tests FAIL (module missing).
- [ ] **Step 3: Add the types, `selectProofCards`, `getProofCards`, the seed `{}`, and widen the `test` script glob** to `"worker/test/*.test.ts" "lib/test/*.test.ts" "scripts/test/*.test.mjs"`.
- [ ] **Step 4: Run** `npm test && npm run typecheck`. Expected: all PASS.
- [ ] **Step 5: Commit** `feat(proof): proof data file and card selection`.

### Task 2: `npm run proof` script

**Files:**
- Create: `site/scripts/proof-lib.mjs` (pure functions)
- Create: `site/scripts/proof.mjs` (CLI: reads cases, calls the API, writes the file)
- Modify: `site/package.json` (`"proof": "node scripts/proof.mjs"`)
- Modify: `docs/SETUP.md` (short "Refreshing client numbers" section: run monthly, set `PAGESPEED_API_KEY`, then hand-edit leads/search/`shareNumbers`, commit)
- Modify: `site/.env.example` (`PAGESPEED_API_KEY=` with a one-line comment)
- Test: `site/scripts/test/proof.test.mjs`

**Interfaces:**
- Consumes the `ProofFile` shape from Task 1. The JSON is the contract; no TS import.
- Produces in `proof-lib.mjs`:
  - `targets(cases: {slug, liveUrl?, published, permission, draft}[]): {slug, url}[]`: published, not draft, non-empty `liveUrl`.
  - `scoresFrom(response: object, today: string): PageSpeedScores | null`: reads `lighthouseResult.categories.{performance,accessibility,best-practices,seo}.score` and rounds ×100. Returns `null` if any of the four is missing or not a number.
  - `merge(file: ProofFile, slug: string, scores: PageSpeedScores | null): ProofFile`: returns a new object. It replaces only `pagespeed`, keeps every other field, and leaves the entry untouched when `scores` is `null`. It creates `{ pagespeed }` for a new slug.

- [ ] **Step 1: Write the failing tests** in `scripts/test/proof.test.mjs`:
  - `targets skips empty liveUrl and unpublished`: three cases (`liveUrl: ""`, `published: false`, valid) → only the valid slug.
  - `scoresFrom rounds and stamps`: scores `0.976, 1, 0.995, 1` → `{ performance: 98, accessibility: 100, bestPractices: 100, seo: 100, measured: "2026-12-03", strategy: "mobile" }`.
  - `scoresFrom returns null on a missing category`: `seo.score: null` → `null`.
  - `merge keeps hand-entered fields`: entry with `leads` and `shareNumbers` plus new scores → `leads` and `shareNumbers` unchanged, `pagespeed` replaced.
  - `merge keeps old scores on failure`: `scores: null` → deep-equal to input.
- [ ] **Step 2: Run** `npm test`. Expected: new tests FAIL.
- [ ] **Step 3: Implement `proof-lib.mjs` and `proof.mjs`.** The CLI:
  - reads `content/work/*.mdx` frontmatter with gray-matter, computing `draft` the same way `lib/content.ts` does, and calls `runPagespeed?url=…&strategy=mobile&category=PERFORMANCE&category=ACCESSIBILITY&category=BEST_PRACTICES&category=SEO[&key=$PAGESPEED_API_KEY]` one site at a time;
  - logs each result;
  - writes `data/proof.json` with 2-space indent and a trailing newline;
  - exits 1 only if every target failed.
- [ ] **Step 4: Run** `npm test`. Expected: PASS. Then run `npm run proof` once for real. Expected: `data/proof.json` gains `pagespeed` blocks for coastal-construction-services, da-plumbing, matt-guidry-video and ctl-pro-construction, or it logs failures without crashing.
- [ ] **Step 5: Commit** `feat(proof): npm run proof refreshes PageSpeed scores` (include the refreshed `proof.json`).

### Task 3: "Live client sites" section on Home

**Files:**
- Create: `site/components/home/ProofSection.tsx`
- Create: `site/components/home/ScoreRing.tsx`
- Modify: `site/app/page.tsx` (render after the work pane; skip it entirely when `getProofCards()` is empty)

**Interfaces:**
- Consumes `getProofCards(): ProofCard[]` (Task 1).
- Produces `<ProofSection cards={ProofCard[]} />` and `<ScoreRing label: string; value: number />`.

- [ ] **Step 1: Build `ScoreRing`** as an SVG ring filled to `value`%. Show the number in the middle and `label` beneath. Use `role="img"` with `aria-label="{label} {value} out of 100"`, and token colours only.
- [ ] **Step 2: Build `ProofSection`:**
  - A `PagePane` with `SectionHead id="proof-numbers" label="Measured, not claimed" title="Live client sites, real numbers"`, and this lede: "Speed scores from Google PageSpeed Insights, mobile. Leads counted from each site's own form since launch. Search figures from Google Search Console, shared with the client's permission."
  - One card per `ProofCard` in a 1/2/3-column grid. Each card shows:
    - client, trade · location, and "Live since {Mon YYYY}" when `launched` is set;
    - four rings: Speed, Accessibility, Best practices, SEO;
    - "Leads from the site {count}" when `leads` is set, and "Google search clicks {clicks}" when `search` is set;
    - "Demo build, not live" in place of both when `demo` is true;
    - footer "Measured {D Mon YYYY} · PageSpeed Insights, mobile";
    - a `MoreLink` to `/work/{slug}/`.
- [ ] **Step 3: Verify in the browser** (`npm run dev`, `/`). Expected:
  - the section sits after Recent work, with one card per measured site;
  - rings read correctly in Molten Room and with `?palette=bone-contrast`;
  - no console errors.
- [ ] **Step 4: Run** `npm run lint && npm run typecheck && npm run check`. Expected: no errors.
- [ ] **Step 5: Commit** `feat(home): live client numbers section`.

### Task 4: Services as value, and the Care service

**Files:**
- Modify: `site/content/types.ts`. `Service` gains:
  - `problem: string`, `outcome: string` and `result: string`;
  - `draft?: boolean`, shown only when `IS_PREVIEW`;
  - `careIncludes?: string[]`.
- Modify: `site/data/services.ts` (fill the three fields for every service; add Care)
- Modify: `site/lib/content.ts`: `getServices()` also drops `draft` services unless `IS_PREVIEW`. Add `getCoreServices()` (every service except `care`) and `getCare(): Service | undefined`.
- Modify: `site/lib/routes.ts`. Add the `/services/care/` child with `live: IS_PREVIEW || !careIsDraft`, derived from the data rather than hard-coded.
- Create: `site/components/home/ValueServices.tsx`
- Modify: `site/app/page.tsx` (replace the Services pane with `ValueServices`)
- Modify: `CONTENT_TODO.md` (Care price `[PRICE]`; approve or rewrite the problem, outcome and result lines)

**Interfaces:**
- Consumes `Service` (extended).
- Produces `<ValueServices services={Service[]} care={Service | undefined} />`.

**Copy** (drafts, recorded in CONTENT_TODO as "approve or rewrite"):

| Slug | problem | outcome | result |
|---|---|---|---|
| web-design | Customers judge you by your site in seconds, mostly on a phone. | A fast custom site built for calls: click-to-call, a short quote form, real photos of your work. | More calls from the people already looking. |
| local-seo | If you're not in the top local results, the next contractor gets the call. | Service and city pages, Google Business Profile upkeep and a monthly report. | Found by people searching nearby. |
| google-business-profile | Most local customers see your Google listing before your website. | A complete, accurate profile with photos, services, hours and posts kept current. | A listing that looks as good as your work. |
| integrations | Leads get typed by hand into three different places. | Your site connected to the tools you already run: booking, CRM, invoicing. | Hours back every week, and nothing lost. |
| automations | Most leads hire whoever replies first. | Instant replies, owner alerts and follow-ups, on every form and missed call. | Every lead answered in seconds. |
| care | Sites break, certificates expire and domains lapse when nobody is watching. | Hosting, domain, security and fixes handled for you. | A site you never have to think about. |

Care entry details:
- `slug: "care"`, `code: "ACT.06"`, `name: "Care"`, `short: "Hosting, domain, security and fixes, handled."`.
- `priceFrom: "[PRICE]"`, `priceUnit: "per month"`, `draft: true`, `system: "care"`.
- `careIncludes`:
  - Hosting on Cloudflare
  - Domain and DNS managed
  - Security certificate, auto-renewed
  - Backups and version history
  - Uptime watched
  - Troubleshooting when something breaks
  - Small content changes
  - Monthly speed check
- `included` = `careIncludes`.
- `lead`, `forWho` and `faq` (2 questions) written in the style of the other entries, describing the work only: no numbers or guarantees.

- [ ] **Step 1: Extend the type and data, and gate `draft`.** Run `npm run typecheck`. Expected: PASS, with every service carrying the three fields.
- [ ] **Step 2: Build `ValueServices`:**
  - A `PagePane` with `SectionHead id="services" label="Services" title="What you pay for, and what it does"`.
  - One row per core service, in a 4-column grid on `lg` and stacked below it: name and "From {priceFrom} {priceUnit}" / "The problem" / "What you get" / "Result". Each row links to `/services/{slug}/`.
  - The Care band, only when `care` is defined: an inverse panel (`bg-room` with `--section-bg`-style tokens, as in `/lab/looks` `Band`) with name, price, `short` and `careIncludes` as a two-column list, linking to `/services/care/`.
- [ ] **Step 3: Verify in the browser:**
  - `npm run dev`: no Care anywhere.
  - `SITE_PREVIEW=1 npm run dev` (PowerShell: `$env:SITE_PREVIEW='1'; npm run dev`): Care band on Home, `/services/care/` renders with the service template, Care listed on `/services/` and `/pricing/`.
- [ ] **Step 4: Run** `npm run build`, without `SITE_PREVIEW`. Expected:
  - the build passes, including `placeholders.mjs`;
  - `grep -r "\[PRICE\]" out/` finds nothing;
  - `out/services/care/` does not exist.
- [ ] **Step 5: Commit** `feat(services): value rows on Home and a Care service (draft)`.

### Task 5: "How it's built", on Home and as a page

**Files:**
- Create: `site/data/toolchain.ts`
- Create: `site/components/home/BuiltSection.tsx`
- Create: `site/app/how-its-built/page.tsx`
- Modify: `site/lib/routes.ts` (`auxRoutes`: `{ href: "/how-its-built/", label: "How it's built", live: true, priority: 0.6 }`)
- Modify: `site/lib/nav.ts` (footer: `...link("/how-its-built/")` next to `/blog/`)
- Modify: `site/app/page.tsx` (replace the Process pane with `BuiltSection`)

**Interfaces:**
- Produces in `data/toolchain.ts`:
  - `pipeline: { who: string; step: string; body: string }[]` (6 items);
  - `tools: { name: string; body: string }[]` (4 items);
  - `checks: { name: string; catches: string }[]` (7 items).
- Produces `<BuiltSection />`, reading `data/toolchain.ts`.

**Data** (exact):
- pipeline:
  1. You · Request · A change or a new page.
  2. Claude Code · Draft · Writes the change on a tracked branch.
  3. GitHub Actions · Automatic checks · Every one must pass.
  4. Charles · Review · Reads the change and tests it on a real phone.
  5. Cloudflare · Preview · You see it before it's live.
  6. Cloudflare · Live · With one-step rollback.
- tools:
  - Claude Code: an AI coding agent that writes and edits the code.
  - Next.js: pages built ahead of time, so they load fast.
  - GitHub: every change recorded, reviewed and reversible.
  - Cloudflare: hosting on a global network, plus spam protection on forms.
- checks, in workflow order:
  1. Formatting
  2. Lint rules
  3. Type safety
  4. Automated tests
  5. Full production build
  6. Design and accessibility check
  7. PageSpeed after launch

  Each has a one-sentence, owner-facing `catches` line, written by the implementer from what the step really does (read `.github/workflows` and `scripts/check.mjs`).

- [ ] **Step 1: Write `data/toolchain.ts`.** Confirm the six CI-backed checks against `.github/workflows/*.yml` (`format:check`, `lint`, `typecheck`, `test`, `build`, `check`); "PageSpeed after launch" maps to `npm run proof`.
- [ ] **Step 2: Build `BuiltSection`:**
  - A `PagePane` with `SectionHead id="built" label="How it's built" title="Built with AI, checked like engineering"`.
  - This paragraph: "I build with Claude Code, an AI coding agent. Every change it writes goes through the same automatic checks on every client's site, and I review and approve each one before anything goes live."
  - The 6-step pipeline (a row on `lg`, stacked below it), the 4 tool cards, the checks as tick chips, and a `MoreLink` to `/how-its-built/`.
- [ ] **Step 3: Build `/how-its-built/`:**
  - Use `PageHero` and `PaneStack`, with metadata via `pageMetadata`.
  - Panes:
    - the pipeline;
    - each check with its `catches` line;
    - "Rollback and history": every change is a GitHub commit, and Cloudflare can return to the previous version;
    - "Your customers' data": what the form stores and where, Turnstile, and retention. Take the facts only from `worker/` and `app/privacy/page.tsx`, and link to `/privacy/`;
    - the tools.
  - End with the CTA band.
- [ ] **Step 4: Verify:**
  - `npm run routes` lists `/how-its-built/`;
  - the browser shows the Home section and the page;
  - the footer link works;
  - `npm run lint && npm run typecheck && npm run check` pass.
- [ ] **Step 5: Commit** `feat(home): how it's built section and page`.

### Task 6: Home order, cleanup and PLAN

**Files:**
- Modify: `site/app/page.tsx`:
  - final order is hero, Recent work, `ProofSection`, `ValueServices`, live-systems teaser (flagged, unchanged), `BuiltSection`, final CTA;
  - remove the Guides and Area panes and their now-unused imports.
- Modify: `docs/PLAN.md` §5 Home (new list), §5 Services (Care, draft until priced), §3 sitemap (`/how-its-built/`, `/services/care/`).
- Modify: `docs/VISUAL_GUIDE.md` only if a new component pattern needs a line (ScoreRing).

- [ ] **Step 1: Reorder and remove.** `npm run typecheck && npm run lint`: PASS, with no unused imports.
- [ ] **Step 2: Update PLAN.md** to match what was built.
- [ ] **Step 3: Full CI locally** in `site/`: `npm run format:check && npm run lint && npm run typecheck && npm test && npm run build && npm run check`. Expected: every step passes (warnings allowed, 0 errors).
- [ ] **Step 4: Browser pass at 1440 and 375 wide** on `/`, `/how-its-built/` and `/services/`, with and without `?palette=bone-contrast`. Expected:
  - the section order matches;
  - no console errors;
  - the sticky CTA doesn't cover the content;
  - focus rings are visible on the new links.
- [ ] **Step 5: Commit** `feat(home): trust sections replace services, process, guides and area`, then push the branch and open a PR.
