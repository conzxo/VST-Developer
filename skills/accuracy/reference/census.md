# The feature census

When a plugin models something with many presets, some presets need features the plugin doesn't have yet. The census
counts them, so the work goes where it unlocks the most presets.

```bash
python3 -I accuracy/census.py presets.json --have have.txt --out census.md
```

- `presets.json`: `[{"name": "Pad", "features": ["chorus", "filter"]}, ...]`, from the original's preset list or manual.
- `have.txt`: the features the plugin already has, one per line.
- `census.md`: a table of each missing feature, how many presets need it, and three of them, most needed first.

Build in that order, and run the census again after each feature lands.
