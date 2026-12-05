#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
# Builds KitPedal's standalone app and VST3 into build/out/ (or $BUILD_DIR/out/). Installs nothing: copying a plugin into
# your plug-in folder is yours to do.
#   IPLUG2_DIR=/path/to/iPlug2 ./build.sh          the app and the VST3
#   IPLUG2_DIR=/path/to/iPlug2 ./build.sh --au     the AU as well (macOS)
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
build="${BUILD_DIR:-$here/build}"
formats="APP;VST3"
for arg in "$@"; do
  case "$arg" in
    --au) formats="APP;VST3;AU" ;;
    *) echo "build.sh: unknown option $arg (the only one is --au)" >&2; exit 2 ;;
  esac
done

if [ -z "${IPLUG2_DIR:-}" ] || [ ! -f "$IPLUG2_DIR/iPlug2.cmake" ]; then
  echo "build.sh: set IPLUG2_DIR to your iPlug2 folder (the one holding iPlug2.cmake)." >&2
  exit 1
fi
command -v cmake >/dev/null || { echo "build.sh: CMake isn't on your PATH." >&2; exit 1; }

# iPlug2's app target passes its prefix header unquoted, so an iPlug2 path with a space breaks the build: point the
# build at a link to it without one.
iplug="$IPLUG2_DIR"
case "$iplug" in
  *" "*)
    iplug="${TMPDIR:-/tmp}"; iplug="${iplug%/}/kit-look-iplug2"
    case "$iplug" in *" "*) echo "build.sh: your iPlug2 path has a space and so does \$TMPDIR; move one." >&2; exit 1 ;; esac
    ln -sfn "$IPLUG2_DIR" "$iplug" ;;
esac

cmake -S "$here" -B "$build" -DIPLUG2_DIR="$iplug" -DCMAKE_BUILD_TYPE=Release -DKIT_FORMATS="$formats"
cmake --build "$build" --config Release --parallel
echo "Built into $build/out:"
ls "$build/out"
