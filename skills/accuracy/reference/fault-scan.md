# The fault scan

Every preset rendered the way the plugin plays it, scanned for clicks and spikes, worst first. It catches the preset
that pops on its third note, which nobody would find by listening to a few.

```bash
python3 -I accuracy/scan.py renders --notes notes.json --out scan.tsv --fail
```

- `renders/`: one WAV per preset, rendered by the plugin (the same notes for every preset is easiest).
- `notes.json`: the note times in seconds, for every file (`{"*": [0.0, 1.0, 2.0]}`) or per file name without `.wav`.
  Hits within 15 ms after a note time are left out, because a note's own attack is sharp.
- A click is a jump in the wave far above its 50 ms surroundings; a spike is a 1 ms peak 20 dB over its surroundings.
- A sample that isn't a number or is infinite, and a render with nothing in it, count as hits too: they are the
  worst faults, and a level check alone never sees them.
- `scan.tsv` lists every render: its peak, clicks, spikes, the first hit's time and any bad samples. `--fail` exits 1 when any render
  has a hit, for a build script.

Open the worst render at its first hit's time: that's the moment to fix.
