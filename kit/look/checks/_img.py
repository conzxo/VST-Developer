# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""What the image checks share: reading images, sRGB luminance, silhouettes, Lab and CIEDE2000, and the checks' way of
reporting (one line per item, pass or fail; exit 0 all passed, 1 any failed, 2 bad arguments)."""
import sys

import numpy as np
from PIL import Image


def load(path):
    """An image as float RGBA in 0..1 (an image without alpha gets alpha 1)."""
    with Image.open(path) as im:
        return np.asarray(im.convert("RGBA"), dtype=float) / 255.0


def luma(rgba):
    """sRGB luminance of the coded values, as the viewer's look_views.js measures it."""
    return rgba[..., 0] * 0.2126 + rgba[..., 1] * 0.7152 + rgba[..., 2] * 0.0722


def silhouette(rgba, mask_luma=None):
    """The object's pixels: alpha above one half in an image with transparency; in a photo with none, the pixels whose
    luminance differs from the backdrop's (the median of the border) by more than mask_luma. So a render with alpha
    and a photo on a plain backdrop can be compared."""
    if (rgba[..., 3] < 0.999).any():
        return rgba[..., 3] > 0.5
    if mask_luma is None:
        raise ValueError("an image has no transparent pixels: give --mask-luma for a photo on a plain backdrop")
    y = luma(rgba)
    border = np.concatenate([y[0], y[-1], y[:, 0], y[:, -1]])
    return np.abs(y - np.median(border)) > mask_luma


def to_linear(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def lab(srgb):
    """CIE L*a*b* (D65) of an sRGB color in 0..1."""
    return lab_linear(to_linear(np.asarray(srgb, dtype=float)))


def lab_linear(rgb):
    """CIE L*a*b* (D65) of a linear-light Rec. 709 color."""
    xyz = np.array([[0.4124564, 0.3575761, 0.1804375],
                    [0.2126729, 0.7151522, 0.0721750],
                    [0.0193339, 0.1191920, 0.9503041]]) @ rgb / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > (6 / 29) ** 3, np.cbrt(xyz), xyz / (3 * (6 / 29) ** 2) + 4 / 29)
    return np.array([116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])])


def ciede2000(lab1, lab2):
    L1, a1, b1 = lab1
    L2, a2, b2 = lab2
    C1, C2 = np.hypot(a1, b1), np.hypot(a2, b2)
    Cm = (C1 + C2) / 2
    G = 0.5 * (1 - np.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)))
    a1p, a2p = (1 + G) * a1, (1 + G) * a2
    C1p, C2p = np.hypot(a1p, b1), np.hypot(a2p, b2)
    h1p = np.degrees(np.arctan2(b1, a1p)) % 360 if C1p else 0.0
    h2p = np.degrees(np.arctan2(b2, a2p)) % 360 if C2p else 0.0
    dLp, dCp = L2 - L1, C2p - C1p
    dh = 0.0 if C1p * C2p == 0 else (h2p - h1p if abs(h2p - h1p) <= 180 else h2p - h1p - 360 * np.sign(h2p - h1p))
    dHp = 2 * np.sqrt(C1p * C2p) * np.sin(np.radians(dh / 2))
    Lpm, Cpm = (L1 + L2) / 2, (C1p + C2p) / 2
    if C1p * C2p == 0:
        hpm = h1p + h2p
    elif abs(h1p - h2p) <= 180:
        hpm = (h1p + h2p) / 2
    else:
        hpm = (h1p + h2p + 360) / 2 if h1p + h2p < 360 else (h1p + h2p - 360) / 2
    T = (1 - 0.17 * np.cos(np.radians(hpm - 30)) + 0.24 * np.cos(np.radians(2 * hpm))
         + 0.32 * np.cos(np.radians(3 * hpm + 6)) - 0.20 * np.cos(np.radians(4 * hpm - 63)))
    dtheta = 30 * np.exp(-(((hpm - 275) / 25) ** 2))
    Rc = 2 * np.sqrt(Cpm ** 7 / (Cpm ** 7 + 25 ** 7))
    Sl = 1 + 0.015 * (Lpm - 50) ** 2 / np.sqrt(20 + (Lpm - 50) ** 2)
    Sc, Sh = 1 + 0.045 * Cpm, 1 + 0.015 * Cpm * T
    Rt = -np.sin(np.radians(2 * dtheta)) * Rc
    return float(np.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh)))


class Report:
    def __init__(self):
        self.failed = False

    def line(self, ok, text):
        self.failed |= not ok
        print(("pass " if ok else "fail ") + text)

    def note(self, text):
        print("note " + text)

    def exit(self):
        sys.exit(1 if self.failed else 0)


def run(prog, main):
    """Runs a check's main(); a missing file or a malformed input is a plain message and exit 2, never a traceback."""
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError, IndexError) as e:
        detail = e.strerror + f": {e.filename}" if isinstance(e, OSError) and e.strerror else str(e)
        print(f"{prog}: {detail}", file=sys.stderr)
        sys.exit(2)
