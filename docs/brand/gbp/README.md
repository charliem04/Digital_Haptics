# Google Business Profile images

Made from the final round-badge logo (`docs/logo/final/masters/`), unchanged. Two styles:

- **Maroon:** solid oxblood with the bone mark, or the oxblood mark on bone. The brand at its plainest.
- **Cream on the liquid:** the cream mark on the site's own molten liquid, rendered as a still from
  `site/components/home/liquid` (same shader, ramp and look as the hero) with the masses placed by hand.
  The flows stay at the edges, so the logo always sits on the dark ground, never on a bright rim
  (brand guide: never set the logo on the bright part of the liquid).

| File | Size | Use in Google Business Profile |
|---|---|---|
| `logo-cream-liquid.png` | 1080 × 1080 | **Logo** (recommended). Google crops it to a circle; everything important sits inside it. |
| `logo-maroon.png` | 1080 × 1080 | Logo, alternate |
| `logo-bone.png` | 1080 × 1080 | Logo, alternate (primary colours: oxblood on bone) |
| `cover-cream-liquid.png` | 2048 × 1152 (16:9) | **Cover photo** (recommended) |
| `cover-maroon.png` | 2048 × 1152 (16:9) | Cover photo, alternate |
| `post-cream-liquid.png` | 1200 × 900 (4:3) | Posts / "Photos > Identity" |
| `post-maroon.png` | 1200 × 900 (4:3) | Posts / "Photos > Identity" |

All are PNG, well under Google's 5 MB limit. The covers keep the logo in the middle, so it survives
Google's different crops on phones and desktop.

## Re-rendering

```
python src/build.py                    # all images
python src/build.py cover-cream-liquid # one
```

Needs Chrome (or Edge). Layouts, and the placement of the liquid's masses, are in `src/compose.html`.
The liquid is drawn with WebGL in one pass (at 2x, averaged down, with light grain: 0.12 against the hero's 0.35) and the logo is laid over it in a second, antialiased pass.
