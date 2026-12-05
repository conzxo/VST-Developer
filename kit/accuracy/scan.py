# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""The fault scan: every preset rendered the way the plugin plays it, one WAV each in a folder, scanned for clicks,
spikes and bad samples (not a number, infinite, or a silent render), worst first.

    python3 -I scan.py RENDERS [--notes notes.json] [--out scan.tsv] [--fail]

notes.json gives note times in seconds, per file stem or for all ("*"): {"*": [0.0, 1.0], "pad": [0.0, 2.5]}. A note's
own attack is sharp, so hits within 15 ms after a note time are left out. --fail exits 1 when any render has a hit.
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # python3 -I leaves the script's own folder out

import numpy as np  # noqa: E402

from audio import mono, read_wav  # noqa: E402
from measures import clicks, spikes  # noqa: E402

NOTE_WINDOW_S = 0.015
SILENT_DBFS = -100.0


def scan_file(path, note_times):
    rate, x = read_wav(path)
    # A sample that isn't a number, or a render with nothing in it, is a fault however the rest sounds.
    bad = np.nonzero(~np.isfinite(x).reshape(len(x), -1).all(axis=1))[0]
    x = np.where(np.isfinite(x), x, 0.0)
    m = mono(x)
    near = lambda t: any(0 <= t - n <= NOTE_WINDOW_S for n in note_times)  # noqa: E731
    c = [t for t in clicks(m, rate) if not near(t)]
    s = [t for t in spikes(m, rate) if not near(t)]
    peak = float(np.max(np.abs(x))) if x.size else 0.0
    faults = []
    if bad.size:
        faults.append(f'{bad.size} sample(s) not a number or infinite')
    if peak < 10 ** (SILENT_DBFS / 20):
        faults.append('silent')
    hits = sorted(c + s + ([bad[0] / rate] if bad.size else []))
    return {'file': os.path.basename(path), 'peak_dbfs': 20 * np.log10(max(peak, 1e-12)), 'clicks': len(c),
            'spikes': len(s), 'faults': '; '.join(faults), 'hits': len(c) + len(s) + len(faults),
            'first_hit_s': hits[0] if hits else None}


def main(argv=None):
    p = argparse.ArgumentParser(description='The fault scan.')
    p.add_argument('renders')
    p.add_argument('--notes')
    p.add_argument('--out')
    p.add_argument('--fail', action='store_true')
    args = p.parse_args(argv)
    notes = {}
    if args.notes:
        with open(args.notes) as f:
            notes = json.load(f)
    files = sorted(f for f in os.listdir(args.renders) if f.lower().endswith('.wav'))
    rows = [scan_file(os.path.join(args.renders, f), notes.get(os.path.splitext(f)[0], notes.get('*', [])))
            for f in files]
    rows.sort(key=lambda r: (-r['hits'], r['file']))
    out = args.out or os.path.join(os.path.dirname(os.path.abspath(args.renders)), 'scan.tsv')
    with open(out, 'w') as f:
        f.write('file\tpeak_dbfs\tclicks\tspikes\tfirst_hit_s\tfaults\n')
        for r in rows:
            first = '' if r['first_hit_s'] is None else f"{r['first_hit_s']:.4f}"
            f.write(f"{r['file']}\t{r['peak_dbfs']:.1f}\t{r['clicks']}\t{r['spikes']}\t{first}\t{r['faults']}\n")
    bad = sum(1 for r in rows if r['hits'])
    for r in rows[:bad]:
        where = '' if r['first_hit_s'] is None else f", first at {r['first_hit_s']:.3f} s"
        faults = f", {r['faults']}" if r['faults'] else ''
        print(f"{r['file']}: {r['clicks']} click(s), {r['spikes']} spike(s){faults}{where}")
    print(f'{bad} of {len(rows)} renders have clicks, spikes or bad samples. Table in {out}.')
    return 1 if args.fail and bad else 0


if __name__ == '__main__':
    sys.exit(main())
