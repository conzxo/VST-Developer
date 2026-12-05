# Black desktop module

A compact desktop polysynth module in an all-black case: a wide matte black panel between two plain black end
blocks, a small grey screen at the upper left, a big chrome model name at the upper right, three rows of boxes drawn
with thin light grey lines (OSCILLATOR A and B, POLY-MOD, AMPLIFIER, MIXER, FILTER, LFO, GLOBAL, FILTER ENV), an
OUTPUT box alone at the lower right, and two long black touch strips with red dots at the lower left. Black knobs with
chrome knurled skirts, square grey wedge keys with tiny red lamps, small red seven-segment octave readouts. It reads
as the stripped-down, all-black sibling of a classic analog flagship: no wood, no ornament, black on black with red
light.

Read [the method](photoreal-plate-method.md) first; this page only gives what is particular to this style. It uses
exactly the same control kit as [wood cheek desktop](wood-cheek-desktop.md): one knob strip, one key strip, one octave
strip and two touch strips. Read that page for the controls in full; this one gives what differs.

## The whole look

The plate is 1.83 times as wide as it is tall and almost entirely black: its mean luminance is 0.119, its median
0.103, and even its 90th percentile only 0.192, because there is no wood and no keybed. What light there is comes from
the chrome model name, the grey legends, the grey front strip and the red lamps.

What makes it feel real:

- **Black in three finishes.** The panel is a matte, finely textured black (`#1E1E1F` by the layout's `surface_rgb`;
  `#1E1E1F` at the top, `#131213` in the open middle, `#0F0F0F` in the window shadows); the end blocks are a smoother
  black that is darker on the shaded left (`#0E0E0E`) than the lit right (`#181718`); the holes and wells are pure
  `#000000`. Telling them apart is what gives the case its form.
- **Window light on black.** Soft diagonal bands of light and shadow cross the whole panel from upper right to lower
  left, faint but clearly visible, as in the wood sibling.
- **A chrome model name.** Large, heavy, slightly italic geometric letters and a number at the upper right, polished
  chrome (`#BBBABE` averaged, up to `#FBFAFF`): the brightest thing on the plate and its only big shape. Do not copy
  the name; set your own in the same manner.
- **Red is the only color.** The octave readouts, the key lamps and the touch strip dots all glow one red-orange (the
  layout's `accent_rgb` `#C94040`).

Typography: the same as the wood sibling. Light grey caps; bold box titles breaking the box's top line (`#C4C4C7` at
their brightest); small regular caps under each control (FREQUENCY, FINE, PULSE WIDTH, SYNC, LO FREQ, KEYBD, FILT ENV,
OSC B, FREQ A, PW A, FILTER, ATTACK, DECAY, SUSTAIN, RELEASE, REL, VEL>AMP, VINTAGE, OSC A, NOISE, CUTOFF, RESONANCE,
ENV AMT, KEYBOARD, LP, HP, SHAPE, FREQ, AMT, FILT, PW, GLIDE, DETUNE, UNISON, RETRIG, ON, VEL>FILT, VOLUME, M.TUNE,
PITCH, MOD), `#AEADB1` at their brightest; tick rings of eleven marks around each knob with tiny end labels; wave
icons over the wave keys. The maker's wordmark is embossed into the grey front strip.

## Materials and color

| Surface | Finish | Measured |
|---|---|---|
| Panel | Matte black, fine texture | `#1E1E1F` (layout and top), open middle `#131213`, shadow `#0F0F0F` |
| Box outlines | Thin light grey lines | `#B6B5B9` at their brightest |
| Box titles | Bold light grey caps | `#C4C4C7` |
| Small legends | Light grey caps | `#AEADB1` at their brightest |
| End blocks | Smooth black | left `#0E0E0E`, right `#181718` |
| Screen | Grey glass, unlit | `#38393A` |
| Model name | Polished chrome | `#BBBABE` averaged, `#FBFAFF` highlights |
| Front strip | Grey metal, embossed wordmark | `#555556`, highlights `#ECEBEC` |
| Touch strip wells | Deep black recess | `#020202` |
| Knobs | Black spun top, chrome knurled skirt | sprite average about `#474648` |
| Octave readout | Dark red glass, red segments | sprite average `#6F1A15` |

The plate's dominant colors: `#1D1D1E` 54 percent (the panel), `#0D0D0D` 34 (holes, wells, blocks, shadow), `#5A595A`
4, `#383839` 4, `#181718` 1, `#6F6E6F` 1, `#171718` 1, `#9A9A9C` 0.4. In a 4 by 3 grid: top `#232324` `#1D1D1D`
`#1F1F20` `#29292A`; middle `#171617` `#191919` `#191919` `#1D1C1D`; bottom `#1C1B1C` `#1D1C1C` `#212121` `#292829`.
The right column is the lightest in every row: the light comes from the right.

There is no spec file, so no card colors.

## Light and camera

The camera is straight above, close to orthographic. The panel is 680 by 390 mm and the case with its end blocks 736 by
390 mm (`panel_mm`, `chassis_mm`); the panel's height is 0.503 of its width (`panel_aspect`).

The key light is soft and from the right, slightly above, with a window gobo: the right end block is lighter than the
left, the right column of the panel a few levels lighter, knob shadows short and to the left, diagonal bands across
the panel. The chrome name and the knob skirts carry the crisp highlights.

In the hero shots the module is seen in close low three-quarter views against a saturated red wall: the amplifier and
filter boxes with their lamps lit, the poly-mod keys, and oscillator A with its octave readout glowing, all in hard
warm side light with long shadows and a shallow depth of field.

## Layout

The plate is 3,886 by 2,125 px (about 1.83 to 1), RGBA, alpha cover 0.981. In fractions of the plate:

- **End blocks:** u 0.0 to 0.045 and 0.955 to 1.0, the full height.
- **Screen**, upper left: rect u 0.072, v 0.048, 0.163 by 0.164.
- **Model name**, upper right: u 0.77 to 0.93, v 0.09 to 0.16.
- **First row**, v 0.23 to 0.36: OSCILLATOR A (octave readout, frequency, three wave keys, pulse width, sync),
  POLY-MOD (filt env, osc B; freq A, pw A, filter keys), AMPLIFIER (attack, decay, sustain, release; rel, vel>amp).
- **Second row**, v 0.38 to 0.51: OSCILLATOR B (octave readout, frequency, fine, three wave keys, pulse width, lo freq,
  keybd), the vintage knob on its own, MIXER (osc A, osc B, noise), FILTER (cutoff, resonance, env amt, keyboard; LP,
  HP).
- **Third row**, v 0.53 to 0.66: LFO (shape, freq, amt; freq, filt, pw), GLOBAL (glide, detune; unison, retrig, on),
  FILTER ENV (attack, decay, sustain, release; rel, vel>filt).
- **Touch strips**, v 0.698 to 0.772: pitch at u 0.066 and mod at u 0.283, each 0.205 wide, labeled beneath.
- **OUTPUT**, lower right, u 0.83 to 0.94, v 0.68 to 0.81: volume and m.tune.
- **Front strip**, v 0.95 to 1.0.

Knobs are d_u 0.0365 to 0.0369, a little larger on the plate than in the wood sibling because the module is smaller.
Controls: 30 knobs, 18 push keys, 6 wave keys, 2 octave readouts; no stepped selectors and no third oscillator, sub
oscillator, noise color, machine or drift sections.

## The assets

All 11 files, by role.

### `chassis`

3,886 by 2,125, RGBA: the plate, with every knob position a `#000000` hole, every key position a black rectangle, the
octave readouts dark, the screen empty, the touch strips at rest. The outlines, legends, chrome name, front strip and
window bands are baked in.

### `knob_96f`

One strip of 96 frames over 270 degrees (-135 to +135), 256 px square, `frame_span` 1.44, serving all 30 knobs: a
black cap with a spun top, a white pointer line and a polished chrome knurled skirt. Identical in design to the wood
sibling's; rendered again under this module's light.

### `button_4f`

One strip of 4 frames, 256 px square, `up_off`, `up_on`, `down_off`, `down_on`, `frame_span` 1.16, serving the 18 push
keys and the 6 wave keys: a grey wedge-topped square key with a tiny red dome lamp above it, dark when off and glowing
red-orange when on.

### `octave_5f`

One strip of 5 frames, 256 by 157 px, `frame_span` 1.35, ordered `32'`, `16'`, `8'`, `4'`, `2'`: a small dark red
glass window with glowing seven-segment digits.

### `touch_pitch_21f` and `touch_mod_21f`

Two opaque strips of 21 frames, 1,024 by 200 px (shorter than the wood sibling's 240), `frame_span` 1.08: a long black
recessed strip with 20 tiny dots (`windows` 20). Pitch is bipolar, at rest in the middle frame with no dots lit,
lighting outward to either side; mod fills from the left.

### The screen

There is no cover file for this style: the `lcd` gives the rect and a `framebuffer` of 1,478 by 897 px, and the
plate's grey glass already carries its own soft reflection. The plugin draws its interface into the rect directly.

### `card`

1920 by 1080, RGBA, 86 percent opaque, average `#242324`: the module straight on.

### `hero_N`

Three JPGs (3,278 by 1,512, 3,278 by 1,512 and 3,239 by 1,512), averaging `#1E1816`: close low three-quarter views
against a saturated red wall, in hard warm side light: the chrome name over the amplifier and filter boxes; the
poly-mod keys with their lamps lit; oscillator A with its octave readout glowing and its knobs throwing long shadows.

### `layout.json`

The same fields as the wood sibling: `engine`, `display_name`, `panel_mm`, `chassis_mm`, `panel_aspect`, the
`chassis`, the `strips`, the `lcd`, `accent_rgb` `#C94040`, `surface_rgb` `#1E1E1F`, 56 `controls` (knob 30, btn 18,
wave 6, oct 2) and the `touch_strips`.

There is no `spec.json` for this style.

### The strips

| Role | Label | Frames | Frame px | Travel | Center (u, v) | Width (d_u) | Steps |
|---|---|---|---|---|---|---|---|
| `knob_96f` | FREQUENCY | 96 | 256 x 256 | -135 to 135 deg | 0.135, 0.295 | 0.0365 |  |
| `button_4f` | OSCILLATOR A.wave0 | 4 | 256 x 256 | up_off, up_on, down_off, down_on | 0.172, 0.302 |  |  |
| `octave_5f` | OSCILLATOR A.oct0 | 5 | 256 x 157 | 32', 16', 8', 4', 2' | 0.091, 0.295 |  | 32' 16' 8' 4' 2' |
| `touch_pitch_21f` | PITCH | 21 | 1024 x 200 |  | 0.066, 0.698 | 0.2045 |  |
| `touch_mod_21f` | MOD | 21 | 1024 x 200 |  | 0.283, 0.698 | 0.2049 |  |

## Building it

1. **Model the case:** a wide shallow black tub with smooth black end blocks, a flat panel, a grey front strip, a
   screen recess at the upper left and two touch strip wells at the lower left.
2. **Panel:** matte black, base near `#1E1E1F`, roughness about 0.7, fine powder texture; the end blocks a smoother,
   slightly glossier black so they read as separate parts.
3. **Print** light grey outlines, titles breaking the line, tick rings, small legends and wave icons. Set the model
   name in polished chrome at the upper right.
4. **Controls:** reuse the wood sibling's knob, key, readout and touch strip designs; render them again in this case
   under this light.
5. **Light:** a soft key from the right, a window gobo. Keep the right end block brighter than the left.
6. **Check:** the panel mean stays under about 0.12 luminance; the end blocks never go grey; the chrome name is the
   brightest large shape; red is the only color.

What gives a copy away: any wood or color on the case; grey end blocks; a flat painted model name instead of chrome;
no window bands, which makes the black read as a flat fill.
