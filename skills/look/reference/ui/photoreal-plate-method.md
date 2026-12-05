# The photoreal plate method

Every style in this folder is built the same way. This page is that shared build: what a finished UI is made of, how
each part is drawn, the numbers that hold across all eleven styles, and how to tell when a new UI has reached the same
finish. The style docs only describe what differs. Read this page once before any of them.

The method in one paragraph: model the instrument in 3D, light it once, and render it from one fixed camera into one
big still picture, the **plate**, with every shadow, every printed legend and every control at rest already baked in.
Then render each moving part on its own, as a **filmstrip**: a tall picture holding every position of that part, one
frame under the next. At run time the plugin draws the plate, then draws the right frame of each filmstrip over its
spot. Because the strips were rendered under the same light and camera as the plate, and their colors were matched to
the plate, plate plus strip looks exactly like a full render of the instrument with that knob turned. Screens are left
empty in the plate and drawn live by the plugin, with a faint glass reflection laid on top.

Nothing here is flat UI. There are no CSS gradients standing in for metal, no drawn arcs standing in for knobs, no
vector icons standing in for printed legends. Every pixel the user sees came out of a renderer.

## What a finished UI is made of

| Part | What it is | Typical size |
|---|---|---|
| Plate | One RGBA picture of the whole instrument at rest | 2,500 to 3,900 px wide, 970 to 2,200 px tall |
| Knob strips | One filmstrip per knob, square frames | 64 frames; 96 on the large desktop styles; 74 to 242 px a frame |
| Switch, button, LED strips | One filmstrip per part, 2 to 5 frames | 15 px (a lamp) to 628 px (a big flip switch) |
| Key sprites | One pressed sprite per key, and one per pair of neighbor keys | 49 or 61 keys; 126 by 281 px for a black key |
| Wheels and paddles | One filmstrip per wheel | 33 frames |
| Touch strips | One filmstrip per strip | 21 frames, or 9 (8 lit windows) |
| Screen glass | One RGBA picture laid over the live screen | the size of the screen rect |
| Layout | One JSON file: where every part sits, as fractions of the plate | `layout.json` |
| Spec | One JSON file: the instrument's name, card copy, sections and controls | `spec.json` |
| Card | A 1920 by 1080 RGBA picture for a browser of instruments | 1920 by 1080 |
| Hero shots | Two to four wide JPG close-ups of the instrument in a lit scene | 2,688 to 5,169 by 1,512 or 2,130 px |

The file names follow one pattern: `<instrument>_<role>.<ext>`. The role is what the style docs name: `plate`,
`knob_lpf_cutoff`, `key_N`, `keypair_N_N`, `hero_N`, `card`, `layout.json`, `spec.json`. Where a doc writes `N`, it
means a number (a MIDI note for keys, a count for hero shots, a position for numbered knobs).

## The plate

The plate is the instrument with everything at rest: every knob at its default, every key up, every LED and lamp off,
every screen empty. It carries all the lighting that does not move: the panel's own shading, the shadows each knob
throws on the panel, the shadow of the lid over the keybed, the ambient darkening in corners, the reflections on wood
and metal. Because these are baked, a knob that turns never has to recompute its shadow; the shadow of a round knob
does not change as it turns, so it stays right.

What the plates measure, across all eleven styles:

- **Size:** 2,522 to 3,886 px wide and 971 to 2,196 px tall. The aspect follows the instrument: a 61-key slab with a
  short panel is about 2.7 to 1, a desktop module about 1.8 to 1, a keyboard with a tall panel about 1.4 to 1.
- **Alpha:** the instrument is cut out of its background. Alpha cover runs from 0.92 to 1.0: the corners and the
  edges past the cheeks are clear, so the plugin can sit the instrument on any backdrop. Edges are anti-aliased, never
  stair-stepped.
- **Light level:** the dark styles average a luminance of 0.09 to 0.27 (0 is black, 1 is white); the two light styles
  average 0.53 and 0.62. On a dark style with white keys the 10th percentile sits near 0.03 to 0.06 and the 90th near
  0.8: deep blacks in the knob holes and on the shadow side, near-white on white keys. A dark style without white keys
  tops out much lower (a 90th percentile of 0.19 to 0.36), and its brightest pixels are the printed legends.
- **Under the knobs:** in the styles with transparent knob sprites, the plate is solid under every knob, filled with
  pure `#000000` or the darkest panel tone, so a sprite with soft edges never shows a gap. In the cream desktop style the
  sprites are opaque patches cut from the plate, so what lies under them does not matter.
- **Legends are baked:** every label, scale number and tick mark around a knob is part of the plate, rendered as a
  printed or engraved surface finish, so it picks up the same light falloff and grain as the panel. Live text is never
  drawn over the panel.

## Filmstrips

A filmstrip is a vertical stack of frames: frame `n` starts at `y = n * frame_h`. The layout gives each strip its
`frames`, its `frame_px` (width and height of one frame) and, for knobs, `start_deg` and `sweep_deg`.

**Knobs.** Most knobs are 64 frames. The two large desktop styles use 96 frames for a smoother turn on their big
knobs, and the cream desktop style uses 96 frames as well. Frames are square. The sweep, from the minimum to the
maximum, is:

- 270 degrees (from -135 to +135, 0 is straight up) in most styles;
- 300 degrees (from -150 to +150) in the walnut-cheek keyboard style;
- 260 degrees (from -130 to +130) in the neon-header style.

Frame `i` shows the knob at `start_deg + sweep_deg * i / (frames - 1)`. A stepped knob (a wave shape, a filter mode)
is still a 64-frame strip; the layout adds `stops` (the normalized positions of each step) and `values` (the label for
each step), and the plugin snaps to the nearest stop.

Some knobs have two looks, for example a knob whose cap color changes with a mode. Those strips hold one full turn per
look: `frames_per_state` is 64, and the strip has 128 frames (two looks) or 320 (five looks). `state_of` names the
control whose value picks the look. A knob that touches another part (a knob drawn over the edge of a big flip switch)
names it in `edge_joins`, and the plugin draws it after that part.

Two layout flags set how a frame is placed. `du_is_frame: true` means the knob's `d_u` (its width as a fraction of the
plate width) is the width of the whole frame, shadow margin included. `frame_span` says how much of the frame is the
knob: 1.0 means the knob fills it, 1.44 means the frame is 1.44 times wider than the knob so a long soft shadow fits.

**Switches, buttons, LEDs.** These use 2 frames (off and on, or up and down). A button that both moves and lights
uses 4 frames in the order `up_off`, `up_on`, `down_off`, `down_on`; one take button in the minimal console style uses
`up_off`, `up_kept`, `up_on`, `down_on`. An octave selector with five positions uses 5 frames. A lamp is 2 frames of a
15 px dot. LEDs carry `lens_r_px`, the radius of the lit lens, about 5 px on a 2,800 px plate.

**Wheels, sliders and paddles.** Pitch and mod wheels are 33 frames, from one end of their travel to the other; a
spring-loaded pitch wheel rests on the middle frame, 16. Faders in the silver workstation style are 24 frames. The paddles in the black
module style are 33 frames each, with one combined paddle of 256 frames.

**Touch strips.** The two desktop styles draw a strip of small red dots behind a dark lens, 21 frames each; the pitch
strip is `bipolar` (it rests in the middle and lights toward either end), the mod strip is not. The walnut-cheek style
uses 9 frames per strip, with `windows: 8` in the layout: a column of red dots behind a smoked window that moves through
eight positions.

**Screens and tiles.** Small LCD tiles that only ever show a few words (a filter type, an LFO shape) are filmstrips
too: one frame per word, 1 to 6 frames each, rendered as lit segments behind glass.

## Keys

Keys are not one strip. The plate shows every key at rest, so a key needs a picture only when it is down: every key
has its own sprite of one frame, the key pressed. A pressed key dips about 3 degrees (`dip_deg: 3.0`, measured 3.07 on
another style) around a hinge at its back edge, so its front drops, its top darkens a little, and the gap beside it
opens into shadow. A pressed key also changes the shading where it meets its neighbor, so there is a sprite for every
pair of neighbor keys pressed together, named `keypair_<low>_<high>`: a white key with the black key beside it, or two
white keys side by side. A 49-key bed has 49 key sprites and 68 pair sprites. The plugin draws the pair sprite over the
two key sprites when both are down.

The layout's `keys` block gives the bed rect (`bed`), the `count`, the lowest note (`low_note`, 36, a C), the white
key width as a fraction of the plate (`white_w`), a `black` list (true for each black key, in note order), a `centre`
for every key, a drawing `order` (all white keys first, low to high, then the black keys), and a `list` with each key's
`rect`, `hit` rect and `layer` (0 for white keys, 1 for black keys, drawn on top). A `pairs` list gives each pair's
two notes and rect. Hit rects are taller than the drawn key and reach up past the bed, so a click near the back of a
black key still lands.

Sizes in the walnut-cheek style, as a guide: a white key sprite is about 171 by 481 px (6.1 percent of the plate
width, its full length with the head that runs under the black keys); a black key sprite is 126 by 281 px (4.5 percent,
about 58 percent as long as a white key).

White keys are not pure white: they measure about `#E5E3DF` on the lit top and `#CFCCC9` to `#B7B5B2` toward the
front edge. Black keys are about `#0C0C0D` with a lighter top bevel near `#3A3A3A`. There is always a thin dark gap
between white keys, about one percent of a key width, and the black keys throw a short soft shadow forward onto the
whites.

## Screens and glass

A screen is a rect in the layout (`lcd` or `screen`), given as fractions of the plate, and, for a screen seen at an
angle, a `quad_px`: the four corners in plate pixels, so the live drawing can be warped to sit in the bezel. The plate
leaves the screen as a dark empty well. The plugin:

1. fills the well with its `well` color (for example `#0A0C10`, a blue-black);
2. draws its own live UI inside (a preset list, a scope, a wave);
3. draws the glass picture on top.

The glass picture is white with a very low alpha taken from a rendered reflection: in the walnut-cheek style its alpha
peaks at 39 of 255 (15 percent) and averages 16 (6 percent). It carries a soft diagonal sheen and darker corners, so
the live screen looks like it sits behind a real pane. A glass layer stronger than about 20 percent washes out the live
UI; one under 3 percent is invisible.

The large wood-cheek desktop style and the minimal console style have a `screen_cover` picture instead, laid over the
live screen in the same way. The black desktop module leaves its screen hole bare. A screen can also carry a
`framebuffer` size (the pixel size the plugin draws its live UI at before it is scaled into the rect, for example 1478
by 897) and an `outline` (a polygon of the screen's rounded corners, so the live UI is clipped to them).

## Light and camera

All eleven styles share one lighting idea: one large soft key light, low enough to throw a visible shadow from every
knob, and a dim fill so the shadow side of a knob is dark but not black. Several plates add a soft broken shadow across
the whole panel, as if the light came through a window or past a stand: wide diagonal bars of darker panel. The key's
direction and height differ by style, and each style doc gives it; what never differs is that every shadow on one plate
agrees with every other. Metal and gloss pick up one broad highlight each, on the side the key comes from.

The camera is fixed. Most styles are rendered from straight above or close to it, orthographic, so knobs are round and
the panel is a rectangle. Where a panel has two planes (a tilted control face above a flatter keybed or desk), the
camera sees both:

- The navy rack style: orthographic, camera 35 degrees above the desk, control face tilted 70 degrees, desk tilted 25
  degrees, 3.05 px per millimeter. Because the two planes foreshorten differently, its controls carry both `d_u`
  (width) and `d_v` (height), and a knob on the desk is an oval.
- The silver workstation style: perspective, 50 mm lens, panel tilted 18 degrees toward the camera, edges converging
  about 19 degrees. Its panel is 978 by 368 mm.

The rule for a new UI: draw the rect you are given and never force it square. A knob seen at an angle is an oval in
the plate and an oval in its strip.

## Layout file

`layout.json` is the map. Every position is a fraction of the plate, so the UI scales to any window size by scaling the
plate:

- `chassis` (or `plate`): the file and its pixel size.
- `controls`: one entry per control, with `id`, `label`, `kind` (knob, flip, slider, button, pad), `strip` (the
  filmstrip role), `u` and `v` (the center), `d_u` (the drawn width), `hit_du` (the radius that takes a click), and for
  stepped controls `stops` and `values`.
- `strips`: one entry per filmstrip with `file`, `frames`, `frame_px`, sweep and the flags above.
- `leds`, `touch_strips`, `keys`, `lcd`/`screen`: as described above.
- `edge_clear: true`: the plate's outer edge is clear, so the plugin may put its own backdrop behind it.

## Spec file and cards

`spec.json` holds what the plugin shows about the instrument rather than on it: `engine`, `display_name`,
`param_prefix` (the prefix of its parameter ids), `panel_columns` (how many columns a flat fallback panel uses, 24),
`sections` (each with an id and a name) and `controls` (each with its section, label, kind, values and default). The
`card` block carries the copy for an instrument browser: `subtitle`, `tagline`, `description`, `voices`,
`filter_type`, `character`, a `hero_colour` (the card's background, a dark tint) and a `badge_colour` (a light accent
for the badge). Card tints across the styles: `#262018`, `#1A2430`, `#2A2118`, `#1E2224`, `#141C26` for the hero, and
`#E0B070`, `#7FD0E6`, `#D9B380`, `#C9A46A`, `#A9BCD6` for the badge: always a dark warm or cool near-black against a
pale desaturated accent.

The card picture is 1920 by 1080, RGBA, with 58 to 88 percent opaque cover: the whole instrument seen straight on from
the plate's camera, cut out, centered on a clear background, sized to fill most of the frame. The hero shots are wide
JPGs (about 1.8 to 2.7 to 1) that do the opposite: a close, low, three-quarter view of one part of the panel, a strong
saturated wall behind it (orange-red, yellow-green, royal blue, violet, red), a raking light that throws long window-like
bars of shadow across the knobs, a very shallow depth of field that melts the near edge into a streaky blur, and the
screen lit with the plugin's live UI. They are for a product page, not for the plugin window.

## The app chrome around the instruments

The window around the instrument is flat and near-black so the render is the only rich thing on screen:

| Role | Color |
|---|---|
| Base background | `#111111` |
| Raised background | `#141414` |
| Deepest | `#0A0A0A` |
| Panel and well | `#181818`, `#1A1A1A`, `#0D0D0D` |
| Hairline borders | `#282828`; control borders `#393A3B`, strong `#34363A` |
| Primary text | `#ECECEC` |
| Secondary text | `#AAAAAA`; disabled `#555555` |
| One accent | `#E5534B` (red); coral `#E0775F`, gold `#E6CC61`, green `#7ACB8E`, amber `#E0A93B` for states |

Type: Inter (400, 600, 700, 800) for UI text, DM Mono (400, 500) for values and screen readouts, a wide grotesque
(Mona Sans Expanded SemiBold) for product titles. Never draw these over the plate; the plate's legends are part of the
render.

## Building a new UI to this finish

1. **Model the instrument, not a picture of it.** Panel, cheeks, knobs, keys and screen bezel are real geometry with
   real bevels (0.5 to 2 mm on a panel edge, a chamfer on every knob skirt).
2. **Light once.** One soft key, one dim fill, an environment that gives metal something to reflect. Render the plate
   with every control at rest.
3. **Render each moving part alone, under the same light.** Hide everything else but keep it casting shadows and
   reflections onto the part, so the part's edges carry the panel's light. Render every frame of its travel.
4. **Match the strip to the plate.** Composite frame 0 over the plate and compare it with a full render at rest: the
   difference should be under 2 levels of 255 on every channel inside the part. If it is more, solve the strip's color
   against the plate (a per-strip gain and offset) and render again.
5. **Write the layout** from the render's own camera: project each part's center to plate pixels and divide by the
   plate size.
6. **Leave screens empty**, add a glass picture of 6 to 15 percent alpha, and draw the live UI in a near-black well.
7. **Check it** with the suite's checks: silhouette match against the reference, alignment of every part to its spot,
   and the AI-made tells (flat gradients, perfect symmetry, glow instead of light).

## What separates this finish from a generic plugin UI

- Shadows have a direction, a softness and a length, and every shadow agrees with every other.
- Every surface has a texture at 100 percent zoom: brushed, spun, knurled, grained, enamel orange peel, wood grain.
- No color is a flat fill. A black panel is many blacks: `#0C0C0D` in shadow, `#161619` in the open, `#212122` where
  the light falls, `#3A3A3A` on a bevel.
- Legends sit in the surface: they pick up the falloff of the light and a hair of grain.
- Moving parts move in 3D: a key dips, a switch rocks, a knob's highlight stays put while its pointer turns.
- Nothing glows that is not a light. LEDs, lamps, touch-strip dots and screens emit; nothing else does.
