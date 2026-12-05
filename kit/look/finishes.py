# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""The named finishes in finishes.json: what each part of a face may be made of.

    from finishes import finish, for_part
    finish("brushed-aluminum", "face", "#c0c4c8")   # its numbers, the user's color in place of the default

A part takes only a finish that lists it: anything else raises, naming the finishes that do.
"""
import json
from pathlib import Path

FINISHES = Path(__file__).resolve().parent / "finishes.json"


def load(path=FINISHES):
    return json.loads(Path(path).read_text())


def for_part(part, path=FINISHES):
    return [name for name, f in load(path)["finishes"].items() if part in f["parts"]]


def finish(name, part, hex=None, path=FINISHES):
    data = load(path)
    if part not in data["parts"]:
        raise ValueError(f'No part "{part}". The parts are {", ".join(data["parts"])}.')
    if name not in data["finishes"]:
        raise ValueError(f'No finish "{name}". The finishes are {", ".join(data["finishes"])}.')
    f = dict(data["finishes"][name])
    if part not in f["parts"]:
        raise ValueError(f"{name} isn't made for {part}. For {part}: {', '.join(for_part(part, path))}.")
    if hex is not None:
        f["color"] = hex
    return f
