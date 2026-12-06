# Content TODO

Every `[PLACEHOLDER]` (and PLAN's own bracketed placeholders like `[PRICE]`) in the codebase is listed here. Nothing ships to Production with an entry still open: fill it, or hide the section it belongs to (PLAN §9, Phase 6). `scripts/placeholders.mjs` enforces this by failing a production build if a placeholder reaches a public page. Open items below are hidden from production.

Never replace a placeholder with an invented price, stat, client result, testimonial or client name.

What each item needs, with examples: [docs/SETUP.md §2](docs/SETUP.md). **The questions to answer are collected in [docs/QUESTIONS.md](docs/QUESTIONS.md)**: answer there or in chat, a few at a time.

| Placeholder | Where | Needed from | Status |
|---|---|---|---|
| Legal entity name | `site/site.config.ts` → `legalName` | You | Done 2026-11-03: `Charles Meyers` (sole proprietor). **Change to `Digital Haptics LLC` once the LLC is filed.** |
| Agency phone | `site/site.config.ts` → `phone` | You | Done 2026-11-03: (337) 412-5714 |
| Agency email | `site/site.config.ts` → `email` | You | Done 2026-11-03: `charles@digitalhaptics.dev`. Cloudflare Email Routing is live (MX confirmed 2026-11-22). |
| Cal.com event URL (`booking.calUrl`) | `site/site.config.ts` | You | Done 2026-11-22: `cal.com/charlie-meyers-xhr6cy/intro-call`, embedded on /start/. |
| Response time | `site/site.config.ts` → `intake.responseTime` (thank-you page) | You | Done 2026-11-03: one business day |
| Social URLs (empty ones stay hidden) | `site/site.config.ts` → `socials` | You | Google Business Profile done 2026-11-22. Facebook, Instagram and LinkedIn open: add each when created. |
| Service-area city list | `site/site.config.ts` → `serviceArea` | You | Done 2026-11-03: all seven confirmed, plus remote work nationwide (structured data only). |
| Privacy policy: drafted (Phase 5); `[PLACEHOLDER: retention period]` | `site/app/privacy/page.tsx` | You (QUESTIONS §7), then attorney review (§20) | Done 2026-11-17: 12 months; attorney review skipped (Charles) |
| Terms of service: drafted (Phase 5); `[PLACEHOLDER: parish]` | `site/app/terms/page.tsx` | You (QUESTIONS §8–9), then attorney review (§20) | Done 2026-11-17: Lafayette Parish |

## Phase 1 (design system)

| Item | Where | Needed from | Status |
|---|---|---|---|
| Hero sidebar blurbs, taken verbatim from the Hybrid mockup: "Sites that look like the work you do: solid, square, built right." / "Found first when someone nearby searches for your trade." / 🚩 "Every form and missed call gets a reply in seconds." | `site/data/acts.ts` | You: approve or rewrite | Approved for now (2026-11-17) |
| Styleguide sample values `[Client name]`, `[RESULT]`, `[Timeline options]` | `site/app/styleguide/page.tsx` | Nobody: they're demo placeholders on a hidden page and stay bracketed | n/a |

## Phase 3 (core pages)

| Item | Where | Needed from | Status |
|---|---|---|---|
| `[PRICE]` ×2 (×3 with 🚩): "Websites from [PRICE]", "Local SEO from [PRICE]/mo", 🚩 "Automations from [PRICE]/mo" | `site/data/services.ts` → `price` | You | Done 2026-11-17: $1,000 / $100/mo / 🚩 $500/mo. Local SEO changed to $50/mo 2026-12-03 |
| Budget ranges for the intake form (the field stays hidden until set) | `site/data/intake.ts` → `budgets` | You | Done 2026-11-17: five ranges, field now shown |
| Timeline options: defaults in place, `// OPEN:` | `site/data/intake.ts` → `timelines` | You: confirm or edit | Done 2026-11-17: Charles's five options |
| Case studies, drafts: `location`, `systems`, `summary`, `results` (`[RESULT]`), body sections, screenshots, `liveUrl`. **Then client permission** (`permission: true`) and `published: true`. Until permission, drafts render on previews as `/work/draft-N/` with no name, live link or screenshot: **keep the client name out of the body text until then too.** | `site/content/work/*.mdx` | You and each client | Coastal, DA Plumbing and CTL (labeled as a demo) published 2026-11-22. Matt Guidry added 2026-11-25. Douet A/C and Stan's removed 2026-12-05 (projects scrapped). |
| DRAFT copy to review: service leads, "What you get", "A good fit if", service FAQs | `site/data/services.ts` | You | Approved for now (2026-11-17) |
| DRAFT copy to review: process steps, /start steps, /start FAQ, thank-you next steps | `site/data/process.ts`, `site/data/faq.ts`, `site/app/start/thanks/page.tsx` | You | Approved for now (2026-11-17) |
| DRAFT copy to review: home service-area lede ("…when the AC quits in August"), CTA band headings | `site/app/page.tsx` and each page's `CtaBand` | You | Rewritten with the remote-work line (2026-11-17) |
| 🚩 SMS consent wording: check against your SMS provider's and carrier rules before Phase 7 | `site/data/intake.ts` → `smsConsent` | You (and provider) | Open |
| 🚩 Live systems teaser copy (home, flag on) | `site/app/page.tsx` | You | Open |

## Phase 4 (systems)

| Item | Where | Needed from | Status |
|---|---|---|---|
| Turnstile widget + keys, Resend domain + API key: the form stores leads without them but sends no email and skips the spam check | Cloudflare / Resend dashboards ([docs/SETUP.md §3](docs/SETUP.md)) | You | Done: keys set and real submissions tested |
| Confirm lead email addresses (`LEAD_NOTIFY_TO` charles@, `LEAD_NOTIFY_FROM` leads@digitalhaptics.dev) | `site/wrangler.jsonc` → `vars` | You | Done |
| Reply as charles@digitalhaptics.dev: Gmail "Send mail as" via Resend SMTP (Option A, chosen 2026-11-04) | Resend + Gmail ([docs/SETUP.md §3 Step 3b](docs/SETUP.md)) | You | Set up. Final two-way test is in [docs/CUTOVER.md](docs/CUTOVER.md). |
| DMARC TXT record `_dmarc` → `v=DMARC1; p=none; rua=mailto:charles@digitalhaptics.dev` | Cloudflare DNS ([docs/SETUP.md §3 Step 5](docs/SETUP.md)) | You | Done: live in DNS (confirmed 2026-11-22) |
| 🚩 Automations page DRAFT copy: problem, modules, add-on | `site/data/automations.ts` | You | Open |
| 🚩 Demo copy and message sequence (Demo Plumbing Co., fictional) | `site/data/automations.ts`, `site/data/demo.ts` | You | Open |
| 🚩 `[PLACEHOLDER: voice demo number]` (FEATURE_VOICE section) | `site/data/automations.ts` → `voiceCopy.number` | You, when the voice agent ships | Open |
| Cal.com `bookingSuccessful` event name: confirm with a real booking once the event URL is set (`// OPEN:`) | `site/components/BookingEmbed.tsx` | Me, after Cal.com is set up | Open |

## Phase 5 (supporting pages)

| Item | Where | Needed from | Status |
|---|---|---|---|
| About page: name and title, intro, story, principles, local ties, optional photo (all `[PLACEHOLDER]`) | `site/data/about.ts` | You (QUESTIONS §1–5) | Done 2026-11-17; photo added 2026-11-22 |
| City pages: unique content per town; each stays unpublished until `ready: true` | `site/data/cities.ts` | You (QUESTIONS F) | Lafayette, Scott, New Iberia, Broussard ready 2026-11-22. Youngsville, Carencro, Breaux Bridge open. |
| "Draft pending attorney review" notice on the legal pages: remove after review | `site/app/legal.tsx` | Attorney (QUESTIONS §20) | Removed 2026-11-17 (no attorney review, Charles's call) |
| Blog: four guides drafted for review | `site/content/blog/*.mdx` | You: read and approve | Published in the build 2026-11-22 |
| Trade pages: roofing, plumbing, dirt work copy | `site/data/trades.ts` | You: read and approve | Published in the build 2026-11-22 |

## Trust sections (spec 2026-12-03)

| Item | Where | Needed from | Status |
|---|---|---|---|
| Care price `[PRICE]` ("Care from [PRICE]/mo") | `site/data/services.ts` → `care` | You | Done 2026-12-03: $50/mo; Care is live (no longer `draft`) |
| Care copy: `lead`, `forWho`, FAQ and the eight inclusions | `site/data/services.ts` → `care` | You: approve or rewrite | Open |
| Value lines per service: `problem`, `outcome`, `result` (one sentence each, drafts) | `site/data/services.ts` | You: approve or rewrite | Open |
| Client numbers: `launched`, `leads`, `search` per client, and `shareNumbers: true` only after each client agrees | `site/data/proof.json` (docs/SETUP.md "Refreshing client numbers") | You + each client | Open |
| PageSpeed API key for `npm run proof` (free, Google Cloud) | `site/.env.local` → `PAGESPEED_API_KEY` | You | Open: without it the script is rate-limited and Home's numbers section stays hidden |

## Coming in later phases (from PLAN.md, logged when the code lands)

