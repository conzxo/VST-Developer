# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""The A/B harness: proves our plugin matches the original, case by case, by comparing output (never code).

One case is one folder: case.json (what was played), reference.wav (the original playing it, rendered by you) and
ours.wav (our plugin playing it: rendered by --render, or already there).

    python3 -I ab.py CASES [case ...] [--render "CMD {case} {out}"] [--out DIR]
    python3 -I ab.py --compare reference.wav ours.wav
    python3 -I ab.py --midi CASE                      writes CASE/notes.mid, to play into the original

case.json: {"notes": "C3:100:0:1,E3:90:0.5:1", "tail": 2.0, "controls": {"Drive": 40}, "bpm": 120}
notes are key:velocity:start-seconds:length-seconds, keys as numbers or names (C4 = 60). Exit 0 when every case
passes, 1 when any fails, 2 on bad arguments.
"""
import argparse
import json
import os
import re
import shlex
import struct
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # python3 -I leaves the script's own folder out

from audio import read_wav  # noqa: E402
from compare import compare  # noqa: E402

NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def parse_notes(spec):
    notes = []
    for item in [s.strip() for s in spec.split(',') if s.strip()]:
        key, vel, start, length = item.split(':')
        m = re.fullmatch(r'([A-Ga-g])([#b]?)(-?\d+)', key)
        if m:
            k = NAMES[m.group(1).upper()] + {'#': 1, 'b': -1, '': 0}[m.group(2)] + 12 * (int(m.group(3)) + 1)
        else:
            k = int(key)
        notes.append((k, int(vel), float(start), float(length)))
    return notes


def write_midi(case, path, ppq=480):
    bpm = float(case.get('bpm', 120))
    events = []
    for key, vel, start, length in parse_notes(case['notes']):
        events.append((round(start * bpm / 60 * ppq), 1, bytes([0x90, key, vel])))
        events.append((round((start + length) * bpm / 60 * ppq), 0, bytes([0x80, key, 0])))
    events.sort()

    def vlq(v):
        out = [v & 0x7F]
        v >>= 7
        while v:
            out.append(0x80 | (v & 0x7F))
            v >>= 7
        return bytes(reversed(out))

    tempo = round(60_000_000 / bpm)
    track = b'\x00\xFF\x51\x03' + tempo.to_bytes(3, 'big')
    last = 0
    for tick, _, msg in events:
        track += vlq(tick - last) + msg
        last = tick
    track += b'\x00\xFF\x2F\x00'
    with open(path, 'wb') as f:
        f.write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, ppq) + b'MTrk' + struct.pack('>I', len(track)) + track)


def load_pair(ref_path, test_path):
    rate_a, a = read_wav(ref_path)
    rate_b, b = read_wav(test_path)
    if rate_a != rate_b:
        raise RateMismatch(f'The reference is {rate_a} Hz and ours is {rate_b} Hz: render both at the same rate.')
    return rate_a, a, b


class RateMismatch(Exception):
    pass


def run_case(case_dir, out_dir, render=None):
    name = os.path.basename(os.path.normpath(case_dir))
    with open(os.path.join(case_dir, 'case.json')) as f:
        case = json.load(f)
    ours = os.path.join(case_dir, 'ours.wav')
    if render:
        if os.path.exists(ours):
            os.remove(ours)  # a render that writes nothing must not leave the last run's file to be compared
        cmd = [part.replace('{case}', case_dir).replace('{out}', ours) for part in shlex.split(render)]
        done = subprocess.run(cmd, capture_output=True, text=True)
        if done.returncode != 0:
            return {'case': name, 'passed': False, 'failures': [f'The render command failed: {done.stderr.strip()}']}
    ref = os.path.join(case_dir, 'reference.wav')
    if not os.path.exists(ref):
        return {'case': name, 'passed': False, 'failures': ['No reference.wav: render the original playing it first.']}
    if not os.path.exists(ours):
        return {'case': name, 'passed': False, 'failures': ['No ours.wav: render ours, or give --render.']}
    try:
        rate, a, b = load_pair(ref, ours)
    except RateMismatch as e:
        return {'case': name, 'passed': False, 'failures': [str(e)]}
    report = dict(compare(a, b, rate, case.get('thresholds')), case=name)
    os.makedirs(os.path.join(out_dir, name), exist_ok=True)
    with open(os.path.join(out_dir, name, 'report.json'), 'w') as f:
        json.dump(report, f, indent=2)
    return report


def summary_row(r):
    def num(key, fmt):
        v = r.get(key)
        return '' if v is None else format(v, fmt)
    spectrum = f"{num('spectrum_rms_db', '.2f')} / {num('spectrum_max_db', '.1f')}" if r.get('spectrum_rms_db') is not None else ''
    return (f"| {r['case']} | {num('level_db', '+.2f')} | {spectrum} | {num('envelope_rms_db', '.2f')} | "
            f"{num('pitch_cents', '+.1f')} | {num('extra_clicks', 'd')} | {'pass' if r['passed'] else 'FAIL'} |")


def main(argv=None):
    p = argparse.ArgumentParser(description='The A/B harness.')
    p.add_argument('cases', nargs='?')
    p.add_argument('names', nargs='*')
    p.add_argument('--render')
    p.add_argument('--out')
    p.add_argument('--compare', nargs=2, metavar=('REFERENCE', 'OURS'))
    p.add_argument('--midi', metavar='CASE')
    args = p.parse_args(argv)

    if args.compare:
        try:
            rate, a, b = load_pair(*args.compare)
        except (RateMismatch, ValueError) as e:
            print(e)
            return 2
        r = compare(a, b, rate)
        print(json.dumps(r, indent=2))
        return 0 if r['passed'] else 1
    if args.midi:
        with open(os.path.join(args.midi, 'case.json')) as f:
            write_midi(json.load(f), os.path.join(args.midi, 'notes.mid'))
        print(f"Wrote {os.path.join(args.midi, 'notes.mid')}")
        return 0
    if not args.cases or not os.path.isdir(args.cases):
        p.print_usage()
        return 2
    names = args.names or sorted(n for n in os.listdir(args.cases)
                                 if os.path.exists(os.path.join(args.cases, n, 'case.json')))
    out = args.out or os.path.join(os.path.dirname(os.path.abspath(args.cases)), 'ab-reports')
    rows, failed = [], 0
    for n in names:
        r = run_case(os.path.join(args.cases, n), out, args.render)
        rows.append(summary_row(r) if 'level_db' in r else f"| {r['case']} | | | | | | FAIL |")
        print(f"{n}: {'pass' if r['passed'] else 'FAIL'}")
        for line in r['failures']:
            print(f'  {line}')
        failed += not r['passed']
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, 'summary.md'), 'w') as f:
        f.write('| Case | Level dB | Spectrum rms / worst dB | Envelope dB | Pitch cents | Extra clicks | |\n')
        f.write('|---|---|---|---|---|---|---|\n')
        f.write('\n'.join(rows) + '\n')
    print(f'{len(names) - failed} of {len(names)} cases pass. Reports in {out}.')
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
