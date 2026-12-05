# Walnut-cheek keyboard

A 49-key analog polysynth seen from straight above: a tall matte-black control panel tilted up behind the keys, two
solid walnut end cheeks, a black lid strip between panel and keys, a wheel box at the left of the keybed holding two
lit touch strips, and a chrome-capped carry handle along the front. Forty black knobs in six columns, one of them a
large brushed-aluminum-capped cutoff knob, nine small red LEDs, one rocking toggle, a small square screen in the middle
of the top. It reads as a classic 1970s American analog keyboard rebuilt with modern precision: dark, warm, quiet, and
expensive.

Read [the method](photoreal-plate-method.md) first; this page only gives what is particular to this style.

## The whole look

The first impression is a black rectangle framed by warm wood. The panel is almost all very dark, the wood glows
orange-brown at both ends, and the white keys form one bright band across the lower third. Everything bright in the
picture is either a key, a printed legend, a chrome edge or a red light; there is no other color.

What makes it feel real rather than drawn:

- **The panel is not one black.** It measures `#151518` in the open between knobs, `#1D1D1F` lower down where more
  light falls, and `#0C0C0D` in the deepest shadows. A slightly cool, blue-leaning black, never a neutral `#000000`
  except in the solid holes under the knobs.
- **A broken shadow crosses the whole panel.** Two or three wide soft diagonal bands of darker panel run from upper
  left to lower right, as if the light came through a window frame. They pass over knobs and legends alike, and they
  are what makes the plate feel lit by a room and not by a studio.
- **The wood is lit from the right.** The left cheek is in shade (`#562F25` average, `#1B0C08` in its grain lines,
  `#734130` at its brightest); the right cheek faces the light (`#975E4F` average, up to `#9C6152`). The difference
  between the two cheeks, about 60 levels, is the strongest single cue to the light's direction.
- **Chrome is used sparingly.** A hair of bright metal along the front edge of the lid strip (`#EAEBEC` at its peak),
  the two handle end caps along the front (`#D9D9D9` highlight over `#454647`), the toggle's bat, and the cutoff knob's
  spun cap. Nothing else shines.
- **The keys are ivory, not white.** Lit tops measure `#D7D5D1`, the front faces up to `#F0EDE8`, with the dominant
  key tones `#E5E3DF`, `#CFCCC9` and `#B7B5B2` across the bed.

Typography on the panel is a clean grotesque in light grey, all caps: small labels (OCTAVE, DETUNE, CUTOFF) above or
below each knob, tiny scale numbers (0 to 10, 2 to 8, 16' to 2', 20 to 20k) around the knob skirts, and big bold
column titles (CONTROLLERS, OSCILLATORS, COUPLING, MIX, FILTERS, ENVELOPES) along the foot of the panel. Legends peak
at `#D6D4D0`, a warm light grey, never pure white. Wave shapes (sine, triangle, saw, square, pulse) are drawn as small
line icons in the same grey next to the shape knobs. Thin vertical hairlines in the same grey divide the columns, and a
few thin lines with right-angle corners join related knobs (the two filter knobs share a bracket).

## Materials and color

| Surface | Finish | Measured |
|---|---|---|
| Control panel | Matte black anodized aluminum, faint fine grain, slight cool tint | open `#151518`, lit `#1D1D1F`, shadow `#0C0C0D`, dominant `#212122` |
| Panel under knobs | Solid fill, never seen once knobs are drawn | `#000000` |
| Legends and hairlines | Light grey screen print | `#D6D4D0` at full strength, `#424243` averaged over a word |
| End cheeks | Oiled walnut, straight grain running front to back, satin sheen, rounded top front corner | left `#562F25` (grain `#1B0C08`, high `#734130`), right `#975E4F` (high `#9C6152`) |
| Lid strip | Matte black, smoother than the panel | `#212122`, edge highlight `#EAEBEC` |
| Wheel box | Matte black block with two smoked windows | `#202021`, lit edge `#29292A` |
| Keybed front lip | Black textured vinyl | `#121212`, deepest `#020202`, sheen `#3F3F3F` |
| Handle | Black bar with polished chrome end caps | `#6E6F6F` average, `#D9D9D9` highlight |
| White keys | Ivory plastic, soft gloss | `#E5E3DF`, `#CFCCC9`, `#B7B5B2`; front face up to `#F0EDE8` |
| Black keys | Gloss black plastic with a lit top bevel | `#0C0C0D`, bevel `#3A3A3A` |
| Screen well (in the plate) | Dark grey glass, empty | `#2D2D2E` |
| Screen well (drawn live) | The plugin's fill under its live UI | `#0A0C10` |
| LED lens at rest | Dim red dome | `#944B44` average |
| LED lit | Red-orange | `#FF624A` average over the sprite |
| Touch strip dots lit | Red-orange | `#FF684F` average over the sprite |

The plate as a whole averages a luminance of 0.237, with a 10th percentile of 0.028, a median of 0.118 and a 90th
percentile of 0.806: a mostly dark picture whose top 10 percent is the keys. Its dominant colors, by share of opaque
pixels: `#212122` 35 percent, `#0C0C0D` 30 percent, `#E5E3DF` 6 percent, `#3A3A3A` 6 percent, `#161619` 5 percent,
`#CFCCC9` 4 percent, `#B7B5B2` 2 percent, `#505050` 2 percent. Split into a 4 by 3 grid, the top two rows sit between
`#1B1717` and `#383332` (the warmer cells are the ones holding wood), and the bottom row between `#524F4D` and
`#8A8987` (the keys).

Card colors from the spec: background `#141C26` (a blue-black), badge `#A9BCD6` (a pale steel blue).

## Light and camera

The camera is straight above and orthographic: every knob is a circle, every key a rectangle, the panel a rectangle.
The panel is tilted toward the viewer in the model, but the render flattens it; you see it as if square on.

The key light is large and soft, high and to the right of the instrument, a little behind the viewer. Evidence: the
right cheek is lit and the left is in shade; the bright rim on each knob's dome sits upper right; the lid strip's front
edge catches a thin bright line. Knob shadows are short and soft and fall down and to the left, just visible as a
darker crescent on the panel below each knob.

On top of that key, a soft broken shadow (a window frame or a stand between the light and the instrument) lays wide
diagonal bands across the panel. They are soft-edged (the transition from lit to shaded panel takes about 40 to 60 px
on the 2,800 px plate) and only 8 to 15 levels darker than the lit panel, so they read as mood, not as objects.

The keys have their own light: their tops are a little darker than their front faces, because the lid strip shades
the back of the keybed. Each black key throws a short soft shadow forward onto the white keys beside it.

## Layout

The plate is 2,800 by 1,682 px (about 1.66 to 1), alpha cover 0.917: the corners and the area outside the cheeks and
under the handle are clear.

From top to bottom, in fractions of the plate (u across, v down):

- **Cheeks:** left from u 0.004 to 0.057, right from u 0.96 to 0.996, running the whole height, their top ends
  rounded and slightly forward of the panel.
- **Control panel:** u 0.06 to 0.95, v 0.02 to 0.56. Six columns, each titled along the foot of the panel at about
  v 0.545:
  1. Controllers (u 0.05 to 0.21): LFO shape and rate; a "modulation" row of pitch, filter and pulse-width amounts;
     then a "global" block of volume, voices, glide and bend.
  2. Oscillators (u 0.21 to 0.37): two side-by-side columns of wave, octave, pulse width and detune.
  3. Coupling (u 0.37 to 0.53): the screen at the top (u 0.370 to 0.528, v 0.046 to 0.252), the coupled/poly toggle
     under it, then depth, decay, drift and brilliance.
  4. Mix (u 0.53 to 0.66): oscillator 1, oscillator 2, noise, sub and ring levels, staggered on two vertical lines.
  5. Filters (u 0.66 to 0.83): a high-pass pair (cutoff and resonance) at the top, then the low-pass block with the
     big cutoff knob (frame 242 px, d_u 0.086, the largest control on the plate), its resonance, envelope amount and key
     tracking.
  6. Envelopes (u 0.83 to 0.95): filter envelope (attack, decay, sustain, release) above amp envelope, each knob with a
     tiny red LED at its upper right.
- **Lid strip:** v 0.56 to 0.65, full width between the cheeks, with the maker's small wordmark at its right end.
- **Keybed:** the `bed` rect starts at u 0.128, v 0.656 and is 0.824 wide by 0.287 tall: 49 keys from C (note 36),
  white key width 0.0265 of the plate.
- **Wheel box:** left of the bed, about u 0.06 to 0.15, v 0.66 to 0.92: two touch strips (pitch at u 0.065, mod at
  u 0.109, each about 0.137 of the plate tall) and, under them, the product's italic wordmark in bold white.
- **Front lip and handle:** v 0.945 to 0.99, the carry handle bar centered with chrome caps at about u 0.38 and 0.62.

Knob sizes step with importance: the small modulation and pulse-width knobs are d_u 0.0475 to 0.05 (frames 133 to 142
px), the ordinary knobs 0.056 to 0.06 (frames 158 to 170 px), the coupling and volume knobs about 0.065 (frames 173 to
182 px), and the one cutoff knob 0.086 (frame 242 px).

## The assets

All 176 files of the style, by role.

### `plate`

The whole instrument at rest, 2,800 by 1,682, RGBA: every knob position a solid `#000000` disc, the toggle at its
first position, every LED a dim red lens, both touch strips dark, the screen an empty `#2D2D2E` glass, every key up.
All shadows, the window bands, the wood and every legend are baked in.

### The knobs

Forty knob strips, 64 frames each (one, `knob_coupling_depth`, has 128: two looks, picked by the coupling mode, and it
is drawn after the toggle because their edges meet). Every knob turns 300 degrees, from -150 to +150. Two designs:

- **The standard knob** (39 of them): a black plastic knob (body `#131314`) with a fluted, knurled skirt whose fine ridges catch
  a grey highlight on their upper right, a smooth glossy black top (rim highlight up to `#E8E8E8`), and a single white pointer line engraved from the
  center to the rim. A thin white tick sits on the skirt in line with the pointer. The top's highlight is a broad soft
  arc on the upper right that does not move as the knob turns; only the pointer and tick turn.
- **The cutoff knob** (`knob_lpf_cutoff`): the same skirt, much larger, with a glossy black collar and a spun aluminum
  cap (mid tone `#727375`, highlight `#E6E6E7`, fine concentric machining rings, a soft radial highlight) carrying a thin dark pointer
  line. This is the one place on the plate where bare metal faces the camera.

Stepped knobs carry their steps in the layout: the LFO shape knob has five (sine, triangle, saw, square, sample and
hold), the oscillator wave knobs four, the octave knobs four (16', 8', 4', 2').

| Role | Label | Frames | Frame px | Travel | Center (u, v) | Width (d_u) | Steps |
|---|---|---|---|---|---|---|---|
| `knob_lfo_shape` | SHAPE | 64 | 170 x 170 | -150 to 150 deg | 0.091, 0.120 | 0.0607 | SINE TRI SAW SQR S&H |
| `knob_lfo_pitch` | PITCH | 64 | 142 x 142 | -150 to 150 deg | 0.074, 0.233 | 0.0507 |  |
| `knob_lfo_filter` | FILTER | 64 | 141 x 141 | -150 to 150 deg | 0.124, 0.233 | 0.0504 |  |
| `knob_lfo_rate` | RATE | 64 | 167 x 167 | -150 to 150 deg | 0.173, 0.119 | 0.0596 |  |
| `knob_lfo_pw` | PW | 64 | 139 x 139 | -150 to 150 deg | 0.178, 0.233 | 0.0496 |  |
| `knob_global_volume` | VOLUME | 64 | 182 x 182 | -150 to 150 deg | 0.096, 0.373 | 0.0650 |  |
| `knob_global_glide` | GLIDE | 64 | 164 x 164 | -150 to 150 deg | 0.101, 0.468 | 0.0586 |  |
| `knob_global_voices` | VOICES | 64 | 163 x 163 | -150 to 150 deg | 0.175, 0.373 | 0.0582 |  |
| `knob_global_bend` | BEND | 64 | 136 x 136 | -150 to 150 deg | 0.180, 0.467 | 0.0486 |  |
| `knob_osc1_wave` | WAVE | 64 | 164 x 164 | -150 to 150 deg | 0.252, 0.124 | 0.0586 | SAW PULSE TRI SINE |
| `knob_osc1_octave` | OCT | 64 | 161 x 161 | -150 to 150 deg | 0.255, 0.233 | 0.0575 |  |
| `knob_osc1_pw` | PW | 64 | 135 x 135 | -150 to 150 deg | 0.259, 0.354 | 0.0482 |  |
| `knob_osc1_detune` | DETUNE | 64 | 134 x 134 | -150 to 150 deg | 0.263, 0.462 | 0.0479 |  |
| `knob_osc2_wave` | WAVE | 64 | 161 x 161 | -150 to 150 deg | 0.324, 0.124 | 0.0575 | SAW PULSE TRI SINE |
| `knob_osc2_octave` | OCT | 64 | 160 x 160 | -150 to 150 deg | 0.326, 0.233 | 0.0571 |  |
| `knob_osc2_pw` | PW | 64 | 135 x 135 | -150 to 150 deg | 0.329, 0.354 | 0.0482 |  |
| `knob_osc2_detune` | DETUNE | 64 | 133 x 133 | -150 to 150 deg | 0.332, 0.462 | 0.0475 |  |
| `knob_coupling_depth` | DEPTH | 128 | 174 x 174 | -150 to 150 deg; 2 looks by coupling_mode | 0.412, 0.355 | 0.0621 |  |
| `knob_drift_amount` | AMOUNT | 64 | 173 x 173 | -150 to 150 deg | 0.413, 0.462 | 0.0618 |  |
| `knob_coupling_decay` | DECAY | 64 | 159 x 159 | -150 to 150 deg | 0.487, 0.355 | 0.0568 |  |
| `knob_brilliance_tilt` | TILT | 64 | 173 x 173 | -150 to 150 deg | 0.487, 0.462 | 0.0618 |  |
| `knob_mix_osc1` | OSC 1 | 64 | 161 x 161 | -150 to 150 deg | 0.569, 0.125 | 0.0575 |  |
| `knob_mix_osc2` | OSC 2 | 64 | 160 x 160 | -150 to 150 deg | 0.567, 0.287 | 0.0571 |  |
| `knob_mix_sub` | SUB | 64 | 158 x 158 | -150 to 150 deg | 0.566, 0.443 | 0.0564 |  |
| `knob_mix_noise` | NOISE | 64 | 161 x 161 | -150 to 150 deg | 0.628, 0.176 | 0.0575 |  |
| `knob_mix_ring` | RING | 64 | 158 x 158 | -150 to 150 deg | 0.624, 0.414 | 0.0564 |  |
| `knob_hpf_cutoff` | CUTOFF | 64 | 162 x 162 | -150 to 150 deg | 0.712, 0.114 | 0.0579 |  |
| `knob_hpf_reso` | RESO | 64 | 140 x 140 | -150 to 150 deg | 0.790, 0.113 | 0.0500 |  |
| `knob_lpf_reso` | RESO | 64 | 163 x 163 | -150 to 150 deg | 0.790, 0.266 | 0.0582 |  |
| `knob_lpf_env` | ENV | 64 | 137 x 137 | -150 to 150 deg | 0.786, 0.371 | 0.0489 |  |
| `knob_lpf_keytrack` | KEY TRK | 64 | 135 x 135 | -150 to 150 deg | 0.782, 0.468 | 0.0482 |  |
| `knob_lpf_cutoff` | CUTOFF | 64 | 242 x 242 | -150 to 150 deg | 0.710, 0.379 | 0.0864 |  |
| `knob_fenv_a` | A | 64 | 169 x 169 | -150 to 150 deg | 0.872, 0.109 | 0.0604 |  |
| `knob_fenv_s` | S | 64 | 167 x 167 | -150 to 150 deg | 0.867, 0.222 | 0.0596 |  |
| `knob_fenv_d` | D | 64 | 172 x 172 | -150 to 150 deg | 0.931, 0.108 | 0.0614 |  |
| `knob_fenv_r` | R | 64 | 170 x 170 | -150 to 150 deg | 0.925, 0.222 | 0.0607 |  |
| `knob_aenv_a` | A | 64 | 165 x 165 | -150 to 150 deg | 0.860, 0.361 | 0.0589 |  |
| `knob_aenv_s` | S | 64 | 163 x 163 | -150 to 150 deg | 0.855, 0.467 | 0.0582 |  |
| `knob_aenv_d` | D | 64 | 167 x 167 | -150 to 150 deg | 0.918, 0.361 | 0.0596 |  |
| `knob_aenv_r` | R | 64 | 165 x 165 | -150 to 150 deg | 0.912, 0.466 | 0.0589 |  |
| `flip_coupling_mode` | MODE | 2 | 628 x 628 | COUPLED, POLY | 0.459, 0.288 | 0.2243 | COUPLED POLY |
| `touch_pitch` | PITCH | 9 | 79 x 230 |  | 0.065, 0.695 | 0.0282 |  |
| `touch_mod` | MOD | 9 | 63 x 227 |  | 0.109, 0.697 | 0.0225 |  |
| `led_lfo` | lfo | 2 | 24 x 24 | off, on | 0.189, 0.089 | 0.0086 |  |
| `led_fenv_a` | fenv_a | 2 | 24 x 24 | off, on | 0.886, 0.078 | 0.0086 |  |
| `led_fenv_s` | fenv_s | 2 | 22 x 22 | off, on | 0.881, 0.191 | 0.0079 |  |
| `led_fenv_d` | fenv_d | 2 | 24 x 24 | off, on | 0.946, 0.078 | 0.0086 |  |
| `led_fenv_r` | fenv_r | 2 | 22 x 22 | off, on | 0.939, 0.191 | 0.0079 |  |
| `led_aenv_a` | aenv_a | 2 | 22 x 22 | off, on | 0.874, 0.330 | 0.0079 |  |
| `led_aenv_s` | aenv_s | 2 | 24 x 24 | off, on | 0.869, 0.436 | 0.0086 |  |
| `led_aenv_d` | aenv_d | 2 | 22 x 22 | off, on | 0.931, 0.330 | 0.0079 |  |
| `led_aenv_r` | aenv_r | 2 | 24 x 24 | off, on | 0.925, 0.436 | 0.0086 |  |

### `flip_coupling_mode`

A two-frame strip, 628 by 628 px a frame: a small chrome bat toggle lying across a dark slot, pointing left
(COUPLED) in frame 0 and right (POLY) in frame 1, with its shadow moving with it. Its frame is large because it covers
the whole coupling block (rect u 0.346, v 0.101, 0.224 wide, 0.373 tall) so the bat's long soft shadow fits; only a
small hit rect (0.024 by 0.028) around the bat takes the click. It is drawn after the knobs.

### The LEDs

Nine two-frame LED strips, 22 or 24 px frames: `led_lfo` (beside the LFO rate knob; the layout ties it to that knob with `for`) and
`led_fenv_a`, `led_fenv_d`, `led_fenv_s`, `led_fenv_r`, `led_aenv_a`, `led_aenv_d`, `led_aenv_s`, `led_aenv_r` (one
beside each envelope knob, tied to it the same way). Frame 0 is the dim lens the plate already shows; frame 1 is a
glowing red-orange dome with a small dark reflection near its top and a soft halo a few pixels wide. The lens radius is
5.3 px (`lens_r_px`).

### `touch_pitch` and `touch_mod`

Two touch strips, 9 frames each (79 by 230 px and 63 by 227 px frames). Behind a smoked dark window, a column of four
small round red-orange dots lights at one of eight heights. The pitch strip is bipolar (it rests at the middle and
moves up or down), the mod strip starts at the bottom. The hit rects are a little wider than the strips (0.04 of the
plate) so a drag that strays sideways still lands.

### The keys: `key_N` and `keypair_N_N`

Forty-nine key sprites, `key_36` to `key_84`, each one frame showing that key pressed: dipped 3 degrees at the front,
its top a shade darker, the gap beside it opened. White keys are about 171 px wide by 481 tall (with the head that
runs back under the black keys), black keys 126 by 281. Sixty-eight pair sprites, `keypair_36_37` to `keypair_83_84`,
cover every pair of neighbors pressed together (a white and the black beside it, or two whites), and fix the shading
where the two meet. Black keys are drawn on layer 1, over the whites.

### `screen_glass`

441 by 347 px, pure white with alpha only: peak 39 of 255, mean 16. A soft wide diagonal sheen running from upper left
toward lower right, strongest along the left third, and faintly darker toward the corners. The plugin fills the screen
rect with `#0A0C10`, draws its live UI, and lays this over it. The screen's `quad_px` corners are (1046, 424), (1476,
424), (1478, 77) and (1037, 77): almost a rectangle, a hair wider at the top.

### `card`

1920 by 1080, RGBA, 75 percent opaque: the whole instrument straight on, as in the plate, centered on a clear
background, average `#413F3F`.

### `hero_N`

Two wide JPGs, 3,162 by 1,512 and 3,360 by 1,512, averaging `#1A1512`: low three-quarter close-ups of the panel in a
dark room. In one the camera looks along the left half (controllers, oscillators, coupling) with the screen lit with a
preset list; in the other along the right half (filters, envelopes). Warm orange-brown light falls across the wood
cheek in the foreground, the background dissolves into brown-black, and the near edge of the panel melts into a soft
streaky blur.

### `layout.json`

The map described in the method: `chassis`, `edge_clear`, `lcd` and `screen` (with `quad_px`, `well` `#0A0C10` and
the glass), 41 `controls` (40 knobs and the flip, each with `id`, `label`, `strip`, `u`, `v`, `d_u`, `hit_du`, a
`centre` and, for stepped knobs, `stops` and `values`), the `strips`, 9 `leds` (each with the knob it belongs to,
`for`, and `lens_r_px`), 2 `touch_strips` (with `bipolar` and `windows: 8`) and the `keys` block (49 keys from note 36,
`dip_deg` 3.0, the bed, `white_w` 0.02648, `black`, `centre`, `order`, `list` and 68 `pairs`).

### `spec.json`

The engine name, display name, a parameter prefix, `panel_columns` 24, the card (subtitle, tagline, a one-sentence
description, 8 voices, the filter type, a character line, hero `#141C26`, badge `#A9BCD6`), 13 sections (two
oscillators, mix, high-pass, low-pass, filter envelope, amp envelope, LFO, coupling, drift, brilliance, global, wheels)
and 43 controls, each with its section, label, kind (knob or choice), values and default.

## Building it

1. **Model the case first.** A shallow black tub with the panel tilted back about 15 to 20 degrees, a flat lid strip
   in front of it, the keybed below, and two thick walnut slabs as cheeks that stand a few millimeters proud of the
   panel at the top and round over at the front. Add the vinyl front lip and a handle bar with chrome caps.
2. **Panel material:** black anodized aluminum with a very fine noise in the roughness, base color near `#141418`,
   roughness about 0.55, so it reads matte at a distance and shows a faint sheen where the light grazes it.
3. **Print the legends as a texture** in the panel material, not as geometry: light grey `#D6D4D0`, a clean grotesque,
   all caps; column titles bold and about four times the label height; scales and wave icons as thin lines.
4. **Knobs:** model the fluted skirt with real ridges (a smooth cylinder with a bump map will not catch the light the
   same way), a glossy cap (roughness about 0.15), and the pointer as a white inlay. Model the cutoff knob's cap with
   real concentric grooves or an anisotropic spun-metal shader.
5. **Light:** one large soft area light high and to the right, a dim cool fill from the left, and a gobo (a window
   frame shape) between the key and the panel to cast the diagonal bands. Wood should come out about 60 levels brighter
   on the lit cheek than on the shaded one.
6. **Render the plate** with knobs hidden but their solid `#000000` discs left in, the toggle at COUPLED, LEDs and
   strips dark, the screen as dark glass.
7. **Render each knob alone** through 64 frames over 300 degrees, transparent background, keeping its own shadow and
   the panel's light on its skirt. Render the cutoff knob at its larger size, and the coupling depth knob twice (once
   per mode).
8. **Render the keys** pressed, one at a time, then every neighbor pair, under the same light.
9. **Check:** frame 0 of every strip over the plate must match a full render at rest to within 2 levels; the knobs'
   highlights must stay fixed while their pointers turn; the screen glass must stay under 16 percent alpha.

What gives a copy away: a pure neutral black panel; both cheeks the same brightness; knobs whose highlight turns with
the pointer; a screen that glows; pure white keys; legends at `#FFFFFF`; no window bands.
