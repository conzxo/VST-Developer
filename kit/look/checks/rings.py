# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Is there a dark ring around a switch? The mean luminance of a ring around each center, over the ring just outside it.

    python3 -I rings.py <render.png> <rings.json> [--min-ratio 0.85]

rings.json: [{"name": "toggle_1", "x": 512, "y": 300, "r": 40, "w": 12}], in the render's pixels. The inner ring runs
from r to r + w, the outer from r + w to r + 2w. Shading that pools around a part (an ambient occlusion halo, a dirty
contact shadow) makes the inner ring darker than the panel around it; the ratio falls under the minimum and it fails.
"""
import argparse
import json

import numpy as np

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # -I leaves the script's folder off the path
from _img import Report, load, luma, run


def main():
    ap = argparse.ArgumentParser(prog="rings.py", description="Dark rings around parts.")
    ap.add_argument("render")
    ap.add_argument("rings")
    ap.add_argument("--min-ratio", type=float, default=0.85, help="the least inner/outer ratio that passes (0.85)")
    args = ap.parse_args()
    with open(args.rings) as f:
        rings = json.load(f)
    if not isinstance(rings, list):
        raise ValueError('rings.json is a list: [{"name", "x", "y", "r", "w"}]')
    y = luma(load(args.render))
    yy, xx = np.mgrid[0:y.shape[0], 0:y.shape[1]]
    report = Report()
    for ring in rings:
        d = np.hypot(xx - ring["x"], yy - ring["y"])
        r, w = ring["r"], ring["w"]
        inner, outer = y[(d >= r) & (d < r + w)], y[(d >= r + w) & (d < r + 2 * w)]
        if not inner.size or not outer.size or outer.mean() == 0:
            raise ValueError(f'{ring["name"]}: the ring lies outside the image or on black')
        ratio = inner.mean() / outer.mean()
        report.line(round(ratio, 3) >= args.min_ratio, f'{ring["name"]} {ratio:.3f} (min {args.min_ratio:g})')
    report.exit()


run("rings.py", main)
