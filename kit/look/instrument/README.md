# The keyboard instrument

The look kit's second demo, next to the pedal: a whole 49-key keyboard instrument built in Blender and rendered as
plates, with a page that plays it at once. Use it as the starting point for any keyboard synth or instrument plugin.

**What it shows:** one pale satin material for the body and knobs, knobs about twice as tall as wide, a tall ribbed
fader, faceted pitch and mod wheels in a raised plate, keys 20 mm below the panel under a sloped hood that hang past the
body, dark inset strips with white headers, a yellow-green list screen behind glass, raised logos. The light comes hard
from the lower right, so shadows fall up and to the left. The names on it ("MODEL 1", "PROTOTYPE", the section names)
are placeholders: put your own there.

## Play it

Open `index.html` through the kit's preview server (`node bin/serve-look.mjs kit/look`, then
`http://127.0.0.1:8765/instrument/`). Drag the knobs (or scroll on them), press the buttons, play the keys with the
mouse or with A to K on your keyboard. BROWSE, PREV and NEXT step through placeholder presets. The sound is only a
test tone.

## How it works

The knobs are round, so their bodies are baked into the picture and the page paints their pointers. The page also
draws the screen's content (multiplied over the rendered glass, so its reflections stay on top) and the LEDs. Keys and
buttons are separate renders:

| Plate | What's in it |
|---|---|
| `plates/up.png` | everything at rest |
| `plates/w0.png`, `plates/w1.png` | every even, then every odd white key down, so a pressed key shows its neighbor's wall |
| `plates/b.png` | every black key down |
| `plates/btn.png` | every button down |
| `plates/instrument.json` | the control map, in the plates' pixels: `plate` size, `knobs` (center `c`, top radii `rx` `ry`, base `b` `bx` `by`), `buttons` (`tl`, `br`, `led`), `lcd` (four corners), `keys` (`midi`, `kind`, `poly`) |

When a key or button is played, the page clips its outline from the matching plate and draws it over the picture.

## Render it

The kit ships the half-size set (1920 x 900), so the page plays as soon as it's opened. Full size is one command away:

```bash
./render.sh plates-full            # 3840 x 1800 at 64 samples: about 25 to 30 min a pass on a quad-core Intel Mac
./render.sh --half plates          # the shipped set: 1920 x 900 at 24 samples, about 4 min a pass
```

`BLENDER=/path/to/blender` if Blender isn't in `/Applications`. To change the model, edit `make_instrument.py` and run a
single pass: `blender -b -noaudio -P make_instrument.py -- <out_dir> up`. Its settings:

| Variable | What it sets |
|---|---|
| `KIT_PCT` | render size, as a percent of 3840 x 1800 (the map follows it) |
| `KIT_SAMPLES` | Cycles samples |
| `KIT_CROP` | `x0,y0,x1,y1` from 0 to 1, top left: render a close-up only |
| `KIT_LOOK`, `KIT_EXP` | the AgX look and the exposure |
| `KIT_MAP_ONLY` | write the control map, render nothing |
| `KIT_FONT_DIR` | where Arial, Arial Bold and Arial Black are read from (default: the Mac's system fonts). Fonts are read at render time and never shipped |

Point the page at your own plates by replacing the files in `plates/`, keeping their names.
