# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
"""Reads ViewConstants.h, the one file of the look's numbers, for the Blender and Python scripts.

    python3 -I constants.py [ViewConstants.h]     prints every value as JSON

Same rules as viewer/constants.js: a line that starts `inline constexpr` but can't be read is an error, never skipped.
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
NUM = re.compile(r"^-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?f?$", re.I)


def _num(s, line):
    t = s.strip()
    if not NUM.match(t):
        raise ValueError(f'ViewConstants.h line {line}: "{t}" is not a number')
    v = float(re.sub(r"f$", "", t, flags=re.I))
    return int(v) if v.is_integer() else v


def parse_constants(text):
    out = {}
    for i, raw in enumerate(text.splitlines(), start=1):
        code = re.sub(r"//.*$", "", raw).strip()
        if not code.startswith("inline constexpr"):
            continue
        m = re.match(r"^inline constexpr\s+(?:int|float|double)\s+(.*);$", code)
        decls = re.findall(r"\w+(?:\[\d+\])?\s*=\s*(?:\{[^}]*\}|[^,]+)", m.group(1)) if m else []
        if not decls:
            raise ValueError(f'ViewConstants.h line {i}: can\'t read "{code}"')
        for d in decls:
            name, value = re.match(r"^(\w+)(?:\[\d+\])?\s*=\s*(.+)$", d).groups()
            v = value.strip()
            out[name] = [_num(s, i) for s in v[1:-1].split(",")] if v.startswith("{") else _num(v, i)
    return out


def read_constants(path=HERE / "ViewConstants.h"):
    return parse_constants(Path(path).read_text(encoding="utf-8"))


if __name__ == "__main__":
    print(json.dumps(read_constants(sys.argv[1] if len(sys.argv) > 1 else HERE / "ViewConstants.h")))
