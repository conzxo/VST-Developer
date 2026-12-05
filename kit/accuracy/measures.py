# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""What the A/B harness and the fault scan measure. numpy and scipy.

    erb_centers(rate)      band centers one ERB apart (Glasberg and Moore), 50 Hz up to 16 kHz
    band_db(x, rate)       power per ERB band, in dB
    envelope_db(x, rate)   loudness every 10 ms, in dB
    pitch_hz(x, rate)      the pitch (YIN), or None for unpitched sound
    clicks(x, rate)        times of clicks: the second difference far above its 50 ms surroundings
    spikes(x, rate)        times of bursts: a 1 ms peak far above its +/-30 ms surroundings
"""
import numpy as np
from scipy import ndimage
from scipy import signal as sps

from audio import mono

TINY = 1e-30


def erb_number(hz):
    return 21.4 * np.log10(1 + 0.00437 * np.asarray(hz, dtype=np.float64))


def erb_hz(number):
    return (10 ** (np.asarray(number, dtype=np.float64) / 21.4) - 1) / 0.00437


def erb_centers(rate, lo=50.0, hi=16000.0):
    hi = min(hi, 0.45 * rate)
    return np.clip(erb_hz(np.arange(erb_number(lo), erb_number(hi) + 1e-9, 1.0)), lo, hi)  # round trip stays in range


def band_db(x, rate, lo=50.0, hi=16000.0):
    x = mono(x)
    nper = min(8192, len(x))
    hz, psd = sps.welch(x, rate, window='hann', nperseg=nper)
    df = hz[1] - hz[0]
    centers = erb_centers(rate, lo, hi)
    edges = erb_hz(np.stack([erb_number(centers) - 0.5, erb_number(centers) + 0.5], axis=1))
    power = np.array([psd[(hz >= a) & (hz < b)].sum() * df for a, b in edges])
    return centers, 10 * np.log10(power + TINY)


def envelope_db(x, rate, frame_s=0.01):
    x = mono(x)
    n = max(1, int(frame_s * rate))
    frames = len(x) // n
    rms = np.sqrt(np.mean(x[:frames * n].reshape(frames, n) ** 2, axis=1))
    return 20 * np.log10(rms + 1e-12)


def _yin(frame, tau_min, tau_max, threshold):
    w = len(frame) - tau_max
    cs = np.concatenate([[0.0], np.cumsum(frame * frame)])
    taus = np.arange(tau_max + 1)
    n = 1 << int(np.ceil(np.log2(len(frame) + w)))
    r = np.fft.irfft(np.fft.rfft(frame, n) * np.conj(np.fft.rfft(frame[:w], n)), n)[:tau_max + 1]
    d = cs[w] + (cs[taus + w] - cs[taus]) - 2 * r
    d[0] = 0
    running = np.cumsum(d[1:])
    cmnd = np.ones_like(d)
    cmnd[1:] = d[1:] * taus[1:] / np.maximum(running, TINY)
    below = np.nonzero(cmnd[tau_min:tau_max] < threshold)[0]
    if not len(below):
        return None
    t = tau_min + below[0]
    while t + 1 < tau_max and cmnd[t + 1] < cmnd[t]:
        t += 1
    a, b, c = d[t - 1], d[t], d[t + 1]
    shift = 0.5 * (a - c) / (a - 2 * b + c) if (a - 2 * b + c) > 0 else 0.0
    return t + shift


def pitch_hz(x, rate, fmin=40.0, fmax=2000.0, threshold=0.15):
    x = mono(x)
    tau_min, tau_max = max(2, int(rate / fmax)), int(np.ceil(rate / fmin))
    size = 2 * tau_max
    hop = tau_max
    found, frames = [], 0
    for start in range(0, len(x) - size - tau_max, hop):
        frame = x[start:start + size + tau_max]
        frames += 1
        if np.sqrt(np.mean(frame ** 2)) < 1e-4:
            continue
        tau = _yin(frame, tau_min, tau_max, threshold)
        if tau is not None:
            found.append(rate / tau)
    if not frames or len(found) < frames / 2:
        return None
    return float(np.median(found))


def _surroundings(values, block, around):
    """Each sample's surroundings: the median of the block medians within `around` blocks of its own."""
    blocks = len(values) // block
    if blocks == 0:
        return np.full(len(values), np.median(values) if len(values) else 0.0)
    med = np.median(values[:blocks * block].reshape(blocks, block), axis=1)
    padded = np.pad(med, around, mode='edge')
    windows = np.lib.stride_tricks.sliding_window_view(padded, 2 * around + 1)
    local = np.median(windows, axis=1)
    per = np.repeat(local, block)
    return np.concatenate([per, np.full(len(values) - len(per), local[-1])])


def _merge(times, gap):
    out = []
    for t in times:
        if not out or t - out[-1] > gap:
            out.append(float(t))
    return out


def clicks(x, rate, above_db=30.0, floor_dbfs=-46.0, merge_s=0.005):
    x = mono(x)
    if len(x) < 3:
        return []
    d2 = np.zeros(len(x))
    d2[2:] = np.abs(x[2:] - 2 * x[1:-1] + x[:-2])
    block = max(1, int(0.01 * rate))
    around = _surroundings(d2, block, 2)
    level = ndimage.maximum_filter1d(np.abs(x), 2 * int(0.001 * rate) + 1, mode='nearest')  # the +/-1 ms peak
    hit = (d2 > np.maximum(around, 1e-9) * 10 ** (above_db / 20)) & (level > 10 ** (floor_dbfs / 20))
    return _merge(np.nonzero(hit)[0] / rate, merge_s)


def spikes(x, rate, above_db=20.0, around_s=0.03):
    x = mono(x)
    block = max(1, int(0.001 * rate))
    blocks = len(x) // block
    if blocks < 3:
        return []
    peaks = np.abs(x[:blocks * block]).reshape(blocks, block)
    top = peaks.max(axis=1)
    k = max(1, int(around_s / 0.001))
    padded = np.pad(top, k, mode='edge')
    windows = np.lib.stride_tricks.sliding_window_view(padded, 2 * k + 1)
    local = np.median(windows, axis=1)
    hit = np.nonzero(top > np.maximum(local, 1e-9) * 10 ** (above_db / 20))[0]
    times = [(b * block + int(np.argmax(peaks[b]))) / rate for b in hit]
    return _merge(times, 0.002)
