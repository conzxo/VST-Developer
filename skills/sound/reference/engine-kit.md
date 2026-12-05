# The engine kit

Copied into a project with `node "${CLAUDE_PLUGIN_ROOT}/bin/add-kit.mjs" "<project>" engine`. Plain C++17, CMake,
no dependencies. Its own README lists the files; this page is how to use them.

## The parts

| Part | What it gives |
|---|---|
| `src/KitEngine.h` and `.cpp` | The engine's one header and the demo engine: `prepare(rate, maxBlock, channels)`, `setSeed`, `setSettings` (any thread), `popReport` (any one thread), and `process(in, out, frames, hostTime, events, count)` on the audio thread. Events carry their frame inside the block. |
| `src/SeqLock.h` | The latest settings from any thread to the audio thread; the reader never waits. |
| `src/Spsc.h` | Messages from the audio thread to one other thread; a full queue drops instead of waiting. |
| `src/Denormals.h` | `ScopedFlushDenormals` for the length of `process()`: MXCSR on Intel, FPCR on Apple Silicon. |
| `src/Random.h` | `Pcg32`, seeded; every random choice goes through it. |
| `src/Tuning.h` and `engine/check-tuning.mjs` | The tuning file and its check (reference/tuning.md). |
| `tests/Rig.h` | The test rig: drives controls, MIDI and host time, keeps the output, fails on any allocation in `process()`, and hashes the output so a cleanup can prove nothing changed. |
| `tests/test_soak.cpp`, `tests/test_cpu.cpp` | The ten-minute seeded soak and the CPU budget. |

## Build and test

```bash
cmake -S engine -B engine/build -DCMAKE_BUILD_TYPE=Release
cmake --build engine/build
engine/build/kit_engine_tests          # every test
engine/build/kit_engine_tests soak     # only the tests whose names hold "soak"
node engine/check-tuning.mjs
```

## Wiring it into the plugin

The look kit's demo pedal (`plugin-window/KitPedal.cpp`) is the worked example, on iPlug2:

- `OnReset()` calls `prepare()` with the host's sample rate and block size.
- `ProcessBlock()` sends each parameter that changed as a control event at frame 0, fills `HostTime` from the host's
  transport (playing, tempo, position in beats), and calls `process()`.
- The plugin's parameters are in the same order as `kit::Control`, so an id means the same thing on both sides.
- The plugin's build copies the engine's `src/` in; the engine never includes a wrapper header.

## Growing the demo into the plugin's engine

1. Write the test first, in `engine/tests/`, through the `Rig`.
2. A new control: add it to `kit::Control` and to the plugin's parameters, in the same order.
3. A new value chosen by ear or measured: into the tuning file, then use its name.
4. Anything another thread sends: a `SeqLock` for the latest value, an `Spsc` for each message. Anything loaded: built
   off the audio thread, swapped at the next block, the old one freed on the main thread.
5. The tests and the tuning check pass, then it's heard in a DAW.
