# Navy rack with screen

A wavetable synth built as a two-tier rack of modules: an upright face holding a big curved CRT monitor and the
oscillator modules, and a sloped deck below holding the modulation and filter modules. The modules are navy enamel
with cream legends, the right-hand and lower-right ones black; the knobs have cream caps on black knurled skirts, one
has an orange cap, and the buttons are square cream keys that light warm. It reads as a 1980s studio computer
instrument: a monitor, metal modules with part numbers on them, and a lot of small lights.

Read [the method](photoreal-plate-method.md) first; this page only gives what is particular to this style. This is
the one style rendered from a raised angle onto two planes, so every control carries a height (`d_v`) as well as a
width (`d_u`).

## The whole look

The picture is mostly navy and black: navy modules (`#30487F` on the face, `#22396B` on the deck, the deck darker
because it faces the light less directly), black modules and rack metal around them (`#0E0F10` dominant), and the CRT
as a large dark green-black rounded rectangle on the left half of the face. Cream is the accent: legends, knob caps
and buttons. Orange appears once, on one knob. Small red, amber and green lights are scattered over every module.

What makes it feel real:

- **Modules, not a panel.** Each section is its own plate with a thin gap around it, two screws in its top corners,
  a small part number and name printed at its lower left (in the manner of a catalog code), and a "CAL" label with a
  tiny trim screw at its lower right. Their edges catch a hair of light.
- **Enamel, not paint.** The navy has a slight sheen and a soft orange-peel texture; legends print on it in a warm
  off-white (`#F4F6FA` at full strength) with crisp edges.
- **A real tube.** The CRT is a curved rounded rectangle (corner radius about 49 px on the plate) set in a black bezel,
  green-black (`#171B1B` in the middle, `#0F1413` in the corners), with a soft reflection of the room across its
  upper half.
- **The rack.** A dark slotted grille runs across the very top (vent slots), black rails run down both sides, and the
  deck ends in a plain black front strip.

Typography: a clean grotesque in cream caps; module titles (OSC A, FILTER, LFO 1) bold at the top left of each module
followed by a thin cream rule running to the right edge; knob labels under the knobs, scales as small numbers at the
ends and middle of each knob's travel (0, 5, 10; -5, 0, +5; 1, 8; 20, 1k, 20k) with fine tick marks around the skirt.
The product wordmark sits at the top right of the face in a heavy wide white sans with a small subtitle line beside it;
the maker's wordmark is small and white on the face above the monitor.

## Materials and color

| Surface | Finish | Measured |
|---|---|---|
| Face modules | Navy enamel, soft sheen, fine orange peel | `#30487F` (from `#2F477E` to `#314980`) |
| Deck modules | The same enamel, turned away from the light | `#22396B` (from `#203564` to `#233A6C`) |
| Black modules and rack | Black satin paint | `#0E0F10` dominant, `#212324` on lit edges |
| Legends on navy | Cream print | `#F4F6FA` at full strength, `#6B7BA1` averaged over a word |
| CRT face | Curved green-black glass, unlit | center `#171B1B`, corners `#0F1413` |
| CRT bezel | Matte black | `#010101` |
| Top grille | Black metal with vent slots | `#2C3142` average, slot interiors `#000003`, lit edges `#434653` |
| Side rails | Black metal | `#1A1A1B` |
| Deck front strip | Black | `#151515` |
| Knob caps | Cream plastic | `#E6DDC9` at the center of the cap |
| Orange knob cap | Saturated orange plastic | `#FFA04F` at the center |
| Square keys, unlit | Cream plastic | `#B7B0A2` (up), `#AFA89B` (down) |
| Square keys, lit | Warm lit cream | `#F4F0E5` (up), `#F1EDE1` (down) |
| A lit key as baked in the plate | Tan, lamp on | `#846A4C` |
| LED meter at rest | Dark green lenses | `#19221C`, brightest `#294C2F` |

The plate averages a luminance of 0.169 (10th percentile 0.048, median 0.145, 90th 0.282): a dark, low-contrast
picture with no bright band, because there are no keys. Dominant colors: `#0E0F10` 36 percent, `#233B6D` 15 percent,
`#212324` 10 percent, `#324A81` 7 percent, `#2D457B` 6 percent, `#363B4C` 5 percent, `#383A3C` 3 percent, `#151A1A`
3 percent. In a 4 by 3 grid: top row `#1F252D`, `#353C4C`, `#314064`, `#262930`; middle `#181F29`, `#1E2839`,
`#2C3F67`, `#20242E`; bottom `#1D2B47`, `#1E2C49`, `#1C2437`, `#1A1C23`.

Card colors from the spec: background `#262018` (a warm brown-black), badge `#E0B070` (a warm sand).

## Light and camera

The camera is orthographic, raised 35 degrees above the desk. The face is tilted 70 degrees and the deck 25 degrees,
so the face is seen nearly square on and the deck is foreshortened: knobs on the face are slightly tall ovals (frames
97 by 112 px) and knobs on the deck a little taller still (99 by 121). The plate is cropped from a 2,600 by 1,749
render to 2,600 by 1,653, and the scale is 3.05 px per millimeter: the case is 852 mm wide, the face 311 mm tall and the
deck 175 mm deep.

The key light is large, soft and high, in front of the rack: the face, turned toward it, is lit more than the deck,
which is why the same enamel measures about 14 levels darker on the deck. The CRT carries a broad soft reflection
across its upper half. Shadows under the knobs are short and soft. The light is even overall; there are no window
bands in this style.

## Layout

The plate is 2,600 by 1,653 px (about 1.57 to 1), alpha cover 0.988. From the layout and the plate, in fractions of
the plate:

- **Top grille:** v 0.0 to 0.05, the full width.
- **Face** (upper plane), v 0.06 to 0.62:
  - The CRT: bezel u 0.042, v 0.097, 0.394 wide by 0.497 tall; glass u 0.050, v 0.110, 0.378 by 0.445; tube u 0.061,
    v 0.126, 0.356 by 0.413 (aspect 1.356, corner radius 48.8 px). A small red power LED sits above its top left.
  - OSC A above OSC B, navy, u 0.45 to 0.76, each a module with mode keys, table, position, warp and amount on the top
    row and unison, detune, octave, coarse and level below.
  - SUB / NOISE and TIME, black, u 0.77 to 0.96, top: sub and noise knobs, a sub-octave key pair, the chrono knob
    with its orange cap, a four-digit red seven-segment window, and a large square "devour" key.
  - VOICE and OUTPUT, black, u 0.77 to 0.96, bottom: mode keys, glide, bend and velocity, a column of meter LEDs, and
    volume and spread.
- **Deck** (lower plane), v 0.65 to 0.92: TRAVEL, FILTER, FILTER ENV and AMP ENV (navy), LFO 1 and LFO 2 (black),
  left to right, each a module with keys at its top and two rows of knobs.
- **Front strip:** v 0.93 to 1.0.

Every knob is d_u 0.037 to 0.038 wide (one size throughout, unlike the other styles); the face knobs are d_v 0.068 tall
and the deck knobs 0.073. Square keys are about 0.022 by 0.033 on the face.

The layout also records each section's box in millimeters on its plane, which is how the renderer placed the
modules.

## The assets

All 13 files, by role.

### `plate`

2,600 by 1,653, RGBA: the rack with every knob position a black hole (`#000000`), every key at its default (one lit
tan where a default is on), every LED dark, the seven-segment window dark, the CRT unlit.

### The knobs: `kn_face`, `kn_deck` and `kn_orange`

Only three knob strips serve all 51 knobs: the plugin draws the same strip at each knob's position. Each is 64 frames
over 270 degrees (-135 to +135). `kn_face` (frames 97 by 112) serves the 25 knobs on the face; `kn_deck` (99 by 121)
the 25 on the deck, drawn taller for the deck's angle; `kn_orange` (98 by 114) the one chrono knob.

The knob: a black plastic skirt with fine vertical knurling and a thin bright rim, a flat cream cap (`#E6DDC9`) with a
soft gloss, and a black pointer line from the center to the cap's edge. The orange knob is the same with a saturated
orange cap (`#FFA04F`) and a white pointer. Each frame includes the knob's short soft shadow.

Stepped knobs (wave tables, warp modes, unison counts, octaves, filter models) carry `steps` and `values` in the layout
and use the same strips. Bipolar knobs (`kind: "bi"`) rest at the middle.

### The keys: `key_face`, `key_deck` and `key_devour`

Square cream push keys, 4 frames each in the order `up_off`, `up_on`, `down_off`, `down_on`: `key_face` (58 by 54
px frames) for the face's mode and sync keys, `key_deck` (57 by 55) for the deck's, and `key_devour` (125 by 90) for the
one large key in the time module. Unlit they are a matte cream (`#B7B0A2`); lit, the whole cap glows a warm cream
(`#F4F0E5`), as if a lamp sat under it. Pressed, the cap sinks a little and darkens a few levels. A choice control
lists one cap per value (`caps`), each with its own position, hit rect and `lamp_u`, `lamp_v`.

### `glass`

982 by 738, white with alpha only (peak 76 of 255, mean 21.5), placed over the tube at pixel (131, 183): a broad
curved sheen across the upper part of the tube, stronger than the flat-screen styles because the tube bulges toward
the light. The plugin draws its live UI in the tube rect, clipped to the rounded corners, then lays this on top.

### The lights (drawn live)

No sprite files: the layout lists 43 small rects, each with a color name, and the plugin draws them as lit dots:
16 red voice LEDs, 8 amber status LEDs, a meter of 7 green, 2 amber and 1 red, amber LEDs beside the modulated knobs and
the LFO and travel rates, one per envelope, and a red power LED. The seven-segment window (u 0.912, v 0.214, 0.037 by
0.021) lists every segment of its four digits as its own rect (`0a` to `3g`), so the plugin lights segments directly.

### `card`

1920 by 1080, RGBA, 73 percent opaque, average `#2B3346`: the whole rack straight on, centered.

### `hero_N`

Two JPGs (3,682 by 1,512 and 3,840 by 1,512), averaging `#2B2A38`: low three-quarter close-ups against a warm orange
wall. One looks across OSC A with its cream knobs in sharp focus and the CRT melting into blur at the left; the other
across the envelope and LFO modules on the deck. The light is warm and raking, picking out the knurling on every skirt.

### `layout.json`

`engine`, `display_name`, the `source` (frame size, crop and the camera: orthographic, 35 degree elevation, 70 degree
face, 25 degree deck, 3.05 px per mm), `panel_mm`, `sections` (12, each on the face or the deck with its box in
millimeters), the `chassis`, `lcd` (the tube rect with its aspect and corner radius), `screen` (glass, tube, bezel and
the overlay's pixel rect), `sevenseg`, 43 `leds`, the strips, and 62 controls. Kinds: `knob`, `bi` (bipolar), `step`
(with a step count), `choice` and `toggle` (with `caps`).

### `spec.json`

Engine, display name, a parameter prefix, `panel_columns` 24, the card (16 voices, the filter types, a character line,
hero `#262018`, badge `#E0B070`), 12 sections and 62 controls.

### The control strips

| Role | Label | Frames | Frame px | Travel | Center (u, v) | Width (d_u) | Steps |
|---|---|---|---|---|---|---|---|
| `kn_face` | TABLE | 64 | 97 x 112 | -135 to 135 deg | 0.549, 0.169 | 0.0373 | BASIC SAW-SQR PULSE FOLD HARMONIC GLASS DIGITAL BELL FORMANT HOLLOW GRIT SINE-NOISE USER |
| `kn_deck` | RATE | 64 | 99 x 121 | -135 to 135 deg | 0.067, 0.724 | 0.0381 |  |
| `kn_orange` | CHRONO | 64 | 98 x 114 | -135 to 135 deg | 0.931, 0.169 | 0.0377 |  |
| `key_face` | MODE | 4 | 58 x 54 | up_off, up_on, down_off, down_on | 0.498, 0.163 |  | TABLE ANALOG |
| `key_deck` | SHAPE | 4 | 57 x 55 | up_off, up_on, down_off, down_on | 0.126, 0.727 |  | ONE-WAY BOUNCE LOOP |
| `key_devour` | DEVOUR | 4 | 125 x 90 | up_off, up_on, down_off, down_on | 0.931, 0.279 |  |  |

## Building it

1. **Model the rack:** a black case with side rails, a slotted top grille, an upright face and a sloped deck. Each
   section is a separate module plate with a 1 to 2 mm gap around it, two corner screws, and its code and CAL label.
2. **Enamel:** navy base near `#2E4680`, roughness about 0.35, a fine orange-peel bump. Black modules in satin black.
3. **Legends** as cream print, titles bold with a rule to the module's right edge.
4. **The CRT:** a curved glass surface over a green-black phosphor, in a deep black bezel, corner radius about 16 mm.
5. **Camera:** orthographic, raised 35 degrees, so both planes are visible; record the px per mm.
6. **Light:** a large soft key high in front, a dim fill, an environment for the CRT to reflect.
7. **Render the plate** with knobs removed (black holes) and every light off, then one knob per plane in 64 frames,
   one orange knob, and the three key sizes in their four states.
8. **Check:** knob ovals must match the plane they sit on; navy stays near `#30487F` on the face and `#22396B` on the
   deck; the CRT reflection stays soft and curved.

What gives a copy away: a flat single panel instead of modules; the same navy on both planes; round knobs on the deck;
a flat black screen with square corners; white legends instead of cream.
