# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
import json
import os
import subprocess
import sys
import tempfile
import unittest

from census import census

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRESETS = [
    {'name': 'Pad', 'features': ['chorus', 'lfo-sync', 'filter']},
    {'name': 'Bass', 'features': ['filter', 'glide']},
    {'name': 'Lead', 'features': ['glide', 'chorus', 'filter']},
    {'name': 'Keys', 'features': ['chorus']},
]


class CensusTest(unittest.TestCase):
    def test_census_orders_by_count_then_name(self):
        self.assertEqual(census(PRESETS, set()), [
            ('chorus', 3, ['Pad', 'Lead', 'Keys']), ('filter', 3, ['Pad', 'Bass', 'Lead']),
            ('glide', 2, ['Bass', 'Lead']), ('lfo-sync', 1, ['Pad'])])

    def test_census_leaves_out_what_we_have(self):
        self.assertEqual([f for f, _, _ in census(PRESETS, {'filter', 'chorus'})], ['glide', 'lfo-sync'])

    def test_census_command_writes_the_table(self):
        d = tempfile.mkdtemp(suffix=' with space')
        with open(os.path.join(d, 'presets.json'), 'w') as f:
            json.dump(PRESETS, f)
        with open(os.path.join(d, 'have.txt'), 'w') as f:
            f.write('filter\n\n')
        out = os.path.join(d, 'census.md')
        r = subprocess.run([sys.executable, '-I', '-B', os.path.join(HERE, 'census.py'), os.path.join(d, 'presets.json'),
                            '--have', os.path.join(d, 'have.txt'), '--out', out], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stderr)
        text = open(out).read()
        self.assertIn('| chorus | 3 | Pad, Lead, Keys |', text)
        self.assertTrue(text.rstrip().endswith('Build in this order.'))


if __name__ == '__main__':
    unittest.main()
