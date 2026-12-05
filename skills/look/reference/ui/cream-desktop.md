# Cream desktop

A desktop synth in a tall rack-style case: a cream enamel panel in two tiers, separated by a grey metal band, held
between black side rails with screw holes. Rows of plump cream knobs, some of them a deep cobalt blue, sit in thin
outlined boxes; small black square push buttons and tiny red LEDs dot the boxes; a round black scope port at the upper
left is wrapped in navy diagonal racing stripes; a small dark screen and a heavy embossed wordmark sit at the upper
right. Low sunlight through a window throws long knob shadows and soft bars of light across the whole face. It reads as
a 1970s laboratory or broadcast instrument, cream and navy, photographed on a sunny afternoon.

Read [the method](photoreal-plate-method.md) first; this page only gives what is particular to this style. It is the
one light style built differently from the rest: the knobs, buttons and LEDs are already in the plate, and the strips
hold only what moves (a pointer, a bevel, a glow).

## The whole look

The plate is 1.56 times as wide as it is tall and fully opaque. It is the brightest plate in the library (mean
luminance 0.62, median 0.596, 90th percentile 0.954): cream everywhere, with the shadows as its darkest large areas.
The navy stripes and the blue knobs are its only strong color; the red LEDs are tiny.

What makes it feel real:

- **The light is the design.** A low, warm, hard key from the upper right, filtered through a window, lays diagonal
  bars of light (up to `#CBC6BC` and, in the brightest patches, `#FCF6EA`) and shadow (`#767169`) across the panel,
  and every knob throws a long shadow down and to the left, two or three knob widths long. Without these the panel is
  a flat cream drawing.
- **Cream enamel, not white.** The open panel in even light measures `#99958F` to `#A49E97`: a warm, slightly grey
  ivory with a soft gloss. It only goes near white where the sun hits it directly.
- **Plump cream knobs.** Tall rounded caps of glossy cream plastic (`#CEC8BC`, highlights up to `#E2DCCF`) on a short
  skirt, the top slightly domed, with a thin pointer line. Eight on the upper tier and four on the lower are cobalt
  blue instead (`#394981`, from `#344479` to `#42538F`): the accent knobs, used for the main control of a group.
- **Racing stripes.** Three parallel navy stripes (`#29468D`) sweep diagonally from the top left corner past the
  round scope port, broken by it, and a second short run of stripes reappears lower, between the second filter and
  the amp envelope, as if one graphic ran behind the boxes.
- **Hardware edges.** Black side rails (`#171515`) with round screw holes frame the panel, and the grey band across
  the middle (`#9B9791`) is a separate strip of metal carrying the maker's wordmark.

Typography: a clean grotesque in caps throughout, dark warm grey on cream. Section titles are bold, preceded by a
small solid dark square (in the manner of a bullet), and sit above their box at its left (OSC, FILTER 1, WRITE,
FILTER 2, AMP ENV, FLT ENV, LFO 1, LFO 2, MEDIUM, HEADS, SPACE, OUTPUT). Knob names are regular caps under each knob
(MODEL A, SHAPE A, MUTATE, AMOUNT, SUB, BALANCE, VOICES, RING, TYPE, CUTOFF, RESO, DRIVE, ENV AMT, KEY TRK, ROUTE,
BIAS, ATTACK, DECAY, SUSTAIN, RELEASE, RATE, DEPTH, SHAPE, DEST, RELAX, WEAR, ERASE, PRINT, LOOP, FLUTTER, HEADS,
SCATTER, SPEED, DENSITY, SMEAR, PITCH, FEED, SIZE, DIFFUSE, DAMP, MIX, VOLUME, TUNE, GLIDE), measured `#33302D` at
their darkest. Every knob has a thin printed arc around it; stepped knobs have small dots at each step and their range
in tiny numbers at the arc's ends (1 and 6, 1 and 8, 4 and 64, SER and PAR), bipolar knobs a small 0 at the top, and
rate knobs a monospaced scale (0.05, 1Hz, 50). The product name at the upper right is set in heavy, wide, slightly
condensed caps in mid grey with a light embossed edge, over a small monospaced subtitle line; the maker's wordmark is
dark on the grey band at the left. Neither is named here.

## Materials and color

| Surface | Finish | Measured |
|---|---|---|
| Panel, even light | Cream enamel, soft gloss | `#99958F` to `#A49E97` |
| Panel, in the sun | The same, hit by the window light | up to `#CBC6BC`, brightest patches `#FCF6EA` |
| Panel, in shadow | The same, under a knob or a window bar | `#767169`, darkest `#6A655E` |
| Racing stripes | Navy print | `#29468D` |
| Box outlines | Thin warm grey lines | `#78746E` |
| Legends | Dark warm grey print | `#33302D` at their darkest |
| Section titles | Bold dark print with a square bullet | `#42403D` at their darkest |
| Product wordmark | Heavy grey caps with a light emboss | highlights `#F9F2E6`, shadow `#504D4A` |
| Middle band | Grey metal strip | `#9B9791` |
| Side rails | Black metal with screw holes | `#171515` |
| Scope port | Round black glass well | `#25282E` |
| Screen | Dark slate glass | `#2D3138` |
| Cream knobs | Glossy cream plastic | `#CEC8BC`, highlights `#E2DCCF`, shade `#C2BCB1` |
| Accent knobs | Glossy cobalt plastic | `#394981`, from `#344479` to `#42538F` |
| Buttons | Square black plastic caps | dark grey `#4D4C4C` at rest in the plate |
| LEDs, lit | Small orange-red dots | `#DE735C` at the center |

The plate's dominant colors: `#FCF6EA` 8 percent (the sunlit patches), `#88847D` 8, `#9E9A93` 7, `#E3DDD2` 7, `#7F7B74`
6, `#98948D` 6, `#CAC5BB` 5, `#222122` 4 (rails, port, screen). In a 4 by 3 grid: top `#8B8A8B` `#B2ADA4` `#C4BFB7`
`#A5A39E`; middle `#85817D` `#9C9994` `#9F9B96` `#AEA9A3`; bottom `#8A8680` `#97928C` `#AAA69F` `#B2AEA7`.

The layout gives two display colors: the screen's text is `#ECF0F5` (a cool white) and the scope's trace `#80E8EE`
(a pale teal). There is no spec file, so no card colors.

## Light and camera

The camera is straight on, close to orthographic. The panel is 600 by 403 mm, raked 18 degrees (`rake_deg`); the two
tiers are recorded separately for the knobs (`tier_rake_deg` 7.5 for the upper tier and 3.0 for the lower), so the
knob tops on the upper tier are seen a little more from the front than those on the lower.

The key light is the sun: low, warm and hard, from the upper right, through a window frame with mullions or a blind.
It gives the long knob shadows (falling down-left at roughly 35 degrees below horizontal), the diagonal bars across the
panel, and bright rims on the right side of every knob. A cool soft fill keeps the shadows a warm grey rather than
black. The shadows are crisp near each knob and soften with distance, as real sun shadows do.

In the hero shots the instrument is seen in low close-ups against a saturated blue wall at the top of the frame, under
the same warm sun, with the near edge melting into strong blur: the filter box with a blue cutoff knob, the screen lit
with its preset page above the wordmark, and the scope port with its stripes.

## Layout

The plate is 2,528 by 1,620 px (about 1.56 to 1), RGB with full alpha. In fractions of the plate:

- **Side rails:** u 0.0 to 0.025 and 0.975 to 1.0, the full height, with round screw holes near the top and bottom of
  each tier.
- **Upper tier**, v 0.0 to 0.59:
  - Scope port: a circle at rect u 0.064, v 0.123, 0.094 by 0.144 (`shape` circle), wrapped by the stripes.
  - OSC, u 0.20 to 0.52, v 0.10 to 0.31: two rows of six (model A, shape A, model B, shape B, detune, sync button;
    mutate, amount, sub, balance, voices, ring).
  - FILTER 1, u 0.56 to 0.73: type, cutoff, reso; drive, env amt, key trk.
  - Screen: rect u 0.771, v 0.107, 0.166 by 0.145. The product wordmark under it, v 0.27 to 0.32.
  - Second row of boxes, v 0.36 to 0.58: WRITE (drive, bias), FILTER 2 (type, cutoff, reso; route, env amt, balance),
    AMP ENV and FLT ENV (attack, decay; sustain, release), LFO 1 and LFO 2 (rate, depth; shape, dest), each with an
    LED at its upper right (v 0.377).
- **Middle band**, v 0.60 to 0.69: the grey strip with the maker's wordmark at the left.
- **Lower tier**, v 0.70 to 1.0: MEDIUM (relax, wear, erase, print; loop, flutter, ghost button), HEADS (heads,
  scatter, speed, rate, sync button; density, smear, pitch, feed, pattern button), SPACE (size, diffuse; damp, mix),
  OUTPUT (volume, tune, glide; freeze and mode buttons).

Every knob frame has the same width, d_u 0.141 (357 px), far wider than the knob itself (about 0.05): the frame leaves
room for anything the pointer might touch. Buttons are d_u 0.087 (221 px frames); LEDs d_u 0.048 (121 px frames).

## The assets

All 21 files, by role.

### `plate`

2,528 by 1,620, fully opaque: the whole instrument at rest, **including** every knob body (with no pointer), every
button up, every LED off, the screen and scope dark, and all the sunlight and shadow. Unlike the dark styles there are
no holes: the plugin only adds the parts that change.

### The knobs: `knob_top`, `knob_top_accent`, `knob_bot` and `knob_bot_accent`

Four strips of 96 frames over 270 degrees (-135 to +135), 357 px square a frame, serve all 62 knobs: `knob_top` (33
knobs) and `knob_top_accent` (8) on the upper tier, `knob_bot` (17) and `knob_bot_accent` (4) on the lower. Each frame
is almost entirely clear (less than half a percent opaque): it holds only the knob's pointer, a short line on the
cap's top, with its own small shading, at that angle. On the cream knobs the pointer is a light line with a dark edge
(bright `#EEE8DA`); on the blue knobs a pale line on the blue (averaging `#9B9BA1`). The plugin draws the frame for
the knob's value centered on the knob's `u`, `v`; the plate supplies the rest.

Control kinds: `knob` (39), `bi` (7, resting at the middle), `step` (13, with a `steps` count such as 6 for the
oscillator models, 8 for voices, 4 for the LFO shapes), and `ratio` (3, the rates and the head speed).

### The buttons: `btn_bt_OSC_SYNC`, `btn_bt_MEDIUM_GHOST`, `btn_bt_HEADS_SYNC`, `btn_bt_HEADS_PATTERN`, `btn_bt_OUTPUT_FREEZE` and `btn_bt_OUTPUT_MODE`

Six 2-frame strips (`up`, `down`), 221 px square frames, nearly clear: each holds only the parts of a square black
push button that change when it moves (the thin bright edge along its top bevel and the patch of light and shadow on
the panel beside it). The buttons themselves, small square black caps with a soft gloss, are in the plate.

### The LEDs: `led_AMP_ENV`, `led_FLT_ENV`, `led_HEADS` and `led_LFO_N`

Five 2-frame strips (`off`, `on`), 121 px square frames: `off` is empty (the plate shows the LED off, a tiny dark red
dome), `on` is a small glowing orange-red dot (`#DE735C` at its center) with a soft halo. `led_LFO_1` and `led_LFO_2`
blink with the LFOs; the others light with their envelopes and the heads.

### The displays (drawn live)

The `lcd` is a rect with a `framebuffer` of 700 by 390 px and a text color `#ECF0F5`: the plugin draws its interface
there in cool white on the dark slate glass (the hero shows a preset page: a small header box, a title, a line of
status text, arrows). The `scope` is a circle with a 512 by 512 framebuffer and a trace color `#80E8EE`: a thin teal
line across the round black well. There is no glass overlay file: the plate's glass already carries its reflections.

### `card`

1920 by 1080, RGBA, 73 percent opaque, average `#A19D97`: the instrument straight on, sunlit, the knobs with their
pointers.

### `hero_N`

Three JPGs, 4,012 by 1,512, averaging `#898581`: low close-ups under a warm sun with a saturated blue wall at the top
of the frame. One across the filter box with its blue cutoff knob and a black button; one along the screen, its preset
page lit above the embossed wordmark and an LFO box with a glowing LED; one at the scope port, a white line across
its glass, with the stripes running past it.

### `layout.json`

`engine`, `display_name`, the `lcd` (rect, framebuffer, white), the `scope` (rect, shape, framebuffer, teal),
`panel_mm`, `rake_deg`, the `chassis`, the `strips` (with `tier_rake_deg` on the knobs and `order` on the buttons and
LEDs), 68 `controls` (each with `id`, label, `section`, `kind`, `obj`, `u`, `v`, `d_u`, `strip` and, for knobs,
`sweep_deg` and `steps`) and 5 `leds`.

There is no `spec.json` for this style.

### The strips

| Role | Label | Frames | Frame px | Travel | Center (u, v) | Width (d_u) | Steps |
|---|---|---|---|---|---|---|---|
| `knob_top` | SHAPE A | 96 | 357 x 357 | -135 to 135 deg | 0.289, 0.145 | 0.1411 |  |
| `knob_top_accent` | MODEL A | 96 | 357 x 357 | -135 to 135 deg | 0.238, 0.145 | 0.1411 |  |
| `knob_bot` | RELAX | 96 | 357 x 357 | -135 to 135 deg | 0.092, 0.770 | 0.1411 |  |
| `knob_bot_accent` | WEAR | 96 | 357 x 357 | -135 to 135 deg | 0.142, 0.770 | 0.1411 |  |
| `btn_bt_OSC_SYNC` | SYNC | 2 | 221 x 221 | up, down | 0.488, 0.145 | 0.0875 |  |
| `btn_bt_MEDIUM_GHOST` | GHOST | 2 | 221 x 221 | up, down | 0.218, 0.864 | 0.0875 |  |
| `btn_bt_HEADS_SYNC` | SYNC | 2 | 221 x 221 | up, down | 0.549, 0.770 | 0.0875 |  |
| `btn_bt_HEADS_PATTERN` | PATTERN | 2 | 221 x 221 | up, down | 0.549, 0.864 | 0.0875 |  |
| `btn_bt_OUTPUT_FREEZE` | FREEZE | 2 | 221 x 221 | up, down | 0.835, 0.864 | 0.0875 |  |
| `btn_bt_OUTPUT_MODE` | MODE | 2 | 221 x 221 | up, down | 0.880, 0.864 | 0.0875 |  |
| `led_AMP_ENV` | AMP ENV.LED | 2 | 121 x 121 | off, on | 0.476, 0.377 | 0.0480 |  |
| `led_FLT_ENV` | FLT ENV.LED | 2 | 121 x 121 | off, on | 0.629, 0.377 | 0.0480 |  |
| `led_LFO_1` | LFO 1.LED | 2 | 121 x 121 | off, on | 0.782, 0.377 | 0.0480 |  |
| `led_LFO_2` | LFO 2.LED | 2 | 121 x 121 | off, on | 0.935, 0.377 | 0.0480 |  |
| `led_HEADS` | HEADS.LED | 2 | 121 x 121 | off, on | 0.572, 0.736 | 0.0480 |  |

## Building it

1. **Model the case:** a raked desktop panel in two tiers, a separate grey metal band between them, black side rails
   with screw holes, a round recessed port at the upper left and a screen recess at the upper right.
2. **Enamel:** cream, base near `#E6DED0`, roughness about 0.3, so the sun makes soft glossy patches. Print the
   navy stripes, box outlines, titles with square bullets, labels, arcs, dots and numbers in dark warm grey.
3. **Knobs:** tall glossy cream caps, base near `#E8E0D2`, and cobalt accent caps near `#3A4A85`, each with a thin
   pointer line on the top.
4. **Light:** one low hard warm sun from the upper right, a window gobo for the bars, a cool soft fill. Check that each
   knob's shadow runs two to three knob widths.
5. **Render the plate** with everything in it and no pointers on the knobs. Then render each tier's knob, cream and
   blue, through 96 angles with only the pointer visible; each button up and down keeping only what changes; each LED
   on.
6. **Check:** the panel mean stays near 0.6 luminance; the shadows stay warm grey, never black; the blue knobs stay a
   deep cobalt, not purple; the pointer frames line up exactly with the plate's knob tops.

What gives a copy away: white instead of cream; short or soft shadows; no window bars; black knobs on the cream; holes
in the plate under the knobs; a bright blue screen; red or orange stripes instead of navy.
