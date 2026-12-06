# The tuning file

Every number the sound depends on that someone chose (by ear), measured, read from the maker or found in a published
source lives in `engine/src/Tuning.h`, in namespace `kit::tuning`:

```cpp
inline constexpr double kBypassFadeMs = 10;  // by ear: bypass crossfade, no click; waits on a listen in the DAW
inline constexpr double kLevelMaxDb = 12;    // maker: the Level knob's top; waits on nothing
inline constexpr double kChorusDelayMs = 3;  // published: BBD delay, docs/03-research/chorus.md; waits on the A/B
```

Each line says:

- **where it came from:** `by ear`, `measured`, `maker` (the maker's own manual, spec or schematic) or `published`
  (a paper, patent or book, named in the block's research file in `docs/03-research/`; how: research.md);
- **what it is,** in a few words;
- **what it waits on:** what would settle it (a listen, a measurement, the manual). `waits on nothing` when it's
  settled.

## The check

```bash
node engine/check-tuning.mjs
```

It fails, naming the file and line, on:

- a value in the tuning file with no source or no "waits on";
- a decimal number in the engine's code (`engine/src/*.cpp`), like `0.707` or `1e-3`, other than 0.5, 1.0 and 2.0.
  Comments and strings don't count.

It can't tell a whole number chosen by ear (a 40% starting Drive, a 300 ms release) from a unit conversion (100 for
percent, 1000 for milliseconds), so it leaves whole numbers alone. A whole number someone chose goes in the tuning
file by hand, like the demo's `kDriveDefaultPct`, which the plugin's parameter uses too.

## From "by ear" to "measured"

A by-ear value is a guess that sounded right. When there is an original to match, the `accuracy` skill measures it:
`accuracy/fit.py` fits a filter or a knob law to the original's output. The line then says `measured`, with the
fit's error, and its "waits on" names what's still open.
