# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
import json
import os
import struct
import subprocess
import sys
import tempfile
import unittest

import audio
import ab
from tests import signals

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AB = os.path.join(HERE, 'ab.py')


def run(*args):
    return subprocess.run([sys.executable, '-I', '-B', AB, *args], capture_output=True, text=True)


def note_ons(path):
    """(tick, key, velocity) of every note-on in a type-0 MIDI file, and its ticks per quarter."""
    data = open(path, 'rb').read()
    division = struct.unpack('>H', data[12:14])[0]
    i = data.index(b'MTrk') + 8
    tick, out, status = 0, [], 0
    while i < len(data):
        delta = 0
        while True:
            b = data[i]
            i += 1
            delta = (delta << 7) | (b & 0x7F)
            if b < 0x80:
                break
        tick += delta
        if data[i] == 0xFF:
            n = data[i + 2]
            i += 3 + n
            continue
        status = data[i]
        if status & 0xF0 == 0x90 and data[i + 2] > 0:
            out.append((tick, data[i + 1], data[i + 2]))
        i += 3
    return division, out


class AbTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp(suffix=' with space')

    def case(self, name='pluck', ours=None):
        d = os.path.join(self.dir, 'cases', name)
        os.makedirs(d)
        with open(os.path.join(d, 'case.json'), 'w') as f:
            json.dump({'notes': 'C3:100:0:1,E3:90:0.5:1', 'tail': 1.0, 'bpm': 120}, f)
        x = signals.tone()
        audio.write_wav(os.path.join(d, 'reference.wav'), 48000, x)
        audio.write_wav(os.path.join(d, 'ours.wav'), 48000, x if ours is None else ours)
        return d

    def test_ab_runs_a_case_folder(self):
        self.case()
        out = os.path.join(self.dir, 'reports')
        r = run(os.path.join(self.dir, 'cases'), '--out', out)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        report = json.load(open(os.path.join(out, 'pluck', 'report.json')))
        self.assertTrue(report['passed'])
        summary = open(os.path.join(out, 'summary.md')).read()
        self.assertIn('| pluck |', summary)

    def test_ab_exits_1_when_a_case_fails(self):
        self.case(ours=signals.tone() * 0.5)
        r = run(os.path.join(self.dir, 'cases'), '--out', os.path.join(self.dir, 'reports'))
        self.assertEqual(r.returncode, 1)
        self.assertIn('level', r.stdout.lower())

    def test_ab_midi_writes_the_notes(self):
        d = self.case()
        r = run('--midi', d)
        self.assertEqual(r.returncode, 0, r.stderr)
        division, ons = note_ons(os.path.join(d, 'notes.mid'))
        self.assertEqual([(t * 60 / 120 / division, k, v) for t, k, v in ons], [(0.0, 48, 100), (0.5, 52, 90)])

    def test_refuses_different_rates(self):
        a, b = os.path.join(self.dir, 'a.wav'), os.path.join(self.dir, 'b.wav')
        audio.write_wav(a, 44100, signals.tone(rate=44100))
        audio.write_wav(b, 48000, signals.tone())
        r = run('--compare', a, b)
        self.assertEqual(r.returncode, 2)
        self.assertIn('44100 Hz', r.stdout + r.stderr)
        self.assertIn('48000 Hz', r.stdout + r.stderr)

    def test_parse_notes_reads_names_and_numbers(self):
        self.assertEqual(ab.parse_notes('C4:100:0:1, 61:80:0.5:0.25'), [(60, 100, 0.0, 1.0), (61, 80, 0.5, 0.25)])
        self.assertEqual(ab.parse_notes('F#2:1:0:1')[0][0], 42)

    def test_a_render_that_writes_nothing_never_compares_the_old_file(self):
        d = self.case()
        r = ab.run_case(d, os.path.join(self.dir, 'out'), render=f'"{sys.executable}" -c pass')
        self.assertFalse(r['passed'])
        self.assertIn('No ours.wav', ' '.join(r['failures']))


if __name__ == '__main__':
    unittest.main()
