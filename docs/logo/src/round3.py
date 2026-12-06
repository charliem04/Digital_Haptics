"""Round 3: deeper variations of A3 Rails, A4 Vial tile, C1 Contact, C6 Molten d, plus paired systems.
Run: python docs/logo/src/round3.py   -> docs/logo/round3/*.svg + variants grid
"""
import sys

sys.argv = [sys.argv[0], "round3"]
import build as B  # noqa: E402  (OUT = round3)
import round2 as R2  # noqa: E402
from build import INK, circle_path, stadium, ellipse_path  # noqa: E402
from round2 import rrect, circle_on_bar, contact_d  # noqa: E402


# ------------------------------------------------------------ A3 Rails
def rails(x0=24, x1=232, t=22, top=68, bot=166, bub=(44, 24)):
    return (f'<path fill="{INK}" d="{stadium(x0, top, x1, top + t)}"/>'
            f'<path fill="{INK}" d="{stadium(x0, bot, x1, bot + t)}"/>'
            f'<path fill="{INK}" d="{ellipse_path(128, 128, *bub)}"/>')


def rails_short():
    """Shorter rails, slightly fuller bubble: a squarer footprint that sits better beside type and in icons."""
    return rails(x0=40, x1=216, t=22, top=70, bot=164, bub=(42, 25))


def rails_rising():
    """The bubble rides up and fuses to the top rail, the way a level's bubble sits against the glass."""
    top_rail = circle_on_bar(origin=(0, 92), e1=(-1, 0), cu=-128, cv=-22, r=28, fr=10,
                             u0=-216, u1=-40, tb=22, caps=True)
    return (f'<path fill="{INK}" d="{top_rail}"/>'
            f'<path fill="{INK}" d="{stadium(40, 164, 216, 186)}"/>')


def rails_ticks():
    """Rails with the vial's two reading lines stepping in from both rails, framing the bubble."""
    body = rails(x0=40, x1=216, t=22, top=70, bot=164, bub=(36, 22))
    for x in (76, 170):
        body += f'<rect fill="{INK}" x="{x}" y="91" width="10" height="14"/>'
        body += f'<rect fill="{INK}" x="{x}" y="151" width="10" height="14"/>'
    return body


# ------------------------------------------------------------ A4 Vial tile
def tile(r=64, hole=(44, 84, 212, 172), bub=(36, 22)):
    d = rrect(16, 16, 240, 240, r) + " " + stadium(*hole)
    return (f'<path fill-rule="evenodd" fill="{INK}" d="{d}"/>'
            f'<path fill="{INK}" d="{ellipse_path(128, 128, *bub)}"/>')


def tile_round():
    """The round badge: keeps the old round-dot silhouette, with the vial cut through it."""
    d = circle_path(128, 128, 112) + " " + stadium(40, 90, 216, 166)
    return (f'<path fill-rule="evenodd" fill="{INK}" d="{d}"/>'
            f'<path fill="{INK}" d="{ellipse_path(128, 128, 36, 20)}"/>')


def tile_rails():
    """Rails reversed out of the tile: two slots and the bubble cut through solid oxblood."""
    d = (rrect(16, 16, 240, 240, 64) + " " + stadium(52, 72, 204, 94) + " " + stadium(52, 162, 204, 184)
         + " " + ellipse_path(128, 128, 40, 23))
    return f'<path fill-rule="evenodd" fill="{INK}" d="{d}"/>'


def tile_rising():
    """Vial tile whose bubble fuses to the top of the cut-out."""
    bub = circle_on_bar(origin=(0, 84), e1=(-1, 0), cu=-128, cv=-14, r=24, fr=10,
                        u0=-170, u1=-86, tb=20, caps=False)
    d = rrect(16, 16, 240, 240, 64) + " " + stadium(44, 84, 212, 172)
    return f'<path fill-rule="evenodd" fill="{INK}" d="{d}"/><path fill="{INK}" d="{bub}"/>'


# ------------------------------------------------------------ C1 Contact
def contact_soft():
    """C1 with a softer, fuller neck: reads as one mass more than two."""
    return B.contact(c1=(102, 142, 74), c2=(186, 74, 42), fr=30)


def contact_steep():
    """Steeper: the small mass rising almost straight up, lifting off."""
    return B.contact(c1=(112, 154, 72), c2=(170, 62, 40), fr=22)


def contact_tap():
    """A smaller mass, like a fingertip: the tap arriving on the pool."""
    return B.contact(c1=(110, 142, 80), c2=(198, 66, 28), fr=16)


def contact_tile():
    """Contact reversed out of the squircle tile."""
    d = rrect(16, 16, 240, 240, 64) + " " + contact_d((112, 140, 56), (174, 86, 32), 16)
    return f'<path fill-rule="evenodd" fill="{INK}" d="{d}"/>'


# ------------------------------------------------------------ C6 Molten d
def molten_d_path(stem_x=161, tb=40, cu=-140, cv=-42, r=64, fr=10, hole_r=28, hole_dx=46, top=-28, bottom=-228,
                  s=1.0, ox=0.0, oy=0.0):
    """Path data; s/ox/oy scale and move the whole d (x' = ox + s*x, y' = oy + s*y)."""
    outer = circle_on_bar(origin=(ox + s * stem_x, oy), e1=(0, -1), cu=s * cu, cv=s * cv, r=s * r,
                          fr=s * fr, u0=s * bottom, u1=s * top, tb=s * tb)
    hole = circle_path(ox + s * (stem_x - hole_dx), oy + s * -cu, s * hole_r)
    return f"{outer} {hole}"


def molten_d(**kw):
    return f'<path fill-rule="evenodd" fill="{INK}" d="{molten_d_path(**kw)}"/>'


def molten_d_heavy():
    """Heavier stem and bowl, smaller counter: sturdier at 16 px, closer to the wordmark's weight."""
    return molten_d(stem_x=166, tb=46, cu=-136, cv=-40, r=68, fr=10, hole_r=24, hole_dx=46, top=-26, bottom=-232)


def molten_d_tile():
    """The molten d reversed out of the tile: a ready-made favicon."""
    sc = 0.66
    d = rrect(16, 16, 240, 240, 64) + " " + molten_d_path(s=sc, ox=128 - 125 * sc, oy=128 - 130 * sc)
    return f'<path fill-rule="evenodd" fill="{INK}" d="{d}"/>'



ITEMS = {
    "a3-rails": ("A3", "Rails (round 2)", R2.a_rails()),
    "a3b-short": ("A3b", "Rails, shorter", rails_short()),
    "a3c-rising": ("A3c", "Rails, rising bubble", rails_rising()),
    "a3d-ticks": ("A3d", "Rails with reading lines", rails_ticks()),
    "a4-tile": ("A4", "Vial tile (round 2)", R2.a_tile()),
    "a4b-round": ("A4b", "Round badge", tile_round()),
    "a4c-rails": ("A4c", "Rails tile", tile_rails()),
    "a4d-rising": ("A4d", "Tile, rising bubble", tile_rising()),
    "c1-contact": ("C1", "Contact (round 1)", B.contact()),
    "c1b-soft": ("C1b", "Contact, soft neck", contact_soft()),
    "c1c-steep": ("C1c", "Contact, lifting", contact_steep()),
    "c1d-tap": ("C1d", "Contact, the tap", contact_tap()),
    "c1e-tile": ("C1e", "Contact tile", contact_tile()),
    "c6-molten-d": ("C6", "Molten d (round 2)", molten_d()),
    "c6b-heavy": ("C6b", "Molten d, heavier", molten_d_heavy()),
    "c6c-tile": ("C6c", "Molten d tile", molten_d_tile()),
}
# Paired systems for the colour sheet: lockup symbol -> icon used for avatar/favicon
SYSTEMS = [
    ("S1", "System: Rails + Vial tile", "a3b-short", "a4-tile"),
    ("S2", "System: Rails + Rails tile", "a3b-short", "a4c-rails"),
    ("S3", "System: Contact + Molten d", "c1-contact", "c6c-tile"),
]

if __name__ == "__main__":
    for key, (_, label, body) in ITEMS.items():
        (B.OUT / f"{key}.svg").write_text(B.svg(body, title=f"Digital Haptics — {label}"), encoding="utf-8")
    W, H = R2.grid(list(ITEMS.items()), B.OUT / "variants.svg")
    print("wrote", B.OUT, W, H)
