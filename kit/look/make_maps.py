# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""The small maps the finishes and screens use, made here so nothing is downloaded by default.

    python3 -I make_maps.py [--out maps]

Writes, seeded so every run gives the same bytes: brushed.png, blasted.png, stipple.png, grain.png (normal maps), wood.png (color)
and wood_n.png (its normal map), grid_lcd.png, grid_oled.png, mesh_vfd.png (screen grids, one cell per 4 px), all
512 x 512 and tiling, and halo.png (an LED's glow falloff, 128 x 128, one channel). Noise is blurred with wrap-around,
so the tiling maps have no seam.
"""
import argparse
import math
from pathlib import Path

import numpy as np
from PIL import Image

SIZE = 512
HALO = 128
CELL = 4
SEED = 2026
HERE = Path(__file__).resolve().parent


def _blur(a, rx, ry):
    """A wrap-around box blur, rx columns and ry rows either side."""
    out = a.copy()
    for k in range(1, rx + 1):
        out += np.roll(a, k, axis=1) + np.roll(a, -k, axis=1)
    a = out / (2 * rx + 1)
    out = a.copy()
    for k in range(1, ry + 1):
        out += np.roll(a, k, axis=0) + np.roll(a, -k, axis=0)
    return out / (2 * ry + 1)


def _unit(h):
    h = h - h.min()
    return h / max(h.max(), 1e-9)


def _normal(height, strength):
    """A tangent-space normal map (+Z out) from a height field, wrap-around slopes."""
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * strength
    n = np.stack([-dx, -dy, np.ones_like(height)], axis=-1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return Image.fromarray(np.round((n * 0.5 + 0.5) * 255).astype(np.uint8), "RGB")


def brushed(rng):
    # Fine streaks along +X: noise smeared far along X, barely across, tilting the normals gently (a stronger tilt
    # read as stripes and speckle in the viewer).
    return _normal(_unit(_blur(rng.standard_normal((SIZE, SIZE)), 48, 0)), 0.9)


def blasted(rng):
    # A coarse blasted (bead or sand) finish: an even fine grain with no direction, tilting the normals gently.
    return _normal(_unit(_blur(rng.standard_normal((SIZE, SIZE)), 1, 1)), 0.6)


def stipple(rng):
    return _normal(_unit(_blur(rng.standard_normal((SIZE, SIZE)), 2, 2)), 3.0)


def grain(rng):
    return _normal(_unit(_blur(rng.standard_normal((SIZE, SIZE)), 1, 1)), 2.0)


def wood_height(rng):
    # Rings along X: a whole number of them down the tile, bent by slow noise that also tiles.
    y = np.arange(SIZE)[:, None] / SIZE
    bend = _unit(_blur(rng.standard_normal((SIZE, SIZE)), 40, 12)) - 0.5
    fibers = _unit(_blur(rng.standard_normal((SIZE, SIZE)), 24, 0)) - 0.5
    rings = 0.5 + 0.5 * np.sin(2 * math.pi * (14 * y + 0.8 * bend))
    return np.clip(rings ** 3 * 0.8 + fibers * 0.4 + 0.1, 0.0, 1.0)


def wood(height):
    light, dark = np.array([176, 120, 78], float), np.array([98, 58, 32], float)
    rgb = light + (dark - light) * height[..., None]
    return Image.fromarray(np.round(rgb).astype(np.uint8), "RGB")


def halo():
    y, x = np.mgrid[0:HALO, 0:HALO]
    r = np.hypot(x - (HALO - 1) / 2, y - (HALO - 1) / 2) / (HALO / 2)
    return Image.fromarray(np.round(np.clip(1.0 - r, 0.0, 1.0) ** 2 * 255).astype(np.uint8), "L")


def grid(kind):
    """One cell per CELL px: lcd square pixels with a thin gap, oled round dots in black, vfd a fine dark mesh."""
    y, x = np.mgrid[0:SIZE, 0:SIZE] % CELL
    if kind == "lcd":
        v = np.where((x < CELL - 1) & (y < CELL - 1), 255, 40)
    elif kind == "oled":
        d = np.hypot(x - (CELL - 1) / 2, y - (CELL - 1) / 2)
        v = np.where(d <= 1.2, 255, 0)
    else:
        v = np.where((x == 0) | (y == 0), 60, 255)
    return Image.fromarray(v.astype(np.uint8), "L")


def main():
    ap = argparse.ArgumentParser(prog="make_maps.py", description="Make the finishes' and screens' tiling maps.")
    ap.add_argument("--out", default=str(HERE / "maps"))
    out = Path(ap.parse_args().out)
    out.mkdir(parents=True, exist_ok=True)
    rng = lambda n: np.random.default_rng(SEED + n)  # one stream per map: a change to one leaves the rest alone
    h = wood_height(rng(4))
    maps = {"brushed": brushed(rng(1)), "blasted": blasted(rng(5)), "stipple": stipple(rng(2)), "grain": grain(rng(3)), "wood": wood(h),
            "wood_n": _normal(h, 2.0), "halo": halo(), "grid_lcd": grid("lcd"), "grid_oled": grid("oled"),
            "mesh_vfd": grid("vfd")}
    for name, img in maps.items():
        img.save(out / f"{name}.png", optimize=False)
    print(f"make_maps: wrote {len(maps)} maps in {out}")


if __name__ == "__main__":
    main()
