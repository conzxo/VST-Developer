# Silver workstation

A 61-key sampled-instrument workstation seen in perspective from in front and above: a long, low brushed-silver body,
a backlit yellow-green LCD in the middle of the panel, two banks of four faders at the right, rows of black knobs in
dark grey inset section plates with small numbered blue tabs, pitch and mod wheels in a well at the left, and a full
white keybed. It reads as a late-1990s stage workstation: silver plastic and aluminum, a green LCD with a preset list,
numbered sections, and lots of keys.

Read [the method](photoreal-plate-method.md) first; this page only gives what is particular to this style. It is the
one style shot with a perspective lens, so every control has its own filmstrip.

## The whole look

The plate is a wide silver wedge, 2.7 times as wide as it is tall, with the keyboard filling its lower half and the
panel the upper half. It is the brightest style in the library (mean luminance 0.526) and the only one where the case
itself is the light color and the controls are the dark marks on it.

What makes it feel real:

- **Silver is a gradient, not a color.** The same paint measures `#636366` on the shaded left end, `#9B9B9E` across the
  top of the panel and `#C4C4C7` on the lit right end, up to `#FFFFFF` on the bevels that face the light. The dominant
  tones step evenly from `#525153` through `#6B6A6C`, `#828284`, `#999A9C` and `#B2B2B4`.
- **Perspective.** The panel leans back 18 degrees under a 50 mm lens; its outline converges about 19 degrees, the
  keys at the front are larger than the back of the panel, and every knob is seen a little from the side.
- **Inset section plates.** Instrument A, instrument B and synth sit in dark grey recessed plates (`#56565A`) with a
  bold white title and a small blue numbered tab (`#2453A7`) at the top left; the other sections print straight onto
  the silver with a blue tab, a dark title and a thin rule.
- **The LCD glows yellow-green.** `#6F7758` across its face, text and lines in a darker olive (`#202327` at the
  darkest), with a tab row and a preset list: a classic monochrome backlit display, matte, under a slightly glossy
  window.

Typography: a wide bold grotesque in caps for section titles (INSTRUMENT A, ARTICULATION, FILTER ENV), each preceded by
its number in a small blue square tab; knob labels in medium caps (TONE, VEL, LEVEL, CUTOFF), dark grey on silver
(`#2B2B2E`) and white on the dark plates; tiny scale numbers and stepped-knob values around the knobs (-2, 0, 2 on the
octave knobs; SQR, TRI, SIN, PLS, SAW around the wave knob). The product name is a chunky rounded retro wordmark printed
dark on the silver at the left end above the wheels; the maker's wordmark is small at the lower left.

## Materials and color

| Surface | Finish | Measured |
|---|---|---|
| Case and panel | Silver metallic paint, fine brushed texture | top `#9B9B9E`, shaded left `#636366`, lit right `#C4C4C7`, bevels `#FFFFFF` |
| Inset section plates | Dark grey satin, recessed | `#56565A`, edge `#7D7D82` |
| Number tabs | Small blue squares with a white digit | `#2453A7`, digit `#E2E2E7` |
| Legends on silver | Dark grey print | `#2B2B2E` |
| LCD face | Backlit yellow-green, matte | `#6F7758` (from `#6D7556` to `#737C5B`) |
| LCD text and lines | Dark olive segments | `#202327` to `#4B5043` |
| Wordmark | Dark print on silver | `#222124` |
| Wheel well | Deep black recess | `#000000` |
| Front edge | Silver | `#7C7C7E` |
| White keys | White plastic, glossy front | front `#D9D7D4` to `#FFFFFE`, top in the panel's shadow `#484848` to `#D0D0CF` |
| Black keys | Gloss black | `#3B3B3B` dominant |
| Knobs | Grey metallic caps with a white pointer | averaged over the sprite `#747577` |
| Fader caps | White ribbed plastic | bright `#FEFDFC` |
| Wheels | Grey ribbed rubber | `#5A5B5E` |

The plate averages a luminance of 0.526 (10th percentile 0.174, median 0.503, 90th 0.91). Dominant colors: `#828284`
12 percent, `#999A9C` 10, `#525153` 10, `#6B6A6C` 8, `#FEFDFC` 7, `#E4E3E2` 6, `#3B3B3B` 6, `#B2B2B4` 6. 4 by 3 grid:
top `#7F7F82` `#7C7F78` `#878B80` `#BEBFC3` (the third cell green-tinted by the LCD, the fourth bright from the
faders and the lit end); middle `#5F5E60` `#646465` `#7C7B7D` `#9B9C9D`; bottom `#6D6C6D` `#8A8987` `#949291`
`#A7A6A6`. The brightness rises from left to right in every row.

Card colors from the spec: background `#2A2118` (warm brown-black), badge `#D9B380` (warm sand).

## Light and camera

A perspective camera with a 50 mm lens, the panel tilted 18 degrees toward it, frame 2,800 by 1,008 cropped to 2,636 by
971; panel edges deviate 19.27 degrees from parallel. The panel is 978 by 368 mm.

The key light comes from the right and above: the right end of the case is lit nearly white while the left end falls to
`#636366`, and every row of the plate brightens toward the right. A soft cool fill keeps the shaded end grey rather than
black. The knobs throw short shadows to the left; the fader caps cast soft shadows down their slots; the panel throws a
shadow over the back of the keys, which is why the key tops measure much darker than their fronts.

## Layout

The plate is 2,636 by 971 px (2.71 to 1), alpha cover 0.978. In fractions of the plate:

- **Panel**, v 0.03 to 0.45:
  - OUTPUT (u 0.05 to 0.13): a volume fader, tune and glide knobs.
  - ARTICULATION (u 0.15 to 0.33): expression, vibrato rate, vibrato depth, vibrato delay, tremolo rate, tremolo depth.
  - The LCD: quad from (0.347, 0.069) to (0.704, 0.069) at the top and (0.344, 0.285) to (0.707, 0.285) at the bottom,
    slightly wider at the bottom from the perspective.
  - FILTER ENV and AMP ENV (u 0.72 to 0.95): two banks of four faders (A, D, S, R).
  - Lower row, v 0.30 to 0.45: INSTRUMENT A, INSTRUMENT B and SYNTH on dark plates (octave, tone, velocity, level;
    wave, octave, detune, level), then FILTER (route, type, cutoff, resonance, envelope, key tracking) and VOICE /
    LAYERS (voice mode, bend, layers, split) on the silver.
- **Left end**, v 0.45 to 0.85: the wordmark, then the wheel well with pitch (rect u 0.032, v 0.635, 0.031 by 0.171)
  and mod (u 0.064) wheels.
- **Keybed:** u 0.101, v 0.461, 0.887 wide by 0.501 tall: 61 keys from C (note 36), white key width 0.0246.

Knob sizes: d_u 0.029 to 0.039 by d_v about 0.085 to 0.092 (taller than wide: the knobs are seen from the side as well).
Faders: housings about 0.027 wide by 0.178 tall, slots 0.0138 wide, cap travel recorded in pixels top and bottom.

## The assets

All 49 files, by role.

### `plate`

2,636 by 971, RGBA: every knob position a black hole, the fader slots empty, the wheel well black, the LCD lit but
empty of live text, the keys up.

### The knobs

Thirty knob strips, one per knob because each is seen from a slightly different angle: `kn_a_level`, `kn_a_oct`,
`kn_a_tone`, `kn_a_vel`, `kn_b_level`, `kn_b_oct`, `kn_b_tone`, `kn_b_vel`, `kn_syn_level`, `kn_syn_oct`,
`kn_syn_wave`, `kn_syn_detune`, `kn_art_expression`, `kn_art_vib_rate`, `kn_art_vib_depth`, `kn_art_vib_delay`,
`kn_art_trem_rate`, `kn_art_trem_depth`, `kn_flt_route`, `kn_flt_type`, `kn_flt_cutoff`, `kn_flt_reso`,
`kn_flt_env`, `kn_flt_track`, `kn_lay_mode`, `kn_lay_split`, `kn_voice_mode`, `kn_voice_bend`, `kn_voice_glide`,
`kn_out_tune`. Each is 64 frames over 270 degrees, about 77 to 79 px wide and 82 to 89 px tall a frame. The knob: a
short dark cylinder with a slightly domed grey-metal top, a fine white pointer line across the top, and its side
visible below the top because of the camera angle. Stepped knobs list `select_frames`, the exact frame for each step
(for the octave knob: 0, 16, 32, 47, 63). Each knob records `cap_u`, `cap_v`, the center of its top face, which sits a
little above the center of its frame.

### The faders

Nine fader strips, 24 frames each: `sl_aenv_a`, `sl_aenv_d`, `sl_aenv_s`, `sl_aenv_r`, `sl_fenv_a`, `sl_fenv_d`,
`sl_fenv_s`, `sl_fenv_r` and `sl_out_volume`. Frames are wide (297 to 544 px) because each holds the fader cap and its
long soft shadow across the housing. The cap is a white ribbed rectangular block on a short stem; frame 0 is at the
bottom of the slot and frame 23 at the top.

### `wheel_pitch` and `wheel_mod`

Two opaque strips (RGB, no alpha), 33 frames of 81 by 166 px: a grey ribbed rubber wheel in its black well, rolled
from one end to the other. Frame 0 is "down". The pitch wheel springs back to its rest at 0.5 (the middle frame); the
mod wheel rests at 0.

### `keys`

One atlas, 4,096 by 934, holding all 61 keys pressed. The layout's atlas list gives, for every note, its `box` (where
it lands on the plate, in pixels) and its `src` (where it is cut from the atlas). Keys dip 9 mm at the front
(`dip_mm`), tilted 18 degrees with the panel. A white key sprite is about 130 by 466 px; a black key 87 by 345.

### `card`

1920 by 1080, RGBA, 58 percent opaque (the lowest in the library, because the instrument is so wide), average
`#878786`.

### `hero_N`

Three JPGs (3,733 by 1,512, 3,953 by 1,512 and 4,012 by 2,130), averaging `#3A3D46`: against a deep blue wall. One is
a low view of the left end, the wordmark and the wheels, with the keys receding; one looks across the faders with the
LCD beside them; one along the instrument and synth sections with the LCD lit with its preset list. Cool blue light on
silver, with warm highlights on the white fader caps.

### `layout.json`

`engine`, `display_name`, `chassis`, the `lcd` (rect and perspective `quad`), the `source` (frame, crop, camera,
64 frames, panel size), `panel_mm`, `wheels` (each with its param, `spring`, `rest`, `frame0` and rect), 39 controls
(30 knobs with a full `param` block of id, default, name, type, range, unit and skew; 9 sliders with their housing,
slot width and pixel travel), the strips (with an `opaque` flag), and the `keys` block with its atlas.

### `spec.json`

Engine, display name, parameter prefix, `panel_columns` 22, the card (32 voices, filter types, a character line, hero
`#2A2118`, badge `#D9B380`), 11 sections and 45 controls.

### The strips

| Role | Label | Frames | Frame px | Travel | Center (u, v) | Width (d_u) | Steps |
|---|---|---|---|---|---|---|---|
| `kn_a_level` | LEVEL | 64 | 85 x 89 | -135 to 135 deg | 0.159, 0.372 | 0.0322 |  |
| `kn_a_oct` | OCT | 64 | 87 x 82 | -135 to 135 deg | 0.065, 0.373 | 0.0330 | -2 -1 0 1 2 |
| `kn_a_tone` | TONE | 64 | 85 x 82 | -135 to 135 deg | 0.105, 0.373 | 0.0322 |  |
| `kn_a_vel` | VEL | 64 | 100 x 101 | -135 to 135 deg | 0.131, 0.372 | 0.0379 |  |
| `kn_art_expression` | EXPRESSION | 64 | 82 x 90 | -135 to 135 deg | 0.184, 0.119 | 0.0311 |  |
| `kn_art_trem_depth` | TREM DEPTH | 64 | 96 x 102 | -135 to 135 deg | 0.289, 0.222 | 0.0364 |  |
| `kn_art_trem_rate` | TREM RATE | 64 | 89 x 92 | -135 to 135 deg | 0.232, 0.222 | 0.0338 |  |
| `kn_art_vib_delay` | VIB DELAY | 64 | 83 x 90 | -135 to 135 deg | 0.177, 0.222 | 0.0315 |  |
| `kn_art_vib_depth` | VIB DEPTH | 64 | 95 x 102 | -135 to 135 deg | 0.281, 0.119 | 0.0360 |  |
| `kn_art_vib_rate` | VIB RATE | 64 | 96 x 101 | -135 to 135 deg | 0.229, 0.120 | 0.0364 |  |
| `kn_b_level` | LEVEL | 64 | 95 x 102 | -135 to 135 deg | 0.306, 0.373 | 0.0360 |  |
| `kn_b_oct` | OCT | 64 | 81 x 82 | -135 to 135 deg | 0.213, 0.373 | 0.0307 | -2 -1 0 1 2 |
| `kn_b_tone` | TONE | 64 | 79 x 82 | -135 to 135 deg | 0.252, 0.373 | 0.0300 |  |
| `kn_b_vel` | VEL | 64 | 95 x 101 | -135 to 135 deg | 0.278, 0.372 | 0.0360 |  |
| `kn_flt_cutoff` | CUTOFF | 64 | 93 x 102 | -135 to 135 deg | 0.639, 0.373 | 0.0353 |  |
| `kn_flt_env` | ENV | 64 | 77 x 82 | -135 to 135 deg | 0.696, 0.373 | 0.0292 |  |
| `kn_flt_reso` | RESO | 64 | 94 x 102 | -135 to 135 deg | 0.670, 0.373 | 0.0357 |  |
| `kn_flt_route` | ROUTE | 64 | 90 x 102 | -135 to 135 deg | 0.542, 0.373 | 0.0341 | SMPL SYN BOTH |
| `kn_flt_track` | KEY TRK | 64 | 78 x 82 | -135 to 135 deg | 0.724, 0.373 | 0.0296 |  |
| `kn_flt_type` | TYPE | 64 | 92 x 102 | -135 to 135 deg | 0.595, 0.373 | 0.0349 | LP HP BP |
| `kn_lay_mode` | MODE | 64 | 102 x 102 | -135 to 135 deg | 0.883, 0.373 | 0.0387 | LAYER SPLIT VELO |
| `kn_lay_split` | SPLIT | 64 | 88 x 82 | -135 to 135 deg | 0.936, 0.373 | 0.0334 | 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 49 50 51 52 53 54 55 56 57 58 59 60 61 62 63 64 65 66 67 68 69 70 71 72 73 74 75 76 77 78 79 80 81 82 83 84 85 86 87 88 89 90 91 92 93 94 95 96 |
| `kn_out_tune` | TUNE | 64 | 85 x 82 | -135 to 135 deg | 0.084, 0.169 | 0.0322 |  |
| `kn_syn_detune` | DETUNE | 64 | 77 x 89 | -135 to 135 deg | 0.457, 0.372 | 0.0292 |  |
| `kn_syn_level` | LEVEL | 64 | 89 x 102 | -135 to 135 deg | 0.489, 0.373 | 0.0338 |  |
| `kn_syn_oct` | OCT | 64 | 86 x 97 | -135 to 135 deg | 0.413, 0.372 | 0.0326 | -2 -1 0 1 2 |
| `kn_syn_wave` | WAVE | 64 | 94 x 102 | -135 to 135 deg | 0.360, 0.373 | 0.0357 | SAW SQR TRI SIN PLS |
| `kn_voice_bend` | BEND | 64 | 97 x 97 | -135 to 135 deg | 0.830, 0.372 | 0.0368 | 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 |
| `kn_voice_glide` | GLIDE | 64 | 101 x 102 | -135 to 135 deg | 0.111, 0.169 | 0.0383 |  |
| `kn_voice_mode` | MODE | 64 | 98 x 102 | -135 to 135 deg | 0.778, 0.373 | 0.0372 | POLY MONO |
| `sl_aenv_r` | R | 24 | 474 x 383 |  | 0.897, 0.236 | 0.1798 |  |
| `sl_aenv_s` | S | 24 | 544 x 389 |  | 0.868, 0.225 | 0.2064 |  |
| `sl_aenv_d` | D | 24 | 590 x 384 |  | 0.860, 0.233 | 0.2238 |  |
| `sl_aenv_a` | A | 24 | 680 x 381 |  | 0.843, 0.228 | 0.2580 |  |
| `sl_fenv_r` | R | 24 | 488 x 385 |  | 0.781, 0.232 | 0.1851 |  |
| `sl_fenv_s` | S | 24 | 670 x 392 |  | 0.770, 0.233 | 0.2542 |  |
| `sl_fenv_d` | D | 24 | 638 x 383 |  | 0.751, 0.230 | 0.2420 |  |
| `sl_fenv_a` | A | 24 | 620 x 387 |  | 0.709, 0.234 | 0.2352 |  |
| `sl_out_volume` | VOLUME | 24 | 297 x 350 |  | 0.068, 0.203 | 0.1127 |  |
| `wheel_pitch` |  | 33 | 81 x 166 |  |  |  |  |
| `wheel_mod` |  | 33 | 81 x 166 |  |  |  |  |

## Building it

1. **Model a long wedge:** a low silver body with a gently sloped panel, rounded ends, a wheel well at the left, 61
   keys, and inset dark plates for three sections.
2. **Silver:** metallic paint, base near `#A0A0A4`, metallic 0.7, roughness 0.35 with a fine brushed anisotropy along
   the length.
3. **LCD:** an emissive yellow-green plane (`#6F7758` as rendered) under a slightly glossy window; leave its text to the
   plugin.
4. **Camera:** 50 mm, panel tilted 18 degrees; keep the perspective, and render every knob and fader in place.
5. **Light:** a key from the right and above, a cool fill from the left, so brightness rises left to right.
6. **Render** the plate with knobs and fader caps removed, then each knob (64 frames), each fader (24), each wheel (33),
   and every key pressed into one atlas.
7. **Check:** the left-to-right gradient survives; the LCD is not brighter than the lit silver; knobs show their sides.

What gives a copy away: an even flat grey; an orthographic camera; a blue or white LCD; black faders; knobs drawn as
flat circles.
