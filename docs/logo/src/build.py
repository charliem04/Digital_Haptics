"""Digital Haptics mark exploration: every concept as computed geometry.

Run:  python docs/logo/src/build.py [round]      (writes docs/logo/<round>/)
Canvas 256x256 for symbols, lockups 256 high. Black first.
"""
import math
import sys
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[3]
FONT = ROOT / "site/scripts/og-fonts/chakra-petch-700.ttf"
ROUND = sys.argv[1] if len(sys.argv) > 1 else "round1"
OUT = ROOT / "docs/logo" / ROUND
OUT.mkdir(parents=True, exist_ok=True)
INK = "#111111"


def f(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


def svg(body, w=256, h=256, title="Digital Haptics"):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(w)} {h}" width="{f(w)}" height="{h}" '
        f'role="img" aria-labelledby="t"><title id="t">{title}</title>{body}</svg>\n'
    )


def circle_path(cx, cy, r, ccw=False):
    s = 0 if ccw else 1
    return (f"M{f(cx - r)} {f(cy)} A{f(r)} {f(r)} 0 1 {s} {f(cx + r)} {f(cy)} "
            f"A{f(r)} {f(r)} 0 1 {s} {f(cx - r)} {f(cy)} Z")


def stadium(x0, y0, x1, y1):
    r = (y1 - y0) / 2
    return (f"M{f(x0 + r)} {f(y0)} H{f(x1 - r)} A{f(r)} {f(r)} 0 0 1 {f(x1 - r)} {f(y1)} "
            f"H{f(x0 + r)} A{f(r)} {f(r)} 0 0 1 {f(x0 + r)} {f(y0)} Z")


def ellipse_path(cx, cy, rx, ry):
    return (f"M{f(cx - rx)} {f(cy)} A{f(rx)} {f(ry)} 0 1 1 {f(cx + rx)} {f(cy)} "
            f"A{f(rx)} {f(ry)} 0 1 1 {f(cx - rx)} {f(cy)} Z")


def poly(pts):
    return "M" + " L".join(f"{f(x)} {f(y)}" for x, y in pts) + " Z"


# ---------------------------------------------------------------- A. Level
def level(stroke=20, bubble=(30, 22), tick=12, gap=14, ticks=True, notch=None, box=(16, 68, 240, 188)):
    """Spirit-level vial: stadium outline, two full-height lines, lozenge bubble dead centre."""
    x0, y0, x1, y1 = box
    d = stadium(x0, y0, x1, y1) + " " + stadium(x0 + stroke, y0 + stroke, x1 - stroke, y1 - stroke)
    parts = [f'<path fill-rule="evenodd" fill="{INK}" d="{d}"/>']
    rx, ry = bubble
    if ticks:
        a = 128 + rx + gap
        for x in (a, 256 - a - tick):
            if notch:
                for yy in (y0 + stroke - 1, y1 - stroke - notch + 1):
                    parts.append(f'<rect fill="{INK}" x="{f(x)}" y="{f(yy)}" width="{tick}" height="{notch}"/>')
            else:
                parts.append(f'<rect fill="{INK}" x="{f(x)}" y="{y0 + stroke - 1}" width="{tick}" '
                             f'height="{y1 - y0 - 2 * stroke + 2}"/>')
    parts.append(f'<path fill="{INK}" d="{ellipse_path(128, 128, rx, ry)}"/>')
    return "".join(parts)


# ---------------------------------------------------------------- B. Press D
def press_d(hole=56, dot=28, corner=20, dot_dy=0, dcounter=None, dot_dx=0):
    """A D (square-backed, round-fronted); its counter is a round press with the dot sitting in it."""
    L, T, B, C = 32, 32, 224, 128
    R = (B - T) / 2
    c = corner
    outer = (f"M{L + c} {T} H{C} A{f(R)} {f(R)} 0 0 1 {C} {B} H{L + c} "
             f"A{c} {c} 0 0 1 {L} {B - c} V{T + c} A{c} {c} 0 0 1 {L + c} {T} Z")
    if dcounter:  # D-shaped counter: wall w, inner corner radius ic
        w, ic = dcounter
        l, t, b = L + w, T + w, B - w
        r = R - w
        inner = (f"M{l + ic} {t} H{C} A{f(r)} {f(r)} 0 0 1 {C} {b} H{l + ic} "
                 f"A{ic} {ic} 0 0 1 {l} {b - ic} V{t + ic} A{ic} {ic} 0 0 1 {l + ic} {t} Z")
        d = outer + " " + inner
    else:
        d = outer + " " + circle_path(C, 128, hole, ccw=True)
    body = f'<path fill-rule="evenodd" fill="{INK}" d="{d}"/>'
    if dot:
        body += f'<circle fill="{INK}" cx="{C + dot_dx}" cy="{128 + dot_dy}" r="{dot}"/>'
    return body


# ---------------------------------------------------------------- C. Contact
def contact(c1=(102, 142, 74), c2=(186, 74, 42), fr=22):
    """Two molten masses at the instant they fuse: two circles joined by concave fillets."""
    (x1, y1, r1), (x2, y2, r2) = c1, c2
    dx, dy = x2 - x1, y2 - y1
    D = math.hypot(dx, dy)
    ux, uy = dx / D, dy / D
    a, b = r1 + fr, r2 + fr
    # fillet-circle centre: distance a from c1, b from c2
    t = (a * a - b * b + D * D) / (2 * D)
    h = math.sqrt(max(a * a - t * t, 0))
    px, py = x1 + ux * t, y1 + uy * t
    fc = [(px - uy * h, py + ux * h), (px + uy * h, py - ux * h)]  # two sides

    def tp(cx, cy, r, fx, fy):  # tangent point on circle toward fillet centre
        k = r / math.hypot(fx - cx, fy - cy)
        return cx + (fx - cx) * k, cy + (fy - cy) * k

    (fb, fa) = fc
    p1a, p2a = tp(x1, y1, r1, *fa), tp(x2, y2, r2, *fa)
    p1b, p2b = tp(x1, y1, r1, *fb), tp(x2, y2, r2, *fb)
    # trace: big circle long way p1b->p1a, fillet a to p2a, small circle long way p2a->p2b, fillet b back
    d = (f"M{f(p1b[0])} {f(p1b[1])} A{r1} {r1} 0 1 1 {f(p1a[0])} {f(p1a[1])} "
         f"A{fr} {fr} 0 0 0 {f(p2a[0])} {f(p2a[1])} "
         f"A{r2} {r2} 0 1 1 {f(p2b[0])} {f(p2b[1])} "
         f"A{fr} {fr} 0 0 0 {f(p1b[0])} {f(p1b[1])} Z")
    return f'<path fill="{INK}" d="{d}"/>'


# ---------------------------------------------------------------- D. dh ligature
def dh(stem=32, horiz=28, ch=24, cin=10, dot_top=False):
    """d and h share one stem; squared, 45-degree chamfers like Chakra Petch."""
    xL, xR = 32, 224
    s0 = 128 - stem / 2
    s1 = 128 + stem / 2
    top, xh, base = (xh_ := 96) - 0 if dot_top else 32, 96, 224
    # outline (clockwise), chamfer the outer corners
    outer = [
        (s0, top), (s1, top),                      # ascender top
        (s1, xh + 0),                              # down to x-height on right of stem
        (xR - ch, xh), (xR, xh + ch),              # h arch top-right chamfer
        (xR, base), (xR - stem, base),             # h right leg foot
        (xR - stem, xh + horiz + cin), (xR - stem - cin, xh + horiz),
        (s1 + 0, xh + horiz),                      # h counter top, back to stem
        (s1, base), (xL + ch, base),               # shared base along d bowl bottom
        (xL, base - ch), (xL, xh + ch), (xL + ch, xh),
        (s0, xh),
    ]
    counter = [  # d counter
        (xL + stem, xh + horiz + cin), (xL + stem + cin, xh + horiz),
        (s0, xh + horiz), (s0, base - horiz),
        (xL + stem + cin, base - horiz), (xL + stem, base - horiz - cin),
    ]
    d = poly(outer) + " " + poly(counter)
    out = f'<path fill-rule="evenodd" fill="{INK}" d="{d}"/>'
    if dot_top:
        out += f'<circle fill="{INK}" cx="128" cy="{f(xh - 22 - stem / 2 - 6)}" r="{f(stem / 2 + 6)}"/>'
    return out


# ---------------------------------------------------------------- wordmark
_font = TTFont(FONT)
_gs = _font.getGlyphSet()
_cmap = _font.getBestCmap()
_upm = _font["head"].unitsPerEm
_cap = _font["OS/2"].sCapHeight or 700


def wordmark(text, x, baseline, cap_px, tracking=0.0):
    """Outline `text` in Chakra Petch 700. Returns (path_d, advance_width)."""
    scale = cap_px / _cap
    pen = SVGPathPen(_gs)
    cx = 0.0
    hmtx = _font["hmtx"]
    for ch in text:
        gname = _cmap[ord(ch)]
        tpen = TransformPen(pen, (scale, 0, 0, -scale, x + cx, baseline))
        _gs[gname].draw(tpen)
        cx += hmtx[gname][0] * scale + tracking * cap_px
    return pen.getCommands(), cx - tracking * cap_px


def lockup(symbol_body, name, bbox=(0, 0, 256, 256), vis_h=96, cap=64, gap=None):
    """Symbol's visible bbox scaled to vis_h, wordmark cap `cap`, both centred on y=128."""
    bx0, by0, bx1, by1 = bbox
    s = vis_h / (by1 - by0)
    gap = cap * 0.62 if gap is None else gap
    sx, sy = 16 - bx0 * s, 128 - (by0 + by1) / 2 * s
    tx = 16 + (bx1 - bx0) * s + gap
    base = 128 + cap / 2
    d, adv = wordmark(name, tx, base, cap)
    w = tx + adv + 16
    body = (f'<g transform="translate({f(sx)} {f(sy)}) scale({f(s)})">{symbol_body}</g>'
            f'<path fill="{INK}" d="{d}"/>')
    return svg(body, w=w)


CONCEPTS = {
    "a-level": level(stroke=18, bubble=(36, 22), tick=14, gap=14, notch=20, box=(28, 64, 228, 192)),
    "a-level-small": level(stroke=22, bubble=(40, 26), ticks=False, box=(16, 64, 240, 192)),
    "b-press-d": press_d(dcounter=(44, 8), dot=30, dot_dx=-4),
    "c-contact": contact(),
    "d-dh": dh(),
}
BBOX = {
    "a-level": (28, 64, 228, 192),
    "a-level-small": (16, 64, 240, 192),
    "b-press-d": (32, 32, 224, 224),
    "c-contact": (28, 32, 228, 216),
    "d-dh": (32, 32, 224, 224),
}
VIS_H = {"a-level": 68, "a-level-small": 64, "b-press-d": 92, "c-contact": 96, "d-dh": 96}

if __name__ == "__main__":
    for key, body in CONCEPTS.items():
        (OUT / f"{key}.svg").write_text(svg(body), encoding="utf-8")
        (OUT / f"{key}-lockup.svg").write_text(
            lockup(body, "Digital Haptics", bbox=BBOX[key], vis_h=VIS_H[key]), encoding="utf-8")
    print("wrote", OUT)
