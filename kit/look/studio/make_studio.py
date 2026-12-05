# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""The studio's light files, made from ViewConstants.h:

    python3 -I make_studio.py [--constants ../ViewConstants.h] [--room <source room .hdr>] [--out .] [--top-mm 40]
    python3 -I make_studio.py --setup <name> [--out out/<name>]     a lighting setup's two maps (setups.py)
    python3 -I make_studio.py --index                                writes setups/index.json, the setups' names

- studio_fill.hdr: the fill, kFill all around and kFillZenith within kFillZenithDeg of straight up, and below the
  horizon the lit paper (kFloorAlbedo under the fill and the key). Blender's world; the preview's diffuse light.
- studio_room.hdr: the room metal mirrors. Made only with --room, from a real studio photo (Poly Haven's CC0
  studio_small_03 made the shipped one); otherwise the one already in --out is reused, so changing the light needs no
  download.
- studio_reflect.hdr: the room plus the key as the disc its sphere shows (kKeySizeDeg across, toward -kKeyLightDir,
  radiance kKeyIntensity / (pi r^2)). What metal mirrors in the preview.

Why a real room: mirrored, a flat grey sky makes every metal part read as white plastic, "clipart" metal. The room is
scaled, not lifted, and its contrast squeezed, so chrome keeps its dark and bright bands while the softbox stays the
one main light. Below the horizon it is neutral grey: tinted, every chrome rim looking down showed a thin colored line.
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
from hdr import LUMA, directions, read_hdr, write_hdr  # noqa: E402
from setups import SETUPS, load_setup, names, paint  # noqa: E402

W, H = 2048, 1024
SETUP_W, SETUP_H = 1024, 512   # a setup's lights are smooth: half size is enough, and about 2 MB a map
ROOM_UP = 0.3     # the room's mean radiance above the horizon: about the fill, so metal facing up mirrors a lit room,
                  # not a black one (dark from behind was a real failure)
ROOM_SPOT = ROOM_UP  # straight up, where the camera stands: the room's mean, not the fill's darker zenith, so flat
                     # chrome facing the camera reads lit
ROOM_LAMPS = 6.0  # the room's lamps at most this many times its mean: the key stays the main light
ROOM_GAMMA = 0.5  # its contrast squeezed (each pixel's share of the mean to this power); at full contrast the dark
                  # curtains left chrome far darker than a photo shows
ROOM_DOWN = 0.3   # its mean below the horizon, neutral grey: the preview has no local reflections, so a white floor
                  # there made knurled metal read twice as bright as in photos


def make_room(src, kdir, zen_deg):
    room = read_hdr(src)
    if room.shape[:2] != (H, W):
        raise SystemExit(f"make_studio: the room must be {W} x {H}, not {room.shape[1]} x {room.shape[0]}")
    el, _, _, dy, _ = directions(H, W)
    lum = room @ LUMA
    brightest = lum > np.percentile(lum, 99.5)
    u_lamps = np.average((np.arange(W) + 0.5)[None, :].repeat(H, 0)[brightest], weights=lum[brightest]) / W
    to = -kdir
    u_key = math.atan2(to[2], to[0]) / (2.0 * math.pi) + 0.5
    w = np.cos(el)[:, None].repeat(W, 1)                  # each pixel's solid angle
    spot = dy > math.cos(math.radians(zen_deg))
    for band, level, gray in ((~spot & (dy > 0.0), ROOM_UP, False), (dy <= 0.0, ROOM_DOWN, True)):
        mean = np.average(lum[band], weights=w[band])
        part = np.minimum(room[band] / mean, ROOM_LAMPS) ** ROOM_GAMMA
        if gray:
            part = (part @ LUMA)[:, None].repeat(3, 1)
        room[band] = part * (level / np.average(part @ LUMA, weights=w[band]))
    room[spot] = ROOM_SPOT
    return np.roll(room, round((u_key - u_lamps) * W), axis=1)   # its brightest lamps turned to sit by the key


def make_setup(a, here):
    if a.setup == "pedal-top":
        raise SystemExit("make_studio: pedal-top's maps are studio/'s; run make_studio.py with no --setup")
    setup = load_setup(a.setup)
    out = Path(a.out or here / "out" / a.setup)
    out.mkdir(parents=True, exist_ok=True)
    c = read_constants(a.constants)
    room = read_hdr(here / "studio_room.hdr")
    fill, reflect = paint(setup, room, SETUP_H, SETUP_W, albedo=c["kFloorAlbedo"], top=a.top_mm / 2000.0)
    write_hdr(out / "studio_fill.hdr", fill)
    write_hdr(out / "studio_reflect.hdr", reflect)
    print(f"make_studio: {a.setup}, {len(setup['lights'])} lights. Wrote studio_fill.hdr, studio_reflect.hdr in {out}")


def main():
    here = Path(__file__).resolve().parent
    ap = argparse.ArgumentParser(prog="make_studio", description="Make the studio's light files.")
    ap.add_argument("--constants", default=str(here.parent / "ViewConstants.h"))
    ap.add_argument("--room", help="a 2048 x 1024 studio .hdr to make studio_room.hdr from")
    ap.add_argument("--setup", help="make this lighting setup's maps (setups/<name>.json) instead of pedal-top's")
    ap.add_argument("--index", action="store_true", help="write setups/index.json (the viewer reads it)")
    ap.add_argument("--out", help="where the maps go: this folder, or out/<setup> with --setup")
    ap.add_argument("--top-mm", type=float, default=40.0, help="the object's height: where its face sits")
    a = ap.parse_args()
    if a.index:
        (SETUPS / "index.json").write_text(json.dumps(names()) + "\n")
        print(f"make_studio: wrote setups/index.json: {', '.join(names())}")
        return
    if a.setup:
        make_setup(a, here)
        return
    out = Path(a.out or here)
    if not a.room and not (out / "studio_room.hdr").exists():
        ap.exit(2, f"make_studio: no studio_room.hdr in {out}; give --room <studio .hdr> to make one\n")

    c = read_constants(a.constants)
    fill, zen, zen_deg = c["kFill"], c["kFillZenith"], c["kFillZenithDeg"]
    kdir = np.array(c["kKeyLightDir"], float)
    kdir /= np.linalg.norm(kdir)
    dist, size, inten, albedo = c["kKeyDistanceM"], c["kKeySizeDeg"], c["kKeyIntensity"], c["kFloorAlbedo"]
    top = a.top_mm / 2000.0                               # the object is centered on the origin: its face is here

    _, _, dx, dy, dz = directions(H, W)
    # The paper beside the object: the sky above it (the darker spot taken out) and the key, kKeyDistanceM away.
    sky = math.pi * fill - math.pi * (fill - zen) * math.sin(math.radians(zen_deg)) ** 2
    key_pos = np.array([0.0, top, 0.0]) - kdir * dist
    to_key = key_pos - np.array([0.0, -top, 0.0])
    paper = albedo * (sky + inten * to_key[1] / np.linalg.norm(to_key) ** 3) / math.pi
    base = np.where(dy > math.cos(math.radians(zen_deg)), zen, np.where(dy > 0.0, fill, paper))
    write_hdr(out / "studio_fill.hdr", np.repeat(base[..., None], 3, axis=2).astype(np.float32))

    if a.room:
        write_hdr(out / "studio_room.hdr", make_room(a.room, kdir, zen_deg).astype(np.float32))
    room = read_hdr(out / "studio_room.hdr")              # read back, so a remake without --room gives the same bytes
    alpha = math.radians(size / 2.0)                      # a sphere of radius r, dist away: sin(alpha) = r / dist
    r = dist * math.sin(alpha)
    disc = (dx * -kdir[0] + dy * -kdir[1] + dz * -kdir[2]) > math.cos(alpha)
    write_hdr(out / "studio_reflect.hdr", (room + np.where(disc, inten / (math.pi * r * r), 0.0)[..., None]).astype(np.float32))
    print(f"make_studio: fill {fill:g}, zenith {zen:g} within {zen_deg:g} deg, paper {paper:.4f}; key disc {size:g} deg "
          f"at radiance {inten / (math.pi * r * r):.3f}. Wrote studio_fill.hdr, "
          f"{'studio_room.hdr, ' if a.room else ''}studio_reflect.hdr in {out}")


if __name__ == "__main__":
    main()
