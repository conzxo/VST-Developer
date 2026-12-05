# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Synthetic signals for the accuracy kit's tests, and a writer for PCM files (the kit itself writes float)."""
import struct

import numpy as np

RATE = 48000


def sine(hz, seconds=1.0, amp=0.5, rate=RATE, phase=0.0):
    t = np.arange(int(seconds * rate)) / rate
    return amp * np.sin(2 * np.pi * hz * t + phase)


def noise(seconds=1.0, amp=0.5, seed=1, rate=RATE):
    return amp * np.random.default_rng(seed).uniform(-1, 1, int(seconds * rate))


def decaying(hz=330, seconds=1.0, tau=0.2, rate=RATE):
    t = np.arange(int(seconds * rate)) / rate
    return 0.6 * np.exp(-t / tau) * np.sin(2 * np.pi * hz * t)


def write_pcm(path, rate, x, bits):
    """x: frames (or frames x channels) in [-1, 1]; bits 16 or 24, little-endian PCM."""
    x = np.atleast_2d(np.asarray(x, dtype=np.float64).T).T
    frames, ch = x.shape
    full = 2 ** (bits - 1)
    q = np.clip(np.round(x * full), -full, full - 1).astype(np.int64)
    if bits == 16:
        data = q.astype('<i2').tobytes()
    else:
        b = (q & 0xFFFFFF).astype('<u4').tobytes()
        data = b''.join(b[i:i + 3] for i in range(0, len(b), 4))
    fmt = struct.pack('<HHIIHH', 1, ch, rate, rate * ch * bits // 8, ch * bits // 8, bits)
    body = b'WAVE' + b'fmt ' + struct.pack('<I', len(fmt)) + fmt + b'data' + struct.pack('<I', len(data)) + data
    with open(path, 'wb') as f:
        f.write(b'RIFF' + struct.pack('<I', len(body)) + body)


def tone(hz=220, seconds=1.5, tau=0.4, rate=RATE, harmonics=10, noise_db=-30, seed=2):
    """A plucked tone with harmonics and a little noise under it: pitched, and with energy in every band."""
    t = np.arange(int(seconds * rate)) / rate
    x = sum(np.sin(2 * np.pi * hz * k * t) / k for k in range(1, harmonics + 1))
    x = 0.3 * x * np.exp(-t / tau)
    return x + 10 ** (noise_db / 20) * 0.3 * np.random.default_rng(seed).uniform(-1, 1, len(t))
