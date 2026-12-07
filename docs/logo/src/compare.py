"""Side-by-side of two finalists in Bone · contrast.
Run: python docs/logo/src/compare.py   -> docs/logo/round3/compare-a4b-c1b.svg
"""
import sys

sys.argv = [sys.argv[0], "round3"]
import colour_sheet as CS  # noqa: E402  (builds round3 rows, gives place/lockup/icon helpers)
from colour_sheet import B, ROOM, SURFACE, TEXT, MUTED, OX, CREAM, LIQ, FONT, WM  # noqa: E402

PAIR = [("A4b", "Round badge", "a4b-round",
         "The level's vial cut through a round badge: built true, and it keeps the old round dot's shape."),
        ("C1b", "Contact, soft neck", "c1b-soft",
         "Two masses of the molten liquid at the instant they touch: the site's liquid, made into a mark.")]

COL_W, GUT, X0 = 760, 48, 56
W = X0 * 2 + COL_W * 2 + GUT
out = [CS.liquid_defs(), "", "",
       f'<text x="{X0}" y="72" font-family="{FONT}" font-size="34" font-weight="600" fill="{TEXT}">Digital Haptics — finalists side by side</text>',
       f'<text x="{X0}" y="106" font-family="{FONT}" font-size="16" fill="{MUTED}">Same sizes, same colours, same places. Oxblood {OX} · bone {ROOM} · cream {CREAM} on the liquid.</text>']


def txt(x, y, s, size=13, fill=MUTED, weight=400, anchor="start", op=1):
    return (f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}" opacity="{op}">{s}</text>')


def card(x, y, w, h, bg, label="", lc=MUTED):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="22" fill="{bg}"/>' + (txt(x + 20, y + 30, label, 12, lc, op=0.8) if label else "")


def centred(key, colour, cx, cy, vis):
    x0, y0, x1, y1 = B.BBOX[key]
    w = (x1 - x0) * vis / (y1 - y0)
    g, _ = CS.place(key, colour, cx - w / 2, cy, vis)
    return g


def lockup_centred(key, colour, cx, cy, cap, vis):
    x0, y0, x1, y1 = B.BBOX[key]
    w = (x1 - x0) * vis / (y1 - y0)
    gap = cap * 0.62
    total = w + gap + CS.WM_ADV * cap / CS.CAP
    x = cx - total / 2
    g, _ = CS.place(key, colour, x, cy, vis)
    s = cap / CS.CAP
    return g + f'<path fill="{colour}" transform="translate({x + w + gap:.2f} {cy + cap / 2:.2f}) scale({s:.4f})" d="{WM}"/>'


y_end = 0
for col, (code, name, key, idea) in enumerate(PAIR):
    x = X0 + col * (COL_W + GUT)
    cx = x + COL_W / 2
    y = 140
    out.append(txt(x, y + 22, f"{code} · {name}", 24, TEXT, 600))
    out.append(txt(x, y + 48, idea, 14, MUTED))
    y += 70
    # hero mark
    out.append(card(x, y, COL_W, 360, "#FBF8F3"))
    out.append(centred(key, OX, cx, y + 180, 230))
    y += 376
    # primary lockup + one colour
    out.append(card(x, y, COL_W, 150, "#FBF8F3", "Primary · oxblood on bone"))
    out.append(lockup_centred(key, OX, cx, y + 82, 40, 62))
    y += 166
    out.append(card(x, y, COL_W, 150, SURFACE, "One colour · ink on surface"))
    out.append(lockup_centred(key, TEXT, cx, y + 82, 40, 62))
    y += 166
    # reversed on liquid
    out.append(card(x, y, COL_W, 300, "url(#liq)", "Reversed · cream on the liquid", CREAM))
    out.append(centred(key, CREAM, cx, y + 118, 130))
    out.append(f'<rect x="{cx - 230}" y="{y + 210}" width="460" height="68" rx="20" fill="{LIQ}"/>')
    out.append(lockup_centred(key, CREAM, cx, y + 244, 28, 42))
    y += 316
    # icons row
    out.append(card(x, y, COL_W, 200, "#FBF8F3", "App icon · avatar · 64 / 32 / 24 / 16 px"))
    out.append(CS.icon(key, x + 24, y + 48, 120, OX, ROOM))
    out.append(CS.icon(key, x + 160, y + 48, 120, CREAM, LIQ))
    out.append(f'<circle cx="{x + 356}" cy="{y + 108}" r="60" fill="{LIQ}"/>')
    out.append(CS.icon(key, x + 296, y + 48, 120, "none", CREAM, radius=0, pad=0.24))
    sx = x + 450
    for sz in (64, 32, 24, 16):
        out.append(CS.icon(key, sx, y + 108 - sz / 2, sz, "none", OX, radius=0, pad=0.06))
        out.append(txt(sx + sz / 2, y + 168, f"{sz}", 11, MUTED, anchor="middle"))
        sx += sz + 34
    y += 216
    # in use: header, browser tab, truck door, card
    out.append(card(x, y, COL_W, 330, SURFACE, "In use"))
    # header pill
    hx, hy = x + 24, y + 50
    out.append(f'<rect x="{hx}" y="{hy}" width="{COL_W - 48}" height="56" rx="28" fill="#FBF8F3" stroke="{TEXT}" stroke-opacity="0.12"/>')
    g, w = CS.place(key, OX, hx + 22, hy + 28, 18 * B.VIS_H[key] / 96)
    out.append(g + f'<path fill="{TEXT}" transform="translate({hx + 22 + w + 9:.2f} {hy + 34.5}) scale({13 / CS.CAP:.4f})" d="{WM}"/>')
    for i, t in enumerate(("Work", "Services", "Pricing", "About")):
        out.append(txt(hx + 300 + i * 74, hy + 33, t, 13, TEXT))
    out.append(f'<rect x="{hx + COL_W - 48 - 120}" y="{hy + 12}" width="104" height="32" rx="16" fill="{OX}"/>'
               + txt(hx + COL_W - 48 - 68, hy + 33, "Start a Project", 12, ROOM, anchor="middle"))
    # browser tab
    ty = y + 130
    out.append(f'<rect x="{hx}" y="{ty}" width="250" height="40" rx="10" fill="#FBF8F3"/>')
    out.append(CS.icon(key, hx + 12, ty + 12, 16, "none", OX, radius=0, pad=0.06))
    out.append(txt(hx + 38, ty + 25, "Digital Haptics — Websites…", 12, TEXT))
    # truck door
    dx, dy = hx, y + 186
    out.append(f'<rect x="{dx}" y="{dy}" width="420" height="124" rx="14" fill="#FFFFFF" stroke="{TEXT}" stroke-opacity="0.15"/>')
    out.append(lockup_centred(key, OX, dx + 210, dy + 50, 22, 34))
    out.append(txt(dx + 210, dy + 92, "Web design · Local SEO · Acadiana", 12, TEXT, anchor="middle"))
    out.append(txt(dx + 210, dy + 116, "truck door", 10, MUTED, anchor="middle", op=0.7))
    # business card
    bx, by = x + 470, y + 130
    out.append(f'<rect x="{bx}" y="{by}" width="266" height="152" rx="8" fill="{OX}"/>')
    out.append(centred(key, ROOM, bx + 133, by + 64, 54))
    out.append(txt(bx + 133, by + 128, "digitalhaptics.dev", 12, ROOM, anchor="middle"))
    out.append(txt(bx + 133, by + 172, "business card, back", 10, MUTED, anchor="middle", op=0.7))
    y += 346
    y_end = max(y_end, y)

H = y_end + 40
out[1] = f'<rect width="{W}" height="{H}" fill="{ROOM}"/>'
out[2] = f'<line x1="{X0 + COL_W + GUT / 2}" y1="150" x2="{X0 + COL_W + GUT / 2}" y2="{y_end - 16}" stroke="{TEXT}" stroke-opacity="0.12"/>'
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{"".join(out)}</svg>'
(B.OUT / "compare-a4b-c1b.svg").write_text(svg, encoding="utf-8")
print(W, H)
