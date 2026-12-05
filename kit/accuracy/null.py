# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""The null test: proves a cleanup changed nothing, sample for sample.

    python3 -I null.py A.wav B.wav

Prints "bit-identical" (exit 0) when every decoded sample and the sample rate are the same; otherwise how far under A
the difference sits, in dB (exit 1).
"""
import hashlib
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # python3 -I leaves the script's own folder out

import numpy as np  # noqa: E402

from audio import read_wav  # noqa: E402


def sample_hash(rate, x):
    data = np.ascontiguousarray(np.asarray(x, dtype=np.float64))
    return hashlib.sha256(str(int(rate)).encode() + b':' + str(data.shape).encode() + b':' + data.tobytes()).hexdigest()


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    if len(argv) != 2:
        print('usage: python3 -I null.py A.wav B.wav')
        return 2
    (ra, a), (rb, b) = read_wav(argv[0]), read_wav(argv[1])
    if sample_hash(ra, a) == sample_hash(rb, b):
        print('bit-identical')
        return 0
    if ra != rb or a.shape[1] != b.shape[1]:
        print(f'differs: {ra} Hz, {a.shape[1]} channel(s) against {rb} Hz, {b.shape[1]} channel(s)')
        return 1
    n = min(len(a), len(b))
    res = np.sum((a[:n] - b[:n]) ** 2)
    ref = max(np.sum(a[:n] ** 2), 1e-30)
    lengths = '' if len(a) == len(b) else f' (lengths differ: {len(a)} and {len(b)} frames)'
    print(f'differs: residual {10 * np.log10(max(res, 1e-30) / ref):.1f} dB relative to A{lengths}')
    return 1


if __name__ == '__main__':
    sys.exit(main())
