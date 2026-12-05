# The demo pedal

A neutral enclosure to try the look on: a painted box (95 × 120 × 36 mm) with two knobs, a toggle, a footswitch and an
LED, so the light, the metal and the shadows show at once. Its shape is nobody's pedal.

`out/` holds it built: `enclosure.glb` and `enclosure.controls.json`. The kit's `look.json` points the viewer at them.

## Rebuild it

```bash
blender -b --factory-startup -noaudio -P look/demo/make_enclosure.py -- look/demo/out --color "#8a9aa8"
```

`--color` is the paint, as `#rrggbb` (default a quiet grey-blue). The viewer reloads the model when the file changes.

## What the viewer expects of a model

- glTF axes: +X right, +Y up, +Z toward the player. The origin is the box's center, so the top face is as far above it
  as the bottom is below.
- Each movable part is its own node, resting unturned, its origin at its pivot. A knob turns about its up axis; at 0.5
  it points the way it was built (here, straight to the back). A toggle leans about its front-to-back axis,
  `kToggleTiltDeg` each side. A footswitch sinks `kPressMm` while held. Everything that doesn't move is one node.
- `enclosure.controls.json` lists the controls: `id`, `node`, `kind` (`knob`, `fader`, `wheel`, `toggle`,
  `footswitch`, `button`, `stepper`, `key` or `led`), `param` (the plugin's parameter index), `positions` for a toggle
  or a stepper, `follows` for an LED. A `button` sinks while held and steps the `stepper` it names (`steps`) by `by`
  (-1 or 1), stopping at the ends; a stepper is a parameter with no part of its own (an octave). An LED may carry its
  lit `color` (linear RGB) and `lit: "off-center"` to light while what it follows is away from the middle.
- Materials named as in `look.json`, so the checks can measure each one.
