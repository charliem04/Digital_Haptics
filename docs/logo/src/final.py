"""Final artwork for the chosen mark: A4b Round badge.
Run: python docs/logo/src/final.py   -> docs/logo/final/masters/*.svg

Construction (256 grid):
  badge   circle r=112 at (128,128)
  vial    stadium cut through it, x 40..216, y 90..166 (height 76, end radius 38)
  bubble  ellipse rx 36, ry 20, dead centre
Small cut (<= 24 px): wider vial (34..222 x 78..178) and a bigger bubble (46 x 26) so the gaps stay >= 1.4 px at 16 px.
Reversed cut (light on dark): vial 2 units taller each side, bubble 1 unit smaller, to offset irradiation.
"""
import sys
from pathlib import Path

sys.argv = [sys.argv[0], "final"]
import build as B  # noqa: E402
from build import circle_path, stadium, ellipse_path, f  # noqa: E402

OUT = B.ROOT / "docs/logo/final/masters"
OUT.mkdir(parents=True, exist_ok=True)

OX, INK, BONE, CREAM, LIQ = "#6E1A20", "#15100C", "#F2ECE2", "#F1D9B8", "#2A1215"
CUTS = {
    "regular": dict(vial=(40, 90, 216, 166), bubble=(36, 20)),
    "small": dict(vial=(34, 78, 222, 178), bubble=(46, 26)),
    "reversed": dict(vial=(39, 88, 217, 168), bubble=(35, 19)),
}


def badge_paths(cut="regular", s=1.0, ox=0.0, oy=0.0):
    """(outer-with-hole d, bubble d), scaled by s and moved by (ox, oy)."""
    c = CUTS[cut]
    T = lambda v: v * s  # noqa: E731
    x0, y0, x1, y1 = c["vial"]
    rx, ry = c["bubble"]
    outer = circle_path(ox + T(128), oy + T(128), T(112)) + " " + stadium(ox + T(x0), oy + T(y0), ox + T(x1), oy + T(y1))
    bub = ellipse_path(ox + T(128), oy + T(128), T(rx), T(ry))
    return outer, bub


def badge(colour, cut="regular", s=1.0, ox=0.0, oy=0.0):
    o, b = badge_paths(cut, s, ox, oy)
    return f'<path fill-rule="evenodd" fill="{colour}" d="{o}"/><path fill="{colour}" d="{b}"/>'


def svg(body, w, h, title):
    import math
    w, h = math.ceil(w), math.ceil(h)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
            f'role="img" aria-labelledby="t"><title id="t">{title}</title>{body}</svg>\n')


# Lockup proportions (in cap-height units of the wordmark, "c"):
#   horizontal: badge diameter 1.62c, gap 0.62c, both centred on one line; padding 0.5c
#   stacked:    badge diameter 3.2c above the name, gap 0.7c, centred; padding 0.5c
CAP = 100
WM, ADV = B.wordmark("Digital Haptics", 0, 0, CAP)
WM = __import__("re").sub(r"-?\d+\.\d+", lambda m: f(round(float(m.group()), 2)), WM)


def horizontal(sym, word, cut="regular"):
    pad, D, gap = 0.5 * CAP, 1.62 * CAP, 0.62 * CAP
    H = D + 2 * pad
    s = D / 224
    body = badge(sym, cut, s, pad - 16 * s, pad - 16 * s)
    tx = pad + D + gap
    body += f'<path fill="{word}" transform="translate({f(tx)} {f(H / 2 + CAP / 2)})" d="{WM}"/>'
    return body, tx + ADV + pad, H


def stacked(sym, word, cut="regular"):
    pad, D, gap = 0.5 * CAP, 3.2 * CAP, 0.7 * CAP
    W = ADV + 2 * pad
    s = D / 224
    body = badge(sym, cut, s, W / 2 - 128 * s, pad - 16 * s)
    base = pad + D + gap + CAP
    body += f'<path fill="{word}" transform="translate({f(pad)} {f(base)})" d="{WM}"/>'
    # descender room (p in "Haptics")
    return body, W, base + 0.28 * CAP + pad


def wordmark_only(word):
    pad = 0.5 * CAP
    return f'<path fill="{word}" transform="translate({f(pad)} {f(pad + CAP)})" d="{WM}"/>', ADV + 2 * pad, CAP * 1.28 + 2 * pad


FILES = {
    # symbol
    "dh-symbol.svg": (badge(OX), 256, 256),
    "dh-symbol-small.svg": (badge(OX, "small"), 256, 256),
    "dh-symbol-cream.svg": (badge(CREAM, "reversed"), 256, 256),
    "dh-symbol-ink.svg": (badge(INK), 256, 256),
}
for name, args in {
    "dh-horizontal": (OX, INK), "dh-horizontal-oxblood": (OX, OX), "dh-horizontal-ink": (INK, INK),
}.items():
    FILES[f"{name}.svg"] = horizontal(*args)
FILES["dh-horizontal-cream.svg"] = horizontal(CREAM, CREAM, "reversed")
FILES["dh-stacked.svg"] = stacked(OX, INK)
FILES["dh-stacked-oxblood.svg"] = stacked(OX, OX)
FILES["dh-stacked-cream.svg"] = stacked(CREAM, CREAM, "reversed")
FILES["dh-wordmark.svg"] = wordmark_only(INK)
FILES["dh-wordmark-cream.svg"] = wordmark_only(CREAM)

if __name__ == "__main__":
    for name, (body, w, h) in FILES.items():
        (OUT / name).write_text(svg(body, w, h, "Digital Haptics"), encoding="utf-8")
    print("wrote", len(FILES), "files to", OUT)
