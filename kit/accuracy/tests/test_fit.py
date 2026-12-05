# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
import json
import os
import subprocess
import sys
import tempfile
import unittest

import numpy as np
from scipy import signal as sps

import fit
import measures
from audio import write_wav
from tests import signals

R = 48000
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def peak_sos(hz, gain_db, q, rate=R):
    """The cookbook peaking EQ, as one second-order section."""
    a = 10 ** (gain_db / 40)
    w = 2 * np.pi * hz / rate
    alpha = np.sin(w) / (2 * q)
    b = np.array([1 + alpha * a, -2 * np.cos(w), 1 - alpha * a])
    den = np.array([1 + alpha / a, -2 * np.cos(w), 1 - alpha / a])
    return np.concatenate([b / den[0], den / den[0]])


def response_db(sos, hz, rate=R):
    _, h = sps.sosfreqz(np.atleast_2d(sos), worN=np.asarray(hz), fs=rate)
    return 20 * np.log10(np.abs(h))


class FitTest(unittest.TestCase):
    def test_measure_response_of_a_known_filter(self):
        sos = sps.butter(2, 1000, fs=R, output='sos')
        x = signals.noise(4.0, seed=11)
        hz, db = fit.measure_response(x, sps.sosfilt(sos, x), R)
        low = hz < 10000
        self.assertTrue(np.all(np.abs(db - response_db(sos, hz))[low] < 0.5))

    def test_fit_filter_recovers_a_lowpass_and_a_peak(self):
        target = np.vstack([sps.butter(2, 2000, fs=R, output='sos'), peak_sos(500, 6, 1.0)])
        hz = measures.erb_centers(R)
        result = fit.fit_filter(hz, response_db(target, hz), R, sections=2)
        self.assertLess(result['rms_db'], 0.3)
        self.assertLess(result['max_db'], 1.0)
        self.assertEqual(len(result['sos']), 2)

    def test_fit_filter_is_stable(self):
        hz = measures.erb_centers(R)
        target = response_db(np.vstack([sps.butter(2, 300, btype='high', fs=R, output='sos'), peak_sos(3000, -9, 2)]), hz)
        for s in fit.fit_filter(hz, target, R, sections=2)['sos']:
            self.assertTrue(np.all(np.abs(np.roots([1.0, s[4], s[5]])) < 1))

    def test_fit_curve_power_law(self):
        xs = np.linspace(0.05, 1, 40)
        ys = 2 * xs ** 1.5 + 0.1 + np.random.default_rng(3).normal(0, 0.001, xs.size)
        result = fit.fit_curve(xs, ys, 'power')
        for got, want in zip(result['params'], [2, 1.5, 0.1]):
            self.assertAlmostEqual(got, want, delta=0.02 * want)
        self.assertLess(result['rms'], 0.002)

    def test_fit_curve_unknown_model_raises(self):
        with self.assertRaisesRegex(ValueError, 'power, exp or poly3'):
            fit.fit_curve([0, 1, 2], [0, 1, 2], 'spline')

    def test_cli_prints_the_error_line(self):
        sos = sps.butter(2, 1500, fs=R, output='sos')
        x = signals.noise(3.0, seed=4)
        with tempfile.TemporaryDirectory() as d:
            write_wav(os.path.join(d, 'noise.wav'), R, x)
            write_wav(os.path.join(d, 'through.wav'), R, sps.sosfilt(sos, x))
            out = os.path.join(d, 'filter.json')
            run = subprocess.run([sys.executable, '-I', os.path.join(HERE, 'fit.py'), 'response',
                                  os.path.join(d, 'noise.wav'), os.path.join(d, 'through.wav'), '--sections', '1',
                                  '--json', out], capture_output=True, text=True)
            self.assertEqual(run.returncode, 0, run.stderr)
            self.assertRegex(run.stdout, r'fit: rms [\d.]+ dB, worst [\d.]+ dB at \d+ Hz')
            with open(out) as f:
                self.assertEqual(len(json.load(f)['sos']), 1)
            points = os.path.join(d, 'points.json')
            with open(points, 'w') as f:
                json.dump([[i / 10, 3 * (i / 10) ** 2] for i in range(1, 11)], f)
            run = subprocess.run([sys.executable, '-I', os.path.join(HERE, 'fit.py'), 'curve', points, '--model', 'power'],
                                 capture_output=True, text=True)
            self.assertEqual(run.returncode, 0, run.stderr)
            self.assertRegex(run.stdout, r'fit: rms [\d.e-]+, worst [\d.e-]+ at [\d.]+')


if __name__ == '__main__':
    unittest.main()
