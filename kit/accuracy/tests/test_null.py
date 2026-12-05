# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
import os
import subprocess
import sys
import tempfile
import unittest

import numpy as np

import audio
import null
from tests import signals

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def run(*args):
    return subprocess.run([sys.executable, '-I', '-B', os.path.join(HERE, 'null.py'), *args],
                          capture_output=True, text=True)


class NullTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp(suffix=' with space')
        self.x = signals.tone().astype(np.float32).astype(np.float64)

    def write(self, name, x):
        path = os.path.join(self.dir, name)
        audio.write_wav(path, 48000, x)
        return path

    def test_null_same_samples_bit_identical(self):
        a, b = self.write('a.wav', self.x), self.write('b.wav', self.x.copy())
        r = run(a, b)
        self.assertEqual(r.returncode, 0)
        self.assertIn('bit-identical', r.stdout)
        y = self.x.copy()
        y[1000] = np.nextafter(np.float32(y[1000]), np.float32(1))
        r = run(a, self.write('c.wav', y))
        self.assertEqual(r.returncode, 1)
        self.assertIn('differs', r.stdout)

    def test_null_reports_residual_db(self):
        rms = np.sqrt(np.mean(self.x ** 2))
        y = self.x + 1e-3 * rms * signals.noise(len(self.x) / 48000, amp=np.sqrt(3), seed=12)[:len(self.x)]
        r = run(self.write('a.wav', self.x), self.write('d.wav', y))
        db = float(r.stdout.split('residual ')[1].split(' dB')[0])
        self.assertAlmostEqual(db, -60, delta=1)

    def test_sample_hash_depends_on_rate(self):
        self.assertNotEqual(null.sample_hash(44100, self.x), null.sample_hash(48000, self.x))


if __name__ == '__main__':
    unittest.main()
