# Minimal black console

A desktop one-shot sampler with no keyboard: a plain black aluminum slab, wider than it is deep, whose left two thirds
is one huge black touch screen, with a tidy grid of small black knobs at the right, two rows of square grey keys with
round milky lamps, and a single row of knobs along the bottom edge. Every label is a lower-case word in a clean
geometric sans, set in white. There are no boxes, no rules, no colors: only black, the white type, a thin bright lip
along the top edge and the cool white of the lamps. It reads as a 2020s boutique desktop instrument, closer to a piece
of studio computer hardware than to a vintage synth.

Read [the method](photoreal-plate-method.md) first; this page only gives what is particular to this style. It is the
one style whose main event is the screen: the plugin's own interface fills it, and the hardware around it is kept
deliberately quiet.

## The whole look

The plate is a black rectangle with softly rounded corners, about 1.69 times as wide as it is tall, seen from almost
straight above and a little from the front, so a sliver of the case's front face shows along the bottom and its top
edge reads as a thin bright line. Nothing on it is colored. The darkest picture in the library after the slab styles:
the plate's mean luminance is 0.094, its median 0.071, and even its 90th percentile only 0.211.

What makes it feel real:

- **The black is a soft-touch anodized metal, not paint.** It measures `#29292B` near the top of the panel and falls to
  `#17181A` at the bottom, a smooth gradient with a faint fine grain, so the eye reads a matte surface lit from above
  and behind. Its darkest marks (`#121316`) sit in the soft shadows around each knob hole.
- **A bright top lip.** The very top edge of the case is a narrow chamfer that catches the key light and goes nearly
  white (`#F2F2F2`, up to `#FBFBFB`). It is the brightest thing on the plate and the single cue that this is a solid
  object with thickness.
- **A visible front face.** Along the bottom, the front of the case shows as a narrow band of lighter grey metal
  (`#46484B`, from `#25272A` in its shade to `#75787B` on its lit upper edge). The right end shows a thin side edge too
  (`#29292A`, highlight `#7F7C7C`).
- **The screen is darker than the panel.** The glass reads as a deep near-black (`#020102`) set into a thin bezel step
  (`#1A1A1C`), so it looks like a hole in the metal even when it is empty. A very faint diagonal sheen lies across it
  (the `screen_cover`, below).
- **Quiet, even light.** Knobs throw only soft short shadows. There are no window bands and no hard edges of light:
  the whole panel feels lit by a big soft box above and slightly behind it.

Typography: every label is lower case, in a medium-weight geometric sans with round letterforms and open counters
(a face in the manner of a modern product typeface), white at full strength (`#DADAD9` measured in the brightest
pixels of a word, against `#050606` in the black around it). Group names are smaller and sit at the top left of
their group (variation, takes, play, filter, filter env, amp env, voice, output); control names are larger and
centered under each control (amount, pitch, time, level, pan, tone, reverse, octave, cutoff, reso, drive, env, key
trk, attack, decay, sustain, release, glide, bend, vel, tune, volume; 1 to 4 under the take keys; poly, mono,
ensemble under the play keys). The product name is a wide geometric wordmark in white caps at the top right, about
two knob widths tall; the maker's wordmark is small and white at the lower left under the filter group. Neither is
named here; draw your own in the same spirit.

## Materials and color

| Surface | Finish | Measured |
|---|---|---|
| Panel, upper | Black anodized aluminum, soft-touch, fine grain | `#29292B` (from `#1B1B1D` to `#424345`) |
| Panel, middle | The same, a little further from the light | `#1B1C1E` (from `#151518` to `#28292B`) |
| Panel, lower | The same, furthest from the light | `#17181A` (from `#121316` to `#1F2022`) |
| Top lip | Bright chamfer catching the key light | `#F2F2F2`, up to `#FBFBFB` |
| Front face | Lighter grey metal, seen at a grazing angle | `#46484B`, shade `#25272A`, lit edge `#75787B` |
| Right side edge | Black metal with a thin highlight | `#29292A`, highlight `#7F7C7C` |
| Screen bezel step | Black, a hair lighter than the glass | `#1A1A1C`, from `#0B0B0D` to `#373839` |
| Screen glass, empty | Deep near-black glass | `#020102` |
| Legends | White print | `#DADAD9` in the brightest pixels of a word |
| Product wordmark | White print | `#E3E2E3` at its brightest |
| Knob body | Black plastic with a polished knurled skirt | averaged over the sprite `#3D3E40`, top `#2C2D30`, darkest `#0E0F12`, skirt highlights `#E1E2E2` |
| Square keys, at rest | Dark grey rubber with a milky round lamp | averaged `#787B7F`, lamp at rest `#B7B9BE` |
| Square key frame | Black, slightly raised | `#1C1D1F` |
| Lamp, kept | A dim cool white | `#C2C4C7` at its center |
| Lamp, on | Full cool white | `#E9EAEB` at its center, the layout's lamp color `#E8EFFA` |

The plate's dominant colors: `#050506` 58 percent (the screen and the knob holes), `#1E1F21` 21, `#161619` 7,
`#535355` 4, `#38393B` 3, `#17181A` 2, `#E1E2E2` 1 (the legends and the lip), `#2D2E31` 1. In a 4 by 3 grid: top
`#181819` `#131314` `#161617` `#232425`; middle `#050506` `#020102` `#09090A` `#252628` (the first three cells are
the screen); bottom `#222324` `#202122` `#212223` `#212224`. The rightmost column is always the lightest: the controls
and labels live there.

Card colors from the spec: background `#1E2224` (a cool slate black), badge `#C9A46A` (a warm brass). The brass appears
nowhere on the instrument; it is the card's only warm note.

## Light and camera

The camera looks almost straight down with a slight forward tilt, close to orthographic: knobs are drawn as circles
(frames 199 or 200 px square), the screen is a true rectangle, and only the thin front face and top lip show that the
case has depth. The layout records no camera block.

The key light is large and soft, placed above and a little behind the instrument: it skims the top lip to near white,
leaves the upper panel a few levels lighter than the lower panel, and lights the front face only along its upper edge.
A dim fill from the front keeps the knob skirts readable. Knob shadows are short, soft and fall slightly toward the
viewer. The screen catches one broad diagonal reflection of the light, from its upper right toward its lower middle.

In the hero shots the same instrument sits on a pale grey-white surface against a light wall, under a warm low side
light from the right that throws long soft shadows and leaves the far side of the panel in darkness.

## Layout

The plate is 2,522 by 1,493 px (about 1.69 to 1), RGBA, alpha cover 0.973: only the rounded corners and a thin margin
are clear. In fractions of the plate:

- **The screen**, rect u 0.037, v 0.102, 0.650 wide by 0.567 tall: the whole left two thirds of the panel above the
  bottom row. Its corners are softly rounded; the layout gives its exact `outline` as a 44-point polygon.
- **Product wordmark**, top right, about u 0.77 to 0.95, v 0.02 to 0.07.
- **Variation**, u 0.72 to 0.97, v 0.10 to 0.35: two rows of four knobs (amount, pitch, time, level; pan, tone,
  reverse, octave), rows at v 0.163 and 0.283, columns at about u 0.754, 0.815, 0.876 and 0.937.
- **Takes**, v 0.38 to 0.51: four square keys numbered 1 to 4, at v 0.449, the same columns as the knobs.
- **Play**, v 0.52 to 0.65: three square keys (poly, mono, ensemble) at v 0.593, in the first three columns.
- **Bottom row**, v 0.72 to 0.85: eighteen knobs in five groups at v 0.783, from u 0.054 to 0.946, pitched about
  0.049 apart inside a group with a wider gap between groups: filter (cutoff, reso, drive, env, key trk), filter env
  (attack, decay, sustain, release), amp env (attack, decay, sustain, release), voice (glide, bend, vel), output
  (tune, volume).
- **Maker's wordmark**, u 0.03 to 0.11, v 0.87 to 0.91.
- **Front face**, v 0.93 to 0.99.

Every knob is the same size: d_u 0.079 (0.0789 to 0.0793). The keys are d_u 0.065 to 0.066; each has a `rect` of about
0.065 by 0.109, a smaller `hit` rect inside it, and a `lamp` circle (radius r_u 0.011) at its center.

## The assets

All 41 files, by role.

### `plate`

2,522 by 1,493, RGBA: the black console with every knob position a solid `#000000` hole, every key at rest with its
lamp dark (the plate holds the keys' `up_off` look), the screen empty, the legends, wordmarks, lip and front face baked
in.

### The knobs: `knob_<group>_<name>`

Twenty-six knob strips, one per knob, named by section and function: `knob_var_amount` to `knob_var_octave` in the
variation grid, then `knob_flt_cutoff`, `knob_flt_reso`, `knob_flt_drive`, `knob_flt_env`, `knob_flt_track`,
`knob_fenv_a` to `knob_fenv_r`, `knob_aenv_a` to `knob_aenv_r`, `knob_voice_glide`, `knob_voice_bend`,
`knob_voice_vel`, `knob_out_tune` and `knob_out_volume` along the bottom. Each is 64 frames over 270 degrees (-135 to
+135), 199 or 200 px square a frame, with `du_is_frame` set: the frame's width is the knob's `d_u` on the plate.

The knob: a short black cylinder with a slightly domed glossy top (`#2C2D30` at its center), a tall skirt of fine
vertical knurling that is polished enough to throw a ring of bright grey highlights (`#E1E2E2` at their brightest)
on its upper side, and a single short white pointer line on the top from near the center toward the rim. The knob's
soft shadow is included in each frame, so the strip is only about 20 percent opaque on average. Each knob is drawn
separately because each sits at a slightly different place under the light: the highlights on the skirt shift a
little from knob to knob.

### The keys: `key_take_N`, `key_var_ensemble_1`, `key_voice_mode_0` and `key_voice_mode_1`

Seven square keys, each a 4-frame strip of about 163 to 167 by 162 px frames, in the order `up_off`, `up_kept`,
`up_on`, `down_on`. The takes are `key_take_1` to `key_take_4`; the play row is `key_voice_mode_0` (poly),
`key_voice_mode_1` (mono) and `key_var_ensemble_1` (ensemble).

- **`up_off` is an empty frame.** The plate already shows every key at rest, so the plugin draws nothing for that
  state.
- **`up_kept`**: the key up, its lamp glowing a dim cool white (`#C2C4C7` at its center): a take that holds a sound but
  is not the one playing.
- **`up_on`**: the key up, its lamp fully lit (`#E9EAEB`), with a soft bloom on the rubber around it.
- **`down_on`**: the key pressed a little into the panel, lamp fully lit, its shadow tightened.

The key itself is a square cap of dark grey rubber with softly rounded corners, set in a thin black frame raised
from the panel, with a round milky lens in its middle about a third of its width across. All keys are `momentary`;
the take keys form one group (one is playing at a time), as do the poly and mono keys. The lamp color in the layout
is `rgb` [232, 239, 250]: a cool, faintly blue white.

### `screen_cover`

1,639 by 846, white with alpha only (peak 50 of 255, mean 9.7, non-zero over 37 percent of it), exactly the size of
the screen rect: one broad soft diagonal glare across the glass, strongest at the upper right. The plugin draws its own
interface into the screen rect, clipped to the `outline`, then lays this on top so the screen reads as glass.

The hero shots show what that interface is meant to look like: thin white lines and small white lower-case and
upper-case type on pure black, a monochrome layout of lists, a piano strip and a waveform, with no fills and no color.

### `card`

1920 by 1080, RGBA, 77 percent opaque, average `#2D2D2F`: the console straight on, its screen showing the glossy
diagonal reflection and nothing else.

### `hero_N`

Three JPGs (3,446 by 1,512, 3,537 by 2,130 and 5,169 by 2,130), averaging `#262523`: low three-quarter close-ups on a
pale warm grey surface. One looks across the variation grid and the play keys with two lamps lit; one along the
bottom row past the filter knobs toward the maker's wordmark, the screen above showing its white line interface; one
close on the variation grid, the takes and the product wordmark. A warm low side light rakes across from the right,
the far end falls into black, and the near edge melts into a shallow depth of field.

### `layout.json`

`engine`, `display_name`, the `chassis` (file, width, height), `edge_clear` (true: the plate's outer margin is clear,
so the plugin window can show its own background there), the `screen` (its `rect`, its 44-point `outline` and its
`cover`), 33 `controls` (26 knobs with `u`, `v`, `d_u`, `hit_du` and the `centre` of the knob's top; 7 keys with
`opt`, `momentary`, `rect`, `hit` and `lamp`), and the `strips` (`file`, `frames`, `frame_px`, `frame_span`,
`du_is_frame`, and for the knobs `start_deg` -135 and `sweep_deg` 270, for the keys their `order`).

Note the knob's `centre` sits a hair below its `v` (for `knob_var_amount`, v 0.1628 against 0.1713): the place the
plugin draws the frame and the place the eye sees the knob's middle are not the same point.

### `spec.json`

Engine, display name, parameter prefix, `panel_columns` 24, the card (subtitle, tagline, a one-paragraph description,
16 voices, a resonant low-pass filter, a character line, hero `#1E2224`, badge `#C9A46A`), 9 sections (three sample
pools, variation, filter, filter env, amp env, voice, output) and 41 controls with units and defaults. The three pool
sections have no hardware controls: they live on the screen.

### The strips

| Role | Label | Frames | Frame px | Travel | Center (u, v) | Width (d_u) | Steps |
|---|---|---|---|---|---|---|---|
| `knob_var_amount` | amount | 64 | 200 x 200 | -135 to 135 deg | 0.753, 0.163 | 0.0793 |  |
| `knob_var_pitch` | pitch | 64 | 200 x 200 | -135 to 135 deg | 0.813, 0.163 | 0.0793 |  |
| `knob_var_time` | time | 64 | 200 x 200 | -135 to 135 deg | 0.874, 0.163 | 0.0793 |  |
| `knob_var_level` | level | 64 | 200 x 200 | -135 to 135 deg | 0.935, 0.163 | 0.0793 |  |
| `knob_var_pan` | pan | 64 | 200 x 200 | -135 to 135 deg | 0.755, 0.283 | 0.0793 |  |
| `knob_var_tone` | tone | 64 | 200 x 200 | -135 to 135 deg | 0.816, 0.283 | 0.0793 |  |
| `knob_var_reverse` | reverse | 64 | 200 x 200 | -135 to 135 deg | 0.877, 0.283 | 0.0793 |  |
| `knob_var_octave` | octave | 64 | 200 x 200 | -135 to 135 deg | 0.938, 0.283 | 0.0793 |  |
| `knob_flt_cutoff` | cutoff | 64 | 200 x 200 | -135 to 135 deg | 0.054, 0.782 | 0.0793 |  |
| `knob_flt_reso` | reso | 64 | 199 x 199 | -135 to 135 deg | 0.102, 0.783 | 0.0789 |  |
| `knob_flt_drive` | drive | 64 | 199 x 199 | -135 to 135 deg | 0.150, 0.783 | 0.0789 |  |
| `knob_flt_env` | env | 64 | 199 x 199 | -135 to 135 deg | 0.199, 0.783 | 0.0789 |  |
| `knob_flt_track` | key trk | 64 | 199 x 199 | -135 to 135 deg | 0.248, 0.783 | 0.0789 |  |
| `knob_fenv_a` | attack | 64 | 199 x 199 | -135 to 135 deg | 0.313, 0.783 | 0.0789 |  |
| `knob_fenv_d` | decay | 64 | 199 x 199 | -135 to 135 deg | 0.361, 0.783 | 0.0789 |  |
| `knob_fenv_s` | sustain | 64 | 199 x 199 | -135 to 135 deg | 0.410, 0.783 | 0.0789 |  |
| `knob_fenv_r` | release | 64 | 199 x 199 | -135 to 135 deg | 0.459, 0.783 | 0.0789 |  |
| `knob_aenv_a` | attack | 64 | 199 x 199 | -135 to 135 deg | 0.524, 0.783 | 0.0789 |  |
| `knob_aenv_d` | decay | 64 | 199 x 199 | -135 to 135 deg | 0.573, 0.783 | 0.0789 |  |
| `knob_aenv_s` | sustain | 64 | 199 x 199 | -135 to 135 deg | 0.621, 0.783 | 0.0789 |  |
| `knob_aenv_r` | release | 64 | 199 x 199 | -135 to 135 deg | 0.670, 0.783 | 0.0789 |  |
| `knob_voice_glide` | glide | 64 | 199 x 199 | -135 to 135 deg | 0.735, 0.783 | 0.0789 |  |
| `knob_voice_bend` | bend | 64 | 199 x 199 | -135 to 135 deg | 0.784, 0.783 | 0.0789 |  |
| `knob_voice_vel` | vel | 64 | 199 x 199 | -135 to 135 deg | 0.832, 0.783 | 0.0789 |  |
| `knob_out_tune` | tune | 64 | 199 x 199 | -135 to 135 deg | 0.898, 0.783 | 0.0789 |  |
| `knob_out_volume` | volume | 64 | 200 x 200 | -135 to 135 deg | 0.946, 0.782 | 0.0793 |  |
| `key_take_1` | take | 4 | 163 x 162 | up_off, up_kept, up_on, down_on | 0.755, 0.449 | 0.0646 |  |
| `key_take_2` | take | 4 | 165 x 162 | up_off, up_kept, up_on, down_on | 0.816, 0.449 | 0.0654 |  |
| `key_take_3` | take | 4 | 166 x 162 | up_off, up_kept, up_on, down_on | 0.877, 0.449 | 0.0658 |  |
| `key_take_4` | take | 4 | 167 x 162 | up_off, up_kept, up_on, down_on | 0.938, 0.449 | 0.0662 |  |
| `key_var_ensemble_1` | var_ensemble | 4 | 166 x 163 | up_off, up_kept, up_on, down_on | 0.880, 0.593 | 0.0658 |  |
| `key_voice_mode_0` | voice_mode | 4 | 164 x 163 | up_off, up_kept, up_on, down_on | 0.757, 0.593 | 0.0650 |  |
| `key_voice_mode_1` | voice_mode | 4 | 166 x 163 | up_off, up_kept, up_on, down_on | 0.818, 0.593 | 0.0658 |  |

## Building it

1. **Model the case:** a low black slab with softly rounded corners, a narrow chamfer along the top edge, a plain front
   face, and a screen recess covering the left two thirds of the panel above the bottom row.
2. **Material:** black anodized aluminum, base near `#1E1F21`, roughness about 0.55 with a very fine grain, a touch of
   metallic. The chamfer is the same metal with a tighter roughness so it catches the light.
3. **Screen:** black glass, roughness about 0.05, over a black emitter. Render it empty; render its reflection
   separately as a white alpha sheet for the `screen_cover`.
4. **Print** every label in white lower case, in one geometric sans, group names small and left-aligned, control names
   larger and centered. No lines, boxes or rules.
5. **Knobs:** short black caps with polished knurled skirts and a white pointer line; render each in place (64 frames,
   270 degrees) so its highlights match its spot under the light.
6. **Keys:** square dark grey rubber caps in black frames with a milky round lens; render the three lit states
   (kept, on, pressed and on) and leave the resting state to the plate.
7. **Light:** a large soft box above and behind, a dim front fill, nothing hard. The top lip should go nearly white;
   the panel should fall from about `#29292B` at the top to `#17181A` at the bottom.
8. **Check:** the panel never reads grey (keep its mean below about 0.1 luminance); the only bright marks are the
   lip, the legends, the knob highlights and the lamps; the screen is darker than the metal.

What gives a copy away: any color on the panel; boxes or lines around the groups; upper-case labels; flat matte knobs
with no skirt highlights; colored lamps; a screen that is grey or brighter than the panel; a missing top lip, which
makes the slab look like a flat drawing.
