# Home body polish: design (approved 2026-12-04)

Branch: builds on `feat/scroll-motion`. Owner notes from a voice prompt, confirmed in conversation.

## Intent

Keep the layout, Bone · contrast palette and structure. Give the cards in four Home sections more body (solid white), make the proof numbers feel live, and bring the pricing in line with the new offer: Care is required and now carries local SEO.

## Goals

1. **Recent work (CaseCard).** The lower body of the card is solid white (`#FFFFFF`), not see-through. On hover, the arrow circle fills oxblood (`amber` token) with a cream (`on-amber`) arrow.
2. **Live client sites (ProofSection).**
   - Cards are solid white.
   - When a card scrolls into view, each score counts up from 0 and its ring fills clockwise (~1s). The ring color steps through PageSpeed bands as the count rises: red under 50, yellow 50–89, green 90+.
   - Reduced motion: final numbers and colors, no animation. Without JS the final state renders (server HTML has the real numbers).
   - A guarantee card beside the section header: every site scores 90+ on PageSpeed, SEO always 100; if a score slips below that, Charles fixes it free. Ships now even though Matt Guidry's performance is 84 (to be fixed).
3. **What you pay for (ValueServices).** Two white cards in the Care band's style:
   - **One-time:** Web Design ($1,000), Integration add-ons (from $500).
   - **Monthly:** Care ($100/mo, required with every website), Google Business Profile ($100/mo), Automations ($500/mo, flagged).
   - Care's include list gains the local SEO work: Google profile upkeep, service-area pages, monthly report.
4. **How it's built (BuiltSection).** Tool cards white, each with the tool's logo in brand colors before its name (Claude Code, Next.js, GitHub, Cloudflare). Check pills white.

## Non-goals / anti-goals

- No layout or palette changes beyond the above. No new motion library.
- No invented numbers: rings and counts read `data/proof.json` as today.
- The guarantee must not read as a promise of rankings or leads; it is about PageSpeed scores only.

## Approaches

- **Count-up and ring fill:** a small client component using IntersectionObserver + requestAnimationFrame, rings driven by `stroke-dashoffset`. Chosen. The alternative, GSAP, was rejected: the site has no motion library and this needs a few lines.
- **Logos:** inline SVG components (official marks), not image files: crisp, no extra requests.

## Decisions (Charles)

- Local SEO is free: setup and ongoing work move inside Care. Local SEO is no longer sold on its own.
- Guarantee ships now with a "we fix it free" remedy.
- Ring color steps through bands, not a smooth gradient.
- Logos in brand colors.
- Care $100/mo, mandatory for website clients.

## Builder's calls (approved with the design)

- Care FAQ "Do I need Care if you built my site?" is rewritten: Care comes with every website; the client still owns the site.
- Local SEO keeps its `/services/local-seo/` page (blog posts link to it); its price line reads "Included with every website and Care" and it leaves the price lists.
- Search blog posts and the pricing page for the old $50 Local SEO and $50 Care prices and update them.
- "White" is a new token (`--card: 255 255 255`) so it can be tuned in one place.

## Left to the builder

Exact guarantee wording within the above, animation easing, ring/number timing, logo sizes, and how the guarantee card stacks on mobile (below the header).

Work one section at a time and stop for review after each (CLAUDE.md).

## Update 2026-12-05 (perf Phase 3, docs/perf/PHASE3.md)

- The guarantee card's running oxblood light and its glow are gone, for
  scroll performance on integrated GPUs (owner's pick). It keeps a solid
  2px oxblood border (`.claim-border`).
- The rings no longer re-render through React each frame: the fill and
  band colours are Web Animations set up once, and the number is written
  straight to its element. Same look; the count runs 1.6s.
