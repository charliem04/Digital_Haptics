# Trust sections: replacing Home's hollow sections

Status: draft for owner review, 2026-12-03.
Mockup: `.superpowers/brainstorm/1966-1796348670/content/trust-sections-v3.html` (local only; numbers in it are samples).

## 1. Intent

Below the hero and the work reel, Home's sections (Services, Process, Guides, Service area) are text lists. Next to the hero and the drifting case reel they read as hollow.

The owner wants everything after the work reel to build **trust**. A trades owner should leave believing that:

1. **He can really build.** Show proof, not claims.
2. **Nothing about the method is hidden.** He builds with AI agents and says so by name. The guardrails around them are shown, so "made with AI" reads as careful and repeatable, not risky.
3. **Every client site meets the same bar:** secure, safe, fast, reliable and consistent. That consistency is the point of a system.
4. **They know what they are paying for**, and what it is worth to their business.

## 2. Goals, non-goals, anti-goals

**Goals**
- Replace Home's Services, Process, Guides and Area sections with three sections and the existing final CTA (§5).
- Show real, dated measurements from live client sites: PageSpeed scores, leads since launch, Search Console figures.
- Frame each service as problem, what you get, result, price.
- Add a **Care** service for life after launch: hosting, domain, DNS, SSL, backups, uptime, troubleshooting, small edits.
- Name the tools outright (Claude Code, Next.js, GitHub, Cloudflare) and show the path every change takes to go live, with its automatic checks.

**Non-goals**
- The automations demo. It stays hidden behind `FEATURE_AUTOMATIONS_DEMO` until automations are working (PLAN §9 phase 7). Nothing here turns a flag on.
- New analytics. Only data the owner has today is used: PageSpeed Insights, Search Console, form-to-email lead counts.
- The palette and surface decision (Molten Room vs Bone · contrast, glass vs solid). The sections use the existing tokens and `GlassPane`, so they follow whatever is chosen.
- Motion. Section entrances and the glide replacement are the separate motion project.

**Anti-goals** (failure even if it works)
- A number shown without a source and a date, or one the owner cannot back up.
- A client's search or lead figures published without that client's permission.
- Copy that oversells the AI part or hides it. The tone is plain and factual.
- Anything that slows Home: no client-side fetching, no new third-party scripts.

## 3. Constraints

- `docs/PLAN.md` is the source of truth. Its §5 Home list changes with this work, and §5 Services gains Care. Update PLAN in the same change.
- Placeholders go in `CONTENT_TODO.md` and must pass `scripts/placeholders.mjs`.
- New routes must be registered so `scripts/routes.mjs --check` passes, and appear in the sitemap.
- Components never read `process.env` (lint rule, PLAN §2.1). Flags come from `lib/flags.ts`.
- CI must stay green: format, lint, typecheck, tests, build, `npm run check`.
- Text never sits directly on liquid (VISUAL_GUIDE §1). These sections sit in panes.
- Case permission: `CaseStudy.permission` means the client agreed to a published case study. That is not the same as agreeing to publish their lead and search numbers, so those need their own consent flag (`shareNumbers` in the data file, §5.2). PageSpeed scores are public and may show for any published case with a `liveUrl`.

## 4. Approaches considered

Where the numbers in "Live client sites" come from.

- **A. Saved snapshot, refreshed on demand. Chosen.** A script (`npm run proof`) calls the PageSpeed Insights API for each published case with a `liveUrl` and writes the scores, with the date measured, into a committed data file. Leads and Search Console figures are entered by hand in the same file, also dated. The page renders from the file at build time.
  - Fast, never breaks a build, every number traceable in git history.
  - Numbers refresh only when the owner runs the script and commits (monthly is the expectation).
- **B. Fetched during every build.** Always fresh, but it adds 30–60 s per site to each build, and a Google outage or rate limit can fail a deploy. Leads and Search Console would still be manual.
- **C. Fetched in the visitor's browser.** Rejected. A PageSpeed run takes 10–30 s; visitors would watch spinners on the section meant to prove speed.

## 5. What gets built

### 5.1 Home, new order

1. Hero (unchanged)
2. Recent work reel (unchanged)
3. **Live client sites, real numbers** (new)
4. **What you pay for, and what it does** (replaces Services)
5. Live systems teaser and demo (existing, flagged, unchanged)
6. **Built with AI, checked like engineering** (replaces Process)
7. Final CTA (unchanged)

Guides and Service area leave Home. Their content keeps living at `/blog/` and `/areas/[city]/`; the footer already links to both (checked in `lib/nav.ts`). The process steps data stays, since other pages may use it; only Home's section goes.

### 5.2 Live client sites, real numbers

- One card per published case that has a `liveUrl`, ordered by `order`.
- Each card shows: client, trade, location, "live since [month year]"; four PageSpeed scores (Performance, Accessibility, Best practices, SEO) as rings; "Leads from the site" and "Google search clicks" only when the entry has `shareNumbers: true`; a line "Measured [date] · PageSpeed Insights, mobile".
- Demo cases (`demo: true`) show scores and "Demo build, not live" in place of leads and clicks.
- Cases without a measurement in the data file are left out, not shown empty.
- The section intro names the sources: PageSpeed Insights, Search Console, and the site's own form.
- Each card links to its case study.

**Data file** `site/data/proof.json`, keyed by case slug:

```json
{
  "da-plumbing": {
    "launched": "2026-03",
    "shareNumbers": true,
    "pagespeed": {
      "measured": "2026-12-03",
      "strategy": "mobile",
      "performance": 98,
      "accessibility": 100,
      "bestPractices": 100,
      "seo": 100
    },
    "leads": { "count": 34, "since": "2026-03-01", "asOf": "2026-12-01" },
    "search": { "clicks": 1240, "impressions": 30500, "from": "2026-03-01", "to": "2026-11-30" }
  }
}
```

`launched`, `shareNumbers`, `leads` and `search` are entered by hand. `shareNumbers` defaults to false: the owner sets it after the client agrees, and without it `leads` and `search` stay in the file but are not shown.

**Script** `site/scripts/proof.mjs`, run as `npm run proof`:
- Reads published cases from `content/work/*.mdx`.
- For each `liveUrl`, calls `https://www.googleapis.com/pagespeedonline/v5/runPagespeed` with all four categories, mobile strategy.
- Uses `PAGESPEED_API_KEY` from the environment when present (avoids anonymous rate limits). The key is never committed.
- Updates only the `pagespeed` block of each entry and keeps the hand-entered fields untouched.
- Rounds scores to whole numbers and stamps `measured` with today's date.
- On a failed site it logs the error and keeps the previous values. It exits non-zero only if every site failed.
- It is not part of `npm run build` or CI.

### 5.3 What you pay for, and what it does

- One row per live service (respecting flags): name, price ("From …"), **The problem**, **What you get**, **Result**, linking to the service page.
- Data: three new fields on each service in `data/services.ts`: `problem`, `outcome` and `result` (one sentence each). Existing `name`, `priceFrom` and `priceUnit` are reused.
- Below the rows, a **Care** band: name, price, one line, and its inclusions as a list, linking to `/services/care/`.

**Care as a service**
- New entry in `data/services.ts` with slug `care`, a full page at `/services/care/` built from the existing service-page template.
- Inclusions: hosting on Cloudflare; domain and DNS managed; security certificate, auto-renewed; backups and version history; uptime watched; troubleshooting when something breaks; small content changes; monthly speed check.
- Price is a placeholder in `CONTENT_TODO.md`.
- It appears in `/services/`, `/pricing/` and the sitemap like other services.

### 5.4 Built with AI, checked like engineering

**Home version (short)**
- One paragraph, first person, stating plainly that the code is written with Claude Code, an AI coding agent, and that every change passes the same checks and is reviewed and approved by the owner before it goes live.
- The path, six steps, each naming who or what does it: You (request) → Claude Code (draft in a tracked branch) → GitHub Actions (automatic checks, all must pass) → the owner (review, test on a real phone) → Cloudflare (preview you see first) → Cloudflare (live, with rollback).
- Four tool cards: Claude Code, Next.js, GitHub, Cloudflare, one line each on what it does for the client.
- The checks as a row of ticks: formatting, lint rules, type safety, automated tests, full production build, design and accessibility check, PageSpeed after launch.
- A link to the full page.

**Full page** `/how-its-built/`
- Same path and tools, plus one short paragraph per check on what it catches, written for a business owner.
- How rollback works, and that every change is recorded in GitHub.
- What client data is handled where: form submissions, Turnstile spam protection, what is and isn't stored. Facts come from the worker code and PLAN §7–8, not from new claims.
- Linked from the Home section and the footer.

The checks listed must match `.github/workflows` exactly. If CI changes, this copy changes with it.

## 6. Decided by the owner

- Sections 1, 2, 4 and 5 of the mockup are kept. The automations demo stays hidden until automations work.
- Data approach A.
- Tools are named outright: full transparency.
- Data available: PageSpeed Insights, Search Console, form-to-email lead counts since launch.

## 7. Calls made by Claude (owner to confirm while reading)

- Guides and Service area leave Home (still reachable via their pages and the footer).
- Care becomes a real service with its own page, and `/how-its-built/` is a new page.
- Lead and search numbers need their own `shareNumbers` consent in the data file. The existing `permission` field only covers publishing the case study. PageSpeed is public, so it is not gated.
- Mobile PageSpeed, not desktop: it is the stricter score and matches how trades customers browse.
- Matt Guidry's site, a video portfolio and not a trades lead site, is included for speed. Its leads and search show only if he agrees (`shareNumbers`).
- Cases with no measurement are left out rather than shown empty.

## 8. Left to the builder

- Component names and file layout, following existing patterns (`PagePane`, `SectionHead`, `GlassPane`).
- Ring rendering (SVG or CSS), provided it meets contrast and has a text equivalent for screen readers.
- Exact copy within the rules above. Prices and Care inclusions come from the owner.
- Tests: the script's merge logic (keeps hand-entered fields, keeps old values on failure) gets unit tests in the existing `node --test` setup.

## 9. Open items for the owner (not blocking the build)

- Care price.
- Real lead counts, launch months and Search Console figures per client, and confirmation of each client's permission.
- One-sentence problem, what-you-get and result lines per service, if the drafts need changing.
- A PageSpeed API key (free, Google Cloud), for reliable script runs.
