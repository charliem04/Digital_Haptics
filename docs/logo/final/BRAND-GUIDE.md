# Digital Haptics — logo guidelines

The one-page visual version is `usage-guide.png`. This file is the same rules in text.

## 1. The logo
- **Idea:** a spirit level's vial cut through a round badge, the bubble dead centre: work that's built true. The round badge keeps the shape of the dot the site used before; the bubble is a drop of the site's liquid.
- **Versions:** horizontal (default) · stacked · symbol · wordmark.
- **Construction (256 grid):** badge circle Ø224 · vial slot 176 × 76 with fully rounded ends · bubble ellipse 72 × 40, exactly centred.
- **Cuts:** `dh-symbol-small` (bigger vial and bubble) at 24 px and below; `-cream` files use a slightly taller vial so light-on-dark doesn't look heavy.

## 2. Clear space
Keep **1x** clear on every side, where **x = the height of the vial**. It scales with the logo.

## 3. Minimum size
| Version | Screen | Print |
|---|---|---|
| Horizontal | 120 px wide | 30 mm wide |
| Stacked | 72 px wide | 18 mm wide |
| Symbol | 16 px (small cut at ≤ 24 px) | 6 mm |

## 4. Colour
| Name | HEX | RGB | CMYK (starting point) | Use |
|---|---|---|---|---|
| Oxblood | `#6E1A20` | 110 26 32 | 0 76 71 57 | The mark, primary button |
| Ink | `#15100C` | 21 16 12 | 0 24 43 92 | The name, body text |
| Bone | `#F2ECE2` | 242 236 226 | 0 2 7 5 | Page ground, mark on oxblood |
| Cream | `#F1D9B8` | 241 217 184 | 0 10 24 5 | Mark and name on the dark liquid |
| Liquid room | `#2A1215` | 42 18 21 | 0 57 50 84 | Dark ground for the cream mark |

CMYK values are converted from the screen colours, not measured: ask the printer for a proof. Use a rich black for large ink areas. No Pantone is specified; match one on a physical swatch book and add it here.

**Approved pairs:** oxblood mark + ink name on bone · same on white · bone on oxblood · cream on the dark liquid · ink only on surface. On photos or on the moving liquid, put the logo on a solid plate.

## 5. Typography
- **Wordmark:** Chakra Petch 700, converted to outlines (SIL Open Font License). Never retype it; use the files.
- **Everything else:** Manrope, as in `docs/VISUAL_GUIDE.md` §3.

## 6. Don't
Stretch or squash · recolour outside the palette · rotate or tilt the level · add outlines, shadows, glow or gradients · rearrange or resize the parts of a lockup · retype the name · set it straight onto the bright part of the liquid.

## 7. Files (`docs/logo/final/`)
- `masters/` — dh-symbol, dh-symbol-small, dh-symbol-cream, dh-symbol-ink, dh-horizontal (+ -oxblood, -ink, -cream), dh-stacked (+ -oxblood, -cream), dh-wordmark (+ -cream)
- `symbol/` — black, white, oxblood, cream, square avatar, favicon, app icon; SVG + PNG at 64/256/512/1024
- `lockups/` — horizontal and stacked in black, white, oxblood; SVG + 1200 px PNG
- `web/` — favicon.ico, favicon.svg, apple-touch-icon, icon-192/512, maskable-512, site.webmanifest, head-snippet.html
- `board/` — presentation.html and slides/*.png
- Source: `docs/logo/src/final.py` rebuilds every master; `guide.py` rebuilds the usage page.

## Handover notes
- **Tests run:** SVG audit 98–100 on every master; checked at 16/24/32/64 px, one colour, reversed and on oxblood/bone/cream/liquid grounds; favicon checked as real 16 and 32 px pixels.
- **Open items:** trademark search before printing; a printed proof of the oxblood (screen colour ≠ vinyl/paper); a Pantone match if you need spot colour; vector PDF/EPS for a sign shop can be exported from the SVGs in Illustrator, Inkscape or Affinity.
- **Not done:** the site still uses the old dot logo and favicon. Swapping them is a separate change.
