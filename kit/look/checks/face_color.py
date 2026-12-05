# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Is the color right? CIEDE2000 between the mean colors of matching regions in a render and a reference.

    python3 -I face_color.py <render.png> <reference.png> <regions.json> [--max-de 2.0]

regions.json: [{"name": "face", "box": [x, y, w, h], "ref": [x, y, w, h]}], in pixels. "box" is the region in the
render; "ref", if given, is where the same surface is in the reference (otherwise the same box). Colors are averaged in
linear light over the region's opaque pixels. A distance of 2 is about the smallest a careful eye sees side by side.
"""
import argparse
import json

import numpy as np

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # -I leaves the script's folder off the path
from _img import Report, ciede2000, lab_linear, load, run, to_linear


def mean_color(rgba, box, name):
    x, y, w, h = (int(v) for v in box)
    if w <= 0 or h <= 0 or x < 0 or y < 0 or x + w > rgba.shape[1] or y + h > rgba.shape[0]:
        raise ValueError(f"{name}: the box {box} lies outside the {rgba.shape[1]}x{rgba.shape[0]} image")
    patch = rgba[y:y + h, x:x + w]
    opaque = patch[..., 3] > 0.5
    if not opaque.any():
        raise ValueError(f"{name}: the box {box} is all transparent")
    return to_linear(patch[..., :3][opaque]).mean(axis=0)


def main():
    ap = argparse.ArgumentParser(prog="face_color.py", description="Color distance between matching regions.")
    ap.add_argument("render")
    ap.add_argument("reference")
    ap.add_argument("regions")
    ap.add_argument("--max-de", type=float, default=2.0, help="the largest CIEDE2000 that passes (default 2.0)")
    args = ap.parse_args()
    with open(args.regions) as f:
        regions = json.load(f)
    if not isinstance(regions, list):
        raise ValueError('regions.json is a list: [{"name", "box": [x, y, w, h], "ref"?: [x, y, w, h]}]')
    render, reference = load(args.render), load(args.reference)
    report = Report()
    for region in regions:
        name = region["name"]
        a = mean_color(render, region["box"], name)
        b = mean_color(reference, region.get("ref", region["box"]), name)
        de = ciede2000(lab_linear(a), lab_linear(b))
        report.line(round(de, 2) <= args.max_de, f"{name} {de:.2f} (max {args.max_de:.2f})")
    report.exit()


run("face_color.py", main)
