# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
import os
import tempfile
import unittest

import numpy as np

import audio
from tests import signals


class AudioTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()

    def path(self, name):
        return os.path.join(self.dir, name)

    def test_reads_pcm16_pcm24_float32_alike(self):
        x = signals.sine(440, 0.1, amp=0.7)
        signals.write_pcm(self.path('a16.wav'), 48000, x, 16)
        signals.write_pcm(self.path('a24.wav'), 48000, x, 24)
        audio.write_wav(self.path('af.wav'), 48000, x)
        reads = [audio.read_wav(self.path(n)) for n in ('a16.wav', 'a24.wav', 'af.wav')]
        for rate, y in reads:
            self.assertEqual(rate, 48000)
            self.assertEqual(y.shape, (len(x), 1))
            self.assertLess(np.max(np.abs(y[:, 0] - x)), 1.5 / 32768)

    def test_reads_stereo_and_mixes_to_mono(self):
        x = np.stack([signals.sine(100, 0.05), np.zeros(2400)], axis=1)
        audio.write_wav(self.path('s.wav'), 44100, x)
        rate, y = audio.read_wav(self.path('s.wav'))
        self.assertEqual((rate, y.shape), (44100, (2400, 2)))
        self.assertTrue(np.allclose(audio.mono(y), x[:, 0] / 2, atol=1e-7))

    def test_refuses_what_it_cannot_read(self):
        with open(self.path('bad.wav'), 'wb') as f:
            f.write(b'not a wave file at all')
        with self.assertRaisesRegex(ValueError, 'bad.wav'):
            audio.read_wav(self.path('bad.wav'))

    def test_align_finds_a_delay(self):
        x = signals.noise(0.5, seed=3)
        lag = int(0.037 * 48000)
        y = np.concatenate([np.zeros(lag), x])[:len(x)]
        self.assertLessEqual(abs(audio.align(x, y, 48000) - lag), 1)

    def test_align_gives_none_for_unrelated_noise(self):
        self.assertIsNone(audio.align(signals.noise(0.5, seed=4), signals.noise(0.5, seed=5), 48000))


if __name__ == '__main__':
    unittest.main()
