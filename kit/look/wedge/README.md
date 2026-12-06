# The wedge pedal

The look kit's third demo: a big pedal built to the [wedge pedal style](../../../skills/look/reference/ui/wedge-pedal.md).
The face is 184 mm wide and slopes up from the footswitches to a back wall 30 mm taller than the front. Thin matte
black cheeks sit flush with the face. Nine knobs sit in three rows, with a 3-way switch under each knob of the lower two
rows, and there are two footswitches with an LED each. On the back wall are two big DIP banks, four jacks and a power
jack. Use it as the starting point for any pedal with many controls.

Its knob, switch, footswitch and LED are this kit's own designs, and they work like any pedal's:

| Part | What it looks like | How it moves |
|---|---|---|
| Knob | Matte black, 16 mm across, 40 fine vertical ribs, a recessed aluminum cap with an engraved line at 12 o'clock | turns `kKnobSweepDeg` about its axis |
| Switch | A short black lever that flattens into a paddle, on a black nut and bushing | throws `kToggleTiltDeg` left or right of center: 3 positions |
| Footswitch | A low rubber cap just proud of a thin chrome ring, on a chrome nut | sinks `kPressMm` while held |
| LED | A light pipe nearly flush with the face, in a thin black ring | lights while its footswitch is on |

`out/` holds it built: `wedge.glb` (under 2 MB) and `wedge.controls.json`. Open it in the viewer with
`node bin/serve-look.mjs look`, then `http://127.0.0.1:8765/viewer/?look=/wedge/look.json`.

## Rebuild it

```bash
blender -b --factory-startup -noaudio -P look/wedge/make_wedge.py -- look/wedge/out --color "#ECEDED"
```

`--color` is the face's paint, as `#rrggbb` (default a glossy off-white). The sizes, the rows and columns and every
part's dimensions are named constants at the top of `make_wedge.py`: change the layout there, never by moving parts in
the file it writes.

## What it expects of the viewer

The movable parts rest at the face's tilt: each node's rotation is a turn about X by the slope (`atan(30 / 164)`), and
nothing else. The viewer turns, leans and presses each part about that resting turn, so a knob turns about its own
sloped axis and a footswitch sinks into the face, not straight down. Everything that doesn't move is the `enclosure`
node: the body, the cheeks, every nut and bushing, the DIP banks and the jacks.

The controls: knobs `knob_1` to `knob_9` (parameters 0 to 8, back row first, left to right), switches `toggle_1` to
`toggle_6` (parameters 9 to 14, `positions: 3`, under knobs 4 to 9), footswitches `footswitch_1` and `footswitch_2`
(15 and 16), and `led_1` and `led_2` following them.
