# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
import unittest

import numpy as np
from scipy import signal as sps

from compare import compare
from tests import signals

R = 48000


def delayed(x, seconds):
    n = int(seconds * R)
    return np.concatenate([np.zeros(n), x])[:len(x)]


class CompareTest(unittest.TestCase):
    def setUp(self):
        self.ref = signals.tone()

    def failing(self, test):
        r = compare(self.ref, test, R)
        self.assertFalse(r['passed'])
        return ' '.join(r['failures']).lower(), r

    def test_identical_passes(self):
        r = compare(self.ref, self.ref.copy(), R)
        self.assertTrue(r['passed'], r['failures'])
        self.assertAlmostEqual(r['level_db'], 0, places=6)
        self.assertAlmostEqual(r['pitch_cents'], 0, places=3)

    def test_delayed_passes(self):
        r = compare(self.ref, delayed(self.ref, 0.025), R)
        self.assertTrue(r['passed'], r['failures'])
        self.assertEqual(r['aligned_lag'], int(0.025 * R))

    def test_quieter_fails_on_level(self):
        text, r = self.failing(self.ref * 10 ** (-2 / 20))
        self.assertIn('level', text)
        self.assertAlmostEqual(r['level_db'], -2, places=3)

    def test_darker_fails_on_spectrum_and_names_the_band(self):
        darker = sps.sosfilt(sps.butter(2, 2000, fs=R, output='sos'), self.ref)
        text, r = self.failing(darker)
        self.assertIn('spectrum', text)
        self.assertGreater(r['worst_bands'][0][0], 2000)

    def test_faster_decay_fails_on_envelope(self):
        text, _ = self.failing(signals.tone(tau=0.15))
        self.assertIn('envelope', text)

    def test_detuned_fails_on_pitch(self):
        text, r = self.failing(signals.tone(hz=220 * 2 ** (10 / 1200)))
        self.assertIn('pitch', text)
        self.assertAlmostEqual(r['pitch_cents'], 10, delta=1)

    def test_extra_click_fails(self):
        clicked = self.ref.copy()
        clicked[int(0.7 * R)] += 0.6  # one bad sample, as a buffer glitch leaves
        text, r = self.failing(clicked)
        self.assertIn('click', text)
        self.assertEqual(r['extra_clicks'], 1)

    def test_silent_reference_is_reported(self):
        r = compare(np.zeros(R), self.ref[:R], R)
        self.assertEqual(r['failures'], ['The reference is silent.'])
        self.assertFalse(r['passed'])

    def test_offset_past_window_is_reported(self):
        text, r = self.failing(delayed(self.ref, 0.3))
        self.assertIn('could not be lined up', text)
        self.assertIsNone(r['aligned_lag'])

    def test_unpitched_leaves_pitch_out(self):
        n = signals.noise(1.0, seed=11)
        r = compare(n, n.copy(), R)
        self.assertIsNone(r['pitch_cents'])
        self.assertTrue(r['passed'], r['failures'])

    def test_short_identical_bursts_line_up_and_pass(self):
        for ms in (12, 30, 60):
            n = int(ms / 1000 * R)
            burst = np.hanning(n) * np.sin(2 * np.pi * 440 * np.arange(n) / R)
            r = compare(burst, burst, R)
            self.assertTrue(r['passed'], (ms, r['failures']))
            self.assertEqual(r['aligned_lag'], 0, ms)

    def test_too_short_reference_is_reported(self):
        n = int(0.005 * R)
        burst = np.hanning(n) * np.sin(2 * np.pi * 440 * np.arange(n) / R)
        self.assertEqual(compare(burst, burst, R)['failures'], ['The reference is too short to compare (under 10 ms).'])

    def test_content_only_in_ours_fails_the_spectrum(self):
        ref = signals.sine(440, 1.5)
        alias = ref + 10 ** (-35 / 20) * signals.sine(13000, 1.5)
        r = compare(ref, alias, R)
        self.assertFalse(r['passed'])
        self.assertIn('spectrum', ' '.join(r['failures']).lower())
        self.assertTrue(any(abs(h - 13000) < 1500 for h, _ in r['worst_bands']), r['worst_bands'])


if __name__ == '__main__':
    unittest.main()
