# Black module rows

A 49-key polysynth built from separate black modules: a row of tall narrow oscillator modules at the left, a small
square screen over a mixer module in the middle, a wide filter module, and a two-by-two block of envelope, LFO and
output modules at the right, all sitting in a black case with glossy grained cheeks. Under the modules runs a plain
black strip with two wordmarks, then a voice module and a mod/pitch paddle well at the left of a bright white keybed.
Every module carries a thin white outline with its title breaking the top line in bold white caps, and every knob sits
inside a printed white arc that ends in an arrowhead. It reads as a 1970s modular-flavored studio polysynth: black,
white and nothing else, with chrome paddles.

Read [the method](photoreal-plate-method.md) first; this page only gives what is particular to this style. It has two
things no other style has: performance paddles instead of wheels, drawn with their shadows in combination, and knobs
whose look depends on where a paddle stands.

## The whole look

The plate is a wide black instrument, 1.80 times as wide as it is tall, seen straight on and almost straight down.
The top 58 percent is the module rack; the bottom third is the white keybed with the voice module and the paddle well
beside it. Its mean luminance is 0.261, but that number hides two worlds: the median pixel is very dark (0.127) and the
90th percentile is near white (0.843), because the white keys and the printing are the only light things on it.

What makes it feel real:

- **Modules, not one panel.** Each section is its own black plate with a hairline gap around it (`#121213` in the
  gap, `#040405` at its deepest), a small round screw at each top corner, and an inset white outline a few millimeters
  inside its edge. The gaps catch no light, so the rack reads as a grid of separate pieces.
- **Arrow rings.** Every continuous knob sits in a printed white arc of about 270 degrees that ends in a small
  arrowhead pointing clockwise. Stepped knobs (filter mode, LFO shape, LFO target, the voice count and allocation) get
  short white ticks at each step instead, and bipolar knobs (tune, detune, tilt) a short tick at the top of the arc.
  These rings are what make the panel read from across a room.
- **Glossy grained cheeks.** The case ends are rounded black blocks with a leather-like grain and a strong vertical
  sheen along their curve; the top edge of the case is a lighter grey rail (`#605F60`, up to `#939493`).
- **White keys that are really white.** The naturals measure `#FCFCFB` across their tops, the brightest large area in
  the library, against gloss black sharps.
- **One small grey screen.** A square of dark grey-blue glass (`#1F2125`, very even) above the mixer, lighter than the
  black around it, with a faint sheen.

Typography: a bold, slightly condensed grotesque in white caps for module titles (OSC ROOT, OSC THIRD, OSC FIFTH,
OSC EXT, MIXER, FILTER, AMP ENV, FILTER ENV, LFO, OUTPUT, VOICE, MOD / PITCH), each title breaking the top of its
outline with a short gap either side; smaller regular white caps above each knob for its name (WAVE, LEVEL, TUNE,
DETUNE, MODE, SHAPE, CUTOFF, RESONANCE, DRIVE, SPREAD, TILT, DEPTH, KEY TRACK, ATTACK, DECAY, SUSTAIN, RELEASE, RATE,
TARGET, AMOUNT, WIDTH, VOLUME, ANALOG, VOICES, ALLOCATION, STEAL, GLIDE, VELOCITY, VEL > FILTER). Labels sit above the
knobs, not below. On the black strip under the rack, the maker's wordmark sits at the left in white, and the product
name at the right in widely letter-spaced thin white caps; neither is named here.

## Materials and color

| Surface | Finish | Measured |
|---|---|---|
| Module plates | Black satin paint over metal | `#252526` open, dominant `#201F21`, darkest `#060607` |
| Gaps between modules | Shadow | `#121213`, deepest `#040405` |
| Legends and outlines | White screen print | `#F1F1F2` at full strength, `#D9D9DC` on a lit oscillator module |
| Case top rail | Lighter grey metal | `#605F60`, from `#3E3D3C` to `#939493` |
| Case cheeks | Black, grained, glossy along the curve | left `#262525` (to `#40403F`), right `#212020` (to `#313030`) |
| Wordmark strip | Plain black, smooth | `#1C1B1D` |
| Product wordmark | Thin spaced white caps | `#D1CFD0` |
| Screen | Dark grey-blue glass | `#1F2125` (from `#1E2024` to `#202226`) |
| Paddle well | Deep black recess | `#0B0B0C` |
| White keys | Bright white plastic | `#FCFCFB` tops, sprite average `#C4C3C1` with its shading |
| Black keys | Gloss black with a lit bevel | sprite average `#898889` |
| Keybed back | Dark grey felt and rail | `#3F4042` |
| Front rail | Grey metal | `#7B7A7A` |
| Knobs | Black plastic, fluted skirt | averaged `#2D2D2E`, darkest `#090909`, highlights `#AAAAAC` |
| Paddles | Polished chrome levers | silver grey with bright edge highlights |

The plate's dominant colors: `#201F21` 43 percent, `#0B0B0C` 19, `#39383A` 8, `#FCFCFB` 5 (the keys), `#E3E2E1` 4,
`#535253` 3, `#171718` 3, `#CECDCC` 3. In a 4 by 3 grid: top `#282728` `#272729` `#2C2C2D` `#383839`; middle
`#242425` `#232324` `#282829` `#323233`; bottom `#2C2B2C` `#838282` `#979696` `#8B8A8A`. The right column of the rack
is a few levels lighter than the left: it faces the light.

There is no spec file for this style, so no card colors.

## Light and camera

The camera is straight on and nearly straight down, close to orthographic: knobs are circles (frames 151 to 175 px
square), module outlines are true rectangles, and only the thin top rail and the curve of the cheeks show depth.

The key light is soft and comes from the upper right: the right-hand modules measure lighter than the left, knob
shadows fall short and soft down and to the left, and the chrome paddles throw long thin shadows down-left across the
voice module and the well. That shadow is why the voice knobs need several looks (below). A dim fill keeps the
modules from going fully black. The keys are lit evenly from above; the black strip above them throws a soft shadow
across their backs.

In the hero shots the instrument is seen in close low three-quarter views against a saturated deep blue wall, lit by
a warm raking light that turns the white legends gold and throws hard shadows of every knob across the modules.

## Layout

The plate is 2,800 by 1,558 px (about 1.80 to 1), RGBA, alpha cover 0.963. In fractions of the plate:

- **Module rack**, v 0.09 to 0.56:
  - Four oscillator modules, u 0.03 to 0.38, each about 0.085 wide: wave, level, tune and detune in one column, at
    about v 0.196, 0.30, 0.40 and 0.50.
  - Screen: rect u 0.396, v 0.114, 0.141 wide by 0.241 tall; its corners in pixels are (1110.6, 178.2),
    (1505.0, 178.2), (1503.2, 554.0) and (1115.6, 554.0): very slightly narrower at the bottom.
  - Mixer, under the screen, u 0.39 to 0.55, v 0.38 to 0.54: sub and noise.
  - Filter, u 0.55 to 0.71: three rows of three (mode, shape, cutoff; resonance, drive, spread; tilt, depth, key
    track). The largest knobs on the plate (d_u up to 0.0625).
  - Amp env and filter env, u 0.72 to 0.97, v 0.09 to 0.31: two by two knobs each.
  - LFO and output, u 0.72 to 0.97, v 0.33 to 0.54: two by two knobs each.
- **Wordmark strip**, v 0.56 to 0.63: the maker's wordmark at u 0.05 to 0.12, the product name at u 0.81 to 0.95.
- **Voice module**, u 0.03 to 0.19, v 0.64 to 0.92: voices, allocation, steal; glide, velocity, vel > filter.
- **Mod / pitch well**, u 0.19 to 0.29, v 0.64 to 0.92: a deep black slot holding the two paddles.
- **Keybed**, u 0.269, v 0.647, 0.691 wide by 0.320 tall: 49 keys from C (note 36), white key width 0.0222.

Knob widths run from d_u 0.054 to 0.0625: oscillator knobs are the smallest and get smaller toward the right
(their frames shrink from 167 to 151 px as they move away from the light center), the filter knobs the largest.

## The assets

All 177 files, by role.

### `plate`

2,800 by 1,558, RGBA: the instrument with every knob position a solid `#000000` hole, the paddles removed from the
well, the screen empty, the keys up. The arrow rings, outlines, legends, screws and wordmarks are baked in.

### The knobs: `knob_pg_<name>`

Forty-nine knob strips, one per knob, named for the parameter (`knob_pg_wave_root`, `knob_pg_cutoff`, `knob_pg_amp_a`,
`knob_pg_lfo_dest`, and so on). Each turns 270 degrees (-135 to +135), with `du_is_frame` set. The knob: a black
plastic cap with a fluted skirt of rounded ribs, a smooth slightly domed top, and a single short white pointer line
from the center to the rim. Its highlights (`#AAAAAC` at their brightest) run along the ribs on its upper right; its
short soft shadow is in each frame.

Forty-three of them are ordinary 64-frame strips. Six, in the voice module (`knob_pg_voices`, `knob_pg_alloc`,
`knob_pg_steal`, `knob_pg_glide`, `knob_pg_velocity`, `knob_pg_vel_filter`), are 320 frames: five looks of 64 frames
each (`frames_per_state` 64), chosen by the mod paddle's position (`state_of` "mod", at paddle frames 0, 8, 16, 24 and
32 in `state_frames`). The paddles' long shadows fall across these knobs, so the plugin draws the look rendered with
the paddle nearest its current position. Stepped knobs carry a `steps` count in their control (filter mode 4, LFO
shape 6, voices 2, and so on).

### The paddles: `paddle_pitch`, `paddle_mod`, `paddle_pair_pitch`, `paddle_pair_mod` and `paddle_both`

Two short chrome levers standing in the well, swung sideways by the player, each with a broad flat polished tab on
a thin stem. They are drawn as five strips:

- `paddle_pitch` and `paddle_mod`: each paddle alone, 33 frames, swinging 22 degrees (`swing_deg`), its rest at frame
  16 (`rest_frame`). Pitch is bipolar and springs back to the middle; mod stays where it is left. The mod frames are
  very wide (1,418 by 461 px) because they hold the paddle's long shadow reaching across the voice module.
- `paddle_pair_pitch` and `paddle_pair_mod`: the same 33 positions, cropped tighter (`pair_rect`), used when the other
  paddle is drawn as well.
- `paddle_both`: 256 frames (792 by 453 px), both paddles together at 16 by 16 positions (the source frames listed in
  `grid`), so that when both move their shadows and reflections overlap correctly.

Each paddle frame is mostly clear (about 12 percent opaque) and dark on average (`#0B0B0B`): the chrome is a thin
shape with bright edges, and the rest is shadow.

### The keys: `key_N` and `keypair_N_N`

Forty-nine key sprites, `key_36` to `key_84`, one frame each, the key pressed. Each entry in the layout's key `list`
has its `name`, `note`, `black` flag, `layer` (0 for naturals, 1 for sharps), `file`, `rect` and `hit`. White key
sprites are about 113 to 150 px wide and 428 to 452 tall (wider than the key, to hold the shadow it throws on its
neighbors); black key sprites about 186 by 334. The `order` list draws the naturals first, then the sharps.

Sixty-eight pair sprites, `keypair_36_37` to `keypair_83_84`, one for each pair of neighboring keys pressed together:
a thin, mostly clear sheet (about 3 percent opaque) holding only the shading that appears in the seam between two
dipped keys. The layout's `pairs` list gives each pair's notes (`a`, `b`), file and rect. Keys dip 3.07 degrees, or
8.7 mm at the front (`dip_deg`, `dip_mm`).

### `screen_glass`

395 by 376, white with alpha only (peak 76 of 255, mean 15.6), laid over the screen quad: a soft diagonal sheen. The
plugin draws its own interface into the screen; the hero shots show it as a preset list in small white type on the
dark grey-blue glass, under a solid white header.

### `card`

1920 by 1080, RGBA, 85 percent opaque, average `#464646`: the instrument straight on, its screen dark grey.

### `hero_N`

Two JPGs, 2,688 by 1,512, averaging `#17171A`: close low three-quarter views against a deep blue wall. One looks
down the oscillator modules toward the screen with its preset list lit; one at the LFO and output modules. A warm
hard raking light turns the white legends and arrow rings gold and throws long knob shadows across the modules; the
near edge is blurred.

### `layout.json`

`engine`, `display_name`, the `chassis`, `edge_clear`, the `screen` (rect, `quad_px` and `glass`), the `paddles`
(each with `id`, label, `strip`, rect, hit, `bipolar`, `spring`, `pair_strip` and `pair_rect`), `paddles_both`, 49
knob `controls` (each with `section`, `u`, `v`, `d_u`, `hit_du`, `centre` and, where stepped, `steps`), the `strips`,
and the `keys` block (count 49, low note 36, the dip, the bed, `white_w`, `centre`, `black`, `order`, `list` and
`pairs`).

There is no `spec.json` for this style.

### The strips

| Role | Label | Frames | Frame px | Travel | Center (u, v) | Width (d_u) | Steps |
|---|---|---|---|---|---|---|---|
| `knob_pg_wave_root` | Wave | 64 | 167 x 167 | -135 to 135 deg | 0.071, 0.196 | 0.0596 |  |
| `knob_pg_level_root` | Level | 64 | 165 x 165 | -135 to 135 deg | 0.074, 0.301 | 0.0589 |  |
| `knob_pg_tune_root` | Tune | 64 | 164 x 164 | -135 to 135 deg | 0.077, 0.403 | 0.0586 |  |
| `knob_pg_detune_root` | Detune | 64 | 162 x 162 | -135 to 135 deg | 0.080, 0.504 | 0.0579 |  |
| `knob_pg_wave_third` | Wave | 64 | 161 x 161 | -135 to 135 deg | 0.160, 0.195 | 0.0575 |  |
| `knob_pg_level_third` | Level | 64 | 160 x 160 | -135 to 135 deg | 0.163, 0.300 | 0.0571 |  |
| `knob_pg_tune_third` | Tune | 64 | 159 x 159 | -135 to 135 deg | 0.165, 0.403 | 0.0568 |  |
| `knob_pg_detune_third` | Detune | 64 | 159 x 159 | -135 to 135 deg | 0.167, 0.504 | 0.0568 |  |
| `knob_pg_wave_fifth` | Wave | 64 | 157 x 157 | -135 to 135 deg | 0.249, 0.195 | 0.0561 |  |
| `knob_pg_level_fifth` | Level | 64 | 156 x 156 | -135 to 135 deg | 0.251, 0.300 | 0.0557 |  |
| `knob_pg_tune_fifth` | Tune | 64 | 155 x 155 | -135 to 135 deg | 0.253, 0.403 | 0.0554 |  |
| `knob_pg_detune_fifth` | Detune | 64 | 154 x 154 | -135 to 135 deg | 0.255, 0.504 | 0.0550 |  |
| `knob_pg_wave_ext` | Wave | 64 | 152 x 152 | -135 to 135 deg | 0.339, 0.196 | 0.0543 |  |
| `knob_pg_level_ext` | Level | 64 | 151 x 151 | -135 to 135 deg | 0.340, 0.300 | 0.0539 |  |
| `knob_pg_tune_ext` | Tune | 64 | 151 x 151 | -135 to 135 deg | 0.341, 0.403 | 0.0539 |  |
| `knob_pg_detune_ext` | Detune | 64 | 152 x 152 | -135 to 135 deg | 0.342, 0.504 | 0.0543 |  |
| `knob_pg_sub` | Sub | 64 | 172 x 172 | -135 to 135 deg | 0.431, 0.469 | 0.0614 |  |
| `knob_pg_noise` | Noise | 64 | 172 x 172 | -135 to 135 deg | 0.504, 0.469 | 0.0614 |  |
| `knob_pg_filter_mode` | Mode | 64 | 175 x 175 | -135 to 135 deg | 0.583, 0.202 | 0.0625 |  |
| `knob_pg_filter_shape` | Shape | 64 | 175 x 175 | -135 to 135 deg | 0.634, 0.202 | 0.0625 |  |
| `knob_pg_cutoff` | Cutoff | 64 | 175 x 175 | -135 to 135 deg | 0.685, 0.202 | 0.0625 |  |
| `knob_pg_resonance` | Resonance | 64 | 174 x 174 | -135 to 135 deg | 0.583, 0.340 | 0.0621 |  |
| `knob_pg_drive` | Drive | 64 | 174 x 174 | -135 to 135 deg | 0.633, 0.340 | 0.0621 |  |
| `knob_pg_spread` | Spread | 64 | 174 x 174 | -135 to 135 deg | 0.683, 0.340 | 0.0621 |  |
| `knob_pg_tilt` | Tilt | 64 | 172 x 172 | -135 to 135 deg | 0.582, 0.474 | 0.0614 |  |
| `knob_pg_filt_amount` | Depth | 64 | 172 x 172 | -135 to 135 deg | 0.631, 0.474 | 0.0614 |  |
| `knob_pg_key_track` | Key Track | 64 | 172 x 172 | -135 to 135 deg | 0.681, 0.474 | 0.0614 |  |
| `knob_pg_amp_a` | Attack | 64 | 157 x 157 | -135 to 135 deg | 0.757, 0.189 | 0.0561 |  |
| `knob_pg_amp_d` | Decay | 64 | 159 x 159 | -135 to 135 deg | 0.812, 0.188 | 0.0568 |  |
| `knob_pg_amp_s` | Sustain | 64 | 156 x 156 | -135 to 135 deg | 0.755, 0.281 | 0.0557 |  |
| `knob_pg_amp_r` | Release | 64 | 159 x 159 | -135 to 135 deg | 0.809, 0.281 | 0.0568 |  |
| `knob_pg_filt_a` | Attack | 64 | 163 x 163 | -135 to 135 deg | 0.884, 0.188 | 0.0582 |  |
| `knob_pg_filt_d` | Decay | 64 | 167 x 167 | -135 to 135 deg | 0.938, 0.188 | 0.0596 |  |
| `knob_pg_filt_s` | Sustain | 64 | 163 x 163 | -135 to 135 deg | 0.881, 0.281 | 0.0582 |  |
| `knob_pg_filt_r` | Release | 64 | 166 x 166 | -135 to 135 deg | 0.935, 0.280 | 0.0593 |  |
| `knob_pg_lfo_shape` | Shape | 64 | 154 x 154 | -135 to 135 deg | 0.753, 0.420 | 0.0550 |  |
| `knob_pg_lfo_rate` | Rate | 64 | 158 x 158 | -135 to 135 deg | 0.806, 0.420 | 0.0564 |  |
| `knob_pg_lfo_dest` | Target | 64 | 154 x 154 | -135 to 135 deg | 0.751, 0.510 | 0.0550 |  |
| `knob_pg_lfo_amount` | Amount | 64 | 157 x 157 | -135 to 135 deg | 0.804, 0.510 | 0.0561 |  |
| `knob_pg_out_drive` | Drive | 64 | 162 x 162 | -135 to 135 deg | 0.877, 0.420 | 0.0579 |  |
| `knob_pg_width` | Width | 64 | 164 x 164 | -135 to 135 deg | 0.931, 0.421 | 0.0586 |  |
| `knob_pg_volume` | Volume | 64 | 160 x 160 | -135 to 135 deg | 0.875, 0.510 | 0.0571 |  |
| `knob_pg_analog` | Analog | 64 | 163 x 163 | -135 to 135 deg | 0.928, 0.509 | 0.0582 |  |
| `knob_pg_voices` | Voices | 320 | 163 x 163 | -135 to 135 deg; 5 looks by mod | 0.061, 0.734 | 0.0582 |  |
| `knob_pg_alloc` | Allocation | 320 | 161 x 161 | -135 to 135 deg; 5 looks by mod | 0.107, 0.733 | 0.0575 |  |
| `knob_pg_steal` | Steal | 320 | 159 x 159 | -135 to 135 deg; 5 looks by mod | 0.153, 0.734 | 0.0568 |  |
| `knob_pg_glide` | Glide | 320 | 165 x 165 | -135 to 135 deg; 5 looks by mod | 0.055, 0.846 | 0.0589 |  |
| `knob_pg_velocity` | Velocity | 320 | 163 x 163 | -135 to 135 deg; 5 looks by mod | 0.102, 0.847 | 0.0582 |  |
| `knob_pg_vel_filter` | Vel > Filter | 320 | 161 x 161 | -135 to 135 deg; 5 looks by mod | 0.148, 0.846 | 0.0575 |  |
| `paddle_mod` |  | 33 | 1418 x 461 |  |  |  |  |
| `paddle_pitch` |  | 33 | 783 x 453 |  |  |  |  |
| `paddle_pair_mod` |  | 33 | 781 x 453 |  |  |  |  |
| `paddle_pair_pitch` |  | 33 | 780 x 445 |  |  |  |  |
| `paddle_both` |  | 256 | 792 x 453 |  |  |  |  |

## Building it

1. **Model the case:** a black tub with rounded grained cheeks and a grey top rail, a rack of separate module plates
   with hairline gaps and corner screws, a plain black strip under them, a deep paddle well, a voice module, and a
   49-key bed.
2. **Modules:** black satin paint, base near `#222123`, roughness about 0.5. Print the white outlines inset a few
   millimeters, titles breaking the top line, labels above the knobs, and the arrow rings around every knob.
3. **Cheeks:** black with a leather-like grain bump and a fairly glossy coat so a long vertical highlight runs down
   their curve.
4. **Knobs:** black fluted caps with a white pointer line; render each in place (64 frames, 270 degrees), and the six
   voice knobs once for each of five paddle positions.
5. **Paddles:** polished chrome tabs on thin stems; render each alone through 33 positions, each again tightly
   cropped, and both together on a 16 by 16 grid.
6. **Keys:** bright white naturals and gloss black sharps; render each key pressed, and each neighboring pair pressed
   together, keeping only the seam shading for the pairs.
7. **Light:** a soft key from the upper right, a dim fill. Let the paddles throw long shadows down-left.
8. **Check:** the rack stays near `#201F21`; the white keys reach `#FCFCFB`; the right modules are a little lighter
   than the left; every knob has its ring.

What gives a copy away: one continuous panel instead of modules; labels under the knobs instead of above; missing
arrowheads on the rings; wheels instead of paddles; grey keys; matte cheeks with no sheen.
