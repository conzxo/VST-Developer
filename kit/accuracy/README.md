<!-- SPDX-License-Identifier: MIT -->
<!-- Copyright (c) 2026 conz -->
# The accuracy kit

Proves a plugin matches what it models, in numbers, by comparing output, never code. Python 3 with numpy and scipy;
run every script as `python3 -I <script>`. The validators are Node.

Never commit the original's renders: they are its sound, not yours. Keep them in a git-ignored folder.

## A/B harness: `ab.py`

One case is one folder:

```
cases/<case>/
    case.json       what was played (you write it)
    reference.wav   the original playing exactly that (you render it)
    ours.wav        our plugin playing it (--render makes it, or render it yourself)
    notes.mid       the notes, to play into the original (ab.py --midi writes it)
```

`case.json`: `{"notes": "C3:100:0:1,E3:90:0.5:1", "tail": 2.0, "controls": {"Drive": 40}, "bpm": 120}`. Notes are
`key:velocity:start-seconds:length-seconds`; keys as numbers or names (C4 = 60). An optional `"thresholds"` overrides
any of the defaults below for that case.

```bash
python3 -I ab.py --midi cases/pluck           # notes.mid, to play into the original
python3 -I ab.py cases --render "./build/render {case} {out}"
python3 -I ab.py --compare reference.wav ours.wav
```

Reports go to `ab-reports/<case>/report.json` beside the cases folder (or `--out`), and a table to
`ab-reports/summary.md`. Exit 0 when every case passes.

| Check | How | Passes when |
|---|---|---|
| Level | total energy, ours against the original | within 1 dB |
| Spectrum | power per ERB band, the level difference taken out; bands within 60 dB of the loudest | rms 1.5 dB or less, no band over 6 dB |
| Envelope | loudness every 10 ms, the level difference taken out; moments within 50 dB of the loudest | rms 2 dB or less |
| Pitch | YIN, in cents; left out when either sound is unpitched | within 5 cents |
| Clicks | clicks in ours beyond the original's | none extra |
| Null | the original minus the best-scaled ours | for information only |

The two files are lined up first (up to 0.1 s apart). A failure names the worst bands (Hz, dB) and the worst moments
(seconds, dB), so it points at what to fix: a filter, an envelope stage, a level law. Both files must be at the same
sample rate.

## Fault scan: `scan.py`

Render every preset the way the plugin plays it, one WAV each, into a folder, then:

```bash
python3 -I scan.py renders --notes notes.json --out scan.tsv --fail
```

Lists each render's clicks (the second difference far above its 50 ms surroundings), spikes (a 1 ms peak 20 dB
above its +/-30 ms surroundings) and bad samples (not a number, infinite, or a silent render), worst first. A note's own attack is sharp: give the note times in `notes.json`
(`{"*": [0.0, 1.0, 2.0]}` or per file) and hits within 15 ms after them are left out.

## Null test: `null.py`

```bash
python3 -I null.py before.wav after.wav
```

`bit-identical` when every sample is the same: proof a cleanup changed nothing. Otherwise it says how far under the
first the difference is, in dB. Inside the engine kit, the rig's `outputHash()` does the same for a test.

## Feature census: `census.py`

```bash
python3 -I census.py presets.json --have have.txt --out census.md
```

`presets.json` lists each preset with the features it uses; `have.txt` lists what the plugin already does, one per
line. The census counts how many presets need each missing feature and orders the work by it.

## Fitting: `fit.py`

```bash
python3 -I fit.py response noise.wav through.wav --sections 2 --json filter.json
python3 -I fit.py curve points.json --model power
```

`response` measures a filter from noise played through the original (the noise file and the recording of it) and
fits a cascade of biquads; `curve` fits a knob law or any curve to measured points (`power`, `exp`, `poly3`). Both
print the error: rms, the worst, and where.

## Validators: `validate.mjs`

```bash
node validate.mjs --config path/to/config.h
node validate.mjs --config path/to/config.h --vst3 build/MyPlugin.vst3 --validator path/to/validator
```

Runs Apple's `auval` on the Audio Unit macOS has registered (the installed copy), and Steinberg's VST3 validator on the
`.vst3` you name: run it on the built copy and on the installed one. Nothing is installed, copied or downloaded; a
missing validator is named with where it comes from.
