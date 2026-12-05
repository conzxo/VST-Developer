# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Radiance .hdr files as linear RGB arrays, row 0 at the top. The light files, Blender and the preview all read
equirectangular maps the same way round: column u = atan2(z, x) / 2 pi + 0.5 (glTF axes), row 0 the zenith."""
import struct
from pathlib import Path

import numpy as np

LUMA = np.array([0.2126, 0.7152, 0.0722])


def read_hdr(path):
    """Flat or run-length scanlines; -Y H +X W orientation only."""
    data = Path(path).read_bytes()
    i = data.index(b"\n\n") + 2
    j = data.index(b"\n", i)
    res = data[i:j].split()
    if len(res) != 4 or res[0] != b"-Y" or res[2] != b"+X":
        raise ValueError(f"{path}: only -Y H +X W light files are read")
    h, w = int(res[1]), int(res[3])
    pos, rgbe = j + 1, np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        if data[pos] == 2 and data[pos + 1] == 2 and (data[pos + 2] << 8 | data[pos + 3]) == w:
            pos += 4
            for c in range(4):
                x = 0
                while x < w:
                    n = data[pos]
                    if n > 128:
                        rgbe[y, x:x + n - 128, c] = data[pos + 1]
                        pos, x = pos + 2, x + n - 128
                    else:
                        rgbe[y, x:x + n, c] = np.frombuffer(data, np.uint8, n, pos + 1)
                        pos, x = pos + 1 + n, x + n
        else:
            rgbe[y] = np.frombuffer(data, np.uint8, w * 4, pos).reshape(w, 4)
            pos += w * 4
    e = rgbe[..., 3].astype(np.int32)
    f = np.where(e > 0, np.ldexp(1.0, e - 136), 0.0)
    return (rgbe[..., :3] + 0.5) * f[..., None] * (e > 0)[..., None]


def write_hdr(path, img):
    """Run-length scanlines of literal runs, so no reader mistakes them for flat ones. Same input, same bytes."""
    h, w, _ = img.shape
    peak = img.max(-1)
    mant, expo = np.frexp(peak)
    scale = np.where(peak > 1e-32, mant * 256.0 / np.maximum(peak, 1e-38), 0.0)
    rgbe = np.zeros((h, w, 4), np.uint8)
    rgbe[..., :3] = np.clip(img * scale[..., None], 0, 255).astype(np.uint8)
    rgbe[..., 3] = np.where(peak > 1e-32, expo + 128, 0).astype(np.uint8)
    with open(path, "wb") as f:
        f.write(b"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n" + f"-Y {h} +X {w}\n".encode())
        for y in range(h):
            f.write(struct.pack(">BBH", 2, 2, w))
            for c in range(4):
                row = rgbe[y, :, c].tobytes()
                for x in range(0, w, 128):
                    chunk = row[x:x + 128]
                    f.write(bytes([len(chunk)]) + chunk)


def directions(h, w):
    """Each pixel's elevation, azimuth and unit direction (x, y, z) for an h x w equirectangular map."""
    el = (0.5 - (np.arange(h) + 0.5) / h) * np.pi
    az = ((np.arange(w) + 0.5) / w - 0.5) * 2.0 * np.pi
    dx = np.cos(el)[:, None] * np.cos(az)[None, :]
    dy = np.repeat(np.sin(el)[:, None], w, axis=1)
    dz = np.cos(el)[:, None] * np.sin(az)[None, :]
    return el, az, dx, dy, dz
