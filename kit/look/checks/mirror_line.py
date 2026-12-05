# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Is a setup's reflection map kind to a flat light panel? Reads what the panel mirrors in the top and angled views.

    python3 -I mirror_line.py <studio_reflect.hdr> [--ceiling 3.0] [--ratio 1.5] [--floor 0.5]

The viewer's camera looks straight down (-Y), the frame's top toward -Z, and each view turns the object. A panel in a
view tilted t degrees mirrors the direction m(t) = (0, cos 2t, -sin 2t): straight up from the top (t = 0), 70 degrees
toward -Z from the angled view (t = 35). That arc, widened SPREAD_DEG either side for the panel's spread in view, is the
mirror line. Two items:

- no lamp on the line: its brightest point at most CEILING times the upper hemisphere's mean (a lamp there shows whole
  on a light panel: white plastic from the top);
- a falloff along it: its p90 at least RATIO times its p10 (a flat wash reads as matte paint, not metal);
- the line is lit: its median at least FLOOR times the upper hemisphere's mean (a dark line leaves a light panel
  dull gray, "way too dark").

Today's pedal studio fails the first by design (its key sits on the line); generated setups must pass both.
"""
import argparse
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)   # -I leaves the script's folder off the path
sys.path.insert(0, os.path.join(HERE, "..", "studio"))
from _img import Report, run  # noqa: E402
from hdr import LUMA, directions, read_hdr  # noqa: E402

CEILING = 3.0
RATIO = 1.5
FLOOR = 0.5
SPREAD_DEG = 10.0
TILTS = range(0, 36)


def measure(img):
    h, w, _ = img.shape
    el, _, dx, dy, dz = directions(h, w)
    lum = img @ LUMA
    up = dy > 0.0
    weight = np.cos(el)[:, None].repeat(w, 1)
    room_mean = float(np.average(lum[up], weights=weight[up]))
    near = np.full((h, w), -1.0)
    for t in TILTS:
        a = math.radians(2 * t)
        near = np.maximum(near, dy * math.cos(a) - dz * math.sin(a))
    band = near >= math.cos(math.radians(SPREAD_DEG))
    on = lum[band]
    return {"peak": float(on.max()), "room_mean": room_mean,
            "p10": float(np.percentile(on, 10)), "p90": float(np.percentile(on, 90)),
            "median": float(np.median(on))}


def main():
    ap = argparse.ArgumentParser(prog="mirror_line.py", description="What a flat light panel mirrors, checked.")
    ap.add_argument("reflect")
    ap.add_argument("--ceiling", type=float, default=CEILING)
    ap.add_argument("--ratio", type=float, default=RATIO)
    ap.add_argument("--floor", type=float, default=FLOOR)
    a = ap.parse_args()
    m = measure(read_hdr(a.reflect))
    report = Report()
    peak = m["peak"] / m["room_mean"]
    report.line(peak <= a.ceiling, f"no lamp on the line (peak {peak:.2f} x the room's mean, at most {a.ceiling:g})")
    ratio = m["p90"] / max(m["p10"], 1e-9)
    report.line(ratio >= a.ratio, f"a falloff along it (p90 / p10 {ratio:.2f}, at least {a.ratio:g})")
    lit = m["median"] / m["room_mean"]
    report.line(lit >= a.floor, f"the line is lit (median {lit:.2f} x the room's mean, at least {a.floor:g})")
    report.exit()


if __name__ == "__main__":
    run("mirror_line.py", main)
