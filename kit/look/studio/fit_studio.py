# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Fits the studio light to your reference photo, from a studio .hdr and the light measured on the photo:

    python3 -I fit_studio.py SOURCE.hdr TURN_DEG KEY_SHARE OUT.hdr --light light.json --albedo A
        [--constants ../ViewConstants.h] [--top-mm 40] [--half-width-mm 47.5]

Writes OUT.hdr: SOURCE turned about the vertical by TURN_DEG (glTF axes), so Blender and the preview load it as it is.
Then prints the numbers to paste into ViewConstants.h:
  kIblStrength   the studio's scale: its light on a face looking up is (1 - KEY_SHARE) of what the photo's face shows
                 (light.json "face", from measure_light.py, plus the 0.04 the Neutral tone map takes off), for the
                 face's paint albedo A (its linear luminance)
  kKeyIntensity  the key's candela: KEY_SHARE of that light at the face's center, kKeyDistanceM away along kKeyLightDir
  kFloorAlbedo   the paper's albedo: lit by both, just beside the object it shows the photo's backdrop (kBackdropSRGB)
Choose TURN_DEG and KEY_SHARE by comparing renders with the photo: the key's share sets how dark the shadows are.

With --setup <name>, the key is that lighting setup's (setups/<name>.json, or in --setups): its direction and distance
are read from the file, and the fitted intensity is written back into its key. ViewConstants.h is left alone.
"""
import argparse
import json
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from constants import read_constants  # noqa: E402
from hdr import LUMA, read_hdr, write_hdr  # noqa: E402
from setups import SETUPS, load_setup  # noqa: E402


def main():
    here = Path(__file__).resolve().parent
    ap = argparse.ArgumentParser(prog="fit_studio", description="Fit the studio light to a reference photo.")
    ap.add_argument("source")
    ap.add_argument("turn_deg", type=float)
    ap.add_argument("key_share", type=float)
    ap.add_argument("out")
    ap.add_argument("--light", required=True, help="light.json from measure_light.py")
    ap.add_argument("--albedo", type=float, required=True, help="the face paint's linear luminance, 0-1")
    ap.add_argument("--constants", default=str(here.parent / "ViewConstants.h"))
    ap.add_argument("--top-mm", type=float, default=40.0)
    ap.add_argument("--half-width-mm", type=float, default=47.5)
    ap.add_argument("--setup", help="fit this lighting setup's key, and write it into the setup's file")
    ap.add_argument("--setups", default=str(SETUPS), help="the folder of setup files")
    a = ap.parse_args()
    if not 0.0 <= a.key_share < 1.0 or not 0.0 < a.albedo <= 1.0:
        ap.exit(2, "fit_studio: KEY_SHARE is 0 to just under 1, and --albedo is above 0 and at most 1\n")
    try:
        img = read_hdr(a.source)
        face = json.loads(Path(a.light).read_text())["face"]
    except (OSError, ValueError, KeyError) as e:
        ap.exit(2, f"fit_studio: {e}\n")

    c = read_constants(a.constants)
    h, w, _ = img.shape
    img = np.roll(img, int(round(a.turn_deg / 360.0 * w)), axis=1)
    write_hdr(a.out, img.astype(np.float32))

    el = (0.5 - (np.arange(h) + 0.5) / h) * math.pi
    weight = np.sin(el) * np.cos(el) * (math.pi / h) * (2 * math.pi / w)      # cosine-weighted solid angle
    up = float(((img @ LUMA) * np.where(el > 0, weight, 0.0)[:, None]).sum())
    face_light = math.pi * (face + 0.04) / a.albedo
    strength = (1 - a.key_share) * face_light / up
    setup = load_setup(a.setup, a.setups) if a.setup else None
    if setup and setup.get("builtin"):
        ap.exit(2, f"fit_studio: {a.setup} is ViewConstants.h's; fit it without --setup\n")
    key_light = next(l for l in setup["lights"] if l["kind"] == "key") if setup else None
    kdir = np.array(key_light["dir"] if setup else c["kKeyLightDir"], float)
    kdir /= np.linalg.norm(kdir)
    dist = key_light["distance_m"] if setup else c["kKeyDistanceM"]
    key = a.key_share * face_light * dist * dist / -kdir[1]
    top = a.top_mm / 2000.0
    key_pos = np.array([0.0, top, 0.0]) - kdir * dist
    spot = np.array([a.half_width_mm / 1000.0 + 0.015, -top, 0.0])            # 15 mm out from the side, on the paper
    to_key = key_pos - spot
    paper_light = (1 - a.key_share) * face_light + key * max(0.0, to_key[1]) / np.linalg.norm(to_key) ** 3
    bd = np.array(c["kBackdropSRGB"], float)
    bd_lin = np.where(bd <= 0.04045, bd / 12.92, ((bd + 0.055) / 1.055) ** 2.4)
    paper = math.pi * (float(np.dot(bd_lin, LUMA)) + 0.04) / paper_light
    print(f"fit_studio: {Path(a.source).name} turned {a.turn_deg:g} deg, written to {Path(a.out).name}; "
          f"key share {a.key_share:g}")
    print(f"  kIblStrength  = {strength:.4f}")
    print(f"  kKeyIntensity = {key:.4f}")
    print(f"  kFloorAlbedo  = {paper:.4f}")
    if setup:
        key_light["intensity"] = round(key, 4)
        Path(a.setups, f"{a.setup}.json").write_text(json.dumps(setup, indent=2) + "\n")
        print(f"  wrote the key's intensity {key:.4f} into {a.setup}.json")


if __name__ == "__main__":
    main()
