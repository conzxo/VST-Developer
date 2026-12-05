# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Reading and writing WAV files, mixing to mono, and lining two renders up. numpy only.

    read_wav(path) -> (rate, x)    x: frames x channels, float64 in [-1, 1]; PCM 16/24/32 and float 32/64
    write_wav(path, rate, x)       float32
    mono(x) -> frames              the mean of the channels
    align(ref, test, rate) -> lag  how many frames test runs late (negative: early), or None if they don't match
"""
import struct

import numpy as np

PCM, FLOAT, EXTENSIBLE = 1, 3, 0xFFFE


def read_wav(path):
    with open(path, 'rb') as f:
        data = f.read()
    if data[:4] != b'RIFF' or data[8:12] != b'WAVE':
        raise ValueError(f'{path}: not a WAV file.')
    fmt = None
    i = 12
    while i + 8 <= len(data):
        cid = data[i:i + 4]
        n = struct.unpack('<I', data[i + 4:i + 8])[0]
        body = data[i + 8:i + 8 + n]
        if cid == b'fmt ':
            tag, ch, rate, _, _, bits = struct.unpack('<HHIIHH', body[:16])
            if tag == EXTENSIBLE and len(body) >= 26:
                tag = struct.unpack('<H', body[24:26])[0]
            fmt = (tag, ch, rate, bits)
        elif cid == b'data':
            if fmt is None:
                raise ValueError(f'{path}: the data comes before the format.')
            return fmt[2], _decode(path, body, *fmt)
        i += 8 + n + (n & 1)
    raise ValueError(f'{path}: no audio data in it.')


def _decode(path, body, tag, ch, rate, bits):
    if tag == FLOAT and bits in (32, 64):
        x = np.frombuffer(body[:len(body) // (bits // 8) * (bits // 8)], dtype='<f4' if bits == 32 else '<f8')
    elif tag == PCM and bits == 16:
        x = np.frombuffer(body[:len(body) // 2 * 2], dtype='<i2') / 32768.0
    elif tag == PCM and bits == 32:
        x = np.frombuffer(body[:len(body) // 4 * 4], dtype='<i4') / 2147483648.0
    elif tag == PCM and bits == 24:
        b = np.frombuffer(body[:len(body) // 3 * 3], dtype=np.uint8).reshape(-1, 3).astype(np.int32)
        v = b[:, 0] | (b[:, 1] << 8) | (b[:, 2] << 16)
        x = np.where(v >= 1 << 23, v - (1 << 24), v) / 8388608.0
    else:
        raise ValueError(f'{path}: format {tag} at {bits} bits is not one this reads (PCM 16/24/32, float 32/64).')
    x = np.asarray(x, dtype=np.float64)
    return x[:len(x) // ch * ch].reshape(-1, ch)


def write_wav(path, rate, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = x[:, None]
    ch = x.shape[1]
    data = x.astype('<f4').tobytes()
    fmt = struct.pack('<HHIIHH', FLOAT, ch, int(rate), int(rate) * ch * 4, ch * 4, 32)
    body = b'WAVE' + b'fmt ' + struct.pack('<I', len(fmt)) + fmt + b'data' + struct.pack('<I', len(data)) + data
    with open(path, 'wb') as f:
        f.write(b'RIFF' + struct.pack('<I', len(body)) + body)


def mono(x):
    x = np.asarray(x, dtype=np.float64)
    return x if x.ndim == 1 else x.mean(axis=1)


def _xcorr(a, b, m):
    """corr[k] = sum a[i] b[i + k] for k in -m..m, as (lags, values). m is cut to what the two lengths allow: past
    that the circular correlation wraps around and lag 0 shows up again far out."""
    m = max(0, min(m, len(a) - 1, len(b) - 1))
    n = 1 << int(np.ceil(np.log2(len(a) + len(b) + 1)))
    corr = np.fft.irfft(np.fft.rfft(b, n) * np.conj(np.fft.rfft(a, n)), n)
    lags = np.arange(-m, m + 1)
    return lags, corr[lags % n]


def align(ref, test, rate, max_lag_s=0.1, min_match=0.5):
    """The lag in frames at which test best matches ref, within max_lag_s, or None.

    First on the loudness envelope in 1 ms steps (a detuned or phase-shifted render still lines up), then on the
    waveform within +/-1 ms of that. None when the envelopes match weaker than min_match (not the same sound), or the
    best match sits at the window's edge (the real offset is likely past it)."""
    a, b = mono(ref), mono(test)
    step = max(1, int(0.001 * rate))
    fa, fb = len(a) // step, len(b) // step
    if fa < 4 or fb < 4:
        return None
    ea = np.sqrt(np.mean(a[:fa * step].reshape(fa, step) ** 2, axis=1))
    eb = np.sqrt(np.mean(b[:fb * step].reshape(fb, step) ** 2, axis=1))
    ea, eb = ea - ea.mean(), eb - eb.mean()
    norm = np.sqrt(np.sum(ea * ea) * np.sum(eb * eb))
    m = min(max(1, int(max_lag_s * rate) // step), fa - 1, fb - 1)  # a short file can't shift further than its length
    if norm == 0:
        return None
    lags, values = _xcorr(ea, eb, m)
    best = int(np.argmax(values))
    if abs(lags[best]) >= m:
        return None
    coarse = int(lags[best]) * step
    wl, wv = _xcorr(a, b, abs(coarse) + 2 * step)
    near = np.abs(wl - coarse) <= step
    lag = int(wl[near][np.argmax(wv[near])])
    # The same sound: the envelopes match, or the waveforms do where they overlap (a render that starts late has
    # silence in front, which weakens its envelope's match but not its waveform's).
    x, y = (a[:len(b) - lag], b[lag:]) if lag >= 0 else (a[-lag:], b[:len(a) + lag])
    k = min(len(x), len(y))
    x, y = x[:k], y[:k]
    wave = np.dot(x, y) / max(np.sqrt(np.dot(x, x) * np.dot(y, y)), 1e-30)
    return lag if max(values[best] / norm, wave) >= min_match else None
