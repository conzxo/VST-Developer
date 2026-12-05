# Wood cheek desktop

A large desktop polysynth module: a wide black panel set between two tall orange hardwood end cheeks, divided into
boxes drawn with thin light grey lines whose titles break the top line (OUTPUT, GLOBAL, MACHINE, DRIFT ENGINE,
OSCILLATOR A, B and C, POLY-MOD, AMPLIFIER, MIXER, NOISE, SUB OSC, FILTER, HP FILTER, LFO, FILTER ENV, VOICE, FILTER
DRIVE). Black knobs with chrome knurled skirts, rows of square grey push keys each with a tiny red lamp above it,
small red seven-segment octave readouts, two long black touch strips lit with red dots, a grey screen at the top
middle, and a big chrome model name at the lower right. It reads as a late-1970s or early-1980s flagship analog
polysynth: black, wood, chrome, red light.

Read [the method](photoreal-plate-method.md) first; this page only gives what is particular to this style. It shares
its whole control kit with [black desktop module](black-desktop-module.md), the smaller sibling without wood: one
knob strip, one button strip, one octave strip and two touch strips serve every control.

## The whole look

The plate is 1.77 times as wide as it is tall: wood at both ends, a black panel between, a thin grey metal front strip
along the bottom. The panel holds four rows of boxes over a bottom band with the touch strips and the wordmark. It is
a dark picture (mean luminance 0.143, median 0.099) lifted by the wood (about 5 percent of the plate) and the chrome.

What makes it feel real:

- **Warm wood against cold black.** The cheeks are a saturated orange-red hardwood (`#CD6933` on the lit right cheek,
  `#A14F25` on the shaded left), with a fine straight grain and a satin varnish that shows a soft vertical sheen. They
  are the only warm large surfaces, and they frame the panel the way a photograph's border would.
- **A matte black panel with window light.** The panel is a fine-textured matte black (`#1A1A1C` by the layout's
  `surface_rgb`; `#1F1E1F` at the top, `#111011` in the shadows), crossed by soft diagonal bands of light and shadow
  from a window. The bands are subtle on black but they are what stops it reading as flat.
- **Red is the only light.** Seven-segment octave readouts, the tiny dome lamps over each push key, the lamps beside
  the stepped selectors, and the touch strip dots all glow the same red-orange (the layout's `accent_rgb` `#C94040`,
  measured hotter at the core of a lit segment). Nothing else on the panel is colored.
- **Chrome and grey keys.** Knob skirts are bright polished knurled metal; the push keys are wedge-shaped grey
  plastic caps with a lit bevel. Both catch the window light, giving the panel its sparkle.

Typography: a clean wide grotesque in light grey caps throughout. Box titles are bold, larger, and break the box's top
line with a short gap; knob and key names are small regular caps under each control (FREQUENCY, FINE, SHAPE, SYNC,
FILT ENV, OSC B, FREQ A, SHAPE A, FILTER, ATTACK, DECAY, SUSTAIN, RELEASE, REL, VEL>AMP, LO FREQ, KEYBD, VINTAGE,
OSC A, OSC C, NOISE, COLOR, LEVEL, SINE, SQUARE, -1, -2, CUTOFF, RESONANCE, ENV AMT, KEYBOARD, 2 POLE, FREQ, AMT, FILT,
PW, VEL>FILT, SPREAD, X-MOD, LIN, EXP, PARA, DRIVE, MODE, VOLUME, M.TUNE, GLIDE, DETUNE, UNISON, RETRIG, ON, MACHINE,
CROSS, PITCH, TIMING, MOD). Each knob has a ring of eleven short tick marks and small end labels in still smaller
caps (0 and 10, -24 and +24, OFF and 10, CLOSE and OPEN, SLOW and FAST, F and S). Wave selectors use tiny waveform
icons instead of words. The model name at the lower right is a large, heavy, slightly italic geometric face in
polished chrome with dark edges; the maker's wordmark is embossed into the grey front strip. Neither is named here.

## Materials and color

| Surface | Finish | Measured |
|---|---|---|
| Panel | Matte black, fine texture | `#1A1A1C` (layout), top `#1F1E1F`, shadows `#111011` |
| Box outlines | Thin light grey lines | `#87878A` at their brightest |
| Box titles | Bold light grey caps | `#BBBABD` |
| Small legends | Light grey caps | `#757477` at their brightest in a small word |
| Wood cheeks | Orange-red hardwood, satin varnish | lit `#CD6933` (to `#D57139`), shaded `#A14F25` (from `#984721`) |
| Screen | Grey glass, unlit | `#3F4041` |
| Model name | Polished chrome | `#A2A2A5` averaged, `#E7E7EB` highlights |
| Front strip | Grey metal with an embossed wordmark | `#7D7D7E`, highlights `#EDEDEE` |
| Touch strip wells | Deep black recess | `#000000` |
| Octave readout, unlit | Dark red glass | `#5E210E`, segments `#853218` |
| Octave readout, lit | Glowing red-orange segments | `#B82B12` at a segment's core, glow `#E98070` |
| Knobs | Black spun top, chrome knurled skirt | sprite average `#464546`, top `#1A1818`, chrome highlights `#FFFFFF` |
| Push keys | Grey plastic wedge caps | `#464648` on the cap, bevel highlight `#D1D1D2` |
| Key lamps, lit | Small red domes | glow `#DCD0CA` at the hot core, red halo |

The plate's dominant colors: `#0D0D0D` 41 percent (holes, wells, deep shadow), `#1D1D1E` 37 (the panel), `#5A5A5A` 5,
`#3D3D3F` 4, `#C96534` 2 (wood), `#181718` 1, `#9C4D25` 1 (wood), `#873F1F` 1 (wood). In a 4 by 3 grid: top `#2D201C`
`#222223` `#232324` `#362721`; middle `#2C201A` `#181818` `#191919` `#3A2B25`; bottom `#2D231F` `#1F1E1F` `#232223`
`#493C38`. The outer columns are warm from the wood; the right side is lighter than the left.

There is no spec file, so no card colors.

## Light and camera

The camera is straight above, close to orthographic: knobs are circles, boxes are rectangles. The panel is 700 by 410
mm and the whole case with its cheeks 756 by 410 mm (`panel_mm`, `chassis_mm`); the panel's height is 0.519 of its
width (`panel_aspect`).

The key light is soft and comes from the right, slightly above: the right cheek is lit to a bright orange while the
left falls into shade, the right half of the panel is a few levels lighter, and knob shadows are short and fall to
the left. A window gobo lays wide soft diagonal bands across the panel. The chrome skirts and the model name pick up
crisp highlights from the same source.

In the hero shots the instrument is seen in close low three-quarter views against a warm orange wall, the light
raking in hard from the side so every knob throws a long shadow and the red readouts and lamps glow.

## Layout

The plate is 3,884 by 2,196 px (about 1.77 to 1), RGBA, alpha cover 0.981. In fractions of the plate:

- **Cheeks:** u 0.0 to 0.045 and 0.955 to 1.0, the full height.
- **Top row**, v 0.06 to 0.19: OUTPUT (volume, m.tune), GLOBAL (glide, detune, unison, retrig, on), the screen (rect u
  0.405, v 0.045, 0.182 by 0.174), MACHINE (a stepped selector with six lit positions: original, early, classic,
  modern, dco, ladder; and cross), DRIFT ENGINE (pitch, filter, timing).
- **Oscillator rows**, v 0.23 to 0.64: OSCILLATOR A, B and C each start with an octave readout (at u 0.089), then
  frequency and fine, five wave keys, and shape; A also has sync, B lo freq and keybd. Beside them POLY-MOD, AMPLIFIER,
  the vintage knob, MIXER (osc A, B, C, noise), NOISE (a three-position color selector), SUB OSC, FILTER and HP FILTER.
- **Fourth row**, v 0.65 to 0.78: LFO, FILTER ENV, VOICE (spread, x-mod, lin, exp, para), FILTER DRIVE (drive and a
  four-position mode selector: soft, fold, od, fdbk).
- **Touch strips**, v 0.815 to 0.884: pitch at u 0.063 and mod at u 0.242, each 0.167 wide, labeled beneath.
- **Model name**, u 0.74 to 0.93, v 0.82 to 0.89.
- **Front strip**, v 0.94 to 1.0.

Knobs are d_u 0.0354 to 0.0359. Push keys are rects about 0.0195 wide by 0.047 tall (`w_u`, `h_v`); octave readouts
0.037 by 0.041. Stepped selectors list their `positions` and a `lamps` array, each lamp a dot of `lamp_d_u` 0.0039.

## The assets

All 11 files, by role.

### `chassis`

3,884 by 2,196, RGBA: the plate. Every knob position is a `#000000` hole, every push key position a black rectangle,
every octave readout dark, the screen empty, the touch strips at rest, the selector lamps dark. The wood, outlines,
legends, model name and window bands are baked in.

### `knob_96f`

One strip of 96 frames over 270 degrees (-135 to +135), 256 px square a frame, that serves all 47 rotary controls
(the 44 knobs and the 3 stepped selectors). Its `frame_span` is 1.44: a frame is 1.44 times the knob's `d_u`, leaving
room around the knob for its shadow. The knob: a black cap with a finely spun top of concentric grooves (`#1A1818`),
a white pointer line from the center to the rim, and a tall skirt of polished chrome knurling (highlights to
`#FFFFFF`) that catches a bright arc of light on its right side.

### `button_4f`

One strip of 4 frames, 256 px square, in the order `up_off`, `up_on`, `down_off`, `down_on`, with `frame_span` 1.16,
serving every push key (24 keys and 15 wave selectors). The key: a square grey plastic cap whose top slopes toward the
viewer like a wedge, with a bright bevel down its right side, and a tiny red dome lamp set into the panel just above
it. Off, the lamp is a dark red bead; on, it glows red-orange with a hot near-white core and a halo on the panel.
Pressed, the cap sinks and its bevel highlight dims (`#B2B1B3` against `#D1D1D2` up).

### `octave_5f`

One strip of 5 frames, 256 by 157 px, `frame_span` 1.35, in the order `32'`, `16'`, `8'`, `4'`, `2'`: a small
rectangular window of dark red glass showing the footage in glowing red-orange seven-segment digits with a foot
mark, the unlit segments faintly visible behind. Each oscillator's `oct` control lists the same five values.

### `touch_pitch_21f` and `touch_mod_21f`

Two opaque strips of 21 frames, 1,024 by 240 px, `frame_span` 1.08: a long black recessed strip with a row of 20 tiny
dots (`windows` 20), dark grey when off and glowing red-orange when lit. `touch_pitch_21f` is bipolar: frame 10 is the
rest with no dots lit, and the dots light outward from the middle toward the left or right end. `touch_mod_21f` fills
from the left: frame 0 none, frame 20 all.

### `screen_cover`

706 by 383, white with alpha only (peak 76 of 255, mean 21.5), laid over the screen: a broad soft diagonal sheen
across the grey glass. The `lcd` gives the screen's rect and a `framebuffer` of 1,478 by 897 px for the plugin's own
interface.

### `card`

1920 by 1080, RGBA, 88 percent opaque, average `#322A28`: the instrument straight on, the wood warm at both ends.

### `hero_N`

Two JPGs (3,055 by 1,512 and 2,688 by 2,130), averaging `#1F1B18`: low close-ups against a glowing orange wall. One
across the machine selector with its lamps and the drift engine knobs; one at the corner with the wood cheek and the
chrome model name. Hard warm side light, long knob shadows, strong depth of field.

### `layout.json`

`engine`, `display_name`, `panel_mm`, `chassis_mm`, `panel_aspect`, the `chassis`, the `strips` (with `frame_span`,
`order`, `bipolar` and `opaque`), the `lcd`, `accent_rgb` `#C94040`, `surface_rgb` `#1A1A1C`, 89 `controls` (kinds
`knob` 44, `btn` 24, `wave` 15, `oct` 3 with `values`, `step` 3 with `positions`, `lamps` and `lamp_d_u`) and the
`touch_strips` (rect, strip, `bipolar`, `windows`). The `engine` field names the shared engine of the two wood and
black siblings, not this instrument.

There is no `spec.json` for this style.

### The strips

| Role | Label | Frames | Frame px | Travel | Center (u, v) | Width (d_u) | Steps |
|---|---|---|---|---|---|---|---|
| `knob_96f` | FREQUENCY | 96 | 256 x 256 | -135 to 135 deg | 0.132, 0.293 | 0.0356 |  |
| `button_4f` | OSCILLATOR A.wave0 | 4 | 256 x 256 | up_off, up_on, down_off, down_on | 0.216, 0.300 |  |  |
| `octave_5f` | OSCILLATOR A.oct0 | 5 | 256 x 157 | 32', 16', 8', 4', 2' | 0.089, 0.293 |  | 32' 16' 8' 4' 2' |
| `touch_pitch_21f` | PITCH | 21 | 1024 x 240 |  | 0.063, 0.815 | 0.1667 |  |
| `touch_mod_21f` | MOD | 21 | 1024 x 240 |  | 0.242, 0.815 | 0.1670 |  |

## Building it

1. **Model the case:** a wide shallow black tub with two tall hardwood cheeks, a flat panel, a grey metal front strip
   with an embossed wordmark, recessed touch strip wells and a screen recess.
2. **Wood:** an orange-red hardwood with straight fine grain, base near `#C0602F`, satin varnish (roughness about
   0.35).
3. **Panel:** matte black, base near `#1A1A1C`, roughness about 0.7, a fine powder texture. Print the light grey
   outlines, titles breaking the line, tick rings, small legends and wave icons.
4. **Knobs:** black spun caps with chrome knurled skirts and a white pointer; render one in 96 frames with room for its
   shadow.
5. **Keys and readouts:** a grey wedge key with a red dome lamp above it in four states; a seven-segment red readout in
   five states; a touch strip of 20 dots in 21 states.
6. **Light:** a soft key from the right, a window gobo, the right cheek brighter than the left.
7. **Check:** the panel stays near `#1A1A1C`; the only colored light is the one red; the wood is saturated orange, not
   brown; the chrome highlights are the brightest pixels after the model name.

What gives a copy away: brown or pale wood; colored lamps other than red; flat grey knob skirts; rounded push buttons;
white outlines instead of light grey; a black screen.
