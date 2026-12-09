"""Render the Google Business Profile images.

    python build.py                 # every image
    python build.py cover-cream-liquid logo-maroon

Builds liquid.js from the site's own shader and liquid tuning (so the
liquid here is the site's liquid), then screenshots compose.html#<name>
with headless Chrome into ../<name>.png.
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]
LIQUID = REPO / "site" / "components" / "home" / "liquid"
NAMES = {
    "logo-maroon": (1080, 1080),
    "logo-bone": (1080, 1080),
    "logo-cream-liquid": (1080, 1080),
    "cover-maroon": (2048, 1152),
    "cover-cream-liquid": (2048, 1152),
    "post-maroon": (1200, 900),
    "post-cream-liquid": (1200, 900),
}
CHROME = next(
    p
    for p in [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "google-chrome",
    ]
    if os.path.exists(p) or "/" not in p and "\\" not in p
)


def build_js():
    shaders = (LIQUID / "shaders.ts").read_text(encoding="utf-8")
    march = re.search(r"export const marchFrag = /\* glsl \*/ `(.*?)`;", shaders, re.S).group(1)
    march = march.replace("${MAX_BLOBS}", "16")
    tuning = json.loads((LIQUID / "tuning.json").read_text(encoding="utf-8"))
    js = (HERE / "liquid.template.js").read_text(encoding="utf-8")
    js = js.replace("__MARCH__", json.dumps(march))
    js = js.replace("__RAMP__", json.dumps(tuning["ramp"]))
    js = js.replace("__LOOK__", json.dumps(tuning["look"]))
    (HERE / "liquid.js").write_text(js, encoding="utf-8")


LIQUID_NAMES = {"logo-cream-liquid", "cover-cream-liquid", "post-cream-liquid"}


def shoot(url, w, h, out, webgl):
    # WebGL needs SwiftShader in headless Chrome, but that path draws SVG and
    # text without antialiasing. So the liquid is drawn on its own with
    # WebGL, and everything else with the normal rasteriser.
    flags = ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] if webgl else []
    subprocess.run(
        [
            CHROME,
            "--headless=new",
            *flags,
            "--hide-scrollbars",
            "--force-device-scale-factor=1",
            "--allow-file-access-from-files",
            f"--window-size={w},{h}",
            "--virtual-time-budget=8000",
            f"--screenshot={out}",
            url,
        ],
        check=True,
        capture_output=True,
        timeout=180,
    )


def render(name):
    w, h = NAMES[name]
    page = (HERE / "compose.html").as_uri()
    if name in LIQUID_NAMES:
        (HERE / "bg").mkdir(exist_ok=True)
        shoot(f"{page}#{name}~bg", w, h, HERE / "bg" / f"{name}.png", webgl=True)
    out = HERE.parent / f"{name}.png"
    shoot(f"{page}#{name}", w, h, out, webgl=False)
    print(f"{out.name}  {w}x{h}  {out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    build_js()
    for name in sys.argv[1:] or NAMES:
        render(name)
