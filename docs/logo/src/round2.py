"""Round 2: derivatives of A (Level) and C (Contact), plus hybrids.
Run: python docs/logo/src/round2.py   -> docs/logo/round2/*.svg + variants grid
"""
import math
import sys

sys.argv = [sys.argv[0], "round2"]
import build as B  # noqa: E402
from build import INK, f, circle_path, stadium, ellipse_path  # noqa: E402


# ------------------------------------------------------------ helpers
def rrect(x0, y0, x1, y1, r, ccw=False):
    """Rounded rectangle path; ccw for a hole under nonzero (we use evenodd anyway)."""
    return (f"M{f(x0 + r)} {f(y0)} H{f(x1 - r)} A{r} {r} 0 0 1 {f(x1)} {f(y0 + r)} V{f(y1 - r)} "
            f"A{r} {r} 0 0 1 {f(x1 - r)} {f(y1)} H{f(x0 + r)} A{r} {r} 0 0 1 {f(x0)} {f(y1 - r)} "
            f"V{f(y0 + r)} A{r} {r} 0 0 1 {f(x0 + r)} {f(y0)} Z")


def circle_on_bar(origin, e1, cu, cv, r, fr, u0, u1, tb, caps=True):
    """A circle fused by concave fillets onto a straight bar.

    Local frame: u along the bar (unit e1), v = e1 rotated 90deg clockwise on screen.
    The bar occupies 0 <= v <= tb between u0 and u1; the circle centre (cu, cv) sits at v < 0.
    """
    ox, oy = origin
    e2 = (-e1[1], e1[0])

    def P(u, v):
        return f"{f(ox + u * e1[0] + v * e2[0])} {f(oy + u * e1[1] + v * e2[1])}"

    dv = cv + fr  # fillet centre v = -fr
    dx = math.sqrt((r + fr) ** 2 - dv ** 2)
    fl, fr_ = (cu - dx, -fr), (cu + dx, -fr)

    def tp(fc):
        k = r / math.hypot(fc[0] - cu, fc[1] - cv)
        return cu + (fc[0] - cu) * k, cv + (fc[1] - cv) * k

    t1, t2 = tp(fl), tp(fr_)
    ang = math.degrees(math.atan2(t2[1] - cv, t2[0] - cu) - math.atan2(t1[1] - cv, t1[0] - cu)) % 360
    large = 1 if ang > 180 else 0
    c = tb / 2
    d = f"M{P(u0 + (c if caps else 0), 0)} L{P(cu - dx, 0)} A{fr} {fr} 0 0 0 {P(*t1)} "
    d += f"A{r} {r} 0 {large} 1 {P(*t2)} A{fr} {fr} 0 0 0 {P(cu + dx, 0)} "
    if caps:
        d += (f"L{P(u1 - c, 0)} A{f(c)} {f(c)} 0 0 1 {P(u1 - c, tb)} L{P(u0 + c, tb)} "
              f"A{f(c)} {f(c)} 0 0 1 {P(u0 + c, 0)} Z")
    else:
        d += f"L{P(u1, 0)} L{P(u1, tb)} L{P(u0, tb)} Z"
    return d


def contact_d(c1, c2, fr):
    """Path data only, from build.contact."""
    return B.contact(c1, c2, fr).split('d="')[1].split('"')[0]


# ------------------------------------------------------------ A family (Level)
def a_squircle():
    """Vial as a rounded rectangle (the site's squircle language): squarer, better as an icon."""
    x0, y0, x1, y1, w = 36, 60, 220, 196, 20
    d = rrect(x0, y0, x1, y1, 48) + " " + rrect(x0 + w, y0 + w, x1 - w, y1 - w, 28)
    body = f'<path fill-rule="evenodd" fill="{INK}" d="{d}"/>'
    for x in (72, 170):
        for yy in (y0 + w - 1, y1 - w - 20 + 1):
            body += f'<rect fill="{INK}" x="{x}" y="{yy}" width="14" height="20"/>'
    body += f'<path fill="{INK}" d="{ellipse_path(128, 128, 34, 24)}"/>'
    return body


def a_rails():
    """Only the vial's two long walls, the bubble held level between them."""
    body = (f'<path fill="{INK}" d="{stadium(24, 68, 232, 90)}"/>'
            f'<path fill="{INK}" d="{stadium(24, 166, 232, 188)}"/>'
            f'<path fill="{INK}" d="{ellipse_path(128, 128, 44, 24)}"/>')
    return body


def a_tile():
    """Solid squircle with the vial cut out: one shape, strong at 16 px."""
    d = rrect(16, 16, 240, 240, 64) + " " + stadium(44, 84, 212, 172)
    return (f'<path fill-rule="evenodd" fill="{INK}" d="{d}"/>'
            f'<path fill="{INK}" d="{ellipse_path(128, 128, 36, 22)}"/>')


def a_long_bubble():
    """Slimmer vial, a long flat bubble: closest to a real level, wide and calm."""
    x0, y0, x1, y1, w = 12, 84, 244, 172, 14
    d = stadium(x0, y0, x1, y1) + " " + stadium(x0 + w, y0 + w, x1 - w, y1 - w)
    body = f'<path fill-rule="evenodd" fill="{INK}" d="{d}"/>'
    for x in (66, 180):
        body += f'<rect fill="{INK}" x="{x}" y="{y0 + w - 1}" width="10" height="{y1 - y0 - 2 * w + 2}"/>'
    body += f'<path fill="{INK}" d="{ellipse_path(128, 128, 46, 18)}"/>'
    return body


# ------------------------------------------------------------ Hybrids
def h_rising():
    """A real level's bubble rides up against the glass: here it fuses to the top wall."""
    x0, y0, x1, y1, w = 20, 64, 236, 192, 18
    ring = stadium(x0, y0, x1, y1) + " " + stadium(x0 + w, y0 + w, x1 - w, y1 - w)
    # top inner wall line is y = y0 + w; local e1 = (-1, 0) so v points up into the wall
    bub = circle_on_bar(origin=(0, y0 + w), e1=(-1, 0), cu=-128, cv=-14, r=24, fr=10,
                        u0=-170, u1=-86, tb=w, caps=False)
    body = f'<path fill-rule="evenodd" fill="{INK}" d="{ring}"/><path fill="{INK}" d="{bub}"/>'
    for x in (78, 168):
        body += f'<rect fill="{INK}" x="{x}" y="{y0 + w - 1}" width="10" height="24"/>'
    return body


def h_molten_bubble():
    """The level's bubble is a drop of the molten liquid, just splitting."""
    x0, y0, x1, y1, w = 16, 68, 240, 188, 18
    ring = stadium(x0, y0, x1, y1) + " " + stadium(x0 + w, y0 + w, x1 - w, y1 - w)
    bub = contact_d((112, 132, 28), (156, 122, 16), 8)
    return f'<path fill-rule="evenodd" fill="{INK}" d="{ring}"/><path fill="{INK}" d="{bub}"/>'


# ------------------------------------------------------------ C family (Contact)
def c_even():
    return B.contact(c1=(96, 148, 62), c2=(172, 92, 52), fr=20)


def c_chain():
    """Three masses running together: a drop, a bigger drop, the pool."""
    a, b, c = (90, 166, 62), (166, 108, 38), (212, 60, 22)
    return B.contact(a, b, 16) + B.contact(b, c, 12)


def c_pinch():
    """The instant before they part: two masses on a thread-thin neck."""
    return B.contact(c1=(96, 156, 70), c2=(194, 76, 38), fr=34)


def c_landing():
    """A drop meeting a surface: the moment of touch, flattened into the ground."""
    d = circle_on_bar(origin=(0, 196), e1=(1, 0), cu=128, cv=-78, r=74, fr=14, u0=28, u1=228, tb=28)
    return f'<path fill="{INK}" d="{d}"/>'


def c_molten_d():
    """A lowercase d where the bowl is a molten mass fused to the stem."""
    stem_x, tb = 161, 40
    # line = stem's left edge, local e1 = (0,-1): u goes up the page, v points right into the stem
    outer = circle_on_bar(origin=(stem_x, 0), e1=(0, -1), cu=-150, cv=-42, r=64, fr=16,
                          u0=-232, u1=-28, tb=tb)
    hole = circle_path(stem_x - 46, 150, 28)
    return f'<path fill-rule="evenodd" fill="{INK}" d="{outer} {hole}"/>'


def c_ring():
    """A tap landing on a ring: the small mass fuses to the outside of a circle with a hole."""
    d = contact_d((106, 146, 76), (194, 70, 34), 18) + " " + circle_path(106, 146, 36)
    return f'<path fill-rule="evenodd" fill="{INK}" d="{d}"/>'


R2 = {
    "a1-level": ("A1", "Level (round 1)", B.level(stroke=18, bubble=(36, 22), tick=14, gap=14, notch=20, box=(28, 64, 228, 192))),
    "a2-squircle": ("A2", "Squircle vial", a_squircle()),
    "a3-rails": ("A3", "Rails", a_rails()),
    "a4-tile": ("A4", "Vial tile", a_tile()),
    "h1-rising": ("H1", "Rising bubble", h_rising()),
    "c1-contact": ("C1", "Contact (round 1)", B.contact()),
    "c2-even": ("C2", "Even pair", c_even()),
    "c3-chain": ("C3", "Chain", c_chain()),
    "c4-pinch": ("C4", "Pinch", c_pinch()),
    "c6-molten-d": ("C5", "Molten d", c_molten_d()),
}


def grid(items, path, cols=4):
    cw, ch = 300, 300
    rows = (len(items) + cols - 1) // cols
    out = []
    for i, (key, (code, label, body)) in enumerate(items):
        x, y = (i % cols) * cw, (i // cols) * ch
        out.append(f'<g transform="translate({x + 20} {y + 10}) scale(0.78)">{body}</g>')
        out.append(f'<g transform="translate({x + 236} {y + 222}) scale(0.09375)">{body}</g>')
        out.append(f'<g transform="translate({x + 236} {y + 256}) scale(0.0625)">{body}</g>')
        out.append(f'<text x="{x + 20}" y="{y + 284}" font-family="Segoe UI,Arial" font-size="15" fill="#555">{code} {label}</text>')
    W, H = cols * cw, rows * ch
    path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
                    f'<rect width="{W}" height="{H}" fill="#fff"/>{"".join(out)}</svg>', encoding="utf-8")
    return W, H


if __name__ == "__main__":
    for key, (_, label, body) in R2.items():
        (B.OUT / f"{key}.svg").write_text(B.svg(body, title=f"Digital Haptics — {label}"), encoding="utf-8")
    W, H = grid(list(R2.items()), B.OUT / "variants.svg")
    print("wrote", B.OUT, W, H)
