# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Does polished metal sit on a big flat part?

    python3 -I metal.py <model.glb> [--min-rough 0.45] [--max-flat-mm2 400]

Polished metal mirrors the studio. On a small part (a nut, a cap, a ring) that mirror is the sparkle; on a big flat
part it mirrors one patch of the studio, usually its dark side, and the part reads as black glass. Each metal material
(metallic 0.5 or more) is listed with its roughness and its largest flat patch: the biggest connected area of its
triangles lying in one plane, in mm². Polished (under --min-rough) with a patch over --max-flat-mm2 fails.
"""
import argparse
import os
import sys
from collections import defaultdict

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # -I leaves the script's folder off the path
from _glb import _world, accessor, read_glb, world_matrices
from _img import Report, run

TRIANGLES = 4


def triangles(doc, binary, material):
    """Every triangle using the material, in world space, millimeters: an (n, 3, 3) array."""
    out = []
    for i, m in world_matrices(doc).values():
        mesh = doc["nodes"][i].get("mesh")
        if mesh is None:
            continue
        for p in doc["meshes"][mesh]["primitives"]:
            if p.get("material") != material or p.get("mode", TRIANGLES) != TRIANGLES:
                continue
            pts = _world(accessor(doc, binary, p["attributes"]["POSITION"]).astype(float), m) * 1000.0
            idx = accessor(doc, binary, p["indices"]).ravel() if "indices" in p else np.arange(len(pts))
            out.append(pts[idx.reshape(-1, 3)])
    return np.concatenate(out) if out else np.zeros((0, 3, 3))


def largest_flat_patch(tris):
    """The biggest area, in mm², of triangles that share edges or corners and lie in one plane, facing one way."""
    cross = np.cross(tris[:, 1] - tris[:, 0], tris[:, 2] - tris[:, 0])
    double_area = np.linalg.norm(cross, axis=1)
    keep = double_area > 1e-9
    tris, cross, area = tris[keep], cross[keep], double_area[keep] / 2
    if not len(tris):
        return 0.0
    n = cross / (2 * area)[:, None]
    plane = np.c_[np.round(n * 50), np.round(np.einsum("ij,ij->i", n, tris[:, 0]) * 10)].astype(np.int64)
    groups = defaultdict(list)
    for t, key in enumerate(map(tuple, plane)):
        groups[key].append(t)
    corners = np.round(tris * 1000).astype(np.int64)            # a corner's position to a thousandth of a mm
    best = 0.0
    for members in groups.values():
        parent = {t: t for t in members}

        def root(t):
            while parent[t] != t:
                parent[t] = parent[parent[t]]
                t = parent[t]
            return t

        first = {}
        for t in members:
            for c in map(tuple, corners[t]):
                if c in first:
                    a, b = root(first[c]), root(t)
                    if a != b:
                        parent[a] = b
                else:
                    first[c] = t
        sums = defaultdict(float)
        for t in members:
            sums[root(t)] += area[t]
        best = max(best, max(sums.values()))
    return best


def main():
    ap = argparse.ArgumentParser(prog="metal.py", description="Polished metal on big flat parts.")
    ap.add_argument("model")
    ap.add_argument("--min-rough", type=float, default=0.45,
                    help="the least roughness for metal on a big flat part (default 0.45)")
    ap.add_argument("--max-flat-mm2", type=float, default=400.0,
                    help="the biggest flat patch polished metal may have, in mm² (default 400)")
    args = ap.parse_args()
    doc, binary = read_glb(args.model)
    report = Report()
    listed = 0
    for index, mat in enumerate(doc.get("materials", [])):
        pbr = mat.get("pbrMetallicRoughness", {})
        if pbr.get("metallicFactor", 1.0) < 0.5:                  # glTF's default is metal, rough
            continue
        rough = pbr.get("roughnessFactor", 1.0)
        patch = largest_flat_patch(triangles(doc, binary, index))
        name = mat.get("name", f"material {index}")
        ok = rough >= args.min_rough or patch <= args.max_flat_mm2
        text = f"{name} roughness {rough:.2f}, largest flat patch {patch:.0f} mm²"
        if not ok:
            text += (f": polished metal this big mirrors the studio's dark side and reads as black glass "
                     f"(roughness {args.min_rough:.2f} or more, or a patch of {args.max_flat_mm2:.0f} mm² or less)")
        report.line(ok, text)
        listed += 1
    if not listed:
        report.note("no metal materials in the model")
    report.exit()


run("metal.py", main)
