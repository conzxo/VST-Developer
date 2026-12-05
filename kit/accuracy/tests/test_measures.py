# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
import unittest

import numpy as np
from scipy import signal as sps

import measures
from tests import signals


class MeasuresTest(unittest.TestCase):
    def test_erb_centers_are_one_erb_apart(self):
        c = measures.erb_centers(48000)
        steps = np.diff(measures.erb_number(c))
        self.assertTrue(np.all(np.abs(steps - 1) < 0.01))
        self.assertGreaterEqual(c[0], 50)
        self.assertLessEqual(c[-1], 16000)

    def test_band_db_sees_a_lowpass(self):
        x = signals.noise(4.0, seed=6)
        y = sps.sosfilt(sps.butter(2, 1000, fs=48000, output='sos'), x)
        hz, a = measures.band_db(x, 48000)
        _, b = measures.band_db(y, 48000)
        self.assertTrue(np.all((a - b)[hz > 4000] >= 20))
        self.assertTrue(np.all(np.abs(a - b)[hz < 300] <= 1))

    def test_envelope_db_follows_a_decay(self):
        env = measures.envelope_db(signals.decaying(tau=0.1), 48000)
        self.assertAlmostEqual(env[50] - env[10], -20 * np.log10(np.e) * 0.4 / 0.1, delta=1.0)

    def test_pitch_of_a_sine_within_a_cent(self):
        hz = measures.pitch_hz(signals.sine(220, 1.0), 48000)
        self.assertLess(abs(1200 * np.log2(hz / 220)), 1)

    def test_pitch_of_noise_is_none(self):
        self.assertIsNone(measures.pitch_hz(signals.noise(1.0, seed=7), 48000))

    def test_clicks_finds_one_inserted_step(self):
        x = signals.sine(200, 2.0, amp=0.3)
        x[48000:] += 0.2
        hits = measures.clicks(x, 48000)
        self.assertEqual(len(hits), 1)
        self.assertLess(abs(hits[0] - 1.0), 0.002)

    def test_clicks_ignores_a_clean_sine(self):
        self.assertEqual(measures.clicks(signals.sine(200, 2.0, amp=0.3), 48000), [])

    def test_spikes_finds_a_burst(self):
        x = signals.noise(2.0, amp=0.01, seed=9)
        x[72000:72048] += 0.8 * np.hanning(48)
        hits = measures.spikes(x, 48000)
        self.assertEqual(len(hits), 1)
        self.assertLess(abs(hits[0] - 1.5), 0.002)

    def test_clicks_on_a_long_render_is_quick(self):
        import time
        x = signals.sine(200, 60.0, amp=0.3)
        start = time.process_time()
        self.assertEqual(measures.clicks(x, 48000), [])
        self.assertLess(time.process_time() - start, 4.0)


if __name__ == '__main__':
    unittest.main()
