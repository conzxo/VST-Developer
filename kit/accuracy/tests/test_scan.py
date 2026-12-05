# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
import json
import os
import subprocess
import sys
import tempfile
import unittest

import numpy as np

import audio
import scan
from tests import signals

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def run(*args):
    return subprocess.run([sys.executable, '-I', '-B', os.path.join(HERE, 'scan.py'), *args],
                          capture_output=True, text=True)


class ScanTest(unittest.TestCase):
    def setUp(self):
        self.dir = os.path.join(tempfile.mkdtemp(), 'renders with space')
        os.makedirs(self.dir)
        clean = signals.sine(200, 2.0, amp=0.3)
        clicked = clean.copy()
        clicked[60000] += 0.5
        audio.write_wav(os.path.join(self.dir, 'a-clean.wav'), 48000, clean)
        audio.write_wav(os.path.join(self.dir, 'b-clicked.wav'), 48000, clicked)
        audio.write_wav(os.path.join(self.dir, 'c-clean.wav'), 48000, clean)

    def test_scan_finds_the_render_with_a_click_and_ranks_it_first(self):
        out = os.path.join(self.dir, '..', 'scan.tsv')
        r = run(self.dir, '--out', out)
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn('1 of 3 renders have clicks, spikes or bad samples.', r.stdout)
        rows = [line.split('\t') for line in open(out).read().strip().split('\n')]
        self.assertEqual(rows[0][:5], ['file', 'peak_dbfs', 'clicks', 'spikes', 'first_hit_s'])
        self.assertEqual(rows[1][0], 'b-clicked.wav')
        self.assertAlmostEqual(float(rows[1][4]), 1.25, delta=0.002)

    def test_scan_ignores_note_starts(self):
        x = np.zeros(96000)
        x[48000:] = signals.sine(200, 1.0, amp=0.5, phase=np.pi / 2)  # a hard attack at 1.0 s
        path = os.path.join(self.dir, 'note.wav')
        audio.write_wav(path, 48000, x)
        self.assertGreater(scan.scan_file(path, [])['hits'], 0)
        self.assertEqual(scan.scan_file(path, [1.0])['hits'], 0)

    def test_scan_fail_flag_exits_1(self):
        self.assertEqual(run(self.dir, '--fail', '--out', os.path.join(self.dir, '..', 's.tsv')).returncode, 1)

    def test_scan_reads_note_times_per_file(self):
        with open(os.path.join(self.dir, '..', 'notes.json'), 'w') as f:
            json.dump({'b-clicked': [1.25]}, f)
        r = run(self.dir, '--notes', os.path.join(self.dir, '..', 'notes.json'), '--out', os.path.join(self.dir, '..', 't.tsv'))
        self.assertIn('0 of 3 renders have clicks, spikes or bad samples.', r.stdout)

    def test_scan_counts_bad_samples_and_silence(self):
        broken = signals.sine(200, 1.0, amp=0.3)
        broken[30000] = np.nan
        audio.write_wav(os.path.join(self.dir, 'd-nan.wav'), 48000, broken)
        audio.write_wav(os.path.join(self.dir, 'e-silent.wav'), 48000, np.zeros(48000))
        self.assertGreater(scan.scan_file(os.path.join(self.dir, 'd-nan.wav'), [])['hits'], 0)
        self.assertGreater(scan.scan_file(os.path.join(self.dir, 'e-silent.wav'), [])['hits'], 0)
        out = os.path.join(self.dir, '..', 'bad.tsv')
        r = run(self.dir, '--out', out, '--fail')
        self.assertEqual(r.returncode, 1)
        self.assertIn('3 of 5 renders have clicks, spikes or bad samples.', r.stdout)
        rows = {row[0]: row for row in (line.split('\t') for line in open(out).read().strip().split('\n'))}
        self.assertEqual(rows['file'][5], 'faults')
        self.assertIn('not a number', rows['d-nan.wav'][5])
        self.assertIn('silent', rows['e-silent.wav'][5])


if __name__ == '__main__':
    unittest.main()
