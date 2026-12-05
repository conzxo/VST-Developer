# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Lighting setups: the files in setups/, and the two light maps make_studio.py --setup paints from one.

A setup is a product photographer's setup for a family of finishes: a fill all round, the room metal mirrors, and its
lights. Directions are the viewer's (glTF axes, camera looking down -Y, the frame's top toward -Z), and a light's
`dir` is the way its light travels, as kKeyLightDir: the light itself sits at -dir.

- strip: a long softbox, `length_deg` along `along` and `width_deg` across.
- scrim: a round diffuser, `size_deg` across, its radiance falling linearly by `falloff` from its center to its edge.
- disc: an even round light, `size_deg` across.
- key: the one light the renderers place, for the soft shadow; in the maps it is the disc its sphere shows
  (`intensity` W/sr, `size_deg` seen from the object, `distance_m` away), in the reflect map and on the paper only.

strip, scrim and disc go into both maps: the fill (the soft light) and the reflect (what metal mirrors). A light's
radiance is one number: setups differ in brightness and shape, never in color. pedal-top.json is today's studio (`"builtin": true`): its
numbers are ViewConstants.h's and its maps are this folder's, made by make_studio.py with no --setup.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from hdr import directions  # noqa: E402

SETUPS = Path(__file__).resolve().parent / "setups"


def names(folder=SETUPS):
    return sorted(p.stem for p in Path(folder).glob("*.json") if p.stem != "index")


def load_setup(name, folder=SETUPS):
    path = Path(folder) / f"{name}.json"
    if not path.exists():
        raise SystemExit(f'No setup "{name}". The setups are {", ".join(names(folder))}.')
    return json.loads(path.read_text())


def _unit(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v)


def _shape(light, d):
    """The light's radiance factor (0 to 1) at each source direction d (h x w x 3)."""
    s = -_unit(light["dir"])
    cos_s = np.clip(d @ s, -1.0, 1.0)
    kind = light["kind"]
    if kind == "strip":
        a = np.asarray(light["along"], float)
        a = _unit(a - (a @ s) * s)
        n = np.cross(s, a)
        off = np.degrees(np.arcsin(np.clip(np.abs(d @ n), 0.0, 1.0)))
        along = np.degrees(np.arctan2(d @ a, cos_s))
        return ((off < light["width_deg"] / 2) & (np.abs(along) < light["length_deg"] / 2)).astype(float)
    theta = np.degrees(np.arccos(cos_s))
    half = light["size_deg"] / 2
    if kind == "scrim":
        return np.where(theta < half, 1.0 - light["falloff"] * theta / half, 0.0)
    if kind in ("disc", "key"):
        return (theta < half).astype(float)
    raise SystemExit(f'make_studio: a light of kind "{kind}"; the kinds are strip, scrim, disc and key')


def _rgb(radiance):
    return np.broadcast_to(np.asarray(radiance, float), (3,))


def _fit(room, h, w):
    if room.shape[:2] == (h, w):
        return room.astype(float)
    fh, fw = room.shape[0] // h, room.shape[1] // w
    if (fh * h, fw * w) != room.shape[:2]:
        raise SystemExit(f"make_studio: the room ({room.shape[1]} x {room.shape[0]}) doesn't scale to {w} x {h}")
    return room.reshape(h, fh, w, fw, 3).mean(axis=(1, 3))


def paint(setup, room, h, w, albedo=0.935, top=0.02):
    """The setup's (fill, reflect) maps, h x w x 3 float32. `room` is what metal mirrors before the lights (scaled by
    the setup's room_scale); `top` is the object's face height (m), where the key's distance is measured from."""
    el, _, dx, dy, dz = directions(h, w)
    d = np.stack([dx, dy, dz], axis=-1)
    up = dy > 0.0
    fill = np.where(up[..., None], float(setup["fill"]), 0.0) * np.ones((h, w, 3))
    reflect = _fit(room, h, w) * float(setup.get("room_scale", 1.0))
    key = None
    for light in setup["lights"]:
        if light["kind"] == "key":
            key = light
            continue
        lit = _shape(light, d)[..., None] * _rgb(light["radiance"])
        fill += lit
        reflect += lit
    if key is not None:
        r = key["distance_m"] * math.sin(math.radians(key["size_deg"] / 2))
        if key["intensity"] > 0:
            reflect += _shape(key, d)[..., None] * _rgb(key["intensity"] / (math.pi * r * r))
    # The paper below the horizon: the sky above it (the fill's upper half, cosine-weighted) and the key.
    solid = (math.pi / h) * (2 * math.pi / w) * np.cos(el)[:, None]
    sky = np.sum(fill * (np.where(up, dy, 0.0) * solid)[..., None], axis=(0, 1))
    if key is not None and key["intensity"] > 0:
        kdir = _unit(key["dir"])
        to_key = (np.array([0.0, top, 0.0]) - kdir * key["distance_m"]) - np.array([0.0, -top, 0.0])
        sky = sky + _rgb(key["intensity"]) * to_key[1] / np.linalg.norm(to_key) ** 3
    fill[~up] = albedo * sky / math.pi
    return fill.astype(np.float32), reflect.astype(np.float32)
