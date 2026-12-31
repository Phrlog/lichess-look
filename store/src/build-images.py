#!/usr/bin/env python3
"""Builds Chrome Web Store images into store/images/ from store/src/board.png.

Needs rsvg-convert (brew install librsvg). board.png is a square capture of the
chess.com board with the extension enabled.
"""
import base64
import pathlib
import shutil
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "store" / "src"
OUT = ROOT / "store" / "images"

BG = "#161512"
TEXT = "#e8e6e3"
MUTED = "#a09d99"
ACCENT = "#629924"
FONT = "Helvetica Neue, Helvetica, Arial, sans-serif"


def data_uri(path, mime):
    return f"data:{mime};base64,{base64.b64encode(path.read_bytes()).decode()}"


def render(svg, name, w, h):
    svg_path = SRC / f"{name}.svg"
    svg_path.write_text(svg)
    subprocess.run(["rsvg-convert", "-w", str(w), "-h", str(h), str(svg_path), "-o", str(OUT / f"{name}.png")], check=True)
    # Store requires 24-bit PNG/JPEG without alpha for screenshots and tiles.
    subprocess.run(["magick", str(OUT / f"{name}.png"), "-background", BG, "-alpha", "remove", "-alpha", "off",
                    str(OUT / f"{name}.png")], check=True)
    svg_path.unlink()


def screenshot():
    board = data_uri(SRC / "board.png", "image/png")
    bullets = [
        "Lichess brown board",
        "Classic cburnett pieces",
        "Lichess highlights and move dots",
        "Lichess sounds",
        "Lichess arrows and circles",
        "Every part toggles separately",
    ]
    items = "\n".join(
        f'<circle cx="812" cy="{340 + i * 48}" r="5" fill="{ACCENT}"/>'
        f'<text x="830" y="{348 + i * 48}" font-size="24" fill="{TEXT}">{b}</text>'
        for i, b in enumerate(bullets)
    )
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" font-family="{FONT}">
  <rect width="1280" height="800" fill="{BG}"/>
  <rect x="36" y="36" width="728" height="728" rx="6" fill="#000" opacity="0.35"/>
  <image href="{board}" x="40" y="40" width="720" height="720"/>
  <text x="808" y="196" font-size="40" font-weight="700" fill="{TEXT}">Lichess look</text>
  <text x="808" y="244" font-size="40" font-weight="700" fill="{TEXT}">for Chess.com</text>
  <text x="808" y="290" font-size="20" fill="{MUTED}">Cosmetic only. Works with any theme.</text>
  {items}
  <text x="808" y="716" font-size="15" fill="{MUTED}">Not affiliated with Chess.com or Lichess.</text>
</svg>'''
    render(svg, "screenshot-1-board", 1280, 800)


def promo_small():
    board = data_uri(SRC / "board.png", "image/png")
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="440" height="280" font-family="{FONT}">
  <rect width="440" height="280" fill="{BG}"/>
  <image href="{board}" x="20" y="20" width="240" height="240"/>
  <text x="280" y="118" font-size="27" font-weight="700" fill="{TEXT}">Lichess</text>
  <text x="280" y="150" font-size="27" font-weight="700" fill="{TEXT}">look for</text>
  <text x="280" y="182" font-size="27" font-weight="700" fill="{TEXT}">Chess.com</text>
  <rect x="280" y="200" width="48" height="4" rx="2" fill="{ACCENT}"/>
</svg>'''
    render(svg, "promo-small-440x280", 440, 280)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    screenshot()
    promo_small()
    shutil.copy(ROOT / "assets" / "icons" / "icon-128.png", OUT / "icon-128.png")
    print("images written to", OUT)
