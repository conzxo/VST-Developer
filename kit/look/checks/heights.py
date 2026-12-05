# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Does each part stand as tall above the panel as on the real one?

    python3 -I heights.py <model.glb> <measured.json> [--tol-mm 0.2]

measured.json: {"panel": "mat_enclosure", "tops": {"knob_1": 16.0, "mat_knob_top": 15.8}}. Each name in "tops" is a
node or a material in the model; its top (its highest point, glTF +Y) is measured above the panel's top, in
millimeters. "panel" is the node or material whose top is the panel; it defaults to mat_enclosure, the painted box.
"""
import argparse
import json

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # -I leaves the script's folder off the path
from _glb import material_points, node_points, read_glb
from _img import Report, run


def top(doc, binary, name):
    points = node_points(doc, binary, name)
    if points is None:
        points = material_points(doc, binary, name)
    if points is None:
        raise ValueError(f'the model has no node or material named "{name}"')
    if not len(points):
        raise ValueError(f'"{name}" has no geometry')
    return points[:, 1].max() * 1000.0


def main():
    ap = argparse.ArgumentParser(prog="heights.py", description="Part heights above the panel against measurements.")
    ap.add_argument("model")
    ap.add_argument("measured")
    ap.add_argument("--tol-mm", type=float, default=0.2, help="how far a top may sit from its measure (default 0.2)")
    args = ap.parse_args()
    with open(args.measured) as f:
        measured = json.load(f)
    if not isinstance(measured, dict) or not isinstance(measured.get("tops"), dict):
        raise ValueError('measured.json needs "tops": {name: millimeters above the panel}')
    doc, binary = read_glb(args.model)
    panel = top(doc, binary, measured.get("panel", "mat_enclosure"))
    heights = {name: top(doc, binary, name) - panel for name in measured["tops"]}
    report = Report()
    for name, want in measured["tops"].items():
        ok = abs(heights[name] - want) <= args.tol_mm + 1e-6
        report.line(ok, f"{name} {heights[name]:.2f} mm (target {want:.2f} ± {args.tol_mm:.2f})")
    report.exit()


run("heights.py", main)
