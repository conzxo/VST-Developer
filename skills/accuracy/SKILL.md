---
name: accuracy
description: "Proves a plugin matches what it models, in numbers. Use when comparing a plugin to the original hardware or software, measuring a filter or curve, scanning presets for clicks, checking a cleanup changed nothing, ordering missing features, or validating a build before release."
allowed_tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
---

# Accuracy

Proof that the plugin matches what it models, by comparing what comes out, never the code. Every tool here prints
numbers and a pass or fail; a person listening comes after them, not instead of them.

## 1. Get the kit

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/add-kit.mjs" "<project>" accuracy
```

It copies the kit into `<project>/accuracy/` and keeps any file already there. The tools are Python 3 with numpy and
scipy, run as `python3 -I`; the validators are Node. If numpy or scipy is missing, give the user the command to
install them (`python3 -m pip install numpy scipy`) and let them run it: nothing installs by itself.

The original's recordings go in a folder git ignores (`accuracy/cases/` and `accuracy/renders/` are good names). They
are the original's sound, never committed and never shipped.

## 2. The order

Each step has its page. Do them in this order, because each one assumes the one before it passed.

1. **A/B the core sound.** Play the same notes and settings into the original and the plugin, and compare level,
   spectrum, envelope, pitch and clicks: `python3 -I accuracy/ab.py accuracy/cases --render "<command>"`.
   reference/ab.md.
2. **Fit what measures off.** A filter that's the wrong shape, a knob law that's the wrong curve: measure the
   original's and fit it (`python3 -I accuracy/fit.py response ...` or `... curve ...`), then put the result in the
   tuning file as measured. reference/fitting.md.
3. **Scan every preset** for clicks and spikes, rendered the way the plugin plays them:
   `python3 -I accuracy/scan.py renders --notes notes.json --fail`. reference/fault-scan.md.
4. **Null-test every cleanup.** A refactor that shouldn't change the sound must come out bit-identical:
   `python3 -I accuracy/null.py before.wav after.wav`. reference/null-test.md.
5. **Census the gaps.** Count how many presets need each feature the plugin doesn't have yet, and build in that order:
   `python3 -I accuracy/census.py presets.json --have have.txt`. reference/census.md.
6. **Validators on every build** before it goes to anyone: Apple's `auval` and Steinberg's VST3 validator,
   `node accuracy/validate.mjs --config config.h`. reference/validators.md.
7. **Look checks** come from the `look` skill: the UI matched to its reference, measured the same way.
8. **By ear in the DAW is last.** Someone listens in a real host, on the built plugin, after every check above passed.

## 3. The report keeps checks and listening apart

Every report has two parts, never mixed:

- **"Checks passed":** each tool that ran, with its numbers (the A/B's worst bands, the scan's count, the null's
  result, the validators' lines). A check that didn't run is listed as not run, with why.
- **What was heard:** who listened, on what, and what they said. If nobody has listened yet, say so.

"It matches" is only said when both parts back it up. A passing check is not a listen, and a listen is not a number.

## 4. When a check fails

The failure names where to look: the worst spectrum bands (a filter), the worst envelope moments (an attack or
release stage), a level off at every band (a gain law), the cents (tuning). Fix the engine through the `sound` skill,
test first, then run the same check again. When a fix doesn't land, the `fix` skill takes over.

## 5. When to build and surface: don't hand the owner a pile of failures

The owner should not audition possible failures in their DAW. So:

- **Measure completely before surfacing.** Compare the plugin to the reference across every mode and control: a
  responsiveness sweep (does each knob actually move the output?) and a character comparison (spectrum, envelope,
  pitch, artifacts) against the reference. List every difference. Pull in research and demo-video references as needed.
- **Fix every difference, test-first,** then re-measure. Keep going across however many sessions it takes; each session
  drives toward a build worth testing and logs where it stands so the next one resumes cleanly.
- **Build only when confident:** when the side-by-side measurements have converged, not merely when it compiles. Then
  build the VST/AU, run the validators, deploy, and *only then* tell the owner to test in their DAW.

## Gotchas

- **"Ready to test" means the measurements converged, not "it compiles" or a green `auval`.** Don't surface a build on
  a compile alone: the owner's DAW time is spent only on a build you are confident matches the reference.
- **A dark test probe makes a fine engine look broken.** A synthetic probe centred near ~230 Hz (a few guitar
  harmonics) cannot reveal a bright effect and inflates every "too dark" gap. Probe with realistic brightness (many
  harmonics + a noisy pick transient, centroid ~900 Hz+) before concluding the plugin is dark.
- **Centroid/level can't see a modulation (chorus/"smear") control.** A control that moves texture, not tone, reads as
  "dead" on a spectrum/level sweep. Add a signal-difference-vs-noon check so smear/modulation controls register.
- **Never commit the original's renders.** They're its sound, not the plugin's. Keep them in an ignored folder, and
  check `git status` before every commit.
- **A level match hides a spectrum miss.** Two sounds can be the same loudness with the wrong tone. Read the worst
  bands in the report, not only the pass line.
- **The click scan counts sharp attacks too.** A plucked note's start is a jump. Give the scan the note times
  (`--notes`), or every pluck preset fails.
- **`auval` checks the installed copy, not the one just built.** A pass can be an old build. Install the new build
  first, or run the VST3 validator on both the built copy and the installed one.
- **Different sample rates can't be compared.** Render both at the same rate; the tools refuse rather than resample.
- **A fit that keeps missing by half a dB may be the model, not the fit.** Two filter sections that overlap (a
  high-pass and a notch) settle near 0.5 dB rms. Add a section before chasing the last fraction.
