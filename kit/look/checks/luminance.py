# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Is each material as bright as the reference says, in each view?

    python3 -I luminance.py <measured.json> <targets.json> [--tol 0.04]

measured.json is the viewer's lookViews() output (viewer/look_views.js): {view: {material: {median, p10, p90, pixels}
or null}}. targets.json gives each material's median luminance (sRGB coded, 0 to 1), one number for every view or
{view: number}: {"mat_knob_top": 0.70, "mat_chrome": {"angled": 0.66, "top": 0.58}}. A measured material with no target
in a view, or one the view doesn't show, is listed as a note, not failed.
"""
import argparse
import json

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # -I leaves the script's folder off the path
from _img import Report, run


def main():
    ap = argparse.ArgumentParser(prog="luminance.py", description="Material medians against their targets.")
    ap.add_argument("measured")
    ap.add_argument("targets")
    ap.add_argument("--tol", type=float, default=0.04, help="how far a median may sit from its target (default 0.04)")
    args = ap.parse_args()
    with open(args.measured) as f:
        measured = json.load(f)
    with open(args.targets) as f:
        targets = json.load(f)
    if not isinstance(measured, dict) or not isinstance(targets, dict):
        raise ValueError("measured.json and targets.json each hold one JSON object")
    report = Report()
    for view, materials in measured.items():
        for name, m in (materials or {}).items():
            target = targets.get(name)
            if isinstance(target, dict):
                target = target.get(view)
            if m is None:
                report.note(f"{view} {name} is not in view")
            elif target is None:
                report.note(f"{view} {name} {m['median']:.3f} has no target")
            else:
                ok = abs(m["median"] - target) <= args.tol + 1e-9
                report.line(ok, f"{view} {name} {m['median']:.3f} (target {target:.3f} ± {args.tol:.3f})")
    report.exit()


run("luminance.py", main)
