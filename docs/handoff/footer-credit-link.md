# Handoff: add a "Website by Digital Haptics" credit link to the footer

**For:** a coding agent working in one client site's repository.
**From:** Charles Meyers (Digital Haptics), 2026-12-08.
**Scope:** one small footer change. Nothing else on the site changes.

## Why

digitalhaptics.dev has almost no real links from other websites, so Google trusts it very little and it ranks around position 90 for "web design Lafayette LA". A plain, honest credit link from each client site Digital Haptics built and maintains is the simplest legitimate fix.

## What to add

One line in the **site-wide footer**, so it appears on every page:

```html
<p class="…match the existing footer's small text…">
  Website by <a href="https://digitalhaptics.dev/" target="_blank" rel="noopener">Digital Haptics</a>
</p>
```

Rules for the link, all of which matter for search:

- **Link text is exactly `Digital Haptics`.** No keywords such as "Lafayette web design" or "best web designer". Google treats keyword-stuffed footer links as spam.
- **URL is exactly `https://digitalhaptics.dev/`**: https, no `www`, trailing slash, no tracking parameters.
- **Use `rel="noopener"` only.** Do not add `nofollow`, `sponsored` or `ugc`; those would cancel the point of the link.
- **The link is in the HTML the server sends.** Don't inject it with client-side JavaScript after load.
- **It is plainly visible**, never hidden, tiny, or the same colour as the background. Hidden links count as spam.
- **One link only.** Don't add a second credit anywhere else on the site.

## Placement and styling

- Put it in the footer component or template every page uses. On a one-page site, that's the footer section.
- Put it on its own line after the copyright line, or after the copyright on the same line with a `·` separator, whichever fits the existing layout better.
- Match the existing footer: same font, size and muted colour as the copyright text, and the same link style as other footer links. Don't add new colours, fonts, icons or logos.
- Small text must still meet WCAG AA contrast (4.5:1) against the footer background, and the link needs a visible keyboard focus state. If the footer's existing link styles already do this, reuse them.
- Check that it fits at phone width (375px) without overflowing or wrapping awkwardly.

## Don't

- Don't change anything else: no other footer content, layout, dependencies, or config, apart from what the next point requires.
- If the site has a Content Security Policy, a link checker, or an outbound-link allowlist, add `digitalhaptics.dev` only where it is needed for the build to pass.
- Don't deploy or merge without Charles's OK.

## Verify before handing back

1. The site builds with its normal build command, and any lint, test or check scripts pass.
2. The built HTML of the home page and at least one other page (if the site has more than one) contains `href="https://digitalhaptics.dev/"` with the link text `Digital Haptics`.
3. In a browser at desktop width and at 375px, the line is visible in the footer, matches the existing style, and the link opens digitalhaptics.dev in a new tab.
4. The link can be reached with Tab and shows a focus ring.
5. No new console errors.

## Ship

Work on a new branch, commit with a message like `feat(footer): add Digital Haptics credit link`, and open a pull request. Include a screenshot of the footer at desktop and phone width, then stop for Charles to review. After it's deployed, confirm the live page with:

```sh
curl -sL https://<live-domain>/ | grep -o 'href="https://digitalhaptics.dev/"'
```

## The sites

| Client | Live site | Local repo folder (under `GitHub/websites/`) | Notes |
|---|---|---|---|
| Coastal Construction Services | https://coastalconstructionservicesofla.com/ | `Coastal_Construction` | Multi-page site: the link must be in the shared footer. |
| Darren Aucoin's Plumbing | https://darrenaucoinsplumbing.com/ | `Darrenaucoinsplumbing` | One-page site: footer section. |
| Matt Guidry | https://mattjyguidry.tv/ | Not in `GitHub/websites/`: Charles to point the agent at the repo. | One-page video portfolio: keep the credit very quiet so it doesn't compete with the work. |

CTL Pro Construction is left out on purpose: it's a demo on `ctl-preview.pages.dev`, not the client's live site.

As of 2026-12-08 none of the three live sites has a credit link yet.
