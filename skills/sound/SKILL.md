---
name: sound
description: "Builds a plugin's engine to be real-time safe and sound right. Use when writing or changing DSP, the audio thread, parameters, presets loading, MIDI or tempo handling, researching how a DSP technique or a hardware unit works, or when a plugin glitches, clicks, drops out or uses too much CPU."
allowed_tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
  - WebSearch
  - WebFetch
  - Agent
---

# Sound

The engine: the plain C++ that turns audio and controls into sound, kept safe for the audio thread and proved by
tests before anyone listens. For proving it matches an original, use the `accuracy` skill after this one.

## 1. Start from the engine kit

A new engine starts from the kit, never from a blank file:

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/add-kit.mjs" "<project>" engine
```

It copies the kit into `<project>/engine/` and keeps any file already there. Inside: the engine's one header, the
seqlock and queue, the denormal guard, seeded random numbers, the tuning file and its check, and the test rig with
the soak and CPU tests. The demo engine is a gain into a soft clip; grow it into the plugin's sound. What each part
is, how to build and test, and how to wire it into the plugin wrapper: reference/engine-kit.md.

## 2. The rules

Each one, why it holds and how it's checked: reference/rules.md.

1. The audio thread never waits: no allocation, lock, file access or throw in `process()`.
2. Denormals are flushed for every block, on Intel and on Apple Silicon.
3. Settings reach the audio thread through a seqlock; meters and reports leave it through a one-way queue that drops
   rather than waits.
4. Anything loaded (a preset, a sample, an impulse) is built off the audio thread, swapped in at the next block, and
   the old one freed on the main thread.
5. One plain C++ engine behind one header, apart from the plugin wrapper, so it can move.
6. Every by-ear or measured value lives in the tuning file, with its source and what it waits on. No stray numbers.
7. Every random choice is seeded, so a test replays exactly.
8. No glitches, clicks or jumps on bypass, stop, undo, preset or mode changes; every control glides.
9. Modulation follows the host tempo and transport.
10. Where users might differ, the original's way is the default and the other a setting.
11. Note-reactive features work from the audio too, not only from routed MIDI.
12. It works as an effect on any source: another plugin, a recording, a hardware input.

## 3. Research the DSP first

Before writing a DSP block (an oscillator, filter, saturator, delay, chorus, reverb, compressor detector, or anything
modeled on a real unit), find out how the best do it:

1. Read reference/dsp/README.md and the project's `docs/03-research/`. What's there isn't researched again.
2. For the blocks still missing, ask the user one question before any research: which blocks, that each gets its own
   research agent reading papers and manuals on the web, and about how long (15 to 30 minutes for all of them at once).
3. On a yes, start one subagent per block, all at once, each with the brief in reference/research.md. Each writes
   `docs/03-research/<block>.md`. On a no, build from what's known, mark its values `by ear`, and say so in the report.
4. Check before trusting: open the source behind every value bound for the tuning file. Values go in as `published` or
   `maker`; the file's "How to prove it" becomes the block's first failing rig tests.

## 4. The tuning file

Every value chosen by ear, measured, given by the maker or published sits in `engine/src/Tuning.h`, one per line,
saying where it came from and what would settle it. The code uses the names, never the numbers. Run the check after
every change:

```bash
node engine/check-tuning.mjs
```

The format, the four numbers the code may still write, and how a value goes from "by ear" to "measured":
reference/tuning.md.

## 5. Test first, with the rig

Every change starts as a failing test in `engine/tests/`, driving the engine through the `Rig`: controls, MIDI and
host time on their exact frames, any block size, with the output kept. Any allocation inside `process()` fails the
test. Every engine keeps:

- the rig tests for each control and event, across block sizes and in place;
- a click test for every switch (bypass, mode, preset), timed where the jump would be largest;
- the ten-minute seeded soak: finite, under +24 dBFS, no allocation;
- the CPU budget for the heaviest case, which skips itself when the machine is busy.

```bash
cmake -S engine -B engine/build && cmake --build engine/build && engine/build/kit_engine_tests
```

## 6. Done means

The engine's tests pass, the tuning check passes, and the plugin builds. Then it's listened to in a DAW, and the report
says which of those happened. A check passing is not the same as it sounding right.

## Gotchas

- **An allocation hides in plain code.** A `std::vector` push past its capacity, a `std::function` holding a big
  capture, a `std::string` built for a log line: each allocates. Reserve in `prepare()`, and let the rig find the rest.
- **Logging can take a lock.** `printf`, `std::cout` and most loggers lock. Send the message through the queue and
  print it on another thread.
- **A by-ear value never gets its source.** "For now" numbers stay forever. The check catches a decimal number in
  the code, but not a whole one (a 40% default), so put every chosen number in the tuning file the moment it's chosen.
- **MXCSR alone misses Apple Silicon.** Flushing denormals on arm64 sets the FPCR's FZ bit. The kit's guard does both;
  a hand-written one often doesn't.
- **A click test at a zero crossing proves nothing.** A switch with no fade at all passes there. Time the switch on the
  wave's peak, where the dry and wet signals are furthest apart.
- **A Release build can remove an allocation test's own allocation.** The compiler drops a `new` whose result is
  never used. Store it somewhere `volatile` so the guard really sees it.
- **A research file can be confidently wrong.** A number with a real-looking citation may come from the wrong model,
  revision or paper. Open the source behind every value before it enters the tuning file, and let the rig test decide.
