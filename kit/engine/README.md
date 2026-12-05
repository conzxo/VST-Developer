<!-- SPDX-License-Identifier: MIT -->
<!-- Copyright (c) 2026 conz -->
# The engine kit

A plain C++17 engine skeleton that keeps the audio thread safe, and the test rig that proves it. The demo engine inside
is the demo pedal's sound (a gain into a soft clip); grow it into yours.

## The parts

| File | What it is |
|---|---|
| `src/KitEngine.h` | The engine's one header. The plugin wrapper includes only this, so the engine can move to another wrapper. |
| `src/KitEngine.cpp` | The demo engine: level, drive, range and a click-free bypass, parameters smoothed, events on their exact frame. |
| `src/SeqLock.h` | Settings from any thread to the audio thread without either one waiting. |
| `src/Spsc.h` | A queue from the audio thread to one other thread (meters, reports) that drops rather than waits. |
| `src/Denormals.h` | Flushes tiny numbers to zero during `process()`, on Intel and Apple Silicon. |
| `src/Random.h` | A seeded generator: every random choice replays in the tests. |
| `src/Tuning.h` | Every value set by ear or measured, each with where it came from and what settles it. |
| `check-tuning.mjs` | Fails on a tuning value with no source, or a stray number in the engine's code. |
| `tests/Rig.h` | Drives the engine: controls, MIDI and time, any block size; keeps the output; fails on any allocation. |
| `tests/test_soak.cpp` | Ten minutes of a seeded script: finite, under +24 dBFS, no allocation. |
| `tests/test_cpu.cpp` | The heaviest case against a CPU budget, timed by thread CPU time; skips when the machine is busy. |

## Build and test

```bash
cmake -S . -B build && cmake --build build && ./build/kit_engine_tests
node check-tuning.mjs
```

`./build/kit_engine_tests soak` runs only the tests whose names hold "soak".

## Growing the demo into your engine

1. Write the test first, in `tests/`, driving the engine through the `Rig`.
2. A new control: add it to `kit::Control` (and to the plugin's parameters, in the same order).
3. A new by-ear or measured value: add it to `Tuning.h` with its source and what it waits on, then use its name.
4. Anything the audio thread needs from another thread goes through a `SeqLock` (latest value) or an `Spsc` (each
   message). Anything loaded (a sample, an impulse, a preset) is built off the audio thread, swapped in at the next
   block, and the old one freed on the main thread.
5. `node check-tuning.mjs` and the tests pass before anything is called done; then listen to it in a DAW.
