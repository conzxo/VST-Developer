# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Compares our render with the original's, played the same way: level, spectrum per ERB band, envelope, pitch in
cents and clicks. Each check names what's off (the worst bands, the worst moments), so a failure points at a fix.

    compare(ref, test, rate, thresholds=None) -> report (a dict; report['passed'], report['failures'])
"""
import numpy as np

from audio import align, mono
from measures import band_db, clicks, envelope_db, pitch_hz

THRESHOLDS = {
    'level_db': 1.0,            # total energy within +/-1 dB
    'spectrum_rms_db': 1.5,     # band levels, after the level difference is taken out
    'spectrum_max_db': 6.0,     # and no band further off than this
    'spectrum_floor_db': 60.0,  # bands this far under the loudest are left out
    'envelope_rms_db': 2.0,     # loudness every 10 ms, after the level difference
    'envelope_floor_db': 50.0,  # moments this far under the loudest are left out
    'pitch_cents': 5.0,
    'extra_clicks': 0,          # clicks in ours beyond the original's
}

SILENT_DB = -120.0


MIN_SECONDS = 0.01  # one envelope frame: anything shorter has nothing to compare

def _db(power):
    return 10 * np.log10(max(power, 1e-30))


def compare(ref, test, rate, thresholds=None):
    th = dict(THRESHOLDS, **(thresholds or {}))
    a, b = mono(ref), mono(test)
    report = {'aligned_lag': None, 'level_db': None, 'spectrum_rms_db': None, 'spectrum_max_db': None,
              'worst_bands': [], 'envelope_rms_db': None, 'worst_moments': [], 'pitch_cents': None,
              'clicks_ref': None, 'clicks_test': None, 'extra_clicks': None, 'null_db': None,
              'failures': [], 'passed': False}
    if not len(a) or _db(np.mean(a * a)) < SILENT_DB:
        report['failures'] = ['The reference is silent.']
        return report
    if len(a) < MIN_SECONDS * rate:
        report['failures'] = [f'The reference is too short to compare (under {MIN_SECONDS * 1000:.0f} ms).']
        return report
    lag = align(a, b, rate)
    if lag is None:
        report['failures'] = ['The two files could not be lined up (more than 0.1 s apart, or not the same sound).']
        return report
    report['aligned_lag'] = lag
    b = b[lag:] if lag >= 0 else np.concatenate([np.zeros(-lag), b])
    n = min(len(a), len(b))
    a, b = a[:n], b[:n]

    level = _db(np.sum(b * b)) - _db(np.sum(a * a))
    report['level_db'] = level

    hz, ra = band_db(a, rate)
    _, rb = band_db(b, rate)
    # A band counts when either sound has something there: content only ours has (aliasing, hiss) is a difference too.
    floor = ra.max() - th['spectrum_floor_db']
    keep = (ra >= floor) | (rb - level >= floor)
    diff = (rb - ra - level)[keep]
    report['spectrum_rms_db'] = float(np.sqrt(np.mean(diff ** 2)))
    report['spectrum_max_db'] = float(np.max(np.abs(diff)))
    order = np.argsort(-np.abs(diff))[:5]
    report['worst_bands'] = [[round(float(hz[keep][i]), 1), round(float(diff[i]), 2)] for i in order]

    ea, eb = envelope_db(a, rate), envelope_db(b, rate)
    keep = ea >= ea.max() - th['envelope_floor_db']
    ediff = (eb - ea - level)[keep]
    report['envelope_rms_db'] = float(np.sqrt(np.mean(ediff ** 2)))
    times = np.nonzero(keep)[0] * 0.01
    order = np.argsort(-np.abs(ediff))[:5]
    report['worst_moments'] = [[round(float(times[i]), 3), round(float(ediff[i]), 2)] for i in order]

    pa, pb = pitch_hz(a, rate), pitch_hz(b, rate)
    if pa is not None and pb is not None:
        report['pitch_cents'] = float(1200 * np.log2(pb / pa))

    ca, cb = len(clicks(a, rate)), len(clicks(b, rate))
    report['clicks_ref'], report['clicks_test'], report['extra_clicks'] = ca, cb, max(0, cb - ca)

    scale = np.dot(a, b) / max(np.dot(b, b), 1e-30)
    report['null_db'] = _db(np.sum((a - scale * b) ** 2)) - _db(np.sum(a * a))

    f = report['failures']
    if abs(level) > th['level_db']:
        f.append(f"The level is {level:+.2f} dB off (allowed {th['level_db']} dB).")
    if report['spectrum_rms_db'] > th['spectrum_rms_db'] or report['spectrum_max_db'] > th['spectrum_max_db']:
        worst = ', '.join(f'{h:g} Hz {d:+.1f} dB' for h, d in report['worst_bands'][:3])
        f.append(f"The spectrum is off: rms {report['spectrum_rms_db']:.2f} dB, worst {report['spectrum_max_db']:.1f} dB "
                 f"(allowed {th['spectrum_rms_db']} and {th['spectrum_max_db']}); worst bands {worst}.")
    if report['envelope_rms_db'] > th['envelope_rms_db']:
        worst = ', '.join(f'{t:g} s {d:+.1f} dB' for t, d in report['worst_moments'][:3])
        f.append(f"The envelope is off: rms {report['envelope_rms_db']:.2f} dB (allowed {th['envelope_rms_db']}); "
                 f"worst moments {worst}.")
    if report['pitch_cents'] is not None and abs(report['pitch_cents']) > th['pitch_cents']:
        f.append(f"The pitch is {report['pitch_cents']:+.1f} cents off (allowed {th['pitch_cents']}).")
    if report['extra_clicks'] > th['extra_clicks']:
        f.append(f"Ours has {report['extra_clicks']} click(s) the original doesn't.")
    report['passed'] = not f
    return report
