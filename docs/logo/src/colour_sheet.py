"""All concepts in the Bone · contrast palette on one sheet.
Run: python docs/logo/src/colour_sheet.py [round1|round2]   (writes docs/logo/<round>/colour-sheet.svg)
"""
import re
import subprocess
import sys

ROUND = sys.argv[1] if len(sys.argv) > 1 else "round1"
sys.argv = [sys.argv[0], ROUND]
import build as B  # noqa: E402

AUDIT = ("C:/Users/charl/.claude/plugins/cache/logo-design-skill/logo-design/1.4.5/"
         "skills/logo-design/scripts/svg_audit.py")


def measured_bbox(svg_path):
    out = subprocess.run([sys.executable, AUDIT, str(svg_path)], capture_output=True, text=True).stdout
    m = re.search(r"margins L([\d.]+) R([\d.]+) T([\d.]+) B([\d.]+)", out)
    l, r, t, b = map(float, m.groups())
    return (l, t, 256 - r, 256 - b)

# VISUAL_GUIDE §2
ROOM, SURFACE, RAISED, TEXT, MUTED = "#F2ECE2", "#E2D5C0", "#D3C2A6", "#15100C", "#483E35"
OX, CREAM, LIQ = "#6E1A20", "#F1D9B8", "#2A1215"
LIQ_RAMP = ["#2a1215", "#521c22", "#6e2228", "#9a3a32", "#d06a48", "#f0d2ac", "#a8352d", "#4a1016"]

ROWS = [
    ("A", "Level", "a-level", "a-level-small"),
    ("B", "Press D", "b-press-d", "b-press-d"),
    ("C", "Contact", "c-contact", "c-contact"),
    ("D", "dh", "d-dh", "d-dh"),
]
if ROUND in ("round2", "round3"):
    import importlib
    R = importlib.import_module(ROUND)
    ROWS = []
    for key, (code, label, body) in getattr(R, "ITEMS", getattr(R, "R2", {})).items():
        B.CONCEPTS[key] = body
        bb = measured_bbox(B.OUT / f"{key}.svg")
        B.BBOX[key] = bb
        aspect = (bb[2] - bb[0]) / (bb[3] - bb[1])
        B.VIS_H[key] = 96 if aspect < 1.3 else 66
        ROWS.append((code, label, key, "a-level-small" if key == "a1-level" else key))
    for code, label, key, small in getattr(R, "SYSTEMS", []):
        ROWS.append((code, label, key, small))
CAP = 30
WM, WM_ADV = B.wordmark("Digital Haptics", 0, 0, CAP)
FONT = "Manrope, Segoe UI, Arial"


def mark(key, colour):
    return B.CONCEPTS[key].replace("#111111", colour)


def place(key, colour, x, cy, vis):
    """Draw a symbol so its visible bbox is `vis` high, left edge at x, centred on cy. Returns width."""
    x0, y0, x1, y1 = B.BBOX[key]
    s = vis / (y1 - y0)
    tx, ty = x - x0 * s, cy - (y0 + y1) / 2 * s
    return (f'<g transform="translate({tx:.2f} {ty:.2f}) scale({s:.4f})">{mark(key, colour)}</g>',
            (x1 - x0) * s)


def lockup(key, colour, x, cy):
    vis = B.VIS_H[key] / 96 * 46
    g, w = place(key, colour, x, cy, vis)
    tx = x + w + CAP * 0.62
    return g + f'<path fill="{colour}" transform="translate({tx:.2f} {cy + CAP / 2})" d="{WM}"/>'


def panel(x, y, w, h, bg, inner, label, lc):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="22" fill="{bg}"/>{inner}'
            f'<text x="{x + 18}" y="{y + 28}" font-family="{FONT}" font-size="12" fill="{lc}" opacity="0.75">{label}</text>')


def is_tile(key):
    x0, y0, x1, y1 = B.BBOX[key]
    return x1 - x0 > 215 and y1 - y0 > 215


def icon(key, x, y, size, bg, fg, radius=0.22, pad=0.2):
    if is_tile(key):  # the mark is already a container: draw it as the icon, cut-outs show fg
        s = size / 224
        back = "" if bg == "none" else f'<circle cx="{x + size / 2:.2f}" cy="{y + size / 2:.2f}" r="{size * 0.45:.2f}" fill="{fg}"/>'
        colour = fg if bg == "none" else bg
        return back + f'<g transform="translate({x - 16 * s:.2f} {y - 16 * s:.2f}) scale({s:.4f})">{mark(key, colour)}</g>'
    x0, y0, x1, y1 = B.BBOX[key]
    span = max(x1 - x0, y1 - y0)
    s = size * (1 - 2 * pad) / span
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    tx, ty = x + size / 2 - cx * s, y + size / 2 - cy * s
    return (f'<rect x="{x}" y="{y}" width="{size}" height="{size}" rx="{size * radius:.1f}" fill="{bg}"/>'
            f'<g transform="translate({tx:.2f} {ty:.2f}) scale({s:.4f})">{mark(key, fg)}</g>')


def liquid_defs():
    stops = "".join(f'<stop offset="{i / (len(LIQ_RAMP) - 1):.2f}" stop-color="{c}"/>' for i, c in enumerate(LIQ_RAMP))
    return (f'<defs><radialGradient id="liq" cx="0.78" cy="0.2" r="1.1">{stops}</radialGradient></defs>')


W = 1680
ROW_H = 300
TOP = 150
HDR_ROWS = (len(ROWS) + 3) // 4
H = TOP + ROW_H * len(ROWS) + 60 + 70 * HDR_ROWS
out = [liquid_defs(), f'<rect width="{W}" height="{H}" fill="{ROOM}"/>',
       f'<text x="56" y="70" font-family="{FONT}" font-size="34" font-weight="600" fill="{TEXT}">Digital Haptics — {"every mark" if ROUND == "round1" else ROUND.replace("round", "round ")} in Bone · contrast</text>',
       f'<text x="56" y="104" font-family="{FONT}" font-size="16" fill="{MUTED}">Oxblood {OX} on bone {ROOM} · surface {SURFACE} · cream {CREAM} on the liquid {LIQ}. '
       f'Wordmark: Chakra Petch 700, outlined. ' + ('B is the recommendation.' if ROUND == 'round1' else {'round2': 'Round 2: Level and Contact, and where they meet.', 'round3': 'Round 3: A3, A4, C1 and C6 taken further, then paired as systems (S rows: symbol beside the name, tile as the icon).'}.get(ROUND, '')) + '</text>']

for i, (letter, name, key, small) in enumerate(ROWS):
    y = TOP + i * ROW_H
    out.append(f'<text x="56" y="{y + 26}" font-family="{FONT}" font-size="20" font-weight="600" fill="{TEXT}">'
               f'{letter} · {name}{"  — recommended" if (letter == "B" and ROUND == "round1") else ""}</text>')
    py, ph = y + 44, 230
    cy = py + ph / 2 + 8
    # 1 lockup on room
    out.append(panel(56, py, 470, ph, "#FBF8F3", lockup(key, OX, 86, cy), "Primary · oxblood on bone", MUTED))
    # 2 lockup on surface, text colour
    out.append(panel(542, py, 470, ph, SURFACE, lockup(key, TEXT, 572, cy), "One colour · ink on surface", MUTED))
    # 3 reversed on liquid
    out.append(panel(1028, py, 340, ph, "url(#liq)", "", "", CREAM))
    out.append(f'<rect x="1046" y="{py + 18}" width="304" height="{ph - 36}" rx="16" fill="{LIQ}" opacity="0.0"/>')
    g, _ = place(key, CREAM, 1028 + 170 - (B.BBOX[key][2] - B.BBOX[key][0]) * (110 / (B.BBOX[key][3] - B.BBOX[key][1])) / 2,
                 py + ph / 2 - 6, 110)
    out.append(g + f'<text x="1046" y="{py + 28}" font-family="{FONT}" font-size="12" fill="{CREAM}" opacity="0.9">Reversed · cream on the liquid</text>')
    # 4 icons + favicons
    ix = 1384
    out.append(panel(ix, py, 240, ph, "#FBF8F3", "", "", MUTED))
    out.append(f'<text x="{ix + 18}" y="{py + ph - 14}" font-family="{FONT}" font-size="12" fill="{MUTED}" opacity="0.75">App icon · avatar · 32 / 16 px</text>')
    out.append(icon(small, ix + 18, py + 20, 96, OX, ROOM))
    out.append(icon(small, ix + 126, py + 20, 96, CREAM, LIQ))
    out.append(f'<circle cx="{ix + 66}" cy="{py + 166}" r="30" fill="{LIQ}"/>')
    out.append(icon(small, ix + 36, py + 136, 60, "none", CREAM, radius=0, pad=0.24))
    out.append(icon(small, ix + 120, py + 150, 32, OX, ROOM, pad=0.16))
    out.append(icon(small, ix + 168, py + 158, 16, OX, ROOM, pad=0.12))

# header strip: how each sits in the site header
hy = TOP + ROW_H * len(ROWS) + 10
out.append(f'<text x="56" y="{hy + 22}" font-family="{FONT}" font-size="20" font-weight="600" fill="{TEXT}">In the header, at real size</text>')
for i, (letter, name, key, small) in enumerate(ROWS):
    x = 56 + (i % 4) * 396
    hy_i = hy + (i // 4) * 70
    out.append(f'<rect x="{x}" y="{hy_i + 40}" width="384" height="56" rx="28" fill="#FBF8F3" stroke="{TEXT}" stroke-opacity="0.12"/>')
    vis = B.VIS_H[key] / 96 * 17
    g, w = place(key, OX, x + 22, hy_i + 68, vis)
    s = 13 / CAP
    out.append(g + f'<path fill="{TEXT}" transform="translate({x + 22 + w + 9:.2f} {hy_i + 68 + 6.5}) scale({s:.4f})" d="{WM}"/>')
    out.append(f'<rect x="{x + 268}" y="{hy_i + 52}" width="100" height="32" rx="16" fill="{OX}"/>'
               f'<text x="{x + 318}" y="{hy_i + 73}" text-anchor="middle" font-family="{FONT}" font-size="12" fill="{ROOM}">Start a Project</text>')

svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{"".join(out)}</svg>'
(B.OUT / "colour-sheet.svg").write_text(svg, encoding="utf-8")
print("wrote", B.OUT / "colour-sheet.svg", W, H)
