# Wedge pedal with black cheeks

A big effects pedal built as a live 3D model rather than a rendered plate: a wide glossy off-white face that slopes up
from two footswitches at the front to a tall back wall, framed at the sides by thin matte black cheek plates that sit
exactly flush with the face. Nine ribbed black knobs with brushed aluminum caps stand in three rows; a short black
paddle switch sits under each knob of the lower two rows, so six knobs each pick between three effects; two low
rubber footswitches in thin chrome rings sit at the front corners, each with a light-pipe LED just above it. The back
wall is tall enough to carry two big DIP banks above four jacks and a power jack. It reads as a modern boutique
multi-effect: clean, bright, precise, a desk object as much as a floor one.

Read [the method](photoreal-plate-method.md) first for the quality bar; this page gives what is particular to this
style. Unlike the other styles here, it ships as a model, not a picture: the look kit's `--demo wedge` puts the whole
pedal into a project (`look/wedge/make_wedge.py`, its built `wedge.glb` and `wedge.controls.json`), the viewer turns
its parts live, and every number below is a named constant at the top of that script.

## The whole look

The body is a wedge seen from the side: 36 mm tall at the front edge, 66 mm at the back, over 164 mm of depth, so the
face rises 30 mm and leans toward the player by `atan(30 / 164)`, about 10.4 degrees. The face is 184 mm wide, wider
than it is deep, which is what makes the pedal read as big and calm rather than tall and busy. Every corner of the
side profile is rounded to 5 mm, body and cheeks alike.

What makes it feel real:

- **Gloss against matte.** The face is a glossy paint (`#ECEDED` by default, roughness 0.3) that shows the softbox as
  a long soft highlight sliding down the slope as the camera moves. The cheeks are the opposite: matte black
  (`#1C1C1C`, roughness 0.85) that takes no highlight at all. That contrast, not any decoration, is the style.
- **Thin cheeks, flush.** The cheeks are plates 2.5 mm thick with their outer edges just broken (0.6 mm), and their
  top edge follows the face's slope to within 0.3 mm. A thick cheek, or one standing proud of the face, turns the
  pedal into a piece of furniture; a thin flush one reads as a precise frame. This was settled by eye on a real
  design: wood cheeks, then thinner and higher wood, then metal, then thin metal, before thin matte black flush with
  the face held up.
- **Black parts on a light face.** Every control is black or dark metal, so the layout reads at a glance as nine
  dots, six short strokes and two discs. The only bright metal is the knob caps, the footswitch rings and the jacks.
- **Restraint in the legends.** The face carries the user's own labels in small dark caps; the demo leaves them off so
  the shapes can be judged alone. Nothing is colored but the LEDs when they light.

Typography, when the user adds it: a clean grotesque in dark caps (`#2A2A2B` reads well on the default paint), knob
names 2.4 mm tall centered 13 mm above each knob's axis along the slope, switch position names in 1.8 mm caps at the
paddle's three stops, the pedal's name in a single line along the back edge of the face.

## Materials and color

Every material is plain PBR (base color, roughness, metalness), so the same values hold in Blender, in three.js and in
any glTF viewer. The values here are the model's, written as sRGB hex.

| Material | Color | Roughness | Metal | Where |
|---|---|---|---|---|
| `mat_enclosure` | `#ECEDED` | 0.30 | 0 | the face, the sides, the front and back walls (the paint) |
| `mat_cheek` | `#1C1C1C` | 0.85 | 0 | the two side plates, their bevels included |
| `mat_knob_body` | `#242424` | 0.55 | 0 | the knob's ribbed sides and top rim |
| `mat_knob_cap` | `#DDDEDE` | 0.35 | 1 | the knob's recessed cap |
| `mat_black` | `#212121` | 0.50 | 0 | cuts: the engraved line, the jacks' holes, the DIP slots |
| `mat_lever` | `#383838` | 0.40 | 1 | the switch paddle, its nut and bushing (black anodized) |
| `mat_rubber` | `#292929` | 0.95 | 0 | the footswitch caps |
| `mat_chrome` | `#F9F9F9` | 0.12 | 1 | the footswitch rings and nuts, the pot nuts and washers, the jacks |
| `mat_led` | `#F3F3F3` | 0.10 | 0 | the light pipe, lit by the viewer to `kLedOnLinear` |
| `mat_led_ring` | `#272727` | 0.40 | 0 | the thin ring around each light pipe |
| `mat_dip` | `#303030` | 0.45 | 0 | the DIP banks' housings |
| `mat_dip_slider` | `#EDEDEC` | 0.30 | 0 | the DIP sliders |

The paint is the one color a user changes (`--color #rrggbb`). It holds up from pale cream (`#F1EDE3`) through warm
grey (`#C9C6BF`) to a deep green (`#2F4A3E`) or navy (`#1E2A44`). On a dark paint, raise the cheeks' contrast by
keeping them black and matte: they still frame the face by sheen alone. Avoid saturated bright paints; they fight the
black controls for attention.

The black of the knobs, the rubber and the cheeks are deliberately three different blacks: the knob a little lifted
with a soft sheen so the ribs catch light, the rubber deader still, the cheeks flat. If they all share one value the
pedal reads as a cheap render.

## Light and camera

The kit's studio light (`ViewConstants.h`): one large soft key from up and to the left (`kKeyLightDir`, 24 degrees
across at 0.5 m, so shadows have soft edges), a dim studio environment for the reflections in the chrome and the gloss,
and a hint of bloom (`kBloomStrength` 0.10) for lit LEDs only. Nothing else.

The slope is what makes the light work: the face catches the key at a steeper angle at the back than at the front, so
the paint grades from a bright back edge to a slightly darker front, and the softbox's highlight slides along the slope
as the model turns. Each knob throws a short soft shadow down and to the right; the switches throw a thin line; the
footswitch rings show a bright rim on the key side and a dark one opposite.

The camera that sells it: three quarters from the front left, about 30 degrees above the face's plane, close enough
that the face fills most of the frame and the back wall's top edge is just visible. Check it also straight down the
slope (the layout reads as a clean grid), from the side (the wedge and the cheeks' thinness show), and from behind (the
DIP banks and the jacks must be legible at a glance, which is why they are large).

## Layout

Positions on the face are given as `x` across from the center line and `s` up the slope from the front edge, in mm.

- **Knobs:** columns at `x` of -60, 0 and 60; rows at `s` of 148, 115 and 71, back row first. The back row is three
  plain knobs for the pedal's global controls; the two lower rows are the knobs whose meaning the switch
  under them picks.
- **Switches:** one under each knob of the two lower rows, 21.5 mm down the slope from its knob's axis, the paddle's
  throw across the face. Three positions, so six switches pick among three effects each.
- **Footswitches:** at `x` of -60 and 60, `s` of 15. The space between them is left clear on purpose; a big pedal
  needs room for a foot.
- **LEDs:** above each footswitch at `s` of 30, in the same columns.
- **Back wall:** two DIP banks of nine sliders, 46 by 16 mm each, centered 30 mm either side of the middle and 12 mm
  above the wall's center; four jacks at `x` of -72, -52, 52 and 72 and the power jack at 0, all 13 mm below the
  center.

The spacing is generous: 60 mm between columns, 33 mm and 44 mm between rows. The rows are not equal on purpose: the
lower gap holds a switch and its labels. Keep the face's outer 25 mm clear of controls so the cheeks frame empty paint.

## The assets

The model is one GLB with a node per moving part, every node's origin at its pivot. In glTF, +Y is up and +Z points
toward the player. Each moving part rests at the face's tilt: its rotation is a turn about X by the slope and nothing
else, so the viewer turns a knob about its own sloped axis, throws a switch across the face, and sinks a footswitch
into the face rather than straight down.

### `enclosure`

Everything that doesn't move: the wedge body, the two cheek plates, every pot washer and nut, every switch bushing,
the footswitch rings and nuts, the LED rings' seats, the DIP banks and the jacks. The body is one closed shape; the
cheeks are separate plates 2.5 mm thick fixed against its sides, their bevels in `mat_cheek` too.

### `knob_1` to `knob_9`

The kit's own knob: 16 mm across, its top rim 17 mm above the face, 40 fine vertical ribs 0.3 mm deep around its
sides, a soft rounded top edge, a recessed brushed aluminum cap 11.8 mm across, and an engraved pointer line 0.7 mm
wide and 0.3 mm deep running from the cap's center to 12 o'clock. It sits on a visible pot: a washer, a chrome nut and
a bushing. It turns `kKnobSweepDeg` (300 degrees) from minimum to maximum.

### `toggle_1` to `toggle_6`

The kit's own switch: a short lever that flattens into a paddle 3.4 mm wide and 1.3 mm thick, its top 10.8 mm above
the face, on a black anodized nut and threaded bushing. Short is the point: a tall bat reads as a toy at this size. It
throws `kToggleTiltDeg` either side of center, three positions.

### `footswitch_1` and `footswitch_2`

The kit's own footswitch: a low black rubber cap 12.6 mm across standing 0.7 mm proud of a thin chrome ring (inner
radius 6.5 mm, outer 7.4 mm), the ring on a chrome hex nut. It sinks `kPressMm` while held.

### `led_1` and `led_2`

A light pipe 3.6 mm across, domed, its top under 1.2 mm above the face, in a thin dark ring. No chrome bezel. Each
follows its footswitch.

### `wedge.controls.json`

Knobs are parameters 0 to 8, back row first and left to right; switches 9 to 14 with `positions: 3`; footswitches 15
and 16; each LED follows its footswitch. The plugin's parameters map onto these numbers.

## Building it

Start from the demo: `node <suite>/bin/add-look-kit.mjs <project> --demo wedge` copies the script and its built model
into the project's `look/wedge/`. Change the paint with `--color`, the layout with the constants at the top of
`make_wedge.py` (columns, rows, the switch's distance below its knob, the footswitch and LED positions), and rebuild
headless:

```bash
blender -b --factory-startup -noaudio -P look/wedge/make_wedge.py -- look/wedge/out --color "#ECEDED"
```

Then serve the kit (`node <suite>/bin/serve-look.mjs look`) and open the viewer with `?look=/wedge/look.json`. Turn
every knob, throw every switch, press both footswitches; look at it angled, straight down the slope, from the side and
from behind. Keep the parts as they are or design your own in the same spirit; never put another maker's knob,
switch or footswitch on it.

When it is finished:

- the cheeks' top edge is within 0.3 mm of the face along the whole slope, and they are 2.5 mm thick;
- every moving part's rest rotation is the face's tilt about X and nothing else;
- the GLB is under 2 MB (the demo is just under, at 40 ribs per knob);
- the light reads as one soft key: one shadow per part, the highlight sliding down the slope;
- the back is legible from behind at the default camera distance.

What gives a copy away: thick cheeks, or cheeks standing proud of the face; wood or brushed metal cheeks with a glossy
face (they fight the paint); a flat face with no slope; tall bat toggles; chrome-topped footswitches with no rubber;
knobs with no visible pot under them; one black for every black part; a crowded face with controls in the outer 25 mm;
tiny unreadable DIP switches on the back.
