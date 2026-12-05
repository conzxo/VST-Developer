# Neon header dark

A 49-key virtual-analog synth with a 1980s neon accent: a charcoal panel divided by thin white rules, each section
headed by a solid violet or cyan bar with bold white caps, small black dot-matrix LCD tiles reading out modes in a
white pixel font, black ridged knobs, four lit select pads, two chrome bat toggles, a preset LCD, and a large neon
wordmark (violet-to-cyan speed lines with a four-pointed star) glowing on the panel. Pitch and mod wheels sit at the
left of the keybed. It reads as an 80s digital polysynth seen through a synthwave poster.

Read [the method](photoreal-plate-method.md) first; this page only gives what is particular to this style.

## The whole look

The panel is a flat dark charcoal (`#29292A` in the open) with almost no texture; the color comes entirely from the
header bars and the wordmark. The bars are saturated and flat: violet for oscillators, motion and filter (from
`#634DE7` to `#9283EF`), cyan for glide, ensemble, voice, envelopes and LFOs (`#20CAF4` to `#9FE9FB`). Each bar carries
its title in heavy white caps and runs into a thin rule of the same color across the top of its section. Bright white
hairlines (`#FFFFFF` at their core) divide the panel into its grid.

What makes it feel real despite the graphic accents:

- **Soft room light across a matte panel.** The panel shows a gentle gradient and soft broad shadows; the bars, being
  printed, pick up the same falloff.
- **Readouts that are real displays.** Every mode readout is a small recessed black tile with a dot-matrix font that
  glows white with a soft bloom (`#FFFFFF` at its brightest, `#727273` averaged over a tile).
- **Ridged knobs.** Black, with a ring of fine vertical ridges around the rim and a small white indicator, each
  sitting in a thin printed arc scale with end ticks.
- **A glowing wordmark.** The product logo at the lower left of the panel is printed in violet and cyan stripes with a
  white star, and it glows faintly (a halo of `#A09DB5` around it).

Typography: heavy condensed white caps in the header bars (OSCILLATORS, MOTION, GLIDE, ENSEMBLE, VOICE, ENVELOPES,
FILTER, LFOS); bold white caps under each knob (SOURCE, SHAPE, ATTACK, RATE, DEPTH); small grey caps for captions under
tiles and group lines (TYPE, PATTERN, WAVE SHAPING, CLOCK / STEPS, 2 ms - 20 s, 0.01 - 80 Hz); a monospaced dot-matrix
face in the LCD and tiles. The maker's wordmark sits at the left of the keybed, above the wheels.

## Materials and color

| Surface | Finish | Measured |
|---|---|---|
| Panel | Matte charcoal paint, nearly textureless | open `#29292A`, shadow `#1E1E1F`; dominant `#242425`, `#363637` |
| Violet header bars | Flat printed violet | `#634DE7` to `#9283EF`, text `#FFFFFF` |
| Cyan header bars | Flat printed cyan | `#20CAF4` to `#9FE9FB`, up to `#34D1F8` on the top rule |
| Rules and dividers | Bright white hairlines | `#FFFFFF` core, `#A3A3A3` averaged |
| Knob labels | White print | `#B8B5BC` |
| Mode tiles | Recessed black glass, white dot-matrix glow | `#727273` averaged, `#404141` darkest, `#FFFFFF` lit pixels |
| Main LCD | Black glass, grey captions, white values | `#313233`, text up to `#C9CCD1` |
| Wordmark glow | Violet and cyan stripes, white star, soft halo | `#A09DB5` averaged, `#474A57` at the halo's edge |
| Wheel area and keybed sides | Near black | `#080809`, `#222223` |
| White keys | Bright white plastic | `#D0CFCD`, `#FDFDFC` dominant |
| Black keys | Gloss black | `#0D0D0D` dominant |
| Select pads, lit | Each its own color | `#FF822E`, `#FF2E33`, `#FF2E8B`, `#FF2EE3` |

The plate averages a luminance of 0.236 (10th percentile 0.063, median 0.173, 90th 0.499). It is the one style whose
plate is fully opaque (RGB, alpha cover 1.0): the whole frame is the panel. Dominant colors: `#242425` 36 percent,
`#363637` 18, `#0D0D0D` 18, `#696969` 5, `#545455` 4, `#2E2E31` 3, `#FDFDFC` 2, `#E5E4E1` 2. 4 by 3 grid: top
`#29292E` `#2C2F31` `#353A3E` `#2E2D30`; middle `#33343D` `#292C2E` `#2B2D2F` `#2D2D2F`; bottom `#3A3A3B` `#5F5E5E`
`#656464` `#5D5D5D`.

There is no spec file for this style, so no card colors.

## Light and camera

The camera is straight above; the plate is cropped from a larger render at (41, 216) to 2,718 by 1,499. The panel
measures 831 by 342 mm. Knobs are drawn a little taller than wide (d_v about 1.8 times d_u in plate fractions, which
is nearly round in pixels) and their tops (`cap_u`, `cap_v`) sit a little right of and below their centers: the
camera sees a hint of each knob's side.

The light is a broad soft key from above with a dim fill and a window gobo: soft diagonal bands of shadow cross the
panel, and each knob throws a short soft shadow. The keys are lit from the front and above; their backs fall
into the shadow of the panel's front edge. The keybed tilts 11 degrees and pressed keys dip 10 mm.

## Layout

The plate is 2,718 by 1,499 px (about 1.81 to 1). In fractions of the plate:

- **Left column**, u 0.03 to 0.31:
  - OSCILLATORS (violet), v 0.02 to 0.27: a TYPE tile, four select pads (OSC 1 to 4) in a two-by-two block, source,
    shape and attack knobs, then octave, tune and level.
  - MOTION (violet), v 0.32 to 0.48: a PATTERN tile, on and sync toggles, rate, steps, smooth and depth.
  - The neon wordmark, v 0.52 to 0.62.
- **Middle**, u 0.32 to 0.70: the preset LCD (rect u 0.323, v 0.043, 0.162 by 0.149), GLIDE (cyan) beside it with a
  voices tile, time and curve; ENSEMBLE and VOICE (cyan) below with mode tiles; ENVELOPES (cyan), two tiles and two
  rows of A, D, S, R.
- **Right column**, u 0.71 to 0.98: FILTER (violet) with filter A, filter B and routing tiles, two rows of cutoff,
  resonance, envelope and track, then blend and drive; LFOS (cyan) with two tiles and rate, depth and destination twice.
- **Keybed:** u 0.114, v 0.607, 0.813 wide by 0.375 tall: 49 keys from C (note 36), white key width 0.0264.
- **Wheels:** pitch at u 0.060 and mod at u 0.107, v 0.714, each 0.026 wide by 0.208 tall, under the maker's wordmark.

Knob size: d_u 0.029 (the shape knob 0.033), d_v 0.053 (0.061). Tiles: about 0.066 by 0.053, or 0.080 by 0.078 with
their frames.

## The assets

All 118 files, by role.

### `plate`

2,718 by 1,499, RGB (no alpha): the panel with every knob position nearly black (`#020202` to `#090A0C`), the pads and
toggles at rest, every tile and the LCD empty, the keys up, the wheels at rest.

### The knobs: `knN_...`

Forty-one knob strips, one per knob (the role is `kn`, its index and its function: `kn0_source`, `kn1_shape`,
`kn2_attack`, and so on to `kn40_dest`). Each is 64 frames over 260 degrees (-130 to +130), 79 to 91 px wide and 79 to
91 px tall a frame. The knob: a black cylinder with a fine-ridged rim that catches a ring of grey highlights, a smooth
dark top, and a small white indicator at the rim. Steps: the shape knob has 5. Bipolar knobs (tune, curve, detune,
envelope and track amounts, blend) rest at the middle.

### `pad_N`

Four select pads, `pad_1` to `pad_4`, 2 frames each (order `off`, `on`), 133 by 77 px frames: a small square rubber
pad, grey when off and glowing when on. The layout gives each pad its own light color (`rgb`): orange `#FF822E`, red
`#FF2E33`, pink `#FF2E8B`, magenta `#FF2EE3`. They form one group of four: one is on at a time.

### `tog_on` and `tog_sync`

Two chrome bat toggles, 2 frames each (order `down`, `up`), opaque, 79 by 111 px frames: a short polished bat on a
round nut, with its shadow moving with it.

### `scr_N`: the mode tiles

Thirteen emissive tiles, `scr_01` to `scr_14`, opaque, 178 px wide, one frame per mode (1 to 6 frames, 60 to 81 px tall): a
black recessed tile with two lines of white dot-matrix text and a soft glow around each lit pixel. TYPE (2 modes),
PATTERN (4), FILT ENV and AMP ENV (2 each), the voices tile (5), the ensemble and voice mode tiles (4 each), FILTER A
and FILTER B (6 each), ROUTING (3), LFO 1 and LFO 2 (5 each), and one single-frame tile that is the preset LCD's
content (four lines: preset, bank, page, edit). The plugin shows the frame for the current mode instead of drawing
text.

### `wheel_pitch` and `wheel_mod`

Two opaque strips of 33 frames, 71 px wide and about 311 px tall a frame: a black ridged wheel in a dark slot with its
label printed under it. The pitch wheel springs to 0.5; the mod wheel rests at 0.

### `key_wN` and `key_bN`

Forty-nine key sprites, one frame each, the key pressed: `key_w00` to `key_w28` (29 white keys) and `key_b00` to
`key_b19` (20 black keys). Black key sprites are 90 or 91 by 544 px, white key sprites up to 297 by 485 (wide, to hold
the pressed key's shadow on its neighbors). The drawing `order` alternates as the keys run: white, black, white.

### `card`

1920 by 1080, RGBA, 85 percent opaque, average `#3E3E41`: the instrument straight on.

### `hero_N`

Four JPGs (3,360 by 1,512 and 4,012 by 1,512), averaging `#221E22`: low three-quarter close-ups against a deep blue and
violet wall: the oscillators, the motion section with the neon wordmark, and the LFOs, each with hard window light
falling across the knobs and the near edge blurred.

### `layout.json`

`engine`, `display_name` (the wordmark's name, not used on screen), `panel_mm`, `chassis`, `lcd`, 13 `screens` (each
with its caption, strip, mode count and rect), `wheels`, the `crop`, 59 controls (knob, step, bi, btn with `group` and
`rgb` or `rest`, screen), the strips (with `emissive` and `opaque` flags) and the `keys` block (49 keys, tilt 11, dip 10
mm, bed, sprite width 0.109, white width, black, centre, order).

There is no `spec.json` for this style.

### The strips

| Role | Label | Frames | Frame px | Travel | Center (u, v) | Width (d_u) | Steps |
|---|---|---|---|---|---|---|---|
| `kn0_source` | SOURCE | 64 | 79 x 79 | -130 to 130 deg | 0.164, 0.108 | 0.0292 |  |
| `kn1_shape` | SHAPE | 64 | 91 x 91 | -130 to 130 deg | 0.222, 0.108 | 0.0334 |  |
| `kn2_attack` | ATTACK | 64 | 79 x 79 | -130 to 130 deg | 0.280, 0.108 | 0.0292 |  |
| `kn3_oct` | OCT | 64 | 79 x 79 | -130 to 130 deg | 0.167, 0.235 | 0.0292 |  |
| `kn4_tune` | TUNE | 64 | 79 x 79 | -130 to 130 deg | 0.222, 0.235 | 0.0292 |  |
| `kn5_level` | LEVEL | 64 | 79 x 79 | -130 to 130 deg | 0.277, 0.235 | 0.0292 |  |
| `kn6_rate` | RATE | 64 | 79 x 79 | -130 to 130 deg | 0.170, 0.413 | 0.0292 |  |
| `kn7_steps` | STEPS | 64 | 79 x 79 | -130 to 130 deg | 0.208, 0.413 | 0.0292 |  |
| `kn8_smooth` | SMOOTH | 64 | 79 x 79 | -130 to 130 deg | 0.246, 0.413 | 0.0292 |  |
| `kn9_depth` | DEPTH | 64 | 79 x 79 | -130 to 130 deg | 0.285, 0.413 | 0.0292 |  |
| `kn10_a` | A | 64 | 79 x 79 | -130 to 130 deg | 0.370, 0.545 | 0.0292 |  |
| `kn11_d` | D | 64 | 80 x 79 | -130 to 130 deg | 0.409, 0.545 | 0.0294 |  |
| `kn12_s` | S | 64 | 79 x 79 | -130 to 130 deg | 0.447, 0.545 | 0.0292 |  |
| `kn13_r` | R | 64 | 79 x 79 | -130 to 130 deg | 0.485, 0.545 | 0.0292 |  |
| `kn14_a` | A | 64 | 80 x 79 | -130 to 130 deg | 0.541, 0.545 | 0.0294 |  |
| `kn15_d` | D | 64 | 79 x 79 | -130 to 130 deg | 0.579, 0.545 | 0.0292 |  |
| `kn16_s` | S | 64 | 79 x 79 | -130 to 130 deg | 0.617, 0.545 | 0.0292 |  |
| `kn17_r` | R | 64 | 79 x 79 | -130 to 130 deg | 0.656, 0.545 | 0.0292 |  |
| `kn18_time` | TIME | 64 | 79 x 79 | -130 to 130 deg | 0.612, 0.136 | 0.0292 |  |
| `kn19_curve` | CURVE | 64 | 79 x 79 | -130 to 130 deg | 0.650, 0.136 | 0.0292 |  |
| `kn20_rate` | RATE | 64 | 79 x 80 | -130 to 130 deg | 0.408, 0.312 | 0.0292 |  |
| `kn21_depth` | DEPTH | 64 | 79 x 79 | -130 to 130 deg | 0.447, 0.312 | 0.0292 |  |
| `kn22_mix` | MIX | 64 | 79 x 80 | -130 to 130 deg | 0.485, 0.312 | 0.0292 |  |
| `kn23_unison` | UNISON | 64 | 79 x 80 | -130 to 130 deg | 0.617, 0.312 | 0.0292 |  |
| `kn24_detune` | DETUNE | 64 | 79 x 79 | -130 to 130 deg | 0.656, 0.312 | 0.0292 |  |
| `kn25_cutoff` | CUTOFF | 64 | 79 x 79 | -130 to 130 deg | 0.793, 0.105 | 0.0292 |  |
| `kn26_reso` | RESO | 64 | 79 x 79 | -130 to 130 deg | 0.832, 0.105 | 0.0292 |  |
| `kn27_env` | ENV | 64 | 79 x 79 | -130 to 130 deg | 0.870, 0.105 | 0.0292 |  |
| `kn28_track` | TRACK | 64 | 79 x 79 | -130 to 130 deg | 0.908, 0.105 | 0.0292 |  |
| `kn29_cutoff` | CUTOFF | 64 | 79 x 80 | -130 to 130 deg | 0.793, 0.220 | 0.0292 |  |
| `kn30_reso` | RESO | 64 | 79 x 79 | -130 to 130 deg | 0.832, 0.219 | 0.0292 |  |
| `kn31_env` | ENV | 64 | 79 x 79 | -130 to 130 deg | 0.870, 0.220 | 0.0292 |  |
| `kn32_track` | TRACK | 64 | 79 x 79 | -130 to 130 deg | 0.908, 0.220 | 0.0292 |  |
| `kn33_blend` | BLEND | 64 | 79 x 79 | -130 to 130 deg | 0.832, 0.300 | 0.0292 |  |
| `kn34_drive` | DRIVE | 64 | 79 x 79 | -130 to 130 deg | 0.870, 0.300 | 0.0292 |  |
| `kn35_rate` | RATE | 64 | 79 x 79 | -130 to 130 deg | 0.793, 0.445 | 0.0292 |  |
| `kn36_depth` | DEPTH | 64 | 80 x 79 | -130 to 130 deg | 0.851, 0.445 | 0.0294 |  |
| `kn37_dest` | DEST | 64 | 79 x 79 | -130 to 130 deg | 0.908, 0.445 | 0.0292 |  |
| `kn38_rate` | RATE | 64 | 79 x 79 | -130 to 130 deg | 0.793, 0.559 | 0.0292 |  |
| `kn39_depth` | DEPTH | 64 | 80 x 79 | -130 to 130 deg | 0.851, 0.559 | 0.0294 |  |
| `kn40_dest` | DEST | 64 | 79 x 79 | -130 to 130 deg | 0.908, 0.559 | 0.0292 |  |
| `pad_1` | SELECT 1 | 2 | 133 x 77 | off, on | 0.068, 0.220 | 0.0491 |  |
| `pad_2` | SELECT 2 | 2 | 133 x 77 | off, on | 0.094, 0.220 | 0.0488 |  |
| `pad_3` | SELECT 3 | 2 | 133 x 77 | off, on | 0.068, 0.262 | 0.0491 |  |
| `pad_4` | SELECT 4 | 2 | 133 x 77 | off, on | 0.094, 0.262 | 0.0488 |  |
| `tog_on` | ON | 2 | 79 x 111 | down, up | 0.125, 0.412 | 0.0292 |  |
| `tog_sync` | SYNC | 2 | 79 x 111 | down, up | 0.142, 0.412 | 0.0292 |  |
| `scr_01` | TYPE | 2 | 179 x 80 |  | 0.083, 0.109 | 0.0797 | M1 M2 |
| `scr_02` | PATTERN | 4 | 179 x 80 |  | 0.083, 0.414 | 0.0797 | M1 M2 M3 M4 |
| `scr_03` | FILT ENV | 2 | 179 x 81 |  | 0.428, 0.451 | 0.0797 | M1 M2 |
| `scr_04` | AMP ENV | 2 | 178 x 81 |  | 0.598, 0.451 | 0.0797 | M1 M2 |
| `scr_05` |  | 1 | 453 x 236 |  |  |  |  |
| `scr_06` | VOICES | 5 | 178 x 80 |  | 0.553, 0.137 | 0.0797 | M1 M2 M3 M4 M5 |
| `scr_07` | MODE | 4 | 179 x 81 |  | 0.349, 0.313 | 0.0800 | M1 M2 M3 M4 |
| `scr_08` | MODE | 4 | 178 x 81 |  | 0.558, 0.313 | 0.0797 | M1 M2 M3 M4 |
| `scr_10` | FILTER A | 6 | 178 x 81 |  | 0.728, 0.106 | 0.0797 | M1 M2 M3 M4 M5 M6 |
| `scr_11` | FILTER B | 6 | 178 x 81 |  | 0.728, 0.220 | 0.0797 | M1 M2 M3 M4 M5 M6 |
| `scr_12` | ROUTING | 3 | 178 x 80 |  | 0.728, 0.300 | 0.0797 | M1 M2 M3 |
| `scr_13` | LFO 1 | 5 | 178 x 81 |  | 0.728, 0.445 | 0.0797 | M1 M2 M3 M4 M5 |
| `scr_14` | LFO 2 | 5 | 178 x 81 |  | 0.728, 0.560 | 0.0797 | M1 M2 M3 M4 M5 |
| `wheel_pitch` |  | 33 | 71 x 311 |  |  |  |  |
| `wheel_mod` |  | 33 | 71 x 312 |  |  |  |  |

## Building it

1. **Panel:** a flat charcoal plate, roughness about 0.7, base near `#262627`. No grain: the graphic accents carry it.
2. **Print** the header bars as flat violet and cyan with white caps, thin same-color rules, and white hairline
   dividers. The wordmark is printed too, with a faint emission so it glows.
3. **Tiles:** recessed black glass with an emissive dot-matrix texture per mode; render each mode as a frame.
4. **Knobs:** black cylinders with a ridged rim; render each in place (64 frames, 260 degrees).
5. **Light:** a soft key from above, a dim fill, soft diagonal bands from a window gobo.
6. **Check:** the bars stay flat and saturated; the panel stays near `#29292A`; the tiles glow, the panel does not.

What gives a copy away: gradients inside the header bars; a glossy panel; the dot-matrix text drawn as a regular font;
white keys that read grey; a neon glow on anything but the wordmark and the tiles.
