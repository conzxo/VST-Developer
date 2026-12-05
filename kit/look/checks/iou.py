# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Do two pictures show the same outline? The intersection over union of their silhouettes, to 4 places.

    python3 -I iou.py <a.png> <b.png> [--min 0.97] [--mask-luma T]

A silhouette is the pixels with alpha above one half. A photo on a plain backdrop has no alpha: give --mask-luma T and
the object is the pixels whose luminance differs from the backdrop's (the median of the image's border) by more than T.
"""
import argparse

import numpy as np

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # -I leaves the script's folder off the path
from _img import Report, load, run, silhouette


def main():
    ap = argparse.ArgumentParser(prog="iou.py", description="IoU of two silhouettes.")
    ap.add_argument("a")
    ap.add_argument("b")
    ap.add_argument("--min", type=float, default=0.97, help="the least IoU that passes (default 0.97)")
    ap.add_argument("--mask-luma", type=float, help="the luminance step that marks the object in a photo with no alpha")
    args = ap.parse_args()
    a, b = load(args.a), load(args.b)
    if a.shape != b.shape:
        raise ValueError(f"the images differ in size: {a.shape[1]}x{a.shape[0]} and {b.shape[1]}x{b.shape[0]}")
    sa, sb = silhouette(a, args.mask_luma), silhouette(b, args.mask_luma)
    union = np.logical_or(sa, sb).sum()
    if union == 0:
        raise ValueError("neither image shows anything")
    iou = np.logical_and(sa, sb).sum() / union
    report = Report()
    names = f"{os.path.basename(args.a)} vs {os.path.basename(args.b)}"
    report.line(round(iou, 4) >= args.min, f"{names} {iou:.4f} (min {args.min:g})")
    report.exit()


run("iou.py", main)
