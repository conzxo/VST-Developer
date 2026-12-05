# The studio light

Three light files, made from the numbers in `../ViewConstants.h`:

- `studio_fill.hdr`: the soft fill all around, a little darker straight up, and the lit paper floor below the horizon.
  Blender's world and the preview's diffuse light.
- `studio_room.hdr`: a real studio room (Poly Haven's `studio_small_03`, CC0), scaled down and evened out, for metal to
  mirror. Without it, chrome reads as white plastic.
- `studio_reflect.hdr`: the room plus the key light's disc. What metal mirrors in the preview.

Changed a light number? Remake the fill and reflect files (the room is reused, no download):

    python3 -I make_studio.py

Fitting the light to your own reference photo:

1. Paint four masks over the photo (white where the part is): the clean top face, the backdrop well away from the
   object, the object's shadow, and the whole object.
2. `python3 -I measure_light.py photo.png --face face.png --backdrop back.png --shadow shadow.png --object object.png`
   writes `light.json`: the face's light, the backdrop color (put it in `kBackdropSRGB`), how dark the shadow is, and
   where it falls (set `kKeyLightDir` so shadows fall the same way).
3. `python3 -I fit_studio.py studio_room.hdr 0 0.6 turned.hdr --light light.json --albedo <face paint luminance>`
   prints `kIblStrength`, `kKeyIntensity` and `kFloorAlbedo` for `ViewConstants.h`. Try a few key shares and turns,
   render, and compare with the photo side by side; pick the one whose shadows match.
4. `python3 -I make_studio.py` again.

To remake the room itself, download `studio_small_03` at 2k from https://polyhaven.com/a/studio_small_03 (about 6 MB,
CC0) and run `python3 -I make_studio.py --room studio_small_03_2k.hdr`.

## Lighting setups

The files above are the `pedal-top` setup, today's and the default. Other setups, each a real product-photo setup for
a family of finishes, are files in `setups/`:

| Setup | Lights | Suits |
|---|---|---|
| `pedal-top` | one soft key up and left, a dim fill, the room | matte paint, cast metal, pedals |
| `clean-product` | two tall strips left and right, a scrim above with a falloff | chrome, glossy metal, brushed aluminum |
| `glossy-plastic` | one large soft light behind and above, dark sides | glossy plastic, soft rubber |
| `soft-studio` | a soft key and fill, a darker room | wood, painted panels, matte plastic |
| `dark-stage` | low light, two rim strips behind | black gear, lit screens and LEDs |

A look picks one with `"light": "<setup>"` in its `look.json`. Its maps are made on demand, in seconds, with no
download, into `out/<setup>/` (not kept in the kit):

    python3 -I make_studio.py --setup clean-product

A setup file: `name`, `says`, `suits`, `backdrop` (sRGB), `fill` (the radiance all round), `room` (`generated`: this
folder's room), `room_scale`, and `lights`. A light is a `strip` (`along`, `length_deg`, `width_deg`), a `scrim`
(`size_deg`, `falloff`), a `disc` (`size_deg`) or the one `key` (`size_deg`, `intensity`, `distance_m`, `shadow`:
true), each with `dir` (the way its light travels, as `kKeyLightDir`) and `radiance` (one number: setups differ in brightness and shape, never in color). The
key is the one light the renderers place, for the soft shadow; the rest live in the maps. `setups.py` explains each.

Needs Python 3.9+ with numpy and Pillow: `python3 -m pip install numpy pillow`.
