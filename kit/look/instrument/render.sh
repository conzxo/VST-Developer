#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
# Renders the instrument's five plates and its control map into <out_dir>, one pass after another.
#   ./render.sh <out_dir>          full size, 3840 x 1800 at 64 samples: about 25 to 30 min a pass on a quad-core Intel Mac
#   ./render.sh --half <out_dir>   half size, 1920 x 900 at 24 samples: about 4 min a pass (the set the kit ships)
# BLENDER names your Blender if it isn't in /Applications. Installs nothing.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
export KIT_PCT=100 KIT_SAMPLES=64
if [ "${1:-}" = "--half" ]; then export KIT_PCT=50 KIT_SAMPLES=24; shift; fi
[ $# -eq 1 ] || { echo "usage: render.sh [--half] <out_dir>" >&2; exit 2; }
out="$1"
blender="${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}"
[ -x "$blender" ] || command -v "$blender" >/dev/null || { echo "render.sh: Blender not found; set BLENDER." >&2; exit 1; }

mkdir -p "$out"
for p in up w0 w1 b btn; do
  echo "rendering $p"
  "$blender" -b --factory-startup -noaudio -P "$here/make_instrument.py" -- "$out" "$p" 2>&1 | grep -E "Error|Traceback|DONE" || true
  [ -f "$out/$p.png" ] || { echo "render.sh: the $p pass wrote no plate" >&2; exit 1; }
done
echo "Done: $out"
