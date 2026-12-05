# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""The feature census: how many presets need each feature the plugin doesn't have yet, so the work goes in that order.

    python3 -I census.py PRESETS.json --have HAVE.txt [--out census.md]

PRESETS.json: [{"name": "Pad", "features": ["chorus", "filter"]}, ...]. HAVE.txt: one feature per line.
"""
import argparse
import json
import sys


def census(presets, have):
    users = {}
    for p in presets:
        for feature in dict.fromkeys(p.get('features', [])):
            if feature not in have:
                users.setdefault(feature, []).append(p['name'])
    rows = [(f, len(names), names[:3]) for f, names in users.items()]
    return sorted(rows, key=lambda r: (-r[1], r[0]))


def main(argv=None):
    p = argparse.ArgumentParser(description='The feature census.')
    p.add_argument('presets')
    p.add_argument('--have')
    p.add_argument('--out')
    args = p.parse_args(argv)
    with open(args.presets) as f:
        presets = json.load(f)
    have = set()
    if args.have:
        with open(args.have) as f:
            have = {line.strip() for line in f if line.strip()}
    lines = ['| Missing feature | Presets | Examples |', '|---|---|---|']
    lines += [f"| {f} | {n} | {', '.join(ex)} |" for f, n, ex in census(presets, have)]
    text = '\n'.join(lines) + '\n\nBuild in this order.\n'
    if args.out:
        with open(args.out, 'w') as f:
            f.write(text)
    else:
        print(text, end='')
    return 0


if __name__ == '__main__':
    sys.exit(main())
