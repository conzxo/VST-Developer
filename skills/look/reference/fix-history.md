# The fix history

Seven fixes that took a 3D pedal looper from a plastic-looking model to one that read as a product photo. Each is the
symptom as the user saw it, in their words, then the cause, the fix, and what was rejected and why where that
was recorded. Read this before tuning
light or metal: the same symptoms come back on every new look.

Every number lives in `ViewConstants.h`, under the name given. Change it there, nowhere else.

## 1. Shadows like a drop shadow

- **Seen:** "ours looks really really bright", "their shadows look very subtle and blended well while ours look like
  very sharp dropshadow".
- **Cause:** a small, hard key light, and a floor that didn't hold a soft shadow.
- **Fix:** the key became a sphere 24° across (`kKeySizeDeg`) at 0.5 m from the face's center (`kKeyDistanceM`), at
  0.550 W/sr (`kKeyIntensity`), so shadows soften with distance (PCSS in the three.js preview, a sized light in Blender and Filament). They
  fall on a paper floor of albedo 0.935 (`kFloorAlbedo`) that catches them. The light's direction was fitted to the
  reference photo's shadow offsets (`kKeyLightDir`, from the studio's fitting script).
- **Rejected:** none recorded.

## 2. Too bright, metal white and "clipart"

- **Seen:** "knobs buttons switches chasis are all supposed to be metallic!!!! and look silver/chrome not white".
- **Cause:** the chrome mirrored a featureless dome, so it had nothing to reflect.
- **Fix:** a real studio room (a CC0 HDR) became the reflections, with a soft fill around it: 0.338 all around
  (`kFill`), darker at 0.202 within 12° of straight up (`kFillZenith`, `kFillZenithDeg`).
- **Rejected:** none recorded.

## 3. "Way too dark again", then "almost black"

- **Seen:** "I think the silver that the actual pedal uses is darker", then "now the knobs appear almost black.....
  what are we doing?".
- **Cause:** the room's near-black ceiling above and the white paper below. With the model turning under them, the
  metal swung from white to black depending on the view.
- **Fix:** scale the room's brightness (not lift its floor), squeeze its contrast, put a neutral stand-in below the
  horizon, and judge the metal in all four views, measured per material against the photos (`look_views.js`).
- **Rejected:** another knob color (it hid the problem in one view), a lifted floor (it flattened the metal), and the
  white paper as the reflection below (it caused it).

## 4. Flat chrome tops

- **Seen:** the chrome tops of the knobs read flat and dull from above, darker than in the photos (no quote recorded).
- **Cause:** ambient occlusion darkened mirror surfaces that face the open room, which a mirror never is.
- **Fix:** the occlusion skips metal. The flat chrome then read 0.55 against the photo's median of 0.57.
- **Rejected:** none recorded.

## 5. LED cones too light

- **Seen:** "the LED cones being too light from the top view? everything else looks really good".
- **Cause:** a cone mirrors the face just outside its base, which an environment at infinity can't hold.
- **Fix:** a cube-camera capture per bezel, plus real chromium values on the cones only. Nothing else changed.
- **Rejected:** none recorded. The fix stayed on the cones, as the user asked.

## 6. A blue line and dark rings around the switches

- **Seen:** "the deep dark shadows around the switches and the blue circle looking thin line on the switches".
- **Cause:** four at once: smooth-shaded threads mirrored the floor (a blue line), a sloped bushing top, a blue-tinted
  room, and the occlusion ring, which the switches had been left out of.
- **Fix:** sharp-shaded threads, a flat bushing top, a neutral room, and the switches in the occlusion pass with its
  ring at 6 mm. The rings were then measured against the photo ring by ring (`rings.py`).
- **Rejected:** none recorded.

## 7. Fuzzy product photos

- **Seen:** "why are my knobs fuzzy?"
- **Cause:** depth fighting and aliasing on fine detail.
- **Fix:** each photo is the average of 16 sub-pixel frames (`SAMPLES` in `viewer/photos.js`), the camera moved a
  fraction of a pixel each time, on a transparent background. A hint of bloom, 0.10 (`kBloomStrength`), on lit LEDs and
  bright highlights only.
- **Rejected:** none recorded.

## The numbers that work

| What | Value | In `ViewConstants.h` |
|---|---|---|
| Field of view | 18° | `kFovYDeg` |
| Fill, all around | 0.338 | `kFill` |
| Fill near the zenith | 0.202 within 12° | `kFillZenith`, `kFillZenithDeg` |
| Key light | 0.550 W/sr, a sphere 24° across at 0.5 m | `kKeyIntensity`, `kKeySizeDeg`, `kKeyDistanceM` |
| Paper floor | albedo 0.935 | `kFloorAlbedo` |
| Bloom | 0.10 | `kBloomStrength` |
| Product photo | 16 sub-pixel frames | `SAMPLES` in `viewer/photos.js` |
| Knob feel | 0.9 / 127 per point, a tenth with shift | `kKnobPerPt`, `kFineFactor` |
