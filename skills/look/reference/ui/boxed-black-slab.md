# Boxed black slab

A 61-key three-oscillator synth seen from straight above: a wide, worn black metal panel divided into white-outlined
boxes (oscillators, filter, sources, envelopes, voice, output), a smooth grey lid strip carrying the product wordmark,
and a full-width ivory keybed between two tall black end blocks. Sixty small black knobs, twenty-six tiny red LEDs,
eight red-capped bat toggles, three dim red segment readouts per side, a grey square screen at the left of the middle
row, and two horizontal wheel slots. It reads as a road-worn 1980s flagship polysynth: black, white, a little red, and
visibly used.

Read [the method](photoreal-plate-method.md) first; this page only gives what is particular to this style. This style
is the one in the library with no layout file: every position below was read from the plate, and its filmstrips are
grids, not single columns.

## The whole look

At a glance the instrument is three bands: a black panel over the top two thirds, a mid-grey lid strip, and a band of
ivory keys. The panel is busy but orderly: every group of knobs sits inside a box drawn with a thin white line, the
box's title breaks the top line in bold white caps (OSCILLATORS, FILTER, SOURCES, ENVELOPES, VOICE, OUTPUT), and
sub-groups inside a box are fenced with thin white dashed lines (the two filters, the amp and filter envelopes, morph
and drift) whose titles also break their top line.

What makes it feel real:

- **Wear.** The panel is covered in fine scratches, scuffs and faint smudges, lighter grey on black, densest where a
  hand would rest (around the oscillator and envelope knobs). Without them the style looks like a vector drawing.
- **White that is really white.** Legends peak at `#FEFEFE`: this style uses near pure white for its printing, bold and
  condensed, larger than in the wood-cheek styles. The boldness is what makes the panel read from a distance.
- **Red only where something is live.** Tiny red LEDs at the upper right of most knobs, red caps on the toggles, and
  the dim red glass of the segment readouts. Nothing else is colored.
- **The black is neutral.** The panel measures `#191919` in the open and `#161616` lower down, with no blue or brown
  tint, and drops to `#000000` in the darkest scratches and under the knobs.

Typography: a heavy condensed grotesque in white caps for knob labels (WAVE, OCT, COARSE, FINE, SHAPE, LEVEL, CUTOFF,
RES), slightly larger bold caps for box titles, small regular caps for sub-labels (TOPOLOGY, RESPONSE, NOISE COLOUR),
and small white numbers and dots around the stepped knobs (-2 to 2 on the octave knobs, wave icons around the wave
knobs). Each continuous knob has two small white triangles at the ends of its travel instead of a printed scale.

## Materials and color

| Surface | Finish | Measured |
|---|---|---|
| Control panel | Black painted steel, satin, scratched and scuffed | open `#191919`, lower `#161616`, scratches up to `#242425`, deepest `#000000`; dominant `#232223` |
| Box outlines and legends | White screen print, slightly worn | `#FEFEFE` at full strength, `#454546` averaged over a word |
| Segment readouts | Dark red glass windows, digits off | `#150C0B` average, `#271514` brightest, `#070404` darkest |
| Screen (the grey square) | Matte grey-blue glass in a black bezel with four screws | `#31343A`, very even (`#313439` to `#32353B`) |
| Lid strip | Smooth satin mid-grey metal, cooler than the panel | `#58595B`, from `#545457` to `#5C5D60` |
| Product wordmark | Thin wide white caps, printed on the lid strip | `#DCDDE1` |
| End blocks | Tall black satin blocks, lit edge on the left one | left `#363433` (edge up to `#A39993`), right `#2E2E30` (edge up to `#878586`) |
| Top cap | Black strip over the panel | `#2E2D2E` |
| White keys | Ivory, soft gloss | front faces `#DFDCDA`, tops `#BBB9B7` in the lid's shade; dominant `#CDCAC8`, `#DFDDDB`, `#B5B4B3` |
| Black keys | Gloss black with a lit bevel | `#0B0B0C`, bevel near `#363738` |
| Knob holes in the plate | Solid fill | `#000000` |

The plate averages a luminance of 0.274, with a 10th percentile of 0.052, a median of 0.157 and a 90th percentile of
0.79. Dominant colors: `#232223` 38 percent, `#0B0B0C` 20 percent, `#363738` 13 percent, `#CDCAC8` 4 percent,
`#DFDDDB` 4 percent, `#B5B4B3` 4 percent, `#515152` 3 percent, `#9D9C9D` 2 percent. In a 4 by 3 grid the top two rows
sit between `#222122` and `#373738` (lighter at the right, where the light falls) and the bottom row between `#6E6D6C`
and `#878685`.

Note the warm shift in the white keys (`#DFDCDA`, red a little higher than blue) against the neutral panel: the keys
are the only warm thing on the plate besides the red.

## Light and camera

The camera is straight above, orthographic: knobs are circles, boxes are rectangles. The panel is tilted toward the
viewer in the model, so its top edge shows a narrow black cap and the lid strip below shows its curved front.

The key light is soft and comes from the upper right: the right-hand boxes (sources, output) are a few levels lighter
than the left ones, knob shadows fall down and to the left as a short dark crescent, and the scratches catch light
unevenly, brighter on the right. The left end block shows a bright vertical edge highlight, the right one a weaker
one. A soft broken shadow lies across the middle of the panel as wide diagonal bands, gentler than in the wood-cheek
style.

The keys sit under the overhang of the lid strip: their tops are darker (`#BBB9B7`) than their front faces
(`#DFDCDA`), and the lid throws a soft shadow over the back third of the keybed.

## Layout

The plate is 2,944 by 1,938 px (about 1.52 to 1), alpha cover 0.97: only thin slivers outside the end blocks and
under the front edge are clear. There is no layout file; positions here are fractions of the plate read from the
picture.

- **End blocks:** left u 0.0 to 0.05, right u 0.95 to 1.0, the full height of the panel, set slightly forward.
- **Top cap:** v 0.0 to 0.07.
- **Top row of boxes**, v 0.08 to 0.34:
  - Oscillators, u 0.06 to 0.39: three identical rows (the main oscillator, LO and SUB), each with a toggle position
    and a red readout at the left, then wave, octave, coarse, fine, shape and level knobs.
  - Filter, u 0.40 to 0.80: two dashed sub-boxes (F1 with topology, mode, cutoff, resonance, drive, key; F2 with
    topology, mode, cutoff, resonance, key), each with two small red readouts, then a routing strip below (F1 envelope,
    F2 envelope, split, velocity to filter, a readout and a route switch).
  - Sources, u 0.81 to 0.94: a noise-color readout and selector, then noise, ring and FM knobs, and an FM toggle.
- **Middle row**, v 0.35 to 0.63:
  - The screen, u 0.05 to 0.19, v 0.38 to 0.58: a grey square in a black bezel with a screw at each corner.
  - Envelopes, u 0.21 to 0.45: amp (A, D, S, R, velocity) above a dashed filter box (A, D, S, R).
  - Voice, u 0.47 to 0.69: a morph and binaural box (two readouts, two mode selectors, position, speed, spread, depth)
    above a dashed drift box (pitch, filter, time).
  - Output, u 0.70 to 0.94: volume, glide, detune and a larger tune knob, then the pitch and mod slots (two long
    horizontal grooves at about v 0.51 and 0.57, each about 0.12 of the plate wide), and unison and retrigger toggles.
- **Lid strip:** v 0.64 to 0.71, the product wordmark at the left (u 0.06 to 0.21) and the maker's wordmark at the
  right.
- **Keybed:** v 0.72 to 0.99, u 0.04 to 0.96: 61 keys.

Knob sizes: the ordinary knobs are drawn about 0.05 of the plate wide, the tune knob and the filter resonance knobs
about 0.07. Sixty knobs in all.

## The assets

All 103 files, by role.

### `plate`

2,944 by 1,938, RGBA: the instrument at rest with every knob position a solid `#000000` disc, every LED a dark dot,
every toggle position bare, every readout dim, the screen empty, the keys up. Scratches, outlines, legends and both
broken-shadow bands are baked in.

### The knob grids

Sixty knobs, each a sheet of 96 frames laid out as a grid of 12 across and 8 down, read left to right, top to bottom.
The frame size follows the knob's size on the plate: 112 to 164 px for most knobs, 208 px for the two filter resonance
knobs and 220 px for the tune knob. The knob turns 270 degrees: frame 0 points to about seven o'clock, frame 95 to
about five o'clock.

The knob: a small black plastic knob with a fine knurled skirt, a domed glossy top, and one short white pointer line
from the rim toward the center. Its highlight is a soft spot on the upper right of the dome that stays fixed while the
pointer turns. Its shadow is a short soft crescent down and left, included in the frame.

### The LED strips: `<knob>_led`

Twenty-six LED strips, one for each knob that has a light: a row sized for 12 frames of 36, 40 or 44 px, of which
only the first two hold anything (frame 0 a dark dot, frame 1 a lit red dot with a small bright core and a soft halo).
The rest of the row is clear.

### The toggles

Eight red-capped bat toggles (`osc_mode`, `osc1_sync`, `osc2_lo`, `osc3_sub`, `f2_on`, `bb_fm_lin`, `retrig`,
`unison`), each a row sized for 12 frames of 132 to 140 px, of which the first two are used. Frame 0: the switch down,
its square red cap seen from the top. Frame 1: the switch up, the red cap tipped toward the viewer on its short chrome
shaft. The red is a saturated signal red, averaging `#9C2D2D` to `#902929` over the sprite with the shading.

### The wheel grips: `pitch_bend` and `mod_wheel`

Two sheets of 96 frames (12 by 8) of 48 px: a small round dark grip, seen from above, whose rim highlight moves from
one side to the other across the frames. They sit in the two slots of the output box. Without a layout file, how a
plugin maps them to the slots is its own call.

### `keys`

One sheet, 4,096 by 1,114, holding every key pressed: two rows of key sprites, white and black, in note order, each
dipped at the front and shaded by its neighbors. The plugin cuts each key out of the sheet by its position.

### `glass_sheen`

423 by 384, white with alpha only (peak 54 of 255, mean 22): a broad soft diagonal sheen over the grey screen,
stronger than in the wood-cheek style because the screen itself is grey, not black.

### The control roles

Every knob, LED and toggle by its role, with its sheet and frame size:

| Role | Sheet px | Grid | Frames used | Frame px | What it is |
|---|---|---|---|---|---|
| `aenv_a` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `aenv_a_led` | 480 x 40 | 12 x 1 | 2 | 40 x 40 | red LED beside a knob |
| `aenv_d` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `aenv_d_led` | 432 x 36 | 12 x 1 | 2 | 36 x 36 | red LED beside a knob |
| `aenv_r` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `aenv_r_led` | 432 x 36 | 12 x 1 | 2 | 36 x 36 | red LED beside a knob |
| `aenv_s` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `aenv_s_led` | 432 x 36 | 12 x 1 | 2 | 36 x 36 | red LED beside a knob |
| `bb_drift_filt` | 1824 x 1216 | 12 x 8 | 96 | 152 x 152 | knob |
| `bb_drift_time` | 1824 x 1216 | 12 x 8 | 96 | 152 x 152 | knob |
| `bb_fm_depth` | 1968 x 1312 | 12 x 8 | 96 | 164 x 164 | knob |
| `bb_fm_depth_led` | 528 x 44 | 12 x 1 | 2 | 44 x 44 | red LED beside a knob |
| `bb_fm_lin` | 1632 x 136 | 12 x 1 | 2 | 136 x 136 | red-capped bat toggle |
| `bb_noise_color` | 1440 x 960 | 12 x 8 | 96 | 120 x 120 | knob |
| `bb_noise_level` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `bb_noise_level_led` | 528 x 44 | 12 x 1 | 2 | 44 x 44 | red LED beside a knob |
| `bb_ring` | 1968 x 1312 | 12 x 8 | 96 | 164 x 164 | knob |
| `bin_depth` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `bin_mode` | 1440 x 960 | 12 x 8 | 96 | 120 x 120 | knob |
| `bin_spread` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `bin_spread_led` | 432 x 36 | 12 x 1 | 2 | 36 x 36 | red LED beside a knob |
| `detune` | 1968 x 1312 | 12 x 8 | 96 | 164 x 164 | knob |
| `drift_pitch` | 1824 x 1216 | 12 x 8 | 96 | 152 x 152 | knob |
| `f1_cut` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `f1_cut_led` | 480 x 40 | 12 x 1 | 2 | 40 x 40 | red LED beside a knob |
| `f1_drive` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `f1_drive_led` | 480 x 40 | 12 x 1 | 2 | 40 x 40 | red LED beside a knob |
| `f1_env` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `f1_env_led` | 480 x 40 | 12 x 1 | 2 | 40 x 40 | red LED beside a knob |
| `f1_key` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `f1_mode` | 1392 x 928 | 12 x 8 | 96 | 116 x 116 | knob |
| `f1_res` | 2496 x 1664 | 12 x 8 | 96 | 208 x 208 | knob |
| `f1_res_led` | 480 x 40 | 12 x 1 | 2 | 40 x 40 | red LED beside a knob |
| `f1_topo` | 1344 x 896 | 12 x 8 | 96 | 112 x 112 | knob |
| `f2_cut` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `f2_cut_led` | 480 x 40 | 12 x 1 | 2 | 40 x 40 | red LED beside a knob |
| `f2_env` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `f2_env_led` | 480 x 40 | 12 x 1 | 2 | 40 x 40 | red LED beside a knob |
| `f2_key` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `f2_mode` | 1440 x 960 | 12 x 8 | 96 | 120 x 120 | knob |
| `f2_on` | 1632 x 136 | 12 x 1 | 2 | 136 x 136 | red-capped bat toggle |
| `f2_res` | 2496 x 1664 | 12 x 8 | 96 | 208 x 208 | knob |
| `f2_res_led` | 480 x 40 | 12 x 1 | 2 | 40 x 40 | red LED beside a knob |
| `f2_topo` | 1392 x 928 | 12 x 8 | 96 | 116 x 116 | knob |
| `fenv_a` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `fenv_a_led` | 480 x 40 | 12 x 1 | 2 | 40 x 40 | red LED beside a knob |
| `fenv_d` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `fenv_d_led` | 432 x 36 | 12 x 1 | 2 | 36 x 36 | red LED beside a knob |
| `fenv_r` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `fenv_r_led` | 432 x 36 | 12 x 1 | 2 | 36 x 36 | red LED beside a knob |
| `fenv_s` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `fenv_s_led` | 432 x 36 | 12 x 1 | 2 | 36 x 36 | red LED beside a knob |
| `filt_route` | 1440 x 960 | 12 x 8 | 96 | 120 x 120 | knob |
| `filt_split` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `glide` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `master_tune` | 2640 x 1760 | 12 x 8 | 96 | 220 x 220 | knob |
| `mod_wheel` | 576 x 384 | 12 x 8 | 96 | 48 x 48 | wheel grip |
| `morph_mode` | 1392 x 928 | 12 x 8 | 96 | 116 x 116 | knob |
| `morph_pos` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `morph_pos_led` | 432 x 36 | 12 x 1 | 2 | 36 x 36 | red LED beside a knob |
| `morph_speed` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `osc1_coarse` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `osc1_fine` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `osc1_level` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `osc1_level_led` | 528 x 44 | 12 x 1 | 2 | 44 x 44 | red LED beside a knob |
| `osc1_oct` | 1440 x 960 | 12 x 8 | 96 | 120 x 120 | knob |
| `osc1_shape` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `osc1_shape_led` | 528 x 44 | 12 x 1 | 2 | 44 x 44 | red LED beside a knob |
| `osc1_sync` | 1680 x 140 | 12 x 1 | 2 | 140 x 140 | red-capped bat toggle |
| `osc1_wave` | 1440 x 960 | 12 x 8 | 96 | 120 x 120 | knob |
| `osc2_coarse` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `osc2_fine` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `osc2_level` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `osc2_level_led` | 480 x 40 | 12 x 1 | 2 | 40 x 40 | red LED beside a knob |
| `osc2_lo` | 1632 x 136 | 12 x 1 | 2 | 136 x 136 | red-capped bat toggle |
| `osc2_oct` | 1440 x 960 | 12 x 8 | 96 | 120 x 120 | knob |
| `osc2_shape` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `osc2_shape_led` | 480 x 40 | 12 x 1 | 2 | 40 x 40 | red LED beside a knob |
| `osc2_wave` | 1440 x 960 | 12 x 8 | 96 | 120 x 120 | knob |
| `osc3_coarse` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `osc3_fine` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `osc3_level` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `osc3_level_led` | 480 x 40 | 12 x 1 | 2 | 40 x 40 | red LED beside a knob |
| `osc3_oct` | 1440 x 960 | 12 x 8 | 96 | 120 x 120 | knob |
| `osc3_shape` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `osc3_shape_led` | 480 x 40 | 12 x 1 | 2 | 40 x 40 | red LED beside a knob |
| `osc3_sub` | 1632 x 136 | 12 x 1 | 2 | 136 x 136 | red-capped bat toggle |
| `osc3_wave` | 1440 x 960 | 12 x 8 | 96 | 120 x 120 | knob |
| `osc_mode` | 1584 x 132 | 12 x 1 | 2 | 132 x 132 | red-capped bat toggle |
| `pitch_bend` | 576 x 384 | 12 x 8 | 96 | 48 x 48 | wheel grip |
| `retrig` | 1584 x 132 | 12 x 1 | 2 | 132 x 132 | red-capped bat toggle |
| `unison` | 1584 x 132 | 12 x 1 | 2 | 132 x 132 | red-capped bat toggle |
| `vel_amp` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `vel_filt` | 1872 x 1248 | 12 x 8 | 96 | 156 x 156 | knob |
| `volume` | 1920 x 1280 | 12 x 8 | 96 | 160 x 160 | knob |
| `volume_led` | 480 x 40 | 12 x 1 | 2 | 40 x 40 | red LED beside a knob |

### `card`

1920 by 1080, RGBA, 69 percent opaque, average `#494748`: the whole instrument straight on, centered on a clear
background.

### `hero_N`

Three JPGs (2,688 by 1,512 and 3,682 by 1,512), averaging `#361C13`: low three-quarter close-ups of the panel against
a deep orange-red wall. One looks along the filter and sources, one along the voice section with its readouts lit
red, one along the output with the red toggles in focus. The light is warm and raking, the near edge dissolves into a
streaky blur, and the scratches on the panel show strongly in the grazing light.

There is no `layout.json` or `spec.json` for this style.

## Building it

1. **Model a wide shallow case** with two tall black end blocks, a black panel tilted toward the viewer, a rounded
   grey lid strip in front of it, and the 61-key bed tucked under the lid.
2. **Panel material:** black satin paint over metal, base near `#151515`, roughness about 0.5, with a scratch and smudge
   texture driving both roughness and a faint lighter color. Put the wear where hands go.
3. **Print the boxes and legends** as a texture: thin white lines, dashed for sub-boxes, titles breaking the top line,
   heavy condensed white caps. Keep them crisp; this style's printing is not faded, only the paint around it is worn.
4. **Readouts:** small rectangles of dark red glass with the segments faintly visible when off. The plugin can draw
   live digits into them in a brighter red.
5. **Light:** a soft key from the upper right, a dim fill, a gobo for gentle diagonal bands. Make sure the scratches
   catch the light, or the wear disappears.
6. **Render the plate** with knobs, LEDs and toggles hidden (solid black discs under the knobs), then each knob alone
   through 96 frames over 270 degrees, each LED and toggle in its two states, and every key pressed.
7. **Check:** frame 0 of each knob over the plate matches a full render at rest; the panel's mean stays near `#191919`;
   the whites reach `#FEFEFE` only in the printing.

What gives a copy away: a clean panel with no wear; grey legends instead of white; colored LEDs other than red; box
titles that sit above the line instead of breaking it; a screen that is black instead of grey.
