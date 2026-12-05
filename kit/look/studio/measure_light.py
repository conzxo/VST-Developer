# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Measures the light in your reference photo, from masks you paint over it (white where the part is):

    python3 -I measure_light.py REFERENCE.png --face face.png --backdrop backdrop.png --shadow shadow.png
        --object object.png [--out light.json]

- face: the clean top face, clear of print, knobs and the side its shadow falls on;
- backdrop: the backdrop well away from the object;
- shadow: the object's shadow on the backdrop;
- object: the whole object.
Everything is linear light as the photo shows it (sRGB decoded). light.json gets the face's luminance (what
fit_studio.py fits the light to), the backdrop's luminance and sRGB color (kBackdropSRGB), how dark the shadow is
against the backdrop (the key's share sets it), and where the shadow falls from the object's center in pixels
(+x right, +y down: the key light sits the other way, which is kKeyLightDir).
Medians, so stray specks and print don't move the numbers. Run the same measure on a render to compare.
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

LUMA = np.array([0.2126, 0.7152, 0.0722])


def to_linear(srgb8):
    v = np.asarray(srgb8, float) / 255.0
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


def load(path, size=None):
    im = Image.open(path)
    if size and im.size != size:
        raise ValueError(f"{path} is {im.size[0]} x {im.size[1]}; the masks must match the photo's size")
    return im


def mask(path, size):
    return np.asarray(load(path, size).convert("L")) > 127


def main():
    ap = argparse.ArgumentParser(prog="measure_light", description="Measure a reference photo's light.")
    ap.add_argument("reference")
    for m in ("face", "backdrop", "shadow", "object"):
        ap.add_argument(f"--{m}", required=True)
    ap.add_argument("--out", default="light.json")
    try:
        a = ap.parse_args()
    except SystemExit as e:
        raise SystemExit(2 if e.code else 0)
    try:
        ref = load(a.reference).convert("RGB")
        size = ref.size
        face, back, shadow, obj = (mask(p, size) for p in (a.face, a.backdrop, a.shadow, a.object))
    except (OSError, ValueError) as e:
        ap.exit(2, f"measure_light: {e}\n")
    for name, m in (("face", face), ("backdrop", back), ("shadow", shadow), ("object", obj)):
        if not m.any():
            ap.exit(2, f"measure_light: the {name} mask is empty\n")
    srgb = np.asarray(ref)
    lum = to_linear(srgb) @ LUMA
    ys, xs = np.nonzero(obj)
    sy, sx = np.nonzero(shadow)
    back_l = float(np.median(lum[back]))
    out = {
        "face": float(np.median(lum[face])),
        "face_srgb": [int(v) for v in np.median(srgb[face], axis=0)],
        "backdrop": back_l,
        "backdrop_srgb": [int(v) for v in np.median(srgb[back], axis=0)],
        "shadow_ratio": float(np.median(lum[shadow])) / back_l,
        "shadow_offset_px": [round(float(sx.mean() - xs.mean()), 1), round(float(sy.mean() - ys.mean()), 1)],
    }
    Path(a.out).write_text(json.dumps(out, indent=2) + "\n")
    print(f"measure_light: face {out['face']:.4f}, backdrop sRGB {out['backdrop_srgb']}, shadow at "
          f"{out['shadow_ratio']:.2f} of the backdrop, falling {out['shadow_offset_px']} px. Wrote {a.out}")


if __name__ == "__main__":
    main()
