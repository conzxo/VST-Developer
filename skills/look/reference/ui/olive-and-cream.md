# Olive and cream

A four-operator FM synth with a short all-black keyboard: a deep olive-green panel holding the operators, a cream
enamel band across the middle holding the envelope, character and LFO controls, a wide dark green display at the top,
and 44 keys whose naturals are black as well as their sharps. Cream-capped knobs on the olive, black-capped knobs on
the cream, slim chrome lever switches with tiny pilot lamps above them. It reads as a 1970s military-surplus or
broadcast instrument dressed for the studio: olive drab, cream, black, and soft window light.

Read [the method](photoreal-plate-method.md) first; this page only gives what is particular to this style.

## The whole look

Three horizontal bands: olive panel over the top half, a cream band a seventh of the plate tall, then a black lid strip
and the black keybed. Inverting the expected keyboard (black naturals) is the style's signature; inverting the knob
color between the olive and the cream bands is its second.

What makes it feel real:

- **Olive is a dark, warm, greyed green.** It measures `#2F2F25` in the open and `#373A30` toward the top, with
  dominant tones `#3D4034` and `#35382C`. Never a saturated army green; at a glance it reads almost black-brown.
- **The cream band is enamel.** `#E4D8BD` in the light, `#EADEC2` at its brightest, and `#99917E` where a shadow
  crosses it: a warm, slightly yellow ivory with a soft sheen.
- **Window light.** Soft diagonal bands of shadow cross both the olive and the cream, stronger on the cream where they
  show best: a room light coming through a frame, as in several of the styles.
- **Rounded boxes.** Every section is a cream outline with generously rounded corners (on the olive) or a dark outline
  (on the cream band), its title breaking the top line in bold caps.
- **The display is deep green-black glass**, `#151E1A`, set flush in a thin black frame.

Typography: a bold grotesque in caps for section titles (OPERATOR 1, ALGORITHM, CHARACTER) and knob labels (WAVE,
RATIO, LEVEL), cream on the olive (`#EFEAD8` at full strength) and near-black on the cream band; tiny scale numbers
(0 and 10 at the ends of each arc, 0.5 to 12 around the ratio knobs); each knob sits in a thin arc of scale line with a
tick at each end, and stepped knobs have a dashed arc with small wave icons or numbers at each step. The product name
is set large at the top left in a heavy grotesque, the first half in cream and the second in a lighter tint, with two
lines of small monospaced spec text under it. A small "model" line and the maker's wordmark sit on the black lid strip.

## Materials and color

| Surface | Finish | Measured |
|---|---|---|
| Olive panel | Painted metal, satin, fine texture | open `#2F2F25`, top `#373A30`, shadow `#1D1D14`; dominant `#3D4034`, `#35382C`, `#262622` |
| Cream band | Gloss enamel | lit `#E4D8BD` (to `#EADEC2`), in shadow `#99917E` |
| Legends on olive | Cream print | `#EFEAD8` at full strength |
| Section outlines on olive | Cream lines | `#EEEAD9` |
| Legends on cream | Near-black print | `#1F1F19` |
| Display | Green-black glass | `#151E1A` |
| Wordmark | Cream, heavy | `#F7F2E1` |
| Cheeks and case | Black satin | `#1A1B17` |
| Lid strip | Black with a bright chamfer along its edge | `#3C3C3C`, chamfer `#FFFFFF` |
| Keybed back | Dark grey felt | `#2B2C2A` |
| Natural keys | Black satin plastic | `#181817`, edge up to `#585857` |
| Sharp keys | Dark grey gloss with a bright bevel | `#333333`, bevel up to `#F0F1F1` |
| Knob caps on olive | Cream plastic | `#DAD0B7`, highlight `#FFFFFE` |
| Knob caps on cream | Black plastic | `#393832`, highlight `#AEAEAB` |
| Lever switch | Polished lever | `#8B877D` average, `#F8F6F2` highlight |
| Pilot lamp | Grey lens off, white lit | off `#716F6E`, on `#FFFFFF` |

The plate averages a luminance of 0.248 (10th percentile 0.062, median 0.172, 90th 0.681): the cream band and the
legends are the bright tenth. Dominant colors: `#262622` 33 percent, `#0B0B0A` 16 percent, `#3D4034` 14 percent,
`#35382C` 10 percent, `#585856` 4 percent, `#151E19` 3 percent, `#D0C6AE` 2 percent, `#1A1A16` 2 percent. 4 by 3 grid:
top `#3F4035` `#34372D` `#2F332A` `#3F4136`; middle `#565348` `#656154` `#676456` `#646154`; bottom `#252523`
`#252524` `#272726` `#262624`.

Card colors from the spec: background `#1A2430` (a blue-black), badge `#7FD0E6` (a pale cyan): the card is cool
where the instrument is warm.

## Light and camera

The camera is straight above and orthographic; the layout records a panel tilt of 18 degrees in the model. Knobs are
near-circles (frames 74 by 78 and 74 by 77, a touch taller than wide from the tilt).

The key light is soft, high and off to one side, passing through a window frame: wide soft diagonal bars of shadow
cross the whole panel, most visible on the cream band where shadow and light differ by about
75 levels. Knob shadows are short and soft. The keys sit under the lid strip's shadow at the back and
catch a thin highlight along each sharp's top bevel.

## Layout

The plate is 2,528 by 1,791 px (about 1.41 to 1), alpha cover 0.996. In fractions of the plate:

- **Cheeks:** narrow black blocks at u 0.0 to 0.03 and 0.97 to 1.0.
- **Top row**, v 0.05 to 0.25: the product name and spec lines (u 0.04 to 0.22); ALGORITHM (u 0.24 to 0.35: algorithm
  A and B, morph, feedback); the display (centered at u 0.539, v 0.164, 0.336 wide by 0.120 tall); VOICE (u 0.72 to
  0.875: three mode levers, glide, bend, velocity); OUTPUT (u 0.885 to 0.96: volume, spread).
- **Operator row**, v 0.27 to 0.45: OPERATOR 1 to 4 and DCW, five equal boxes, each with wave, ratio (or cutoff, wave
  and envelope for DCW) and level on top and A, D, S, R below.
- **Cream band**, v 0.46 to 0.61: TIMBRE ENV (u 0.04 to 0.28: A, D, S, R, amount, a loop lever), CHARACTER (u 0.29 to
  0.70: stack, grit, tilt, body and six levers for era, phase and spread), LFO (u 0.71 to 0.96: rate, wave, delay,
  vibrato, timbre and a sync lever).
- **Lid strip:** v 0.61 to 0.64, the model line at the left and the maker's wordmark in the middle.
- **Keybed:** v 0.65 to 0.96, u 0.09 to 0.91: 44 keys from F (note 41).

Every knob is the same size: d_u 0.0293 by d_v 0.0436 (cream band 0.0430). Levers are d_u 0.0095 by 0.030, their lamps
0.006 by 0.008 just above them.

## The assets

All 12 files, by role.

### `plate`

2,528 by 1,791, RGBA: every knob position a black hole (`#000000`), every lever position bare, the lamps dark, the
display empty, the keys at rest. The window bars are baked in.

### `kn_field` and `kn_band`

Two knob strips, 64 frames over 270 degrees, serve every knob. `kn_field` (74 by 78 px frames) is the knob on the
olive: a small cream cap (`#DAD0B7`) with a soft gloss and a thin black pointer line, on a short black knurled skirt.
`kn_band` (74 by 77) is the knob on the cream band: the same shape with a black cap (`#393832`) and a white pointer.
Stepped and integer knobs (waves, ratios, algorithm numbers, bend range) use the same strips and snap.

### `tog`

A two-frame strip of 24 by 54 px frames: a slim polished lever on a small round bushing, tipped up in one frame and
down in the other, with its highlight moving from its top to its bottom.

### `lamp`

A two-frame strip of 15 px frames: a tiny grey pilot lens (`#716F6E`) when off, a fully white lit dot when on. Each
lever has a lamp above it (`lamp_strip` and `lamp_u`, `lamp_v` in the layout).

### `key_w` and `key_b`

The keys come as two strips, one frame per key, each frame showing that key pressed: `key_w` has 26 frames (the 26
naturals) of 358 by 670 px, `key_b` 18 frames (the 18 sharps) of 222 by 497. Each key in the layout has its rect
(`x0_n` to `x1_n`, `y0_n` to `y1_n`), its strip and frame, where the sprite sits (`su`, `sv`, `sdu`, `sdv`) and an
`influence` value: how much its press darkens its neighbors. Naturals are black satin (`#181817`); sharps are dark
gloss with a bright top bevel.

### `card`

1920 by 1080, RGBA, 66 percent opaque, average `#49483F`: the instrument straight on, centered.

### `hero_N`

Two JPGs of 3,682 by 1,512, averaging `#3A3A2A`: low three-quarter views against a yellow-green wall. One looks at the
product name and the algorithm box, the display lit with the live UI; the other along the voice and output boxes and
the operator row. Warm light rakes across the cream knobs.

### `layout.json`

`engine`, `display_name`, the `chassis`, the `screen` (center and size), `tilt_deg` 18, 11 `sections`, the `keybed`
(44 keys from note 41), 63 controls (kinds `knob`, `choice` with `caps` and `values`, `int`, `bi`, `toggle` with a
lamp strip), the four strips and the `keys` list.

### `spec.json`

Engine, display name, a parameter prefix, `panel_columns` 24, the card (16 voices, no filter, a character line, hero
`#1A2430`, badge `#7FD0E6`), 11 sections and 63 controls.

### The strips

| Role | Label | Frames | Frame px | Travel | Center (u, v) | Width (d_u) | Steps |
|---|---|---|---|---|---|---|---|
| `kn_field` | WAVE | 64 | 74 x 78 | -135 to 135 deg | 0.095, 0.330 | 0.0293 | SINE HALF FULL QUARTER ALT CAMEL SQUARE SAW PULSE 12 PULSE 25 PULSE 75 TRI 4BIT |
| `kn_band` | A | 64 | 74 x 77 | -135 to 135 deg | 0.065, 0.532 | 0.0293 |  |
| `tog` | LOOP | 2 | 24 x 54 |  | 0.254, 0.529 |  |  |
| `lamp` |  | 2 | 15 x 15 |  |  |  |  |
| `key_w` |  | 26 | 358 x 670 |  |  |  |  |
| `key_b` |  | 18 | 222 x 497 |  |  |  |  |

## Building it

1. **Case:** a black tub with narrow cheeks, a slightly tilted olive panel, a cream enamel band inset across it, a
   black lid strip with a polished chamfer, and the 44-key bed under it.
2. **Olive:** base near `#30321F`, roughness about 0.6, faint grain. **Cream:** base near `#E6DAC0`, roughness about
   0.25 so it catches the window light.
3. **Print** cream on olive, near-black on cream; rounded section boxes; knob arcs with end ticks, dashed for steps.
4. **Keys:** black satin naturals, dark gloss sharps with a lit bevel.
5. **Light:** a soft high key through a window gobo, so bars fall across both bands.
6. **Render** the plate with knob holes and levers removed, two knob strips (one per band), the lever, the lamp, and
   every key pressed into its strip.
7. **Check:** the cream band stays the brightest large area; the olive stays below about 0.25 luminance; the knob caps
   invert between bands.

What gives a copy away: a bright military green; white instead of cream; white naturals; the same knob color on both
bands; square-cornered boxes; no window bars on the cream band.
