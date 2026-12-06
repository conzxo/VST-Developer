# The UI styles

Twelve photoreal instrument UIs, written down in enough depth to rebuild their finish from words and numbers. Eleven
are rendered plates; the twelfth, the wedge pedal, ships as a live 3D model the look kit can install. Each is
a style a new plugin can be built to, not a product to copy: no picture ships with the suite, and none of the docs
gives a product's name or a maker's wordmark. Every number in them was measured from the finished assets: plate and
sprite sizes, frame counts, knob travel, positions as fractions of the plate, and colors sampled from the pixels.

Use them when a plugin needs a hardware look and the user has no reference of their own, when the user's words point
at one of these looks ("a black synth with wood ends", "a cream desktop box with blue knobs"), or as the quality bar
for any photoreal UI: a new look is finished when it holds up next to these at 100 percent zoom.

## Start here

[The photoreal plate method](photoreal-plate-method.md): how the eleven plates are built (one rendered plate, a filmstrip
per moving part, sprites per key, live screens under glass, the layout and spec files, cards and hero shots), the
numbers they share, and the checks that tell a finished UI from a drawn one.

## The styles

| Style | What it is | Plate | Controls | Keys |
|---|---|---|---|---|
| [Walnut-cheek keyboard](walnut-cheek-keyboard.md) | Matte black panel between walnut cheeks, six columns, a big spun-metal cutoff knob, lit touch strips | 2,800 by 1,682 | 40 knobs, a toggle, 9 LEDs, 2 touch strips | 49, a sprite per key and per pair |
| [Boxed black slab](boxed-black-slab.md) | Worn black panel with white-outlined boxed sections, red segment readouts, a grey square pad | 2,944 by 1,938 | 60 knobs, 26 LEDs, 8 toggles, 2 wheel grips | 61, one sheet |
| [Navy rack with screen](navy-rack-crt.md) | Navy enamel modules with cream legends in a two-tier rack, a curved CRT screen, black modules beside | 2,600 by 1,653 | 51 knobs on two planes, lit square keys, 43 drawn lights | none |
| [Olive and cream](olive-and-cream.md) | Olive-green panel over a cream strip, wide display, black keys with black naturals | 2,528 by 1,791 | 2 knob designs for 63 controls, levers with lamps | 44, black naturals, a strip per color |
| [Silver workstation](silver-workstation.md) | Brushed silver 61-key workstation, a yellow-green LCD, fader banks, numbered blue section tabs | 2,636 by 971 | 30 knobs, 9 faders, 2 wheels | 61, one atlas |
| [Neon header dark](neon-header-dark.md) | Charcoal panel with violet and cyan header bars, black LCD tiles, a neon wordmark | 2,718 by 1,499 | 41 knobs, 4 pads, 2 toggles, 13 tiles, 2 wheels | 49, a sprite per key |
| [Minimal black console](minimal-black-console.md) | A plain black desktop console with a huge screen, chrome-skirted knobs and lit square keys, lower-case labels | 2,522 by 1,493 | 26 knobs, 7 lit keys | none |
| [Black module rows](black-module-rows.md) | Separate black modules with white outlines, arrow-ring knobs, a small grey screen, chrome paddles | 2,800 by 1,558 | 49 knobs (6 with 5 looks), 2 paddles in 5 strips | 49, a sprite per key and per pair |
| [Cream desktop](cream-desktop.md) | Cream enamel desktop with navy racing stripes, cream and blue knobs, long raking shadows | 2,528 by 1,620 | 62 knobs from 4 pointer strips, 6 buttons, 5 LEDs, the knobs baked into the plate | none |
| [Wood-cheek desktop](wood-cheek-desktop.md) | Large black desktop module between orange wood cheeks, grey wedge keys with red lamps, red segment readouts, red dot touch strips | 3,884 by 2,196 | 47 knobs, 39 keys, 3 octave readouts, 2 touch strips, one strip each | none |
| [Black desktop module](black-desktop-module.md) | The same control kit in a smaller all-black case, the screen at the upper left | 3,886 by 2,125 | 30 knobs, 24 keys, 2 octave readouts, 2 touch strips | none |
| [Wedge pedal with black cheeks](wedge-pedal.md) | A big glossy pedal sloping up to a tall back, thin matte black cheeks flush with the face, ribbed knobs with metal caps, paddle switches, rubber footswitches | a 3D model, 184 by 164 mm, `--demo wedge` | 9 knobs, 6 three-way switches, 2 footswitches, 2 LEDs, 2 DIP banks | none |

## How the look skill uses them

1. Pick the closest style from the table, or two if the user's look sits between them.
2. Read [the method](photoreal-plate-method.md), then that style's doc.
3. Build to its numbers: the same kind of plate, frame counts, travel, light and palette, with the user's own panel,
   labels, sections and name. Never its product name, its wordmark or its exact panel.
4. Hold the result to the doc: its measured colors, its luminance spread, its knob sizes as fractions of the plate,
   and the "what gives a copy away" list at the end of each doc.
