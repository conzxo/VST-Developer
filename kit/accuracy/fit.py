# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Fitting: a filter measured from noise played through the original, fitted as a cascade of biquads; and a knob law,
or any curve, fitted to measured points.

    python3 -I fit.py response NOISE.wav THROUGH.wav [--sections N] [--json OUT]
    python3 -I fit.py curve POINTS.json --model power|exp|poly3

POINTS.json is [[x, y], ...]. Both print the error: rms, the worst, and where.
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # python3 -I leaves the script's own folder out

import numpy as np  # noqa: E402
from scipy import optimize, signal  # noqa: E402

from audio import align, mono, read_wav  # noqa: E402
from measures import erb_centers, erb_hz, erb_number  # noqa: E402

MODELS = ('power', 'exp', 'poly3')
MAX_RADIUS = 0.9999
MAX_EVALS = 600  # per starting point: a start heading nowhere stops early
START_RADII = (0.8, 0.95, 0.995)
CLOSE_ENOUGH_DB = 0.01  # rms


def measure_response(noise_in, through_out, rate):
    """The filter's gain per ERB band, in dB: H1 (cross spectrum over input spectrum), its power averaged per band."""
    x, y = mono(noise_in), mono(through_out)
    lag = align(x, y, rate) or 0
    if lag > 0:
        y = y[lag:]
    elif lag < 0:
        x = x[-lag:]
    n = min(len(x), len(y))
    x, y = x[:n], y[:n]
    seg = min(8192, n)
    f, pxx = signal.welch(x, rate, window='hann', nperseg=seg)
    _, pxy = signal.csd(x, y, rate, window='hann', nperseg=seg)
    power = np.abs(pxy / np.maximum(pxx, 1e-30)) ** 2
    hz = erb_centers(rate)
    db = np.empty(len(hz))
    for i, c in enumerate(hz):
        lo, hi = erb_hz(erb_number(c) - 0.5), erb_hz(erb_number(c) + 0.5)
        band = (f >= lo) & (f < hi)
        if not band.any():
            band = np.abs(f - c) == np.min(np.abs(f - c))
        db[i] = 10 * np.log10(max(np.mean(power[band]), 1e-30))
    return hz, db


def _sections(p):
    """Parameters to sos rows: each section is b0, b1, b2, then its poles as a radius in (0, 1) and an angle."""
    rows = []
    for b0, b1, b2, r, t in p.reshape(-1, 5):
        radius = MAX_RADIUS * _sigmoid(r)
        angle = np.pi * _sigmoid(t)
        rows.append([b0, b1, b2, 1.0, -2 * radius * np.cos(angle), radius * radius])
    return np.array(rows)


def _db(sos, w):
    z = np.exp(-1j * w)
    h = np.ones_like(z)
    for b0, b1, b2, _, a1, a2 in sos:
        h *= (b0 + b1 * z + b2 * z * z) / (1 + a1 * z + a2 * z * z)
    return 20 * np.log10(np.abs(h) + 1e-12)


def _sigmoid(v):
    return 0.5 * (1 + np.tanh(0.5 * v))  # the logistic curve, without exp overflowing far out


def _logit(v):
    return np.log(v / (1 - v))


def _fit(start, w, target):
    return optimize.least_squares(lambda p: _db(_sections(p), w) - target, start, method='lm', max_nfev=MAX_EVALS)


def fit_filter(hz, db, rate, sections=2):
    """A cascade of stable biquads whose gain best matches db at hz (least squares on the dB error).

    Greedy, then together: each section in turn is fitted to what the ones before it left, from poles started at the
    response's peaks and dips and spread across the range; then all the sections are refined at once."""
    hz, db = np.asarray(hz, float), np.asarray(db, float)
    w = 2 * np.pi * hz / rate
    turns = np.nonzero(np.diff(np.sign(np.diff(db))) != 0)[0] + 1  # every local peak and dip
    candidates = sorted({float(hz[np.argmax(db)]), *hz[turns].tolist(), *np.geomspace(hz[0], hz[-1], 8).tolist()})
    params = np.empty(0)
    for _ in range(sections):
        left = db - _db(_sections(params), w) if params.size else db
        gain = 10 ** (np.median(left) / 20)
        best = None
        for f in candidates:
            for radius in START_RADII:
                a1, a2 = -2 * radius * np.cos(2 * np.pi * f / rate), radius * radius
                res = _fit(np.array([gain, gain * a1, gain * a2, _logit(radius / MAX_RADIUS), _logit(2 * f / rate)]),
                           w, left)
                if best is None or res.cost < best.cost:
                    best = res
            if 2 * best.cost / len(db) < CLOSE_ENOUGH_DB ** 2:
                break  # no later start can do meaningfully better
        params = np.concatenate([params, best.x])
    params = _fit(params, w, db).x
    sos = _sections(params)
    err = np.abs(_db(sos, w) - db)
    i = int(np.argmax(err))
    return {'sos': sos.tolist(), 'rms_db': float(np.sqrt(np.mean(err ** 2))), 'max_db': float(err[i]),
            'max_at_hz': float(hz[i])}


def fit_curve(xs, ys, model):
    """power: a * x**b + c; exp: a * exp(b * x) + c; poly3: a cubic. Params in that order (poly3: highest first)."""
    if model not in MODELS:
        raise ValueError(f'The model is power, exp or poly3, not {model}.')
    xs, ys = np.asarray(xs, float), np.asarray(ys, float)
    if model == 'poly3':
        params = np.polyfit(xs, ys, 3)
        pred = np.polyval(params, xs)
    else:
        if model == 'power':
            f = lambda x, a, b, c: a * np.power(x, b) + c  # noqa: E731
            # A law through x = 0 needs a positive exponent; elsewhere any exponent goes.
            bounds = ([-np.inf, 1e-6, -np.inf], np.inf) if xs.min() <= 0 else (-np.inf, np.inf)
        else:
            f = lambda x, a, b, c: a * np.exp(b * x) + c  # noqa: E731
            bounds = (-np.inf, np.inf)
        params, _ = optimize.curve_fit(f, xs, ys, p0=[1.0, 1.0, 0.0], bounds=bounds, maxfev=20000)
        pred = f(xs, *params)
    err = np.abs(pred - ys)
    i = int(np.argmax(err))
    return {'model': model, 'params': [float(p) for p in params], 'rms': float(np.sqrt(np.mean(err ** 2))),
            'max': float(err[i]), 'max_at': float(xs[i])}


def main(argv=None):
    p = argparse.ArgumentParser(description='Fit a filter or a curve.')
    sub = p.add_subparsers(dest='cmd', required=True)
    r = sub.add_parser('response')
    r.add_argument('noise')
    r.add_argument('through')
    r.add_argument('--sections', type=int, default=2)
    r.add_argument('--json')
    c = sub.add_parser('curve')
    c.add_argument('points')
    c.add_argument('--model', required=True, choices=MODELS)
    args = p.parse_args(argv)
    if args.cmd == 'response':
        (ra, a), (rb, b) = read_wav(args.noise), read_wav(args.through)
        if ra != rb:
            print(f'The two files are at different sample rates ({ra} Hz and {rb} Hz).')
            return 2
        hz, db = measure_response(a, b, ra)
        result = fit_filter(hz, db, ra, sections=args.sections)
        print(f"fit: rms {result['rms_db']:.2f} dB, worst {result['max_db']:.2f} dB at {result['max_at_hz']:.0f} Hz")
        if args.json:
            with open(args.json, 'w') as f:
                json.dump({'rate': ra, 'hz': hz.tolist(), 'db': db.tolist(), **result}, f, indent=2)
        return 0
    with open(args.points) as f:
        points = np.asarray(json.load(f), float)
    result = fit_curve(points[:, 0], points[:, 1], args.model)
    print(f"{result['model']}: params {', '.join(f'{v:.6g}' for v in result['params'])}")
    print(f"fit: rms {result['rms']:.4g}, worst {result['max']:.4g} at {result['max_at']:.4g}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
