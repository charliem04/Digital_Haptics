"""Variant grid: python docs/logo/src/explore.py <out.svg>  (labels + each variant at 200 and 24 px)."""
import sys
sys.argv = [sys.argv[0], "round1"] + sys.argv[1:]
import build as B

V = [
    ("A1 level", B.level()),
    ("A2 notches", B.level(notch=16)),
    ("A3 slim+long bubble", B.level(stroke=16, bubble=(40, 20), tick=10, gap=16, notch=18)),
    ("A4 no lines", B.level(stroke=20, bubble=(40, 22), ticks=False)),
    ("B1 press", B.press_d()),
    ("B2 dot settled", B.press_d(dot_dy=16)),
    ("B3 counter only", B.press_d(hole=40, dot=0)),
    ("B4 small hole+dot", B.press_d(hole=48, dot=30)),
    ("C1 contact", B.contact()),
    ("C2 level pair", B.contact(c1=(92, 140, 70), c2=(186, 140, 40), fr=26)),
    ("C3 drop falling", B.contact(c1=(128, 96, 64), c2=(128, 200, 30), fr=18)),
    ("C4 tight neck", B.contact(c1=(100, 146, 72), c2=(180, 86, 44), fr=12)),
    ("D1 dh", B.dh()),
    ("D2 heavier", B.dh(stem=36, horiz=32)),
    ("D3 dot ascender", B.dh(dot_top=True)),
    ("D4 soft chamfer", B.dh(ch=16, cin=6)),
]
cols, cw, ch = 4, 300, 300
rows = (len(V) + cols - 1) // cols
out = []
for i, (label, body) in enumerate(V):
    x, y = (i % cols) * cw, (i // cols) * ch
    out.append(f'<g transform="translate({x+20} {y+10}) scale(0.78)">{body}</g>')
    out.append(f'<g transform="translate({x+236} {y+222}) scale(0.09375)">{body}</g>')  # 24 px
    out.append(f'<g transform="translate({x+236} {y+256}) scale(0.0625)">{body}</g>')  # 16 px
    out.append(f'<text x="{x+20}" y="{y+284}" font-family="Segoe UI,Arial" font-size="15" fill="#555">{label}</text>')
W, H = cols * cw, rows * ch
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="#fff"/>{"".join(out)}</svg>'
open(sys.argv[2], "w", encoding="utf-8").write(svg)
print("ok")
