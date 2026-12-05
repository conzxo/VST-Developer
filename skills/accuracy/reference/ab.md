# A/B against the original

The plugin and the original play the same notes with the same settings, and the two recordings are compared in
numbers. One case is one folder:

```
accuracy/cases/<case>/
    case.json       what was played (you write it)
    reference.wav   the original playing exactly that (you record it)
    ours.wav        the plugin playing it (--render makes it, or render it yourself)
    notes.mid       the notes, to play into the original (--midi writes it)
```

`case.json`: `{"notes": "C3:100:0:1,E3:90:0.5:1", "tail": 2.0, "controls": {"Drive": 40}, "bpm": 120}`. Notes are
`key:velocity:start-seconds:length-seconds`, keys as numbers or names (C4 is 60). An optional `"thresholds"` loosens
or tightens any check for that case.

```bash
python3 -I accuracy/ab.py --midi accuracy/cases/pluck      # the notes, to play into the original
python3 -I accuracy/ab.py accuracy/cases --render "./build/render {case} {out}"
python3 -I accuracy/ab.py --compare reference.wav ours.wav # two files, no case folder
```

| Check | Passes when |
|---|---|
| Level | within 1 dB |
| Spectrum (power per ERB band, the level difference taken out) | rms 1.5 dB or less, no band over 6 dB |
| Envelope (loudness every 10 ms) | rms 2 dB or less |
| Pitch (left out for unpitched sounds) | within 5 cents |
| Clicks | none beyond the original's |

The two files are lined up first, up to 0.1 s apart. Reports go to `ab-reports/<case>/report.json` beside the cases
folder, with a table in `ab-reports/summary.md`. A failure names the worst bands and moments: that's where to look.

## Choosing cases

Start with the sounds the plugin is bought for: one note per register, a chord, a fast run, every control at its ends
and middle. A case is cheap to add and stays forever, so every bug that reached a user becomes one.
