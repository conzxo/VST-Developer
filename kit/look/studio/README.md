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

Needs Python 3.9+ with numpy and Pillow: `python3 -m pip install numpy pillow`.
