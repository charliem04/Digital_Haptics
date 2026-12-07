"""One-page usage guide for the Digital Haptics round badge.
Run: python docs/logo/src/guide.py   -> docs/logo/final/usage-guide.svg
"""
import final as F  # noqa: E402  (writes masters as a side effect; same output)

OX, INK, BONE, CREAM, LIQ = F.OX, F.INK, F.BONE, F.CREAM, F.LIQ
SURF, MUTED, LINE = "#E2D5C0", "#483E35", "#A6957B"
FONT = "Manrope, Segoe UI, Arial"
W, H = 1600, 2240
o = []


def t(x, y, s, size=15, fill=INK, weight=400, anchor="start", op=1.0):
    return (f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}" opacity="{op}">{s}</text>')


def head(x, y, n, s):
    return t(x, y, f"{n}  {s}", 22, INK, 600)


def lock(x, y, h, sym=OX, word=INK, cut="regular"):
    body, w, hh = F.horizontal(sym, word, cut)
    s = h / hh
    return f'<g transform="translate({x} {y}) scale({s:.4f})">{body}</g>', w * s


def badge(x, y, d, colour, cut="regular"):
    s = d / 224
    return F.badge(colour, cut, s, x - 16 * s, y - 16 * s)


o.append(f'<rect width="{W}" height="{H}" fill="{BONE}"/>')
o.append(t(64, 96, "Digital Haptics — logo usage", 40, INK, 600))
o.append(t(64, 134, "One page. Keep the mark whole, give it room, and use the colours below. Master files: docs/logo/final/.", 17, MUTED))

# 1 the mark + construction ------------------------------------------------
o.append(head(64, 210, "1", "The mark"))
o.append(f'<rect x="64" y="232" width="700" height="380" rx="28" fill="#FBF8F3"/>')
cx, cy, D = 230, 422, 260
o.append(badge(cx - D / 2, cy - D / 2, D, OX))
s = D / 224
# construction lines
vx0, vy0, vx1, vy1 = [(v - 16) * s for v in (40, 90, 216, 166)]
bx, by = cx - D / 2, cy - D / 2
o.append(f'<circle cx="{cx}" cy="{cy}" r="{D / 2}" fill="none" stroke="{LINE}" stroke-dasharray="4 4"/>')
o.append(f'<line x1="{bx - 12}" y1="{cy}" x2="{bx + D + 12}" y2="{cy}" stroke="{LINE}" stroke-dasharray="4 4"/>')
o.append(f'<line x1="{cx}" y1="{by - 12}" x2="{cx}" y2="{by + D + 12}" stroke="{LINE}" stroke-dasharray="4 4"/>')
notes = ["A spirit level's vial cut through",
         "a round badge, the bubble dead centre:",
         "work that's built true.",
         "",
         "Badge  circle, diameter 224 on a 256 grid",
         "Vial  176 × 76 slot, fully rounded ends",
         "Bubble  72 × 40 ellipse, exactly centred",
         "Small cut  bigger vial and bubble, ≤ 24 px",
         "Reversed cut  vial 2 units taller, light on dark"]
for i, n in enumerate(notes):
    o.append(t(420, 296 + i * 30, n, 16 if i < 3 else 14, INK if i < 3 else MUTED, 500 if i < 3 else 400))

# lockups
o.append(f'<rect x="788" y="232" width="748" height="380" rx="28" fill="#FBF8F3"/>')
g, w = lock(830, 270, 92)
o.append(g + t(830, 392, "Horizontal · the default: header, documents, email signature", 13, MUTED))
body, sw, sh = F.stacked(OX, INK)
ss = 170 / sh
o.append(f'<g transform="translate(830 410) scale({ss:.4f})">{body}</g>')
o.append(t(830 + sw * ss + 30, 470, "Stacked · signage, vehicles,", 13, MUTED))
o.append(t(830 + sw * ss + 30, 490, "shirts, square spaces", 13, MUTED))
o.append(badge(1330, 430, 90, OX))
o.append(t(1330, 548, "Symbol · favicon, avatar,", 13, MUTED))
o.append(t(1330, 568, "app icon, stamp", 13, MUTED))

# 2 clear space -------------------------------------------------------------
o.append(head(64, 680, "2", "Clear space"))
o.append(f'<rect x="64" y="702" width="700" height="330" rx="28" fill="#FBF8F3"/>')
lh = 110
g, lw = lock(0, 0, lh)
body, fw, fh = F.horizontal(OX, INK)
k = lh / fh
x_unit = 76 / 224 * (1.62 * F.CAP) * k  # vial height in this drawing
inner_x0, inner_y0 = 0.5 * F.CAP * k, 0.5 * F.CAP * k  # lockup padding to the art
art_w, art_h = (fw - F.CAP) * k, (fh - F.CAP) * k
ox_, oy_ = 414 - lw / 2, 867 - lh / 2
o.append(f'<g transform="translate({ox_:.1f} {oy_:.1f})">{g}</g>')
ax, ay = ox_ + inner_x0, oy_ + inner_y0
o.append(f'<rect x="{ax:.1f}" y="{ay:.1f}" width="{art_w:.1f}" height="{art_h:.1f}" fill="none" stroke="{LINE}"/>')
o.append(f'<rect x="{ax - x_unit:.1f}" y="{ay - x_unit:.1f}" width="{art_w + 2 * x_unit:.1f}" height="{art_h + 2 * x_unit:.1f}" '
         f'fill="none" stroke="{OX}" stroke-dasharray="6 5"/>')
o.append(t(ax - x_unit, ay - x_unit - 10, "x", 14, OX, 600))
o.append(t(96, 1000, "x = the height of the vial. Keep 1x clear on every side, at every size.", 14, MUTED))

# 3 minimum size ------------------------------------------------------------
o.append(head(788, 680, "3", "Minimum size"))
o.append(f'<rect x="788" y="702" width="748" height="330" rx="28" fill="#FBF8F3"/>')
rows = [("Horizontal", "120 px wide", "30 mm wide"),
        ("Stacked", "72 px wide", "18 mm wide"),
        ("Symbol", "16 px (small cut ≤ 24 px)", "6 mm")]
o.append(t(820, 750, "Version", 13, MUTED, 600) + t(1020, 750, "Screen", 13, MUTED, 600) + t(1300, 750, "Print", 13, MUTED, 600))
for i, (a, b, c) in enumerate(rows):
    y = 790 + i * 40
    o.append(f'<line x1="820" y1="{y - 26}" x2="1500" y2="{y - 26}" stroke="{LINE}" stroke-opacity="0.5"/>')
    o.append(t(820, y, a, 15, INK, 500) + t(1020, y, b, 15) + t(1300, y, c, 15))
g, _ = lock(820, 920, 120 / 5.07 * 1.0)  # ≈120 px wide
o.append(g)
o.append(badge(1000, 924, 16, OX, "small"))
o.append(badge(1030, 920, 24, OX, "small"))
o.append(badge(1066, 916, 32, OX))
o.append(t(820, 990, "Actual size on screen: horizontal at 120 px, symbol at 16 / 24 / 32 px.", 13, MUTED))

# 4 colour ------------------------------------------------------------------
o.append(head(64, 1100, "4", "Colour"))
sw = [("Oxblood", OX, "110 26 32", "0 76 71 57", "The mark. Primary button."),
      ("Ink", INK, "21 16 12", "0 24 43 92 *", "The name. Body text."),
      ("Bone", BONE, "242 236 226", "0 2 7 5", "Page ground. Mark on oxblood."),
      ("Cream", CREAM, "241 217 184", "0 10 24 5", "Mark and name on the dark liquid."),
      ("Liquid room", LIQ, "42 18 21", "0 57 50 84", "Dark ground for the cream mark.")]
for i, (n, hx, rgb, cmyk, use) in enumerate(sw):
    x = 64 + i * 300
    o.append(f'<rect x="{x}" y="1122" width="284" height="150" rx="22" fill="{hx}" stroke="{INK}" stroke-opacity="0.1"/>')
    light = n in ("Bone", "Cream")
    o.append(t(x + 20, 1160, n, 18, INK if light else BONE, 600))
    o.append(t(x + 20, 1186, hx, 14, INK if light else BONE, 500))
    o.append(t(x, 1300, f"RGB {rgb}", 13, MUTED))
    o.append(t(x, 1320, f"CMYK {cmyk}", 13, MUTED))
    o.append(t(x, 1344, use, 13, INK))
o.append(t(64, 1378, "CMYK values are a starting point converted from the screen colours: ask the printer for a proof. "
               "* For large ink areas use a rich black. Match a Pantone on a physical swatch book.", 13, MUTED))

# 5 approved pairs ------------------------------------------------------------
o.append(head(64, 1446, "5", "Approved backgrounds"))
pairs = [(BONE, OX, INK, "regular", "Oxblood + ink on bone"), ("#FFFFFF", OX, INK, "regular", "On white"),
         (OX, BONE, BONE, "reversed", "Bone on oxblood"), (LIQ, CREAM, CREAM, "reversed", "Cream on the dark liquid"),
         (SURF, INK, INK, "regular", "One colour: ink on surface")]
for i, (bg, sym, word, cut, lab) in enumerate(pairs):
    x = 64 + i * 300
    o.append(f'<rect x="{x}" y="1468" width="284" height="130" rx="22" fill="{bg}" stroke="{INK}" stroke-opacity="0.1"/>')
    g, lw = lock(0, 0, 48, sym, word, cut)
    o.append(f'<g transform="translate({x + 142 - lw / 2:.1f} 1509)">{g}</g>')
    o.append(t(x, 1622, lab, 13, MUTED))
o.append(t(64, 1650, "On photos or the moving liquid, put the logo on a solid plate. Never set it straight onto the bright part of the liquid.", 13, MUTED))

# 6 don'ts --------------------------------------------------------------------
o.append(head(64, 1716, "6", "Don't"))
donts = ["Stretch or squash", "Recolour outside the palette", "Rotate or tilt the level", "Add outlines, shadows or glow",
         "Rearrange or resize the parts", "Retype the name in another font"]
for i, lab in enumerate(donts):
    x = 64 + i * 250
    o.append(f'<rect x="{x}" y="1738" width="234" height="170" rx="22" fill="#FBF8F3"/>')
    c = (x + 117, 1810)
    if i == 0:
        o.append(f'<g transform="translate({c[0]} {c[1]}) scale(1.6 0.8) translate(-40 -40)">{badge(0, 0, 80, OX)}</g>')
    elif i == 1:
        o.append(badge(c[0] - 40, c[1] - 40, 80, "#2F7DE1"))
    elif i == 2:
        o.append(f'<g transform="rotate(-14 {c[0]} {c[1]})">{badge(c[0] - 40, c[1] - 40, 80, OX)}</g>')
    elif i == 3:
        o.append(f'<circle cx="{c[0] + 4}" cy="{c[1] + 6}" r="42" fill="{INK}" opacity="0.25"/>'
                 f'<circle cx="{c[0]}" cy="{c[1]}" r="44" fill="none" stroke="{OX}" stroke-width="3"/>' + badge(c[0] - 40, c[1] - 40, 80, OX))
    elif i == 4:
        o.append(badge(c[0] - 76, c[1] - 14, 28, OX))
        body, fw, fh = F.wordmark_only(INK)
        sc = 30 / fh
        o.append(f'<g transform="translate({c[0] - 44} {c[1] - 30}) scale({sc:.4f})">{body}</g>')
    else:
        o.append(badge(c[0] - 92, c[1] - 14, 28, OX) + t(c[0] - 58, c[1] + 7, "Digital Haptics", 20, INK, 700))
    o.append(f'<line x1="{x + 18}" y1="1756" x2="{x + 44}" y2="1782" stroke="#9A2318" stroke-width="3"/>'
             f'<line x1="{x + 44}" y1="1756" x2="{x + 18}" y2="1782" stroke="#9A2318" stroke-width="3"/>')
    o.append(t(x, 1932, lab, 13, INK))

# 7 files ---------------------------------------------------------------------
o.append(head(64, 2000, "7", "Files"))
files = ["masters/  dh-symbol · dh-symbol-small · dh-symbol-cream · dh-horizontal(-oxblood, -ink, -cream) · dh-stacked(-oxblood, -cream) · dh-wordmark",
         "symbol/  black · white · oxblood · cream · square avatar · favicon · app icon, as SVG and PNG at 64 / 256 / 512 / 1024",
         "lockups/  horizontal and stacked in black · white · oxblood, as SVG and 1200 px PNG",
         "web/  favicon.ico · favicon.svg · apple-touch-icon · icon-192 / 512 · maskable-512 · site.webmanifest · head-snippet.html",
         "Wordmark: Chakra Petch 700 (SIL Open Font License), converted to outlines. Never retype it."]
for i, line in enumerate(files):
    o.append(t(64, 2040 + i * 30, line, 14, INK if i < 4 else MUTED))

svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{"".join(o)}</svg>'
(F.B.ROOT / "docs/logo/final/usage-guide.svg").write_text(svg, encoding="utf-8")
print("ok")
